// SimMounts — swaps each server-rendered architecture diagram ([data-sim]) for its playable simulation
// once it nears the viewport. The diagram stays as the no-JS and Recruiter Mode version; the simulation
// chunks load only on demand, never in the initial bundle.
"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";

const sims = {
  logstream: lazy(() => import("./LogStreamSim")),
  graphstl: lazy(() => import("./GraphSTLSim")),
};
type Kind = keyof typeof sims;

export function SimMounts() {
  const [mounts, setMounts] = useState<{ host: HTMLElement; kind: Kind; id: number }[]>([]);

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
          const host = document.createElement("div");
          host.className = "sim-host";
          el.append(host);
          setMounts((m) => [...m, { host, kind, id: id++ }]);
        }
      },
      { rootMargin: "300px 0px" },
    );
    document.querySelectorAll("[data-sim]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return mounts.map(({ host, kind, id }) => {
    const Sim = sims[kind];
    return createPortal(
      <Suspense fallback={null}>
        <Sim />
      </Suspense>,
      host,
      String(id),
    );
  });
}
