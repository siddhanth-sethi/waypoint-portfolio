// useScramble — drives the decode effect (brief §7.4A) on one string; replays on demand.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { scrambleDuration, scrambleFrame } from "@/lib/scramble";

export function useScramble(text: string) {
  // The in-flight frame is tagged with its target, so a new `text` always wins immediately.
  const [frame, setFrame] = useState<{ target: string; shown: string } | null>(null);
  const reduce = usePrefersReducedMotion();
  const raf = useRef(0);

  const play = useCallback(() => {
    if (reduce) return;
    cancelAnimationFrame(raf.current);
    const duration = scrambleDuration(text);
    const start = performance.now();
    const tick = (now: number) => {
      const p = (now - start) / duration;
      if (p >= 1) return setFrame(null);
      setFrame({ target: text, shown: scrambleFrame(text, p) });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [text, reduce]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const display = frame && frame.target === text ? frame.shown : text;
  return { display, play };
}
