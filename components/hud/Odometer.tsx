// Odometer — mechanical counter: each digit rolls into place, staggered, once in view (brief §7.4G).
// CSS transitions with a slight overshoot stand in for springs, so it costs no animation library (D-022).
"use client";

import { useRef } from "react";
import { useInViewOnce, usePrefersReducedMotion } from "@/lib/hooks";
import { stagger } from "@/lib/motion";
import { useHydrated } from "@/lib/useHydrated";

type Props = { value: string; className?: string };

const DIGITS = "0123456789";

export function Odometer({ value, className = "" }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInViewOnce(ref);
  const reduce = usePrefersReducedMotion();
  // Until hydration the real number is plain text, so it reads correctly without JS. The outer span
  // persists across the switch so the observer keeps watching the same element.
  const hydrated = useHydrated();
  const live = inView || reduce;
  let digitIndex = 0;

  return (
    <span ref={ref} className={`inline-flex tabular-nums ${className}`}>
      {!hydrated ? (
        value
      ) : (
        <>
          <span className="sr-only">{value}</span>
          {[...value].map((ch, i) => {
            if (!DIGITS.includes(ch)) {
              return (
                <span key={i} aria-hidden="true">
                  {ch}
                </span>
              );
            }
            const delay = digitIndex++ * stagger.base;
            return (
              <span
                key={i}
                aria-hidden="true"
                className="relative inline-block h-[1em] overflow-hidden leading-none"
              >
                <span className="invisible">{ch}</span>
                <span
                  className="absolute inset-x-0 top-0 flex flex-col"
                  style={{
                    transform: `translateY(${live ? -Number(ch) * 10 : 0}%)`,
                    transition: reduce
                      ? "none"
                      : `transform 1.1s cubic-bezier(0.34, 1.25, 0.64, 1) ${delay}s`,
                  }}
                >
                  {[...DIGITS].map((n) => (
                    <span key={n} className="block h-[1em] leading-none">
                      {n}
                    </span>
                  ))}
                </span>
              </span>
            );
          })}
        </>
      )}
    </span>
  );
}
