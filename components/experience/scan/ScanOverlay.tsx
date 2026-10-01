// ScanOverlay — inspired by an AR scanner in games, but drawn in the HUD's own language: a radial wave from
// the pointer, [ ] brackets on every registered component in view, leader lines to glass annotation cards,
// and a live perf readout (brief §9.4). The page inspects itself: names, stacks and data sources come from
// content/scanRegistry.ts; numbers are measured live. Loaded on first scan.
"use client";

import { useEffect, useState } from "react";
import { overlays } from "@/content/overlays";
import { scanRegistry } from "@/content/scanRegistry";
import { getScan } from "@/lib/scan";
import { vitals } from "@/lib/vitals";

type Note = { key: string; rect: DOMRect; card: { x: number; y: number }; data?: string };
type Stats = { fps: number; calls: number; triangles: number; tier: string };

const CARD_W = 260;
const t = overlays.scan;

function ago(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return m < 60 ? `${m}m ago` : `${Math.round(m / 60)}h ago`;
}

/** Fills {live} / {synced} from the Ranked section's real sync result. */
function fillData(template?: string) {
  if (!template) return undefined;
  const el = document.querySelector<HTMLElement>("[data-stats]");
  return template
    .replace("{live}", el?.dataset.stats === "live" ? t.live : t.cached)
    .replace("{synced}", el?.dataset.synced ? ago(el.dataset.synced) : "—");
}

function layout(): Note[] {
  const vw = innerWidth;
  const vh = innerHeight;
  const narrow = vw < 768;
  const found = Array.from(document.querySelectorAll<HTMLElement>("[data-scan]"))
    .map((el) => ({ el, key: el.dataset.scan!, rect: el.getBoundingClientRect() }))
    .filter(
      ({ key, rect, el }) =>
        scanRegistry[key] &&
        el.offsetParent !== null &&
        rect.width > 40 &&
        rect.bottom > 90 &&
        rect.top < vh - 70,
    )
    .map((n) => ({
      ...n,
      area: (Math.min(n.rect.bottom, vh) - Math.max(n.rect.top, 0)) * n.rect.width,
    }))
    .sort((a, b) => b.area - a.area)
    .slice(0, narrow ? 2 : 5)
    .sort((a, b) => a.rect.top - b.rect.top);

  let floor = 96;
  return found.map(({ key, rect }) => {
    const w = Math.min(CARD_W, vw - 32);
    // Beside the element when there is room (right, then left), so the card never hides what it describes.
    const right = rect.right + 28;
    const left = rect.left - w - 28;
    const x = narrow
      ? 16
      : right + w <= vw - 24
        ? right
        : left >= 24
          ? left
          : Math.min(vw - w - 24, Math.max(rect.right - w - 16, rect.left + 16));
    const y = Math.max(floor, Math.min(vh - 170, Math.max(rect.top + 16, 96)));
    floor = y + 132;
    return { key, rect, card: { x, y }, data: fillData(scanRegistry[key].data) };
  });
}

function readStats(): Stats | null {
  const w = window as unknown as { __waypoint?: { world?: { stats(): Stats } } };
  return document.documentElement.dataset.world === "live"
    ? (w.__waypoint?.world?.stats() ?? null)
    : null;
}

export default function ScanOverlay() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [perf, setPerf] = useState({
    fps: 0,
    heap: null as number | null,
    stats: null as Stats | null,
    v: { ...vitals },
  });
  const [origin] = useState(getScan);

  useEffect(() => {
    let raf = 0;
    let frames = 0;
    let t0 = performance.now();
    let lastLayout = 0;
    let lastSig = "";
    const tick = (now: number) => {
      frames++;
      if (now - lastLayout > 120) {
        lastLayout = now;
        const next = layout();
        // Re-render only when something actually moved (scrolling, resizing), not every tick.
        const sig = next
          .map((n) => `${n.key}:${n.rect.top | 0}:${n.rect.left | 0}:${n.rect.height | 0}`)
          .join();
        if (sig !== lastSig) {
          lastSig = sig;
          setNotes(next);
        }
      }
      if (now - t0 > 500) {
        const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
        setPerf({
          fps: Math.round((frames * 1000) / (now - t0)),
          heap: mem ? mem.usedJSHeapSize / 1048576 : null,
          stats: readStats(),
          v: { ...vitals },
        });
        frames = 0;
        t0 = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const h = t.hud;
  const s = perf.stats;
  // [label, value, shown on phones]
  const rows: [string, string, boolean][] = [
    [h.fps, String(s?.fps || perf.fps), true],
    [h.calls, s ? String(s.calls) : h.na, false],
    [h.tris, s ? s.triangles.toLocaleString("en-US") : h.na, false],
    [h.heap, perf.heap ? `${perf.heap.toFixed(1)} MB` : h.na, false],
    [h.lcp, perf.v.lcp ? `${(perf.v.lcp / 1000).toFixed(2)} s` : h.na, true],
    [h.cls, perf.v.cls !== undefined ? perf.v.cls.toFixed(3) : h.na, true],
    [h.inp, perf.v.inp ? `${Math.round(perf.v.inp)} ms` : h.na, false],
    [h.tier, s ? s.tier : document.documentElement.dataset.world === "off" ? h.off : h.na, true],
  ];

  return (
    <div className="scan-overlay" aria-hidden="true">
      <div className="scan-wave" style={{ left: origin.x, top: origin.y }} />
      <svg className="scan-lines">
        {notes.map((n) => (
          <path
            key={n.key}
            d={
              n.card.x < n.rect.left
                ? `M${n.rect.left + 6} ${Math.max(n.rect.top, 90) + 6} L${n.card.x + Math.min(CARD_W, innerWidth - 32)} ${n.card.y + 12}`
                : `M${n.rect.right - 6} ${Math.max(n.rect.top, 90) + 6} L${n.card.x} ${n.card.y + 12}`
            }
            stroke="var(--accent-3)"
            strokeWidth="1"
            fill="none"
            strokeDasharray="3 4"
          />
        ))}
      </svg>
      {notes.map((n) => {
        const e = scanRegistry[n.key];
        const top = Math.max(n.rect.top, 88);
        const bottom = Math.min(n.rect.bottom, innerHeight - 56);
        return (
          <div key={n.key}>
            <div
              className="scan-box"
              style={{
                left: n.rect.left - 6,
                top: top - 6,
                width: n.rect.width + 12,
                height: bottom - top + 12,
              }}
            >
              <i />
              <i />
              <i />
              <i />
            </div>
            <div
              className="scan-card chamfer"
              style={{ left: n.card.x, top: n.card.y, width: Math.min(CARD_W, innerWidth - 32) }}
            >
              <span className="chamfer-bg overlay-glass" />
              <p className="type-label text-text">{e.name}</p>
              <p className="text-text-muted mt-1 text-[13px] leading-snug">{e.purpose}</p>
              <p className="text-accent-3 mt-1.5 font-mono text-[11px] leading-snug">{e.stack}</p>
              {n.data && (
                <p className="text-accent mt-1 font-mono text-[11px] leading-snug">{n.data}</p>
              )}
            </div>
          </div>
        );
      })}
      <dl className="scan-perf chamfer type-label">
        <span className="chamfer-bg overlay-glass" />
        <dt className="text-text col-span-2 mb-1">{h.title}</dt>
        {rows.map(([k, v, phone]) => (
          <div key={k} className={phone ? "contents" : "scan-perf-extra contents"}>
            <dt className="text-text-muted">{k}</dt>
            <dd className="text-text text-right tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
