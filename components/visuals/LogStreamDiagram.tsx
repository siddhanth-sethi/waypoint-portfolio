// LogStreamDiagram — the real LogStream architecture as a static schematic (the playable simulation
// replaces it in Phase 5). Colours: mint = accepted flow, violet = rejected/failed, ice = batches.

const node = "fill-[var(--bg-elev)] stroke-[var(--line-strong)]";

type Box = {
  id: string;
  x: number;
  y: number;
  w: number;
  label: string;
  sub?: string;
  tone?: "fail";
};

const boxes: Box[] = [
  { id: "clients", x: 20, y: 150, w: 110, label: "Clients", sub: "batched writes" },
  { id: "api", x: 165, y: 130, w: 170, label: "Fastify API", sub: "JWT | API key · rate limit" },
  { id: "queue", x: 360, y: 150, w: 120, label: "Redis list", sub: "LPUSH / BRPOP" },
  { id: "worker", x: 520, y: 150, w: 110, label: "Worker", sub: "batch · backoff" },
  { id: "ch", x: 670, y: 150, w: 120, label: "ClickHouse", sub: "persisted" },
  { id: "dlq", x: 520, y: 270, w: 130, label: "DLQ", sub: "retries exhausted", tone: "fail" },
  { id: "pubsub", x: 360, y: 40, w: 120, label: "Redis Pub/Sub" },
  { id: "ws", x: 520, y: 40, w: 110, label: "WebSocket" },
  { id: "dash", x: 670, y: 40, w: 120, label: "Dashboard", sub: "live throughput" },
];

const H = 52;
const mid = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + H / 2 });
const get = (id: string) => boxes.find((b) => b.id === id)!;

function Wire({
  p,
  from,
  to,
  tone = "ok",
  dashed,
}: {
  p: string;
  from: string;
  to: string;
  tone?: "ok" | "fail" | "batch";
  dashed?: boolean;
}) {
  const a = get(from);
  const b = get(to);
  const stroke =
    tone === "fail" ? "var(--accent-2)" : tone === "batch" ? "var(--accent-3)" : "var(--accent)";
  let d: string;
  if (a.y === b.y) d = `M${a.x + a.w} ${a.y + H / 2} H${b.x}`;
  else if (a.x === b.x)
    d = `M${a.x + a.w / 2} ${a.y + (b.y > a.y ? H : 0)} V${b.y + (b.y > a.y ? 0 : H)}`;
  else d = `M${mid(a).x} ${a.y} V${b.y + H / 2} H${b.x}`;
  return (
    <path
      d={d}
      stroke={stroke}
      strokeWidth="1.25"
      fill="none"
      strokeDasharray={dashed ? "4 4" : undefined}
      markerEnd={`url(#${p}arrow-${tone})`}
    />
  );
}

/** `idPrefix` keeps SVG ids unique when the diagram renders more than once on a page. */
export function LogStreamDiagram({ idPrefix = "ls-" }: { idPrefix?: string }) {
  const p = idPrefix;
  return (
    <figure className="flex h-full flex-col">
      {/* Legible size is kept on phones: the schematic scrolls sideways instead of shrinking. */}
      <div
        tabIndex={0}
        role="region"
        aria-label="LogStream architecture diagram (scrolls horizontally on small screens)"
        className="-mx-1 overflow-x-auto px-1 pb-2"
      >
        <svg
          viewBox="0 0 810 350"
          className="w-full min-w-[620px]"
          role="img"
          aria-labelledby={`${p}title ${p}desc`}
        >
          <title id={`${p}title`}>LogStream architecture</title>
          <desc id={`${p}desc`}>
            Clients send batched logs to a Fastify API that authenticates and rate-limits them, then
            queues them in a Redis list. A worker drains the list in batches into ClickHouse,
            retrying with exponential backoff and moving failed batches to a dead-letter queue. New
            logs also fan out through Redis Pub/Sub and WebSocket to a live dashboard.
          </desc>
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
                <path
                  d="M0 0 8 4 0 8Z"
                  fill={
                    t === "fail"
                      ? "var(--accent-2)"
                      : t === "batch"
                        ? "var(--accent-3)"
                        : "var(--accent)"
                  }
                />
              </marker>
            ))}
          </defs>
          <Wire p={p} from="clients" to="api" />
          <Wire p={p} from="api" to="queue" />
          <Wire p={p} from="queue" to="worker" tone="batch" />
          <Wire p={p} from="worker" to="ch" tone="batch" />
          <Wire p={p} from="worker" to="dlq" tone="fail" dashed />
          <Wire p={p} from="api" to="pubsub" />
          <Wire p={p} from="pubsub" to="ws" />
          <Wire p={p} from="ws" to="dash" />
          {boxes.map((b) => (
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
        <span>
          <span className="text-accent">━</span> accepted
        </span>
        <span>
          <span className="text-accent-3">━</span> batches
        </span>
        <span>
          <span className="text-accent-2">┅</span> failed → DLQ
        </span>
      </figcaption>
    </figure>
  );
}
