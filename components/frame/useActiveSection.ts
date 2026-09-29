// useActiveSection — scroll-spy: the waypoint whose section crosses the viewport's upper third.
"use client";

import { useEffect, useState } from "react";

export function useActiveSection(ids: readonly string[], initial: string): string {
  const [active, setActive] = useState(initial);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}
