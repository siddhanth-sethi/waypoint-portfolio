// excerpts — the C++ shown beside the Constellation Pathfinder: GraphSTL's public call, then the algorithm's
// core condensed from graph_algorithms.h. Line indices match the `line` each generator yields
// (lib/graph/algorithms.ts; a unit test keeps them in range).
import type { AlgorithmId } from "./algorithms";

type Needs = "path" | "source" | "none";

export type Excerpt = {
  label: string;
  /** Big-O as stated for GraphSTL's implementation. */
  complexity: string;
  needs: Needs;
  /** Kahn and Kosaraju static_assert a directed graph in GraphSTL. */
  directedOnly?: boolean;
  /** The public call, given the chosen source and target. */
  call: (src: string, dst: string) => string;
  code: string[];
};

export const excerpts: Record<AlgorithmId, Excerpt> = {
  dijkstra: {
    label: "Dijkstra",
    complexity: "O((V + E) log V)",
    needs: "path",
    call: (s, d) => `auto [cost, path] = custom_stl::dijkstra(g, '${s}', '${d}');`,
    code: [
      "for (auto& [id, _] : nodeMap) dist[id] = INF;",
      "std::priority_queue<PQ, std::vector<PQ>, std::greater<PQ>> pq;",
      "dist[start] = 0; pq.push({0, start});",
      "while (!pq.empty()) {",
      "  auto [d, u] = pq.top(); pq.pop(); if (d > dist[u]) continue;",
      "  if (u == end) break;",
      "  for (const auto& edge : adj.at(u)) {",
      "    Weight nd = dist[u] + edge.weight;",
      "    if (nd < dist[v]) { dist[v] = nd; parent[v] = u; pq.push({nd, v}); }",
      "  }",
      "}",
      "return {dist[end], path};  // parent[] walked back from end",
    ],
  },
  a_star: {
    label: "A*",
    complexity: "O((V + E) log V)",
    needs: "path",
    call: (s, d) => `auto [cost, path] = custom_stl::a_star(g, '${s}', '${d}', distance);`,
    code: [
      "gScore[start] = 0.0;",
      "std::priority_queue<PQ, std::vector<PQ>, std::greater<PQ>> open;",
      "open.push({heuristic(start, end), start});",
      "while (!open.empty()) {",
      "  NodeID curr = open.top().second; open.pop(); if (curr == end) break;",
      "  for (const auto& edge : adj.at(curr)) {",
      "    double tentative = gScore[curr] + edge.weight;",
      "    if (tentative < gScore[v]) {",
      "      parent[v] = curr; gScore[v] = tentative; open.push({tentative + heuristic(v, end), v});",
      "  } }",
      "}",
      "return {gScore[end], path};",
    ],
  },
  bellman_ford: {
    label: "Bellman-Ford",
    complexity: "O(V · E)",
    needs: "path",
    call: (s, d) => `auto [cost, path] = custom_stl::bellman_ford(g, '${s}', '${d}');`,
    code: [
      "dist[start] = 0;",
      "std::vector<FlatEdge> edges;  // every (u, v, w)",
      "for (size_t i = 0; i < V - 1; ++i) { bool updated = false;",
      "  for (const auto& e : edges)",
      "    if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v])",
      "      { dist[e.v] = dist[e.u] + e.w; parent[e.v] = e.u; updated = true; }",
      "",
      "  if (!updated) break;  // early exit",
      "}",
      "for (const auto& e : edges) if (/* still relaxes */) return {min, {}};  // negative cycle",
      "return {dist[end], path};",
    ],
  },
  floyd_warshall: {
    label: "Floyd-Warshall",
    complexity: "O(V³)",
    needs: "path",
    call: (s, d) => `auto fw = custom_stl::floyd_warshall(g);  // fw.path('${s}', '${d}')`,
    code: [
      "for (u : nodes) for (v : nodes) dist[u][v] = (u == v) ? 0 : INF;",
      "for (auto& [u, edges] : adj) for (auto& e : edges)",
      "  dist[u][v] = std::min(dist[u][v], e.weight), next[u][v] = v;",
      "for (const auto& k : nodes)",
      "  for (const auto& i : nodes) for (const auto& j : nodes)",
      "    if (dist[i][k] + dist[k][j] < dist[i][j]) { dist[i][j] = …; next[i][j] = next[i][k]; }",
      "for (u : nodes) if (dist[u][u] < 0) result.hasNegativeCycle = true;",
      "return result;",
      "auto path = result.path(src, dest);  // follows next[][]",
    ],
  },
  kruskal_mst: {
    label: "Kruskal MST",
    complexity: "O(E log E)",
    needs: "none",
    call: () => "auto [total, edges] = custom_stl::kruskal_mst(g);",
    code: [
      "for (auto& [u, edges] : adj) for (auto& e : edges)",
      "  if (IsDirected || u < e.v) allEdges.push_back({u, e.v, e.w});",
      "std::sort(allEdges.begin(), allEdges.end(), byWeight);",
      "for (const auto& edge : allEdges) {",
      "  if (dsu.find(edge.u) != dsu.find(edge.v)) {",
      "    dsu.unite(edge.u, edge.v);",
      "    total_weight += edge.w; mst_edges.push_back({u, v});",
      "} }",
      "return {total_weight, mst_edges};",
    ],
  },
  tarjan_scc: {
    label: "Tarjan SCC",
    complexity: "O(V + E)",
    needs: "none",
    call: () => "auto sccs = custom_stl::tarjan_scc(g);",
    code: [
      "strongConnect = [&](NodeID at) {",
      "  st.push(at); onStack[at] = true;",
      "  ids[at] = low[at] = idCounter++;",
      "  for (const auto& edge : adj.at(at)) {",
      "    if (ids[to] == -1) { strongConnect(to); low[at] = std::min(low[at], low[to]); }",
      "    else if (onStack[to]) low[at] = std::min(low[at], ids[to]);",
      "  }",
      "  if (ids[at] == low[at])",
      "    result.push_back(/* pop the stack down to at */ component);",
      "};",
    ],
  },
  kosaraju_scc: {
    label: "Kosaraju SCC",
    complexity: "O(V + E)",
    needs: "none",
    directedOnly: true,
    call: () => "auto sccs = custom_stl::kosaraju_scc(g);",
    code: [
      "dfs1 = [&](NodeID u) { visited.insert(u);",
      "  for (auto& e : adj.at(u)) if (!visited.count(e.v)) dfs1(e.v);",
      "  finishOrder.push_back(u); };",
      "for (auto& [u, edges] : adj) for (auto& e : edges)",
      "  transposed[e.v].push_back(u);",
      "for (auto it = finishOrder.rbegin(); it != finishOrder.rend(); ++it)",
      "  if (!visited.count(*it)) { dfs2(*it, component); result.push_back(component); }",
    ],
  },
  kahn_topo_sort: {
    label: "Kahn topo sort",
    complexity: "O(V + E)",
    needs: "none",
    directedOnly: true,
    call: () => "auto order = custom_stl::kahn_topo_sort(g);",
    code: [
      "for (auto& [u, edges] : adj) for (auto& e : edges) inDegree[e.v]++;",
      "std::queue<NodeID> q;",
      "for (auto& [n, d] : inDegree) if (d == 0) q.push(n);",
      "while (!q.empty()) {",
      "  NodeID curr = q.front(); q.pop(); result.push_back(curr);",
      "  for (const auto& edge : adj.at(curr))",
      "    if (--inDegree[edge.targetNodeID] == 0) q.push(edge.targetNodeID);",
      "}",
      "if (result.size() != nodeMap.size()) return {};  // cycle detected",
    ],
  },
  bfs: {
    label: "BFS",
    complexity: "O(V + E)",
    needs: "source",
    call: (s) => `auto order = custom_stl::bfs(g, '${s}');`,
    code: [
      "std::queue<NodeID> q; std::unordered_set<NodeID> visited;",
      "q.push(start); visited.insert(start);",
      "while (!q.empty()) {",
      "  NodeID curr = q.front(); q.pop(); result.push_back(curr);",
      "  for (const auto& edge : adj.at(curr))",
      "    if (!visited.count(v)) { visited.insert(v); q.push(v); }",
      "}",
    ],
  },
  dfs: {
    label: "DFS",
    complexity: "O(V + E)",
    needs: "source",
    call: (s) => `auto order = custom_stl::dfs(g, '${s}');`,
    code: [
      "std::stack<NodeID> s; std::unordered_set<NodeID> visited;",
      "s.push(start);",
      "while (!s.empty()) {",
      "  NodeID curr = s.top(); s.pop(); if (visited.count(curr)) continue; visited.insert(curr);",
      "  for (auto rit = edges.rbegin(); rit != edges.rend(); ++rit)",
      "    if (!visited.count(rit->targetNodeID)) s.push(rit->targetNodeID);",
      "}",
    ],
  },
};

export const ALGORITHM_ORDER: AlgorithmId[] = [
  "dijkstra",
  "a_star",
  "bellman_ford",
  "floyd_warshall",
  "kruskal_mst",
  "tarjan_scc",
  "kosaraju_scc",
  "kahn_topo_sort",
  "bfs",
  "dfs",
];
