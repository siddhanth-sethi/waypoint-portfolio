// SyncAge — "● LIVE · LAST SYNC 12m AGO" / "◆ CACHED · …". Relative time is computed in the browser.
"use client";

import { useEffect, useState } from "react";

function ago(iso: string, now: number) {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}

export function SyncAge({ live, syncedAt }: { live: boolean; syncedAt: string }) {
  const [now, setNow] = useState(() => Date.parse(syncedAt));
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = requestAnimationFrame(tick);
    const id = setInterval(tick, 60_000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(id);
    };
  }, []);
  return (
    <p className="type-label text-text-muted flex items-center gap-2">
      {live ? <span className="live-dot" aria-hidden="true" /> : <span aria-hidden="true">◆</span>}
      <span className={live ? "text-text" : ""}>{live ? "Live" : "Cached"}</span>
      <span>· Last sync {ago(syncedAt, now)}</span>
    </p>
  );
}
