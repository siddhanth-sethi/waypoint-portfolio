// ExperienceMount — loads the whole motion layer (Lenis, GSAP, overlays, cursor, achievements) as one
// lazy chunk, off the critical path: on idle, immediately during the boot sequence, or the moment a
// control asks for it. None of it counts toward the initial JS budget (D-033).
"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { rememberKey } from "@/lib/bus";
import type { ExperienceData } from "./types";

const Experience = lazy(() => import("./Experience"));

export function ExperienceMount({ data }: { data: ExperienceData }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const go = () => setOn(true);
    const onKey = (e: KeyboardEvent) => {
      rememberKey(e);
      go();
    };
    const booting = document.documentElement.dataset.boot === "run";
    let idle = 0;
    let timer = 0;
    if (booting) go();
    else if (typeof requestIdleCallback === "function")
      idle = requestIdleCallback(go, { timeout: 2500 });
    else timer = window.setTimeout(go, 1200);
    window.addEventListener("waypoint:open", go);
    window.addEventListener("keydown", onKey, { once: true });
    return () => {
      if (idle) cancelIdleCallback(idle);
      clearTimeout(timer);
      window.removeEventListener("waypoint:open", go);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return on ? (
    <Suspense fallback={null}>
      <Experience data={data} />
    </Suspense>
  ) : null;
}
