// ArchDiagram — inspired by Eric Cole's 1px structural drawings: a project's real architecture as a static
// schematic, drawn from content (content/projects.ts). Colours: mint = per-request flow, violet = failed,
// ice = batches / build.
import type { z } from "zod";
import type { diagram as diagramSchema } from "@/content/schema";

type Diagram = z.infer<typeof diagramSchema>;
type Box = Diagram["boxes"][number];
type Tone = "ok" | "fail" | "batch";

const node = "fill-[var(--bg-elev)] stroke-[var(--line-strong)]";
const H = 52;
const color = (t: Tone) =>
  t === "fail" ? "var(--accent-2)" : t === "batch" ? "var(--accent-3)" : "var(--accent)";

/** An orthogonal route from a to b, plus where its label sits. */
function route(a: Box, b: Box) {
  if (a.y === b.y) {
    const [x1, x2] = b.x > a.x ? [a.x + a.w, b.x] : [a.x, b.x + b.w];
    const y = a.y + H / 2;
    return { d: `M${x1} ${y} H${x2}`, lx: (x1 + x2) / 2, ly: y - 7, anchor: "middle" as const };
  }
  const down = b.y > a.y;
  const x = a.x + a.w / 2;
  const y1 = down ? a.y + H : a.y;
  if (a.x === b.x) {
    const y2 = down ? b.y : b.y + H;
    return { d: `M${x} ${y1} V${y2}`, lx: x + 7, ly: (y1 + y2) / 2 + 4, anchor: "start" as const };
  }
  const y2 = b.y + H / 2;
  const x2 = b.x > a.x ? b.x : b.x + b.w;
  return { d: `M${x} ${y1} V${y2} H${x2}`, lx: x + 7, ly: (y1 + y2) / 2, anchor: "start" as const };
}

/** `idPrefix` keeps SVG ids unique when the diagram renders more than once on a page. */
export function ArchDiagram({
  diagram,
  idPrefix = "ad-",
  label = `${diagram.title} diagram`,
}: {
  diagram: Diagram;
  idPrefix?: string;
  /** Accessible name of the scroll region; must differ when a page shows the diagram twice. */
  label?: string;
}) {
  const p = idPrefix;
  const get = (id: string) => diagram.boxes.find((b) => b.id === id)!;
  return (
    <figure className="flex h-full flex-col">
      {/* Legible size is kept on phones: the schematic scrolls sideways instead of shrinking. */}
      <div
        tabIndex={0}
        role="region"
        aria-label={`${label} (scrolls horizontally on small screens)`}
        className="-mx-1 overflow-x-auto px-1 pb-2"
      >
        <svg
          viewBox={`0 0 810 ${diagram.height}`}
          className="w-full min-w-[620px]"
          role="img"
          aria-labelledby={`${p}title ${p}desc`}
        >
          <title id={`${p}title`}>{diagram.title}</title>
          <desc id={`${p}desc`}>{diagram.description}</desc>
          <defs>
            {(["ok", "fail", "batch"] as const).map((t) => (
              <marker
                key={t}
                id={`${p}arrow-${t}`}
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M0 0 8 4 0 8Z" fill={color(t)} />
              </marker>
            ))}
          </defs>
          {diagram.wires.map((w) => {
            const tone = w.tone ?? "ok";
            const r = route(get(w.from), get(w.to));
            return (
              <g key={`${w.from}-${w.to}`}>
                <path
                  d={r.d}
                  stroke={color(tone)}
                  strokeWidth="1.25"
                  fill="none"
                  strokeDasharray={w.dashed ? "4 4" : undefined}
                  markerEnd={`url(#${p}arrow-${tone})`}
                />
                {w.label && (
                  <text
                    x={r.lx}
                    y={r.ly}
                    textAnchor={r.anchor}
                    className="fill-[var(--text-muted)]"
                    style={{ font: "9px var(--font-geist-mono)", letterSpacing: "0.06em" }}
                  >
                    {w.label}
                  </text>
                )}
              </g>
            );
          })}
          {diagram.boxes.map((b) => (
            <g key={b.id}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={H}
                className={node}
                strokeWidth="1"
                style={b.tone === "fail" ? { stroke: "var(--accent-2)" } : undefined}
              />
              <text
                x={b.x + 10}
                y={b.y + 21}
                className="fill-[var(--text)]"
                style={{ font: "500 11px var(--font-geist-mono)", letterSpacing: "0.06em" }}
              >
                {b.label.toUpperCase()}
              </text>
              {b.sub && (
                <text
                  x={b.x + 10}
                  y={b.y + 38}
                  className="fill-[var(--text-muted)]"
                  style={{ font: "10px var(--font-geist-mono)" }}
                >
                  {b.sub}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="type-label text-text-muted mt-4 flex flex-wrap gap-x-5 gap-y-1">
        {diagram.legend.map((l) => (
          <span key={l.text}>
            <span style={{ color: color(l.tone) }}>{l.tone === "fail" ? "┅" : "━"}</span> {l.text}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
