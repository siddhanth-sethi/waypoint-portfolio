// logstream — the LogStream simulation's state machine (brief §10.03). Every rule mirrors LogPort's real
// code (Projects/LogPort/backend/src): batch ingest rate-limited per API key by a Redis sorted-set sliding
// window (20 requests / 10s), LPUSH onto the queue plus a Pub/Sub publish per request, a worker that
// LMPOPs up to 100 logs every 500ms and flushes at 100 or every 2s, insert retries backing off 500 → 1000
// → 2000ms then a dead-letter queue, and a dashboard socket that reconnects after a fixed 3s.
// Pure and deterministic (seeded); the canvas only draws this state.

export const REAL = {
  batchSize: 100, // WORKER_BATCH_SIZE
  pollMs: 500, // WORKER_POLL_INTERVAL_MS
  flushMs: 2000, // WORKER_FLUSH_INTERVAL_MS
  maxRetries: 3, // LogProcessor.maxFlushRetries
  retryBaseMs: 500, // 500 * 2^(attempt-1), capped at 8s
  retryCapMs: 8000,
  reconnectMs: 3000, // useWebSocket reconnectMs
  windowMs: 10_000, // createRateLimitHook('ingest-batch', 20, 10_000)
  batchLimit: 20,
  maxItems: 1000, // max logs per batch request
} as const;

export const KEYS = ["svc-a", "svc-b", "svc-c"] as const;
export type Key = (typeof KEYS)[number];

export type EdgeId =
  | `client-${Key}`
  | "api-redis"
  | "api-reject"
  | "api-pubsub"
  | "pubsub-ws"
  | "ws-dash"
  | "redis-worker"
  | "worker-ch"
  | "worker-dlq";

export type Packet = {
  id: number;
  edge: EdgeId;
  t0: number;
  dur: number;
  logs: number;
  /** ok = mint, bad = violet (rejected / failed / lost), batch = pale ice. */
  kind: "ok" | "bad" | "batch";
  key?: Key;
};

export type SimEvent = { t: number; text: string; kind: "info" | "warn" | "ok" };

export type State = {
  t: number;
  /** Target ingest, logs per second across all clients. */
  rate: number;
  abused: Key | null;
  packets: Packet[];
  nextId: number;
  nextSend: Record<Key, number>;
  windows: Record<Key, number[]>;
  queue: number;
  worker: {
    alive: boolean;
    buffer: number;
    nextPoll: number;
    nextTimer: number;
    retry: { attempt: number; until: number } | null;
    /** Seconds until the current backoff ends (for the HUD). */
    backoffMs: number;
  };
  chDown: boolean;
  ws: { connected: boolean; reconnectAt: number };
  dash: { paused: boolean; pending: number; shown: number; buckets: number[]; bucketT: number };
  totals: { accepted: number; rejected: number; rows: number; dlq: number; lost: number };
  rejectedBy: Record<Key, number>;
  events: SimEvent[];
  seed: number;
};

const TRAVEL: Record<EdgeId, number> = {
  "client-svc-a": 0.7,
  "client-svc-b": 0.7,
  "client-svc-c": 0.7,
  "api-redis": 0.55,
  "api-reject": 0.6,
  "api-pubsub": 0.45,
  "pubsub-ws": 0.45,
  "ws-dash": 0.45,
  "redis-worker": 0.45,
  "worker-ch": 0.55,
  "worker-dlq": 0.6,
};

/** Requests per second each client sends; the abused key sends 6× (well past 20 / 10s). */
const REQ_PER_SEC = 1;
const ABUSE_FACTOR = 6;

export function create(rate = 120, seed = 7): State {
  return {
    t: 0,
    rate,
    abused: null,
    packets: [],
    nextId: 1,
    nextSend: { "svc-a": 0.1, "svc-b": 0.43, "svc-c": 0.77 },
    windows: { "svc-a": [], "svc-b": [], "svc-c": [] },
    queue: 0,
    worker: { alive: true, buffer: 0, nextPoll: 0.5, nextTimer: 2, retry: null, backoffMs: 0 },
    chDown: false,
    ws: { connected: true, reconnectAt: 0 },
    dash: { paused: false, pending: 0, shown: 0, buckets: Array(30).fill(0), bucketT: 1 },
    totals: { accepted: 0, rejected: 0, rows: 0, dlq: 0, lost: 0 },
    rejectedBy: { "svc-a": 0, "svc-b": 0, "svc-c": 0 },
    events: [],
    seed,
  };
}

function rand(s: State) {
  s.seed = (s.seed * 16807) % 2147483647;
  return (s.seed - 1) / 2147483646;
}

const log = (s: State, text: string, kind: SimEvent["kind"] = "info") => {
  s.events.push({ t: s.t, text, kind });
  if (s.events.length > 40) s.events.shift();
};

const send = (s: State, edge: EdgeId, logs: number, kind: Packet["kind"], key?: Key) =>
  s.packets.push({ id: s.nextId++, edge, t0: s.t, dur: TRAVEL[edge], logs, kind, key });

/** Logs carried per request, so that 3 clients × 1 req/s ≈ the target rate. */
export const logsPerRequest = (rate: number) =>
  Math.max(1, Math.min(REAL.maxItems, Math.round(rate / (KEYS.length * REQ_PER_SEC))));

// ── Controls ───────────────────────────────────────────────────────────────────────────────────
export function setRate(s: State, rate: number) {
  s.rate = rate;
}

export function setAbuse(s: State, key: Key | null) {
  s.abused = key;
  log(
    s,
    key ? `${key} floods /api/v1/logs/batch` : "traffic back to normal",
    key ? "warn" : "info",
  );
}

export function setWorker(s: State, alive: boolean) {
  const w = s.worker;
  if (alive === w.alive) return;
  if (!alive) {
    // SIGTERM: LogProcessor.stop() flushes what is buffered before exiting.
    if (w.buffer > 0) flush(s, "shutdown");
    w.alive = false;
    w.retry = null;
    log(s, "worker stopped: queue no longer drains", "warn");
  } else {
    w.alive = true;
    w.nextPoll = s.t + REAL.pollMs / 1000;
    w.nextTimer = s.t + REAL.flushMs / 1000;
    log(s, "worker started", "ok");
  }
}

export function setClickhouse(s: State, down: boolean) {
  s.chDown = down;
  log(s, down ? "ClickHouse unreachable: inserts fail" : "ClickHouse back", down ? "warn" : "ok");
}

export function dropSocket(s: State) {
  if (!s.ws.connected) return;
  s.ws.connected = false;
  s.ws.reconnectAt = s.t + REAL.reconnectMs / 1000;
  log(s, "WebSocket dropped: reconnecting in 3s", "warn");
}

export function setPaused(s: State, paused: boolean) {
  s.dash.paused = paused;
  if (!paused && s.dash.pending) {
    s.dash.shown += s.dash.pending;
    log(s, `resumed: ${s.dash.pending} buffered logs shown`, "ok");
    s.dash.pending = 0;
  }
}

// ── Mechanics ──────────────────────────────────────────────────────────────────────────────────
/**
 * checkRateLimit: drop entries older than the window, count, then record this request. The ZADD runs in
 * the same pipeline before the decision, so rejected requests count too: a flooding key stays locked out
 * until it backs off.
 */
export function allow(s: State, key: Key): boolean {
  const win = s.windows[key];
  const start = s.t * 1000 - REAL.windowMs;
  while (win.length && win[0] <= start) win.shift();
  const count = win.length;
  win.push(s.t * 1000); // ZADD happens in the same pipeline, before the decision
  return count < REAL.batchLimit;
}

function flush(s: State, why: "batch" | "timer" | "retry" | "shutdown") {
  const w = s.worker;
  if (!w.buffer) return;
  if (!s.chDown) {
    send(s, "worker-ch", w.buffer, "batch");
    if (w.retry) log(s, `insert succeeded on retry ${w.retry.attempt}`, "ok");
    w.buffer = 0;
    w.retry = null;
    w.backoffMs = 0;
    return;
  }
  const attempt = (w.retry?.attempt ?? 0) + 1;
  if (attempt > REAL.maxRetries || why === "shutdown") {
    send(s, "worker-dlq", w.buffer, "bad");
    log(s, `${w.buffer} logs → dead-letter queue after ${REAL.maxRetries} retries`, "warn");
    w.buffer = 0;
    w.retry = null;
    w.backoffMs = 0;
    return;
  }
  const backoff = Math.min(REAL.retryBaseMs * 2 ** (attempt - 1), REAL.retryCapMs);
  w.retry = { attempt, until: s.t + backoff / 1000 };
  w.backoffMs = backoff;
  log(s, `insert failed: retry ${attempt}/${REAL.maxRetries} in ${backoff}ms`, "warn");
}

function arrive(s: State, p: Packet) {
  switch (p.edge) {
    case "client-svc-a":
    case "client-svc-b":
    case "client-svc-c":
      if (allow(s, p.key!)) {
        s.totals.accepted++;
        send(s, "api-redis", p.logs, "ok", p.key);
        send(s, "api-pubsub", p.logs, "ok", p.key);
      } else {
        s.totals.rejected++;
        s.rejectedBy[p.key!]++;
        send(s, "api-reject", p.logs, "bad", p.key);
      }
      break;
    case "api-redis":
      s.queue += p.logs; // LPUSH
      break;
    case "api-pubsub":
      send(s, "pubsub-ws", p.logs, "ok");
      break;
    case "pubsub-ws":
      // Pub/Sub is fire-and-forget: with the socket down, the message is simply missed.
      if (s.ws.connected) send(s, "ws-dash", p.logs, "ok");
      else s.totals.lost += p.logs;
      break;
    case "ws-dash":
      s.dash.buckets[s.dash.buckets.length - 1] += p.logs;
      if (s.dash.paused) s.dash.pending += p.logs;
      else s.dash.shown += p.logs;
      break;
    case "redis-worker":
      s.worker.buffer += p.logs;
      if (s.worker.alive && s.worker.buffer >= REAL.batchSize) flush(s, "batch");
      break;
    case "worker-ch":
      s.totals.rows += p.logs;
      break;
    case "worker-dlq":
      s.totals.dlq += p.logs;
      break;
  }
}

function tick(s: State, dt: number) {
  s.t += dt;

  // Clients
  const per = logsPerRequest(s.rate);
  for (const key of KEYS) {
    if (s.t < s.nextSend[key]) continue;
    send(s, `client-${key}`, per, "ok", key);
    const rps = REQ_PER_SEC * (s.abused === key ? ABUSE_FACTOR : 1);
    s.nextSend[key] = s.t + (1 / rps) * (0.85 + rand(s) * 0.3);
  }

  // Worker: the poll loop pauses while a flush is backing off (flushWithRetry is awaited).
  const w = s.worker;
  if (w.alive) {
    if (w.retry) {
      w.backoffMs = Math.max(0, (w.retry.until - s.t) * 1000);
      if (s.t >= w.retry.until) {
        flush(s, "retry");
        if (!w.retry) w.nextPoll = s.t + REAL.pollMs / 1000;
      }
    } else {
      if (s.t >= w.nextPoll) {
        const take = Math.min(s.queue, REAL.batchSize); // LMPOP … RIGHT COUNT 100
        if (take) {
          s.queue -= take;
          send(s, "redis-worker", take, "batch");
        }
        w.nextPoll = s.t + REAL.pollMs / 1000;
      }
      if (s.t >= w.nextTimer) {
        flush(s, "timer");
        w.nextTimer = s.t + REAL.flushMs / 1000;
      }
    }
  }

  // Socket
  if (!s.ws.connected && s.t >= s.ws.reconnectAt) {
    s.ws.connected = true;
    log(s, "WebSocket reconnected", "ok");
  }

  // Dashboard throughput, 1s buckets
  if (s.t >= s.dash.bucketT) {
    s.dash.buckets.push(0);
    s.dash.buckets.shift();
    s.dash.bucketT += 1;
  }

  // Packets
  const live: Packet[] = [];
  const arrived: Packet[] = [];
  for (const p of s.packets) (s.t - p.t0 >= p.dur ? arrived : live).push(p);
  s.packets = live;
  for (const p of arrived) arrive(s, p);
}

/** Advances the simulation by `dt` seconds in ≤50ms steps. */
export function step(s: State, dt: number) {
  let left = Math.min(dt, 1);
  while (left > 0) {
    const d = Math.min(left, 0.05);
    tick(s, d);
    left -= d;
  }
}

/** Throughput as the dashboard charts it: logs received over the last complete second. */
export const throughput = (s: State) => s.dash.buckets[s.dash.buckets.length - 2] ?? 0;
