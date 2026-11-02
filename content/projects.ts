// projects — the two flagship builds (brief §10.03) and their case studies. Every statement is checked
// against the source: LogPort from ~/Projects/LogPort (backend/src, frontend/src, docker-compose.yml, CI),
// GraphSTL from github.com/siddhanth-sethi/GraphSTL (headers, tests, benchmark, CMake, CI). Unmeasured
// numbers are placeholders, hidden at render (D-001) and tracked in CONTENT_TODO §2. "What I'd do
// differently" is drafted from a code review and awaits Siddhanth's edit (CONTENT_TODO §2).
import type { z } from "zod";
import type { project } from "./schema";

export const projects: z.input<typeof project>[] = [
  {
    slug: "logport",
    name: "LogPort",
    title: "Real-time log ingestion pipeline",
    status: "shipped",
    year: "[LOGPORT_YEAR]",
    stack: ["React", "Node.js · Fastify", "Redis", "ClickHouse", "WebSocket", "Docker"],
    summary:
      "Batched log ingestion through a Fastify API, queued in Redis, persisted to ClickHouse by a separate worker, and streamed live to a React dashboard.",
    problem:
      "Take in logs at volume without losing them when the database fails, and show them live as they arrive.",
    highlights: [
      "Ingestion: a Fastify API validates, authenticates and rate-limits batched writes, then LPUSHes each log onto a Redis list; a separate worker drains it with LMPOP in batches of 100 into ClickHouse.",
      "Fault tolerance: failed inserts retry with exponential backoff (500 → 1000 → 2000 ms), then move to a capped Redis dead-letter queue that can be replayed.",
      "Live and secured: the API publishes every accepted log over Redis Pub/Sub to a WebSocket feed with auto-reconnect and pause/resume; JWT or API-key auth; a Redis sorted-set limiter per key and endpoint.",
    ],
    metrics: [
      { value: "[LOGPORT_METRIC_THROUGHPUT]", label: "Logs / second sustained" },
      { value: "[LOGPORT_METRIC_LIVE_P95]", label: "Ingest → dashboard, p95" },
      { value: "[LOGPORT_METRIC_STORED_P95]", label: "Ingest → ClickHouse, p95" },
    ],
    links: { repo: "[LOGPORT_REPO]", live: "[LOGPORT_LIVE]" },
    caseStudy: {
      problem: [
        "Services emit logs in bursts, and the people debugging them want two things: to watch logs the moment they arrive, and to search them afterwards. Writing every log straight into the database on the request path ties every service that logs to the health of that database. A slow insert slows the caller; a database outage becomes a logging outage.",
        "LogPort puts a Redis list between ingestion and storage. The API only validates, authenticates, rate-limits and enqueues. A separate worker process turns the queue into batched ClickHouse inserts. The live view is served from Redis Pub/Sub, so it never waits for the database at all.",
      ],
      constraints: [
        "The write path never touches ClickHouse, so the API answers at Redis speed whatever state the database is in.",
        "ClickHouse wants large inserts, not one row per request: the worker sends up to 100 rows per insert.",
        "Rate limits must hold across several API instances, so limiter state lives in Redis, not in process memory.",
        "Two kinds of caller: existing integrations holding a static API key, and services that should get short-lived, scoped tokens (JWT, HS256, 1 hour by default).",
        "Bounded input: a message is at most 64 KB, a batch at most 1,000 logs, a request body at most 5 MB, and unknown fields are rejected by the JSON schema.",
        "Runs locally with Docker Compose: Redis 7.2 with the append-only file on, and ClickHouse 23.8.",
      ],
      diagram: {
        title: "LogPort architecture",
        description:
          "Clients send logs to a Fastify API, which authenticates and rate-limits each request. For every accepted log the API does two things: it pushes the log onto a Redis list (LPUSH) and publishes it on a Redis Pub/Sub channel. A separate worker pops up to 100 logs at a time (LMPOP) and inserts them into ClickHouse in batches, retrying with exponential backoff and moving batches that still fail to a dead-letter queue. The WebSocket server subscribes to the Pub/Sub channel and pushes each log to the dashboard. The worker never publishes.",
        height: 350,
        boxes: [
          { id: "clients", x: 20, y: 150, w: 110, label: "Clients", sub: "batched writes" },
          { id: "api", x: 175, y: 150, w: 160, label: "Fastify API", sub: "auth · rate limit" },
          { id: "pubsub", x: 175, y: 30, w: 160, label: "Redis Pub/Sub", sub: "logport:live" },
          { id: "queue", x: 385, y: 150, w: 120, label: "Redis list", sub: "logport:queue" },
          { id: "worker", x: 555, y: 150, w: 100, label: "Worker", sub: "flush 100 / 2s" },
          { id: "ch", x: 705, y: 150, w: 90, label: "ClickHouse", sub: "MergeTree" },
          { id: "dlq", x: 555, y: 270, w: 140, label: "DLQ", sub: "after 3 retries", tone: "fail" },
          { id: "ws", x: 385, y: 30, w: 120, label: "WebSocket", sub: "/ws · 3s retry" },
          {
            id: "dash",
            x: 555,
            y: 30,
            w: 240,
            label: "Dashboard",
            sub: "live tail · pause/resume",
          },
        ],
        wires: [
          { from: "clients", to: "api" },
          { from: "api", to: "queue", label: "LPUSH" },
          { from: "api", to: "pubsub", label: "PUBLISH" },
          { from: "pubsub", to: "ws" },
          { from: "ws", to: "dash" },
          { from: "queue", to: "worker", tone: "batch", label: "LMPOP" },
          { from: "worker", to: "ch", tone: "batch", label: "INSERT" },
          { from: "worker", to: "dlq", tone: "fail", dashed: true },
        ],
        legend: [
          { tone: "ok", text: "each log, on the request path" },
          { tone: "batch", text: "batches, off the request path" },
          { tone: "fail", text: "failed → DLQ" },
        ],
      },
      architecture: [
        {
          name: "Clients",
          role: "POST /api/v1/logs (one log) or /api/v1/logs/batch (up to 1,000), with X-API-Key or Authorization: Bearer <JWT>.",
        },
        {
          name: "Fastify API",
          role: "JSON-schema validation, then auth, then a sliding-window limit per key and endpoint: 100 single or 20 batch requests per 10 seconds.",
        },
        {
          name: "enqueueLog (in the API)",
          role: "For each log: LPUSH onto logport:queue, then PUBLISH the same entry on logport:live. The API is the only publisher; the worker never publishes.",
        },
        {
          name: "Redis list",
          role: "The buffer between ingestion and storage. Logs wait here while the worker is stopped or ClickHouse is down.",
        },
        {
          name: "Worker (separate process)",
          role: "Every 500 ms, LMPOP up to 100 logs (pipelined RPOP below Redis 7); flushes to ClickHouse at 100 buffered logs or every 2 seconds.",
        },
        {
          name: "ClickHouse",
          role: "MergeTree table partitioned by month and ordered by (service, level, timestamp); service, level and host are LowCardinality.",
        },
        {
          name: "Dead-letter queue",
          role: "A Redis list capped at 10,000 entries, each holding a failed batch, its error and retry count. Inspect, replay or clear it over the API.",
        },
        {
          name: "WebSocket server",
          role: "Runs in the API process at /ws. One Redis subscriber broadcasts each message to every open socket; a 30-second ping keeps connections alive.",
        },
        {
          name: "React dashboard",
          role: "Live tail over the WebSocket (500-log buffer, pause/resume, reconnect after 3 seconds). Throughput, queue and DLQ depth come from polling GET /api/v1/metrics every 5 seconds; search goes to ClickHouse through GET /api/v1/logs.",
        },
      ],
      decisions: [
        {
          title: "The API and the worker are separate processes",
          body: "The HTTP server never waits on a database write, the worker can be scaled on its own, and a crashed worker doesn't take ingestion down with it: logs simply queue up in Redis.",
          tradeoff:
            "A second process to deploy and watch. Its throughput counters live in its own memory, so the worker writes a metrics snapshot to Redis every 5 seconds (30-second TTL) for the API to serve.",
        },
        {
          title: "A Redis list as the queue, drained with LMPOP",
          body: "LPUSH on the left and LMPOP from the right give FIFO order, and LMPOP takes up to 100 items in one atomic round trip. On Redis older than 7 it falls back to a pipeline of RPOPs.",
          tradeoff:
            "There is no acknowledgement. Once LMPOP returns, those logs exist only in the worker's memory until the flush succeeds.",
        },
        {
          title: "Batch in the worker, not in ClickHouse",
          body: "ClickHouse's async_insert is turned off because the worker already batches; buffering twice would only add delay. The worker flushes at 100 logs or every 2 seconds, whichever comes first.",
          tradeoff:
            "At low volume a log can take about 2.5 seconds (the 2-second flush plus a 500 ms poll) to become searchable. The live tail doesn't wait for it, because it comes from Pub/Sub.",
        },
        {
          title: "Publish from the API, not from the worker",
          body: "The live feed shows a log the moment it is accepted, whatever ClickHouse is doing.",
          tradeoff:
            "The live view and the stored view can disagree: a log can appear on the dashboard and later land in the dead-letter queue instead of ClickHouse.",
        },
        {
          title: "A sliding window on a Redis sorted set",
          body: "A fixed-window counter lets a client send a full quota just before a window boundary and another just after it. The sorted set always looks back exactly 10 seconds from now. Because it lives in Redis, the limit holds across API instances. If Redis errors, the limiter fails open.",
          tradeoff:
            "Four commands per request (one pipelined round trip), and every request is recorded, rejected ones included. A client that keeps hammering stays locked out until it backs off.",
        },
        {
          title: "JWT alongside the legacy API key",
          body: "Existing integrations keep working with X-API-Key, while new services exchange the master key for a short-lived JWT naming the service and a scope (ingest, read or admin).",
          tradeoff:
            "Two auth paths to keep consistent, and scopes are issued but not yet enforced.",
        },
        {
          title: "The dead-letter queue lives in Redis",
          body: "It has to work while ClickHouse is down, so it can't live in ClickHouse. It is capped at 10,000 entries (the oldest is dropped first) so it can't grow without bound, and POST /api/v1/dlq/replay pushes everything back onto the main queue once the database recovers.",
          tradeoff: "Past the cap, the oldest failed batches are discarded.",
        },
      ],
      failureModes: [
        {
          title: "ClickHouse is down or an insert fails",
          body: "The batch goes back to the front of the buffer and is retried three times, 500 → 1000 → 2000 ms apart. After the third failure the whole buffer moves to the dead-letter queue with the error and retry count, ready to replay. If even the DLQ push fails, the batch is dropped and logged: the one place loss is explicit.",
        },
        {
          title: "The worker stops or crashes",
          body: "The API keeps accepting logs and they wait in the Redis list (append-only file on in Compose). On SIGTERM or SIGINT the worker flushes its buffer before exiting.",
        },
        {
          title: "Redis errors while the worker polls",
          body: "The poll loop backs off 500 ms × 2ⁿ, capped at 30 seconds, and resets after the first success.",
        },
        {
          title: "One API key floods the endpoint",
          body: "That key gets 429 with Retry-After, computed from the oldest request still in its window, and X-RateLimit-* headers so well-behaved clients can slow down. Other keys are unaffected.",
        },
        {
          title: "The dashboard's socket drops",
          body: "It shows the disconnect, reconnects after 3 seconds and keeps at most 500 logs in memory. While paused, logs keep arriving but the view stays still.",
        },
        {
          title: "The Redis subscriber reconnects",
          body: "ioredis restores the subscription itself; LogPort subscribes only on the first ready event, which avoids the double-subscribe error an earlier version hit.",
        },
        {
          title: "Malformed or oversized input",
          body: "Schema validation returns 400 with details: level must be debug, info, warn or error; service names are restricted to letters, digits, dots, underscores and hyphens; unknown fields are refused. An unparseable timestamp is stored as the current time rather than failing the batch.",
        },
        {
          title: "Unbounded growth",
          body: "The DLQ is capped, rate-limit keys expire with their window, and the worker's metrics snapshot expires after 30 seconds so a dead worker can't keep reporting. The metrics endpoint's health flag turns false when the queue passes 10,000 or the DLQ is non-empty.",
        },
      ],
      differently: [
        {
          title: "Acknowledge before forgetting",
          body: "Up to 100 logs, or 2 seconds of traffic, live only in the worker's memory after LMPOP. Redis Streams with a consumer group (XREADGROUP + XACK), or LMOVE into a per-worker processing list, would let a restarted worker pick up what a crashed one never flushed.",
        },
        {
          title: "Rate-limit token holders too",
          body: "The limiter keys on the X-API-Key header and skips requests without one, so callers using a JWT are never limited. Keying it on the token's service name would close that gap.",
        },
        {
          title: "Enforce scopes, and authenticate reads",
          body: "Tokens carry a scope, but no route checks it, and GET /api/v1/logs, /logs/stats and the /ws feed have no auth at all.",
        },
        {
          title: "Don't fail a request that already succeeded",
          body: "enqueueLog awaits PUBLISH after LPUSH, so a failed publish returns an error for a log that is already queued, and a client retry duplicates it. Publishing best-effort, and pipelining the batch endpoint's LPUSH + PUBLISH pairs instead of awaiting 2 × N commands, would fix both the error and the round trips.",
        },
        {
          title: "Make inserts idempotent",
          body: "Every log has a UUID, but a plain MergeTree doesn't deduplicate. An insert that timed out after succeeding is retried and written twice. A ReplacingMergeTree keyed on id would collapse the copies.",
        },
        {
          title: "Catch up after a reconnect",
          body: "Logs published during the 3-second reconnect never reach that dashboard. Resuming from a stream ID, or backfilling from ClickHouse by the last timestamp seen, plus jittered backoff, would make the live tail gap-free.",
        },
      ],
      results: [
        {
          value: "122",
          label: "Backend test cases (Jest)",
          source:
            "it() / test() blocks counted in backend/src/tests; CI runs them with a Redis 7.2 service container.",
        },
        {
          value: "56",
          label: "Frontend test cases (Vitest)",
          source:
            "it() / test() blocks counted in frontend/src/tests: the WebSocket hook, search, log rows and overview.",
        },
        {
          value: "3",
          label: "CI jobs",
          source: "Backend tests, frontend tests with coverage, and a production build check.",
        },
        {
          value: "[LOGPORT_METRIC_THROUGHPUT]",
          label: "Logs / second sustained",
          source: "To be measured.",
        },
        {
          value: "[LOGPORT_METRIC_LIVE_P95]",
          label: "Ingest → dashboard, p95",
          source: "To be measured.",
        },
      ],
    },
  },
  {
    slug: "graphstl",
    name: "GraphSTL",
    title: "Header-only C++17 graph library",
    status: "shipped",
    year: "2026",
    stack: ["C++17", "CMake", "vcpkg", "GitHub Actions"],
    summary:
      "A zero-dependency graph library in the style of the STL: one templated graph type, custom iterators, and algorithms written as free functions.",
    problem:
      "Give C++ a graph container that feels like the standard library, with algorithms decoupled from the container.",
    highlights: [
      "graph<T, Weight, IsDirected> with O(1) average-case node lookup (hash maps both ways between node data and IDs) and STL-style forward iterators.",
      "12 algorithms as free functions: BFS, DFS, Dijkstra (heap and naive), Bellman-Ford, A*, Floyd-Warshall, Kruskal's MST, Kahn's topological sort, Kosaraju's and Tarjan's SCC, plus cycle detection.",
      "46 unit tests run in GitHub Actions CI, plus a benchmark comparing heap-based Dijkstra, O((V+E) log V), with the O(V²) linear scan.",
    ],
    metrics: [
      { value: "12", label: "Graph algorithms" },
      { value: "46", label: "Unit tests in CI" },
      { value: "0", label: "Dependencies" },
    ],
    links: { repo: "https://github.com/siddhanth-sethi/GraphSTL", live: "[GRAPHSTL_LIVE]" },
    caseStudy: {
      problem: [
        "The C++ standard library has containers for sequences, maps and sets, but nothing for graphs. Graph code tends to be rewritten for each problem: an adjacency list of one shape here, a matrix there, and algorithms tied to that one representation.",
        "GraphSTL is one graph type that behaves like an STL container, with the algorithms kept separate from it, the way std::sort is separate from std::vector.",
      ],
      constraints: [
        "Header-only C++17 with zero dependencies: include two headers, or link the graphstl::graphstl CMake target. A vcpkg manifest and CMake package config ship with it. MIT licensed.",
        "Node values can be any hashable T, weights any arithmetic type, and directedness is fixed at compile time.",
        "Algorithms must work on every graph<T, Weight, IsDirected> instantiation, and must refuse graphs they don't apply to.",
        "Builds under -Wall -Wextra -Wpedantic in CI.",
      ],
      diagram: {
        title: "GraphSTL architecture",
        description:
          "Your code builds a graph<T, Weight, IsDirected> with addNode and addEdge. graph.h stores an adjacency list keyed by integer node IDs, with hash maps between node values and IDs, and exposes forward iterators. graph_algorithms.h holds the algorithms as free functions that read the graph through its public accessors; Kruskal's MST uses a disjoint-set union. A test runner exercises everything, and GitHub Actions builds it with g++ and with CMake.",
        height: 350,
        boxes: [
          { id: "app", x: 20, y: 150, w: 130, label: "Your code", sub: "addNode · addEdge" },
          {
            id: "graph",
            x: 200,
            y: 150,
            w: 190,
            label: "graph.h",
            sub: "adjacency list · ID maps",
          },
          { id: "iter", x: 200, y: 30, w: 190, label: "Node iterators", sub: "forward · const" },
          {
            id: "algos",
            x: 450,
            y: 150,
            w: 180,
            label: "graph_algorithms.h",
            sub: "free functions",
          },
          { id: "dsu", x: 450, y: 270, w: 180, label: "DSU", sub: "union-find for Kruskal" },
          { id: "tests", x: 680, y: 150, w: 110, label: "Tests", sub: "46 cases" },
          { id: "ci", x: 680, y: 30, w: 110, label: "GitHub CI", sub: "g++ · CMake" },
        ],
        wires: [
          { from: "app", to: "graph" },
          { from: "graph", to: "iter", label: "begin / end" },
          { from: "graph", to: "algos", label: "reads" },
          { from: "algos", to: "dsu" },
          { from: "algos", to: "tests", tone: "batch" },
          { from: "tests", to: "ci", tone: "batch" },
        ],
        legend: [
          { tone: "ok", text: "the library" },
          { tone: "batch", text: "tested and built in CI" },
        ],
      },
      architecture: [
        {
          name: "graph<T, Weight = int, IsDirected = false>",
          role: "Three hash maps: NodeID → value, value → NodeID, and NodeID → vector of {target, weight} edges. IDs come from a counter and are never reused.",
        },
        {
          name: "NodeIterator / ConstNodeIterator",
          role: "Forward iterators over (NodeID, value) pairs, so std::find_if and std::count_if work on a graph (both tested).",
        },
        {
          name: "graph_algorithms.h",
          role: "BFS, DFS, Dijkstra (binary heap) and a naive O(V²) Dijkstra, Bellman-Ford, A*, Floyd-Warshall, Kruskal, Kahn, Kosaraju and Tarjan, as templates over any graph. Cycle detection is a member function.",
        },
        {
          name: "DSU",
          role: "Disjoint-set union with path compression and union by rank, used by Kruskal's MST.",
        },
        {
          name: "Build and packaging",
          role: "An INTERFACE CMake target with install rules and a version file, options to build the tests, benchmark and demo, and a dependency-free vcpkg manifest.",
        },
        {
          name: "Tests and CI",
          role: "One test runner with 46 cases. Two GitHub Actions jobs: a plain g++ build that runs the tests and compiles the benchmark, and a CMake build that runs CTest.",
        },
      ],
      decisions: [
        {
          title: "Values on the outside, integer IDs on the inside",
          body: "Callers write g.addEdge('A', 'B', 4) with their own values; a value → ID hash map turns that into an O(1) average lookup, and every algorithm works on plain size_t IDs.",
          tradeoff: "Each value is stored twice, and T must be hashable (std::hash<T> and ==).",
        },
        {
          title: "Directedness is a template parameter",
          body: "graph<T, W, true> and graph<T, W, false> are different types. addEdge adds the reverse edge for undirected graphs, if constexpr picks the right cycle-detection strategy, and Kahn's sort and Kosaraju static_assert that the graph is directed, so misuse is a compile error.",
          tradeoff:
            "Directedness can't change at runtime, and the two kinds can't be mixed in one container.",
        },
        {
          title: "Algorithms are free functions in their own header",
          body: "Like std::sort over iterators, the algorithms sit outside the container, so adding one never touches the graph class. They read the graph through getAdjList() and getData().",
          tradeoff:
            "Those accessors return the internal maps (as const references), so the representation is effectively part of the public API.",
        },
        {
          title: "Results as values, unpacked with structured bindings",
          body: "auto [cost, path] = dijkstra(g, 'A', 'F'); returns everything in one value. Unreachable targets come back as {numeric_limits<Weight>::max(), {}}, a negative cycle in Bellman-Ford as {min(), {}}, and Kahn's sort on a cyclic graph as an empty vector.",
          tradeoff:
            "The sentinels are conventions the caller has to know; std::optional or a status field would make them impossible to miss.",
        },
        {
          title: "Two Dijkstras, kept on purpose",
          body: "The main version uses a binary-heap priority queue with lazy deletion (stale entries are skipped) and stops at the target. dijkstra_naive scans every node, O(V²), and exists so the benchmark can compare the two and check they agree.",
          tradeoff: "A second implementation to keep correct.",
        },
      ],
      failureModes: [
        {
          title: "A node that doesn't exist",
          body: 'Lookups by value throw std::runtime_error("Node not found") rather than inventing a node. Adding an existing value returns its existing ID instead of creating a duplicate.',
        },
        {
          title: "No path to the target",
          body: "Dijkstra, A* and Bellman-Ford return the sentinel cost with an empty path; Floyd-Warshall's path() returns an empty vector. Each case is tested.",
        },
        {
          title: "Negative weights and negative cycles",
          body: "Bellman-Ford handles negative weights and reports a reachable negative cycle; Floyd-Warshall sets hasNegativeCycle. Both are tested.",
        },
        {
          title: "A cycle where a DAG is required",
          body: "Kahn's sort returns an empty vector when it can't order every node, tested together with cyclePresent().",
        },
        {
          title: "The wrong kind of graph",
          body: "Kahn's sort and Kosaraju's SCC on an undirected graph fail at compile time with a readable static_assert message.",
        },
        {
          title: "Removing nodes and edges",
          body: "removeNode also deletes every incoming edge from every other adjacency list; removeEdge on an undirected graph removes both directions. Both are tested, as is a self-loop counting as a cycle.",
        },
        {
          title: "Runaway path reconstruction",
          body: "Floyd-Warshall's path() walks the next-hop table at most |V| + 1 steps, so a corrupt table can't loop forever. Bellman-Ford stops as soon as a pass changes nothing.",
        },
      ],
      differently: [
        {
          title: "Iterate instead of recursing",
          body: "Tarjan, Kosaraju and cycle detection recurse through std::function lambdas, so a long chain of nodes can overflow the stack. Explicit stacks, as dfs() already uses, would remove the limit and the indirect call per visit.",
        },
        {
          title: "Guard every precondition the way Kahn does",
          body: "Dijkstra and A* silently return wrong answers on negative weights, and Kruskal accepts a directed graph and treats its edges as undirected. A static_assert(!IsDirected) on Kruskal and a negative-weight check would match the static_assert already on Kahn and Kosaraju.",
        },
        {
          title: "Benchmark with repetitions and full runs",
          body: "Each case is timed once with no warm-up, and both Dijkstras stop early at node n − 1. That measures early exit on a dense random graph more than the O((V+E) log V) versus O(V²) gap. Repeated runs, or Google Benchmark, over full single-source searches would show the real curve.",
        },
        {
          title: "Store adjacency in vectors",
          body: "NodeIDs are dense counters, yet adjacency and every algorithm's dist and parent use hash maps. Vectors indexed by ID would be faster and simpler; removed nodes would need a free list.",
        },
        {
          title: "Property tests for every algorithm",
          body: "A* and Kruskal have one test each. This site's TypeScript port cross-checks 200 random graphs (the shortest-path algorithms agree, Kruskal equals a brute-force Prim, Tarjan equals Kosaraju), and the same idea would fit the C++ suite.",
        },
      ],
      results: [
        {
          value: "46 / 46",
          label: "Tests passing",
          source:
            "GitHub Actions (g++ and CMake/CTest), and re-run for this page with Apple clang 17 at -O2.",
        },
        {
          value: "1.4–4.1×",
          label: "Heap Dijkstra vs naive",
          source:
            "The repo's benchmark, run three times for this page on an Apple M4 at -O2: 1.4–1.6× at 100 nodes, 1.8–2.2× at 500, 3.3–4.1× at 1,000. Costs matched in every case.",
        },
        {
          value: "12",
          label: "Algorithms",
          source: "11 free functions in graph_algorithms.h plus cyclePresent().",
        },
        {
          value: "0",
          label: "Dependencies",
          source: "Standard library only; the vcpkg manifest lists none.",
        },
      ],
    },
  },
];

/** Adapted from the repo's example (library/example/demo.cpp); the path is computed and unit-tested. */
export const graphstlDemo = {
  code: [
    "#include <GraphSTL/graph.h>",
    "#include <GraphSTL/graph_algorithms.h>",
    "using namespace custom_stl;",
    "",
    "graph<char, int, true> g;  // directed",
    "for (char c : {'A','B','C','D','E','F'}) g.addNode(c);",
    "g.addEdge('A','B',4); g.addEdge('A','C',2);",
    "g.addEdge('B','D',10); g.addEdge('C','E',3);",
    "g.addEdge('C','D',5); g.addEdge('D','F',1);",
    "g.addEdge('E','F',5);",
    "",
    "auto [cost, path] = dijkstra(g, 'A', 'F');",
    "// cost = 8, path = A C D F",
  ],
  nodes: ["A", "B", "C", "D", "E", "F"],
  edges: [
    ["A", "B", 4],
    ["A", "C", 2],
    ["B", "D", 10],
    ["C", "E", 3],
    ["C", "D", 5],
    ["D", "F", 1],
    ["E", "F", 5],
  ] as [string, string, number][],
};
