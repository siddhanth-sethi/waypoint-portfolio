// missions — flagship projects (brief §10.03). Facts come from the resume and, for GraphSTL, the public repo.
// Placeholders are hidden at render (D-001) and tracked in CONTENT_TODO §2.
import type { z } from "zod";
import type { mission } from "./schema";

export const missions: z.input<typeof mission>[] = [
  {
    slug: "logstream",
    codename: "LogStream",
    title: "Real-time log ingestion pipeline",
    status: "shipped",
    year: "[LOGSTREAM_YEAR]",
    stack: ["React", "Node.js · Fastify", "Redis", "ClickHouse", "WebSocket", "Docker"],
    summary:
      "Batched log ingestion through a Fastify API, queued in Redis, persisted to ClickHouse by a separate worker, and streamed live to a React dashboard.",
    objective:
      "Take in logs at high volume without losing them when a downstream dependency fails, and show them live as they arrive.",
    objectives: [
      "High-throughput ingestion: a Fastify REST API accepts batched writes and queues them in Redis with LPUSH and batched LMPOP; a separate background worker persists to ClickHouse with batched inserts.",
      "Fault tolerance: exponential backoff on failed inserts and a dead-letter queue so nothing is silently dropped.",
      "Live and secured: Redis Pub/Sub → WebSocket streaming with auto-reconnect and pause/resume; JWT and API-key auth with a Redis sorted-set rate limiter per key and endpoint across instances.",
    ],
    metrics: [
      { value: "[LOGSTREAM_METRIC_THROUGHPUT]", label: "Logs / second sustained" },
      { value: "[LOGSTREAM_METRIC_LATENCY]", label: "Ingest → dashboard, p95" },
      { value: "[LOGSTREAM_METRIC_3]", label: "Measured" },
    ],
    architecture: [
      { name: "Clients", role: "Send batched log writes over HTTP" },
      {
        name: "Fastify API",
        role: "Authenticates with JWT or API key, rate-limits per key and endpoint",
      },
      { name: "Redis list", role: "Durable queue between ingestion and storage (LPUSH / LMPOP)" },
      { name: "Worker", role: "Drains the queue in batches; exponential backoff on failure" },
      { name: "ClickHouse", role: "Columnar store for the persisted logs" },
      { name: "Dead-letter queue", role: "Holds batches that exhausted their retries" },
      { name: "Redis Pub/Sub → WebSocket", role: "Fans new logs out to connected dashboards" },
      {
        name: "React dashboard",
        role: "Live stream, connection status, pause/resume, throughput chart (Recharts)",
      },
    ],
    links: { repo: "[LOGSTREAM_REPO]", live: "[LOGSTREAM_LIVE]" },
    caseStudy: {
      problem: "[LOGSTREAM_PROBLEM]",
      decisions: "[CASE_STUDY_DECISIONS]",
      results: "[LOGSTREAM_RESULTS]",
      next: "[LOGSTREAM_NEXT]",
    },
  },
  {
    slug: "graphstl",
    codename: "GraphSTL",
    title: "Header-only C++17 graph library",
    status: "shipped",
    year: "2026",
    stack: ["C++17", "CMake", "vcpkg", "GitHub Actions"],
    summary:
      "A zero-dependency graph library in the style of the STL: one templated graph type, custom iterators, and algorithms written as free functions.",
    objective:
      "Give C++ a graph container that feels like the standard library: templated on node type, weight type and directionality, with algorithms decoupled from the container.",
    objectives: [
      "graph<T, Weight, IsDirected> with O(1) average-case node lookup (hash maps both ways between node data and IDs) and STL-style forward iterators.",
      "12 algorithms as free functions: BFS, DFS, Dijkstra (heap and naive), Bellman-Ford, A*, Floyd-Warshall, Kruskal's MST, Kahn's topological sort, Kosaraju's and Tarjan's SCC, plus cycle detection.",
      "46 unit tests run in GitHub Actions CI, plus a benchmark comparing heap-based Dijkstra, O((V+E) log V), with the O(V²) linear scan.",
    ],
    metrics: [
      { value: "12", label: "Graph algorithms" },
      { value: "46", label: "Unit tests in CI" },
      { value: "0", label: "Dependencies" },
    ],
    architecture: [
      {
        name: "graph<T, Weight, IsDirected>",
        role: "Adjacency list keyed by NodeID; data ↔ ID maps for O(1) lookup",
      },
      { name: "Iterators", role: "Forward iterators over nodes, const and non-const" },
      {
        name: "graph_algorithms.h",
        role: "Algorithms as free functions over any graph instantiation",
      },
      {
        name: "Tests + CI",
        role: "46 run_test cases compiled with -Wall -Wextra -Wpedantic on every push",
      },
    ],
    links: { repo: "https://github.com/siddhanth-sethi/GraphSTL", live: "[GRAPHSTL_LIVE]" },
    caseStudy: {
      problem: "[GRAPHSTL_PROBLEM]",
      decisions: "[CASE_STUDY_DECISIONS]",
      results: "[GRAPHSTL_RESULTS]",
      next: "[GRAPHSTL_NEXT]",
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

export const sideQuests: { name: string; line: string; stack: string[]; href: string }[] = [];
