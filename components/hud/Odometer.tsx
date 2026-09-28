// Odometer — mechanical counter: each digit rolls on its own spring, staggered, once in view (brief §7.4G).
"use client";

import * as m from "motion/react-m";
import { useRef } from "react";
import { useHydrated } from "@/lib/useHydrated";
import { MotionScope } from "@/components/providers/MotionScope";
import { useInViewOnce, usePrefersReducedMotion } from "@/lib/hooks";
import { spring, stagger } from "@/lib/motion";

type Props = { value: string; className?: string; replay?: number };

const DIGITS = "0123456789";

export function Odometer({ value, className = "", replay = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInViewOnce(ref);
  const reduce = usePrefersReducedMotion();
  const live = inView || reduce;
  // Until hydration the real number is plain text, so it reads correctly without JS. The outer span
  // persists across the switch so useInView keeps observing the same element.
  const mounted = useHydrated();
  let digitIndex = 0;

  return (
    <span ref={ref} className={`inline-flex tabular-nums ${className}`}>
      {!mounted ? (
        value
      ) : (
        <MotionScope>
          <span className="sr-only">{value}</span>
          {[...value].map((ch, i) => {
            if (!DIGITS.includes(ch)) {
              return (
                <span key={`${i}-${replay}`} aria-hidden="true">
                  {ch}
                </span>
              );
            }
            const d = Number(ch);
            const delay = digitIndex++ * stagger.base;
            return (
              <span
                key={`${i}-${replay}`}
                aria-hidden="true"
                className="relative inline-block h-[1em] overflow-hidden leading-none"
              >
                <span className="invisible">{ch}</span>
                <m.span
                  className="absolute inset-x-0 top-0 flex flex-col"
                  initial={false}
                  animate={{ y: live ? `${-d * 10}%` : "0%" }}
                  transition={reduce ? { duration: 0 } : { ...spring.soft, delay }}
                >
                  {[...DIGITS].map((n) => (
                    <span key={n} className="block h-[1em] leading-none">
                      {n}
                    </span>
                  ))}
                </m.span>
              </span>
            );
          })}
        </MotionScope>
      )}
    </span>
  );
}
