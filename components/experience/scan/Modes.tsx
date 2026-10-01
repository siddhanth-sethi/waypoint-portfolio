// Modes — the entry points for Scan Mode and Photo Mode (brief §9.2, §9.4, §9.10): hold F (or the HUD
// button / mobile FAB / ?scan=1 for a sticky scan), P for Photo Mode on desktop when the world is live.
// Every key has a visible button. The overlays themselves load on first use.
"use client";

import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { overlays } from "@/content/overlays";
import { setPhoto, usePhoto } from "@/lib/photo";
import { unlock } from "@/lib/progress";
import { setScan, useScan } from "@/lib/scan";
import { startVitals } from "@/lib/vitals";

const ScanOverlay = lazy(() => import("./ScanOverlay"));
const PhotoBar = lazy(() => import("./PhotoBar"));

const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

function subscribeWorld(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-world"] });
  return () => mo.disconnect();
}

export function Modes({ blocked, fine }: { blocked: boolean; fine: boolean }) {
  const scan = useScan();
  const photo = usePhoto();
  const [sticky, setSticky] = useState(false);
  const pointer = useRef({ x: innerWidth / 2, y: innerHeight / 2 });
  const worldLive = useSyncExternalStore(
    subscribeWorld,
    () => document.documentElement.dataset.world === "live",
    () => false,
  );
  const slot = useSyncExternalStore(
    () => () => {},
    () => document.querySelector<HTMLElement>("[data-hud-slot]"),
    () => null,
  );
  const photoAllowed = fine && worldLive;

  useEffect(() => startVitals(), []);
  useEffect(() => {
    if (scan.on) unlock("curious-mind");
  }, [scan.on]);
  useEffect(() => {
    if (photo.on && !photoAllowed) setPhoto(false);
  }, [photo.on, photoAllowed]);

  // ?scan=1 (the "How this site is built" link) opens a sticky scan. The pre-paint script has already
  // read and stripped the parameter (lib/prepaint.ts), so the App Router never sees it.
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
      if (k === "f" && !e.repeat && !photo.on) {
        setSticky(false);
        setScan(true, pointer.current.x, pointer.current.y);
      } else if (k === "p" && !e.repeat && photoAllowed) {
        setScan(false);
        setPhoto(!photo.on);
      } else if (k === "escape" && (photo.on || scan.on)) {
        // Consumed here, so the same Esc doesn't also open Settings (that listener bubbles later).
        e.stopPropagation();
        if (photo.on) setPhoto(false);
        else setScan(false);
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
  }, [blocked, photo.on, photoAllowed, scan.on, sticky]);

  const toggleScan = (x?: number, y?: number) => {
    setSticky(!scan.on);
    setScan(!scan.on, x, y);
  };
  const t = overlays;

  const hudButtons = slot
    ? createPortal(
        <>
          <button
            type="button"
            aria-pressed={scan.on}
            onClick={(e) => toggleScan(e.clientX, e.clientY)}
            className={`type-label hover:text-text min-h-11 cursor-pointer ${scan.on ? "text-accent-3" : ""}`}
          >
            [ {scan.on ? t.scan.exit : `${t.scan.key} · ${t.scan.button}`} ]
          </button>
          {photoAllowed && (
            <button
              type="button"
              onClick={() => (setScan(false), setPhoto(true))}
              className="type-label hover:text-text min-h-11 cursor-pointer"
            >
              [ {t.photo.key} · {t.photo.button} ]
            </button>
          )}
        </>,
        slot,
      )
    : null;

  return (
    <>
      {hudButtons}
      {!fine && !photo.on && (
        <button
          type="button"
          aria-pressed={scan.on}
          aria-label={t.scan.fab}
          onClick={(e) => toggleScan(e.clientX, e.clientY)}
          className={`scan-fab chamfer type-label ${scan.on ? "text-bg [--chamfer-border:var(--accent-3)]" : "text-text"}`}
        >
          <span
            aria-hidden="true"
            className={`chamfer-bg ${scan.on ? "bg-accent-3" : "glass overlay-glass"}`}
          />
          {scan.on ? t.scan.exit : t.scan.button}
        </button>
      )}
      {scan.on && (
        <Suspense fallback={null}>
          <ScanOverlay />
        </Suspense>
      )}
      {photo.on && (
        <Suspense fallback={null}>
          <PhotoBar />
        </Suspense>
      )}
    </>
  );
}
