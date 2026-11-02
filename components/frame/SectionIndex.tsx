// SectionIndex — "003 / 010" readout that follows the scroll-spy (rail on desktop, HUD bar on mobile).
"use client";

import { useActiveSection } from "./useActiveSection";

const pad = (n: number) => String(n).padStart(3, "0");

export function SectionIndex({
  spy,
  className = "",
}: {
  spy: readonly string[];
  className?: string;
}) {
  const active = useActiveSection(spy, spy[0]);
  const i = Math.max(0, spy.indexOf(active)) + 1;
  // Pages without sections (case studies, resume, 404) show no index rather than "001 / 000".
  if (!spy.length) return null;
  return (
    <span className={className} aria-hidden="true">
      {pad(i)} / {pad(spy.length)}
    </span>
  );
}
