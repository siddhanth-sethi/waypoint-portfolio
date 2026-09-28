// hooks — tiny native replacements for motion's useInView / useReducedMotion, so HUD primitives
// don't pull the animation library into the initial bundle (DECISIONS D-022).
"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const RM = "(prefers-reduced-motion: reduce)";

function subscribeRM(cb: () => void) {
  const mq = matchMedia(RM);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** True when the OS asks for reduced motion. False during SSR (content is static there anyway). */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeRM,
    () => matchMedia(RM).matches,
    () => false,
  );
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
