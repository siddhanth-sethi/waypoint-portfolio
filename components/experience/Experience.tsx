// Experience — inspired by a game's HUD layer sitting over a finished level: everything interactive that the
// static page doesn't need. Starts the scroll engine, owns the overlays (Map, Settings, ⌘K), the keyboard
// shortcuts (brief §9.2), the cursor, visited-waypoint tracking and achievements. Loaded lazily (D-033).
"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { MotionScope } from "@/components/providers/MotionScope";
import { overlays } from "@/content/overlays";
import { claimKey, claimPending, type Overlay as OverlayId } from "@/lib/bus";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { sessionStart, unlock, useProgress, visit } from "@/lib/progress";
import { actions, useUi } from "@/lib/store";
import { istTheme, readMode, setThemeMode } from "@/lib/theme";
import { shots } from "@/lib/world/layout";
import { WorldMount } from "@/components/world/WorldMount";
import { SimMounts } from "@/components/sims/SimMounts";
import { setPhoto } from "@/lib/photo";
import { Cursor } from "./Cursor";
import { Modes } from "./scan/Modes";
import { startEngine, TOP_OFFSET, type Engine } from "./engine";
import { CommandPalette } from "./overlays/CommandPalette";
import { MapOverlay } from "./overlays/MapOverlay";
import { SettingsOverlay } from "./overlays/SettingsOverlay";
import type { ExperienceData } from "./types";

const KONAMI = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
];
const FINE = "(hover: hover) and (pointer: fine)";

const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

// Expo-in-out, the camera/theme curve (brief §7.2 ease.inOut), for Lenis fast travel.
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function subscribeFine(cb: () => void) {
  const mq = matchMedia(FINE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export default function Experience({ data }: { data: ExperienceData }) {
  const reduced = usePrefersReducedMotion();
  const fine = useSyncExternalStore(
    subscribeFine,
    () => matchMedia(FINE).matches,
    () => false,
  );
  const overlay = useUi((s) => s.overlay);
  const { visited } = useProgress();
  const [current, setCurrent] = useState<string | null>(null);
  const engine = useRef<Engine | null>(null);

  // ── Scroll engine: restarted whenever the motion preference changes ─────────────────────────────
  useEffect(() => {
    const e = startEngine(reduced);
    engine.current = e;
    document.documentElement.dataset.experience = "ready";
    window.dispatchEvent(new Event("waypoint:experience-ready"));
    return () => {
      e.destroy();
      engine.current = null;
    };
  }, [reduced]);

  const open = useCallback((o: OverlayId | null) => {
    actions.setOverlay(o);
    if (o === "map") unlock("cartographer");
  }, []);
  const close = useCallback(() => actions.setOverlay(null), []);

  // Scroll is paused while an overlay is open, so the page underneath never drifts.
  useEffect(() => {
    if (!overlay) return;
    const root = document.documentElement;
    engine.current?.lenis?.stop();
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
      engine.current?.lenis?.start();
    };
  }, [overlay]);

  const travel = useCallback((id: string) => {
    actions.setOverlay(null);
    const el = document.getElementById(id);
    if (!el) return;
    // Next frame: the overlay's scroll lock has been released.
    requestAnimationFrame(() => {
      const lenis = engine.current?.lenis;
      // Content can grow above the target during or just after the flight (simulations mount as they
      // near the viewport). Until the visitor scrolls again, or for 3s after arriving, keep the
      // destination pinned: loading content never moves where someone asked to go.
      let arrived = false;
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const snap = () => {
        if (Math.abs(el.getBoundingClientRect().top - margin + TOP_OFFSET) <= 4) return;
        if (lenis) lenis.scrollTo(el, { offset: TOP_OFFSET, immediate: true, force: true });
        else el.scrollIntoView({ block: "start" });
      };
      const ro = new ResizeObserver(() => arrived && snap());
      const stop = () => {
        ro.disconnect();
        removeEventListener("wheel", stop);
        removeEventListener("touchstart", stop);
        removeEventListener("keydown", stop);
      };
      ro.observe(document.body);
      addEventListener("wheel", stop, { passive: true });
      addEventListener("touchstart", stop, { passive: true });
      addEventListener("keydown", stop);
      const arrive = () => {
        arrived = true;
        snap();
        window.setTimeout(stop, 3000);
      };
      if (lenis)
        lenis.scrollTo(el, {
          offset: TOP_OFFSET,
          duration: 1.2,
          easing: inOut,
          onComplete: arrive,
        });
      else {
        el.scrollIntoView({ block: "start" });
        arrive();
      }
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    });
  }, []);

  // ── Requests made before this chunk loaded (top-bar buttons, the first key press) ──────────────
  const onKeyRef = useRef<
    (k: { key: string; meta: boolean; target: EventTarget | null; prevent: () => void }) => void
  >(() => {});

  // ── Keyboard (brief §9.2): M map · ⌘K palette · Esc settings/close · R resume · Konami ─────────
  const konami = useRef(0);
  useEffect(() => {
    onKeyRef.current = ({ key, meta, target, prevent }) => {
      const k = key.toLowerCase();
      if (meta && k === "k") {
        prevent();
        open(overlay === "palette" ? null : "palette");
        return;
      }
      if (k === "escape") {
        if (overlay) close();
        else if (!typing(target)) open("settings");
        return;
      }
      if (typing(target)) return;
      konami.current = k === KONAMI[konami.current] ? konami.current + 1 : k === KONAMI[0] ? 1 : 0;
      if (konami.current === KONAMI.length) {
        konami.current = 0;
        unlock("old-school");
        // The Konami reward: Photo Mode, where the world can run it (brief §4).
        if (
          matchMedia("(pointer: fine)").matches &&
          document.documentElement.dataset.world === "live"
        )
          setPhoto(true);
      }
      if (meta || overlay === "palette" || overlay === "settings") return;
      if (k === "m") open(overlay === "map" ? null : "map");
      else if (k === "r" && !overlay) travel("loadout");
    };
  }, [overlay, open, close, travel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.repeat) return;
      onKeyRef.current({
        key: e.key,
        meta: e.metaKey || e.ctrlKey,
        target: e.target,
        prevent: () => e.preventDefault(),
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Claimed after the key handler exists, so a replayed first key is handled.
  useEffect(() => {
    const claim = () => {
      const o = claimPending();
      if (o) open(o);
    };
    claim();
    const k = claimKey();
    if (k) onKeyRef.current({ ...k, prevent: () => {} });
    window.addEventListener("waypoint:open", claim);
    return () => window.removeEventListener("waypoint:open", claim);
  }, [open]);

  // ── Visited waypoints, First Steps, Completionist ─────────────────────────────────────────────
  useEffect(() => {
    const els = data.waypoints
      .map((w) => document.getElementById(w.id))
      .filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = e.target.id;
          setCurrent(id);
          visit(id);
          // Veil strength and the poster fallback follow the current waypoint (D-041).
          document.documentElement.dataset.at = id;
          const biome = shots[id]?.biome;
          if (biome) document.documentElement.dataset.biome = biome;
          if (id !== data.waypoints[0]?.id) unlock("first-steps");
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [data.waypoints]);

  const explored = data.waypoints.filter((w) => visited.includes(w.id)).length;
  useEffect(() => {
    if (explored && explored === data.waypoints.length) unlock("completionist");
  }, [explored, data.waypoints.length]);

  // ── Session summary in the credits: YOU EXPLORED n/N WAYPOINTS IN mm:ss (brief §10.11) ─────────
  useEffect(() => {
    const el = document.querySelector<HTMLElement>("[data-session]");
    const last = data.waypoints[data.waypoints.length - 1]?.id;
    if (!el || current !== last) return;
    const s = Math.floor((Date.now() - sessionStart()) / 1000);
    const time = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    el.textContent = (el.dataset.session ?? "")
      .replace("{n}", String(explored))
      .replace("{total}", String(data.waypoints.length))
      .replace("{time}", time);
    el.hidden = false;
  }, [current, explored, data.waypoints]);

  // ── Real-time theme follows IST while the page is open ─────────────────────────────────────────
  useEffect(() => {
    const id = window.setInterval(() => {
      if (readMode() === "realtime" && document.documentElement.dataset.theme !== istTheme())
        setThemeMode("realtime");
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  // ── First visit: a quiet toast listing the shortcuts (keyboard users only) ─────────────────────
  useEffect(() => {
    if (!fine) return;
    let seen = true;
    try {
      seen = !!localStorage.getItem("waypoint:hinted");
    } catch {}
    if (seen) return;
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem("waypoint:hinted", "1");
      } catch {}
      actions.pushToast({ kind: "info", ...overlays.controlsHint });
    }, 2600);
    return () => clearTimeout(id);
  }, [fine]);

  const home = typeof location !== "undefined" && location.pathname === "/";
  const ids = useMemo(() => data.waypoints.map((w) => w.id), [data.waypoints]);

  // Hovering a Character card lights its sigil stone in the world.
  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-attunement]"));
    const send = (id: string | null) =>
      dispatchEvent(new CustomEvent("waypoint:attune", { detail: id }));
    const on = (e: Event) => send((e.currentTarget as HTMLElement).dataset.attunement ?? null);
    const off = () => send(null);
    cards.forEach((c) => {
      c.addEventListener("pointerenter", on);
      c.addEventListener("focusin", on);
      c.addEventListener("pointerleave", off);
      c.addEventListener("focusout", off);
    });
    return () =>
      cards.forEach((c) => {
        c.removeEventListener("pointerenter", on);
        c.removeEventListener("focusin", on);
        c.removeEventListener("pointerleave", off);
        c.removeEventListener("focusout", off);
      });
  }, []);

  return (
    <MotionScope>
      {home && <WorldMount ids={ids} reduced={reduced} />}
      <SimMounts />
      <Modes blocked={!!overlay} fine={fine} />
      {fine && !reduced && <Cursor />}
      <AnimatePresence>
        {overlay === "map" && (
          <MapOverlay
            key="map"
            waypoints={data.waypoints}
            visited={visited}
            current={current}
            onTravel={travel}
            onClose={close}
          />
        )}
        {overlay === "settings" && (
          <SettingsOverlay key="settings" waypoints={data.waypoints} onClose={close} />
        )}
        {overlay === "palette" && (
          <CommandPalette
            key="palette"
            data={data}
            onClose={close}
            onTravel={travel}
            onOpen={open}
          />
        )}
      </AnimatePresence>
    </MotionScope>
  );
}
