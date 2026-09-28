// MotionScope — LazyMotion boundary for the few components that animate with Motion (Odometer, Toast).
// Scoped locally so pages without them ship no Motion code (DECISIONS D-022).
"use client";

import { LazyMotion } from "motion/react";
import type { ReactNode } from "react";

// Animation features arrive after hydration; `m.*` elements render statically until then.
const loadFeatures = () => import("@/lib/motionFeatures").then((mod) => mod.default);

export function MotionScope({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
