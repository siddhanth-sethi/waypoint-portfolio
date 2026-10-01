// RoleCycler — scramble-decodes through the six roles every 2.2s (brief §10.01). Static list for screen readers.
"use client";

import { useEffect, useState } from "react";
import { ScrambleText } from "@/components/hud/ScrambleText";
import { usePrefersReducedMotion } from "@/lib/hooks";

export function RoleCycler({
  roles,
  className = "",
}: {
  roles: readonly string[];
  className?: string;
}) {
  const [i, setI] = useState(0);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setI((n) => (n + 1) % roles.length), 2200);
    return () => clearInterval(id);
  }, [roles.length, reduce]);

  return (
    <p
      data-scan="role-cycler"
      className={`type-label text-text flex items-center gap-3 ${className}`}
    >
      <span className="sr-only">{roles.join(", ")}</span>
      <span aria-hidden="true" className="text-text-muted">
        {String(i + 1).padStart(2, "0")}/{String(roles.length).padStart(2, "0")}
      </span>
      <span aria-hidden="true" className="bg-line-strong h-px w-8" />
      {reduce ? (
        <span aria-hidden="true">{roles.join(" · ")}</span>
      ) : (
        <span aria-hidden="true" className="min-w-[22ch]">
          <ScrambleText key={i} text={roles[i]} trigger="mount" />
        </span>
      )}
    </p>
  );
}
