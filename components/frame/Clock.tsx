// Clock — live IST readout, inspired by Eric Cole's local clock (brief §6.4).
"use client";

import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function Clock({ className = "" }: { className?: string }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  const time = fmt.format(now);
  return (
    <time
      className={`tabular-nums ${className}`}
      suppressHydrationWarning
      aria-label={`India time ${time}`}
    >
      IST {time}
    </time>
  );
}
