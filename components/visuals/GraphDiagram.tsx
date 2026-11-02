// GraphDiagram — GraphSTL's example graph as a small constellation with the Dijkstra path lit, next to
// the C++ that produces it. The path is computed by lib/graph/dijkstra.ts (unit-tested), not drawn by hand.
import { graphstlDemo } from "@/content/projects";
import { dijkstra } from "@/lib/graph/dijkstra";

const pos: Record<string, [number, number]> = {
  A: [40, 120],
  B: [150, 40],
  C: [150, 200],
  D: [280, 110],
  E: [280, 250],
  F: [390, 170],
};

/** `idPrefix` keeps SVG ids unique when the diagram renders more than once on a page. */
export function GraphDiagram({ idPrefix = "gs-" }: { idPrefix?: string }) {
  const p = idPrefix;
  const { nodes, edges, code } = graphstlDemo;
  const { path } = dijkstra(nodes, edges, "A", "F");
  const onPath = (a: string, b: string) => path.some((n, i) => n === a && path[i + 1] === b);

  return (
    <figure className="grid h-full gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-center">
      <svg
        viewBox="0 0 430 290"
        className="w-full"
        role="img"
        aria-labelledby={`${p}title ${p}desc`}
      >
        <title id={`${p}title`}>GraphSTL example graph</title>
        <desc id={`${p}desc`}>
          A directed weighted graph of six nodes, A to F. Dijkstra from A to F follows{" "}
          {path.join(", ")}.
        </desc>
        <defs>
          <marker
            id={`${p}arrow`}
            viewBox="0 0 8 8"
            refX="15"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0 0 8 4 0 8Z" fill="var(--text-muted)" />
          </marker>
          <marker
            id={`${p}arrow-on`}
            viewBox="0 0 8 8"
            refX="15"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0 0 8 4 0 8Z" fill="var(--accent)" />
          </marker>
        </defs>
        {edges.map(([a, b, w]) => {
          const [x1, y1] = pos[a];
          const [x2, y2] = pos[b];
          const on = onPath(a, b);
          return (
            <g key={a + b}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={on ? "var(--accent)" : "var(--line-strong)"}
                strokeWidth={on ? 1.75 : 1}
                markerEnd={`url(#${p}${on ? "arrow-on" : "arrow"})`}
              />
              <text
                x={(x1 + x2) / 2 + 6}
                y={(y1 + y2) / 2 - 6}
                className={on ? "fill-[var(--accent)]" : "fill-[var(--text-muted)]"}
                style={{ font: "10px var(--font-geist-mono)" }}
              >
                {w}
              </text>
            </g>
          );
        })}
        {nodes.map((n) => {
          const [x, y] = pos[n];
          const on = path.includes(n);
          return (
            <g key={n}>
              <circle
                cx={x}
                cy={y}
                r="11"
                fill="var(--bg-elev)"
                stroke={on ? "var(--accent)" : "var(--text-muted)"}
                strokeWidth="1.25"
              />
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                className="fill-[var(--text)]"
                style={{ font: "600 11px var(--font-geist-mono)" }}
              >
                {n}
              </text>
            </g>
          );
        })}
      </svg>
      <pre
        tabIndex={0}
        className="border-line bg-bg overflow-x-auto border p-4 text-[12px] leading-relaxed"
        aria-label="GraphSTL usage in C++"
      >
        <code className="font-mono">
          {code.map((line, i) => (
            <span
              key={i}
              className={`block ${line.startsWith("//") || line.includes("//") ? "text-text-muted" : ""} ${line.startsWith("auto [cost") ? "text-accent" : ""}`}
            >
              {line || " "}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
