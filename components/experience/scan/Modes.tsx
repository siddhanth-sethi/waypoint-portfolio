// Modes — the entry points for Scan Mode (brief §9.4): hold F on desktop, the floating button on touch
// screens, ⌘K, or ?scan=1 for a sticky scan. The overlay itself loads on first use.
"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { overlays } from "@/content/overlays";
import { setScan, useScan } from "@/lib/scan";
import { startVitals } from "@/lib/vitals";

const ScanOverlay = lazy(() => import("./ScanOverlay"));

const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

export function Modes({ blocked, fine }: { blocked: boolean; fine: boolean }) {
  const scan = useScan();
  const [sticky, setSticky] = useState(false);
  const pointer = useRef({ x: innerWidth / 2, y: innerHeight / 2 });

  useEffect(() => startVitals(), []);

  // ?scan=1 opens a sticky scan. The pre-paint script has already read and stripped the parameter
  // (lib/prepaint.ts), so the App Router never sees it.
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.scanRequest !== "1") return;
    delete root.dataset.scanRequest;
    const id = window.setTimeout(() => {
      setSticky(true);
      setScan(true);
    }, 600);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const move = (e: PointerEvent) => (pointer.current = { x: e.clientX, y: e.clientY });
    const down = (e: KeyboardEvent) => {
      if (blocked || typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "f" && !e.repeat) {
        setSticky(false);
        setScan(true, pointer.current.x, pointer.current.y);
      } else if (k === "escape" && scan.on) {
        // Consumed here, so the same Esc doesn't also open Settings (that listener bubbles later).
        e.stopPropagation();
        setScan(false);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "f" && !sticky) setScan(false);
    };
    const blur = () => !sticky && setScan(false);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("keydown", down, { capture: true });
    addEventListener("keyup", up);
    addEventListener("blur", blur);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("keydown", down, { capture: true });
      removeEventListener("keyup", up);
      removeEventListener("blur", blur);
    };
  }, [blocked, scan.on, sticky]);

  const t = overlays.scan;
  return (
    <>
      {!fine && (
        <button
          type="button"
          aria-pressed={scan.on}
          aria-label={t.fab}
          onClick={(e) => {
            setSticky(!scan.on);
            setScan(!scan.on, e.clientX, e.clientY);
          }}
          className={`scan-fab chamfer type-label ${scan.on ? "text-bg [--chamfer-border:var(--accent-3)]" : "text-text"}`}
        >
          <span
            aria-hidden="true"
            className={`chamfer-bg ${scan.on ? "bg-accent-3" : "glass overlay-glass"}`}
          />
          {scan.on ? t.exit : t.button}
        </button>
      )}
      {scan.on && (
        <Suspense fallback={null}>
          <ScanOverlay />
        </Suspense>
      )}
    </>
  );
}
