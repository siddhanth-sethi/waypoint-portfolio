// LeaderLine — inspired by IGLOO's thin callouts from HUD labels to 3D objects; 1px line with + terminals.
import type { ReactNode } from "react";

type Point = readonly [number, number];

type Props = {
  /** Polyline in px, relative to the positioned parent. The label sits at the first point. */
  points: readonly Point[];
  label?: ReactNode;
  /** Which side of the first point the label sits on. */
  labelAlign?: "left" | "right";
  className?: string;
};

export function LeaderLine({ points, label, labelAlign = "left", className = "" }: Props) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs) - 6;
  const minY = Math.min(...ys) - 6;
  const w = Math.max(...xs) - minX + 6;
  const h = Math.max(...ys) - minY + 6;
  const rel = points.map(([x, y]) => [x - minX, y - minY] as const);
  const d = rel.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  const len = rel.reduce(
    (acc, p, i) => (i ? acc + Math.hypot(p[0] - rel[i - 1][0], p[1] - rel[i - 1][1]) : 0),
    0,
  );
  const [ex, ey] = rel[rel.length - 1];
  const [sx, sy] = points[0];

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      <svg
        className="text-text-muted absolute overflow-visible"
        style={{ left: minX, top: minY }}
        width={w}
        height={h}
      >
        <path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          strokeDasharray={len}
          strokeDashoffset={len}
          className="leader-draw"
        />
        <path
          d={`M${ex - 4} ${ey}H${ex + 4}M${ex} ${ey - 4}V${ey + 4}`}
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>
      {label && (
        <div
          className="type-label text-text absolute pb-1.5 whitespace-nowrap"
          style={{
            left: sx,
            top: sy,
            transform: `translate(${labelAlign === "left" ? "-100%" : "0"}, -100%)`,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
}
