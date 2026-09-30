// MapOverlay — Waypoint Map & Fast Travel (brief §9.5): a stylized, procedural top-down map with contour
// lines. Visited waypoints are lit, unvisited hollow; EXPLORED n/N; choosing one closes the map and flies
// there. On mobile this is the main navigation.
"use client";

import { overlays } from "@/content/overlays";
import type { WaypointNav } from "../types";
import { Overlay, OverlayHead } from "./Overlay";

// Deterministic contour rings: wobbly closed curves around three "peaks".
function contour(cx: number, cy: number, r: number, seed: number) {
  const pts = 48;
  let d = "";
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const k = 1 + 0.12 * Math.sin(a * 3 + seed) + 0.06 * Math.sin(a * 5 + seed * 2.1);
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * r * k * 1.35).toFixed(1)} ${(cy + Math.sin(a) * r * k).toFixed(1)}`;
  }
  return d + "Z";
}

const t = overlays.map;
const pad = (n: number) => String(n).padStart(3, "0");

const peaks = [
  { x: 300, y: 260, rings: 7, seed: 1.3 },
  { x: 700, y: 360, rings: 6, seed: 2.7 },
  { x: 520, y: 140, rings: 4, seed: 4.1 },
];

/** Waypoints sit along a gentle S-curve route across the island. */
function place(i: number, n: number) {
  const t = n <= 1 ? 0.5 : i / (n - 1);
  return { x: 90 + t * 820, y: 250 + Math.sin(t * Math.PI * 1.6 + 0.4) * 150 };
}

/** Lit = visited, hollow = not yet; an ice ring marks where you are. */
function Glyph({
  seen,
  here,
  className = "",
}: {
  seen: boolean;
  here: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`block size-3 rotate-45 border transition-colors ${
        seen ? "bg-accent border-accent" : "border-text-muted bg-bg group-hover:border-text"
      } ${here ? "ring-accent-3 ring-2 ring-offset-2 ring-offset-transparent" : ""} ${className}`}
    />
  );
}

type Props = {
  waypoints: WaypointNav[];
  visited: string[];
  current: string | null;
  onTravel: (id: string) => void;
  onClose: () => void;
};

export function MapOverlay({ waypoints, visited, current, onTravel, onClose }: Props) {
  const pos = waypoints.map((_, i) => place(i, waypoints.length));
  const route = pos.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
  const explored = waypoints.filter((w) => visited.includes(w.id)).length;
  const state = (id: string) => ({ seen: visited.includes(id), here: id === current });
  const label = (w: WaypointNav, s: { seen: boolean; here: boolean }) =>
    `${w.label}, ${pad(w.index)}${s.seen ? `, ${t.visited}` : ""}${s.here ? `, ${t.here}` : ""}`;

  return (
    <Overlay title={t.title} onClose={onClose} size="full" labelledBy="map-title">
      <div className="flex h-full flex-col">
        <OverlayHead id="map-title" label={t.title} onClose={onClose}>
          <span aria-live="polite">
            {t.explored} {explored}/{waypoints.length}
          </span>
        </OverlayHead>
        {/* Wide screens: the contour map. */}
        <div className="relative hidden min-h-0 flex-1 overflow-auto md:flex md:items-center">
          <div className="relative mx-auto aspect-[1000/520] w-full max-w-6xl">
            <svg
              viewBox="0 0 1000 520"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {peaks.flatMap((pk) =>
                Array.from({ length: pk.rings }, (_, r) => (
                  <path
                    key={`${pk.x}-${r}`}
                    d={contour(pk.x, pk.y, 22 + r * 26, pk.seed + r * 0.35)}
                    fill="none"
                    stroke="var(--line-strong)"
                    strokeWidth={r % 3 === 0 ? 1 : 0.6}
                  />
                )),
              )}
              <path
                d={route}
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="1"
                strokeDasharray="2 6"
              />
            </svg>
            <ol className="absolute inset-0">
              {waypoints.map((w, i) => {
                const p = pos[i];
                const s = state(w.id);
                return (
                  <li
                    key={w.id}
                    className="absolute"
                    style={{ left: `${p.x / 10}%`, top: `${(p.y / 520) * 100}%` }}
                  >
                    <button
                      type="button"
                      onClick={() => onTravel(w.id)}
                      className="group -translate-x-1/2 -translate-y-1/2 cursor-pointer p-3 text-left"
                      aria-label={label(w, s)}
                    >
                      <Glyph {...s} className="mx-auto" />
                      <span className="type-label text-text-muted group-hover:text-text group-focus-visible:text-text absolute top-full left-1/2 mt-1 -translate-x-1/2 text-center whitespace-nowrap">
                        {pad(w.index)}
                        <br />
                        <span className={s.seen ? "text-text" : ""}>{w.label}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Phones: the same route, drawn as a vertical trail. This is the main navigation here. */}
        <ol className="relative min-h-0 flex-1 overflow-y-auto px-5 py-4 md:hidden">
          <span
            aria-hidden="true"
            className="absolute top-11 bottom-11 left-[calc(1.25rem+22px)] w-px border-l border-dashed border-(--text-muted) opacity-50"
          />
          {waypoints.map((w) => {
            const s = state(w.id);
            return (
              <li key={w.id}>
                <button
                  type="button"
                  onClick={() => onTravel(w.id)}
                  aria-label={label(w, s)}
                  className="group relative flex min-h-14 w-full cursor-pointer items-center gap-5 text-left"
                >
                  <span className="bg-bg-elev grid size-11 shrink-0 place-items-center">
                    <Glyph {...s} />
                  </span>
                  <span className="type-label text-text-muted w-8">{pad(w.index)}</span>
                  <span
                    className={`type-label group-hover:text-text ${s.seen ? "text-text" : "text-text-muted"}`}
                  >
                    {w.label}
                  </span>
                  {s.here && (
                    <span className="type-label text-accent-3 ml-auto" aria-hidden="true">
                      {t.here}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="type-label text-text-muted border-line border-t px-5 py-3">
          {t.footer}
          <span className="hidden lg:inline"> · {t.footerKey}</span>
        </p>
      </div>
    </Overlay>
  );
}
