// Charts — small, exact renderings of API data: difficulty arcs (not bars), rating sparkline, heatmap.
// Mint intensity ramp for the heatmap; no red anywhere (Hard Rule 1).

export function SolvedArcs({
  solved,
  available,
}: {
  solved: { easy: number; medium: number; hard: number };
  available: { easy: number; medium: number; hard: number };
}) {
  const rows = [
    { k: "Easy", n: solved.easy, of: available.easy, c: "var(--accent)", r: 44 },
    { k: "Medium", n: solved.medium, of: available.medium, c: "var(--accent-3)", r: 34 },
    { k: "Hard", n: solved.hard, of: available.hard, c: "var(--accent-2)", r: 24 },
  ];
  return (
    <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
      <svg viewBox="0 0 100 100" className="size-24 shrink-0 -rotate-90" aria-hidden="true">
        {rows.map((row) => {
          const len = 2 * Math.PI * row.r;
          return (
            <g key={row.k}>
              <circle cx="50" cy="50" r={row.r} fill="none" stroke="var(--line)" strokeWidth="5" />
              <circle
                cx="50"
                cy="50"
                r={row.r}
                fill="none"
                stroke={row.c}
                strokeWidth="5"
                strokeDasharray={`${(row.n / row.of) * len} ${len}`}
              />
            </g>
          );
        })}
      </svg>
      <dl className="type-label space-y-1.5">
        {rows.map((row) => (
          <div key={row.k} className="flex gap-3">
            <dt
              className="w-20"
              style={{ color: row.c === "var(--accent)" ? undefined : undefined }}
            >
              <span
                aria-hidden="true"
                className="mr-1.5 inline-block size-1.5"
                style={{ background: row.c }}
              />
              {row.k}
            </dt>
            <dd className="text-text tabular-nums">
              {row.n}
              <span className="text-text-muted"> / {row.of}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Sparkline({ points, label }: { points: number[]; label: string }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const w = 240;
  const h = 56;
  const xy = points.map((p, i) => [
    (i / (points.length - 1)) * w,
    h - 4 - ((p - min) / (max - min || 1)) * (h - 8),
  ]);
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const [lx, ly] = xy[xy.length - 1];
  return (
    <figure>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-14 w-full"
        preserveAspectRatio="none"
        role="img"
        aria-label={label}
      >
        <path
          d={d}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <circle cx={lx} cy={ly} r="2.5" fill="var(--accent)" />
      </svg>
      <figcaption className="type-label text-text-muted mt-1 flex justify-between">
        <span>{min}</span>
        <span>{points.length} rated contests</span>
        <span>{max}</span>
      </figcaption>
    </figure>
  );
}

const levelFill = [
  "var(--line)",
  "color-mix(in oklab, var(--accent) 30%, transparent)",
  "color-mix(in oklab, var(--accent) 55%, transparent)",
  "color-mix(in oklab, var(--accent) 80%, transparent)",
  "var(--accent)",
];

export function Heatmap({ days, label }: { days: [string, number][]; label: string }) {
  // Columns are weeks starting Sunday, like GitHub's own calendar.
  if (days.length === 0) return null;
  const first = new Date(days[0][0]).getUTCDay();
  const cells = days.map(([date, level], i) => ({
    date,
    level,
    col: Math.floor((i + first) / 7),
    row: (i + first) % 7,
  }));
  const cols = (cells.at(-1)?.col ?? 0) + 1;
  const s = 11;
  return (
    <svg viewBox={`0 0 ${cols * s} ${7 * s}`} className="w-full" role="img" aria-label={label}>
      {cells.map((c) => (
        <rect
          key={c.date}
          x={c.col * s}
          y={c.row * s}
          width={s - 2}
          height={s - 2}
          rx="1.5"
          fill={levelFill[c.level]}
        />
      ))}
    </svg>
  );
}
