// hooks — tiny native replacements for motion's useInView / useReducedMotion, so HUD primitives
// don't pull the animation library into the initial bundle (D-022).
"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const RM = "(prefers-reduced-motion: reduce)";

/** Reduced motion = the Settings choice if set (html[data-motion]), otherwise the OS preference. */
export function prefersReducedMotion(): boolean {
  const m = document.documentElement.dataset.motion;
  return m === "reduced" || (m !== "full" && matchMedia(RM).matches);
}

function subscribeRM(cb: () => void) {
  const mq = matchMedia(RM);
  mq.addEventListener("change", cb);
  window.addEventListener("waypoint:motion", cb);
  return () => {
    mq.removeEventListener("change", cb);
    window.removeEventListener("waypoint:motion", cb);
  };
}

/** True when motion should be reduced. False during SSR (content is static there anyway). */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeRM, prefersReducedMotion, () => false);
}

/** Becomes true the first time the element enters the viewport, then stays true. */
export function useInViewOnce(
  ref: RefObject<Element | null>,
  rootMargin = "0px 0px -10% 0px",
): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, seen]);
  return seen;
}
