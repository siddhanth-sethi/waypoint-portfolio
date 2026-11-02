// SimMounts — swaps each server-rendered architecture diagram ([data-sim]) for its playable simulation.
// Offscreen diagrams swap automatically as they near the viewport. A diagram already on screen (e.g. at
// the top of a case study) gets a "Run simulation" button instead, so the page never shifts under a
// reader without their input (CLS budget, D-054); its chunk is prefetched so the swap is immediate.
// The diagram stays as the no-JS and Recruiter Mode version.
"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { simRun } from "@/content/sims";

const loaders = {
  logport: () => import("./LogPortSim"),
  graphstl: () => import("./GraphSTLSim"),
};
const sims = { logport: lazy(loaders.logport), graphstl: lazy(loaders.graphstl) };
type Kind = keyof typeof sims;
type Mount = { host: HTMLElement; kind: Kind; id: number; live: boolean };

const onScreen = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight;
};

export function SimMounts() {
  const [mounts, setMounts] = useState<Mount[]>([]);

  useEffect(() => {
    let id = 0;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          const kind = el.dataset.sim as Kind;
          if (!(kind in sims)) continue;
          const live = !onScreen(el);
          if (!live) void loaders[kind]();
          const host = document.createElement("div");
          host.className = "sim-host";
          el.append(host);
          setMounts((m) => [...m, { host, kind, id: id++, live }]);
        }
      },
      { rootMargin: "300px 0px" },
    );
    document.querySelectorAll("[data-sim]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const start = (id: number) =>
    setMounts((m) => m.map((x) => (x.id === id ? { ...x, live: true } : x)));

  return mounts.map(({ host, kind, id, live }) => {
    const Sim = sims[kind];
    return createPortal(
      live ? (
        <Suspense fallback={null}>
          <Sim />
        </Suspense>
      ) : (
        <button
          type="button"
          onClick={() => start(id)}
          className="sim-run chamfer type-label text-bg cursor-pointer"
        >
          <span aria-hidden="true" className="chamfer-bg bg-text" />▶ {simRun}
        </button>
      ),
      host,
      String(id),
    );
  });
}
