/** Shown over a diagram that is already on screen; the simulation replaces it on click. */
export const simRun = "Run simulation";

// sims — copy for the two playable simulations (brief §10.03). Numbers quoted here are LogPort's and
// GraphSTL's real configuration, read from their source; nothing is a measured performance claim.

export const logstreamSim = {
  title: "LogPort · live simulation",
  honesty:
    "Simulation · behaviour modelled on LogPort's code: batch 100 every 500ms, flush every 2s, 3 retries → DLQ, 20 batch requests / 10s per key",
  summary:
    "Three services send batched logs to a Fastify API, which checks a per-key sliding-window rate limit, then, for each accepted log, pushes it onto a Redis list and publishes it on Redis Pub/Sub. The API is the publisher, not the worker. A worker drains the list in batches of 100 into ClickHouse, retrying failed inserts with exponential backoff before moving them to a dead-letter queue. The dashboard receives new logs over a WebSocket.",
  rate: {
    label: "Ingest rate",
    unit: "logs/s",
    note: "One worker drains up to 200 logs/s (100 per 500ms poll); above that the queue grows.",
  },
  controls: {
    play: "Run",
    pause: "Pause",
    worker: "Stop worker",
    clickhouse: "ClickHouse down",
    abuse: "Abuse svc-c key",
    socket: "Drop WebSocket",
    stream: "Pause stream",
  },
  readouts: {
    queue: "Queue",
    worker: "Worker",
    rows: "ClickHouse rows",
    dlq: "Dead-letter",
    rejected: "429 rejected",
    dashboard: "Dashboard",
  },
  worker: { polling: "Polling", stopped: "Stopped", backoff: "Backoff" },
  dashboard: { live: "Live", reconnecting: "Reconnecting", paused: "Paused", pending: "pending" },
  legend: { ok: "Accepted", bad: "Rejected / failed", batch: "Batch" },
  nodes: {
    clients: "Clients",
    api: "Fastify API",
    apiSub: "JWT | API key · rate limit",
    reject: "429",
    redis: "Redis list",
    redisSub: "LPUSH / LMPOP",
    worker: "Worker",
    ch: "ClickHouse",
    dlq: "DLQ",
    pubsub: "Redis Pub/Sub",
    ws: "WebSocket",
    dash: "Dashboard",
  },
  /** Scan Mode callouts: each node's real role. */
  roles: {
    api: "Validates JWT or API key; sorted-set limiter per key + endpoint",
    redis: "API LPUSHes each log; worker pops 100 at a time with LMPOP",
    worker: "Buffers, flushes at 100 or every 2s; backoff 500→1000→2000ms",
    ch: "Columnar store; batched inserts",
    dlq: "Batches that exhausted 3 retries",
    pubsub: "API publishes each accepted log, next to the LPUSH",
    ws: "Fixed 3s reconnect on drop",
    dash: "Live tail; pause buffers, resume shows pending",
  },
  run: "Run simulation",
} as const;

export const graphSim = {
  title: "GraphSTL · Constellation Pathfinder",
  honesty:
    "The algorithms run for real in TypeScript, ported line by line from GraphSTL's graph_algorithms.h.",
  summary:
    "A seeded random weighted graph drawn as a constellation. Pick an algorithm, a source and a target, then play or step through it; the matching GraphSTL C++ line is highlighted at every step.",
  controls: {
    algorithm: "Algorithm",
    source: "Source",
    target: "Target",
    play: "Play",
    pause: "Pause",
    step: "Step",
    reset: "Reset",
    speed: "Speed",
    newGraph: "New graph",
    directed: "Directed",
  },
  readouts: {
    nodes: "Nodes",
    edges: "Edges",
    complexity: "Complexity",
    steps: "Steps",
    time: "TS run",
  },
  clickHint: "Click a star to set the source, then the target",
  directedOnly:
    "GraphSTL rejects this on an undirected graph at compile time: static_assert(IsDirected).",
  excerptNote: "Condensed from graph_algorithms.h",
  result: {
    path: "Path",
    cost: "cost",
    unreachable: "Unreachable",
    order: "Order",
    mst: "MST weight",
    sccs: "Components",
    cycle: "Cycle detected: returns {}",
    negative: "Negative cycle",
  },
  scan: "graph<char, int, IsDirected> · adjacency list: unordered_map<NodeID, vector<Edge>>",
} as const;
