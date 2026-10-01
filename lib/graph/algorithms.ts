// algorithms — GraphSTL's algorithms ported to TypeScript, line for line in behaviour (custom_stl, see
// Projects/C++/Graph-STL/library/include/GraphSTL/graph_algorithms.h). Each is a generator: it yields a
// Step per meaningful operation (which drives the Constellation Pathfinder and the highlighted C++ line)
// and returns the same result shape as the C++ function. Pure and unit-tested.

export type Edge = readonly [from: string, to: string, weight: number];
export type Graph = { nodes: readonly string[]; edges: readonly Edge[]; directed: boolean };

export type Step = {
  /** Index of the highlighted line in the algorithm's C++ excerpt (lib/graph/excerpts.ts). */
  line: number;
  note: string;
  current?: string;
  edge?: readonly [string, string];
  frontier: string[];
  visited: string[];
  /** Partial or final result to light up. */
  lit?: { nodes: string[]; edges: [string, string][] };
  /** SCCs found so far. */
  groups?: string[][];
};

export type PathResult = { cost: number; path: string[]; negativeCycle?: boolean };
export type FwResult = {
  dist: Record<string, Record<string, number>>;
  hasNegativeCycle: boolean;
  path: (src: string, dest: string) => string[];
};
export type MstResult = { total: number; edges: [string, string][] };

export type AlgorithmId =
  | "bfs"
  | "dfs"
  | "dijkstra"
  | "a_star"
  | "bellman_ford"
  | "floyd_warshall"
  | "kruskal_mst"
  | "tarjan_scc"
  | "kosaraju_scc"
  | "kahn_topo_sort";

/** Adjacency list exactly as graph::addEdge builds it: undirected edges are stored in both directions. */
export function adjacency(g: Graph): Map<string, [string, number][]> {
  const adj = new Map<string, [string, number][]>(g.nodes.map((n) => [n, []]));
  for (const [a, b, w] of g.edges) {
    adj.get(a)!.push([b, w]);
    if (!g.directed) adj.get(b)!.push([a, w]);
  }
  return adj;
}

const pathTo = (parent: Map<string, string>, src: string, dest: string) => {
  const path = [dest];
  while (path[0] !== src) path.unshift(parent.get(path[0])!);
  return path;
};
const pathEdges = (p: string[]) => p.slice(1).map((n, i) => [p[i], n] as [string, string]);

/** A binary min-heap, standing in for std::priority_queue<…, std::greater<>>. */
class MinHeap<T> {
  private a: [number, T][] = [];
  get size() {
    return this.a.length;
  }
  push(k: number, v: T) {
    const a = this.a;
    a.push([k, v]);
    for (let i = a.length - 1; i > 0;) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop(): [number, T] {
    const a = this.a;
    const top = a[0];
    const last = a.pop()!;
    if (a.length) {
      a[0] = last;
      for (let i = 0; ;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
  values() {
    return this.a.map((x) => x[1]);
  }
}

// ── Traversals ─────────────────────────────────────────────────────────────────────────────────
export function* bfs(g: Graph, start: string): Generator<Step, string[]> {
  const adj = adjacency(g);
  const result: string[] = [];
  const q = [start];
  const visited = new Set([start]);
  yield { line: 1, note: `push ${start}`, frontier: [...q], visited: [] };
  while (q.length) {
    const curr = q.shift()!;
    result.push(curr);
    yield { line: 3, note: `visit ${curr}`, current: curr, frontier: [...q], visited: [...result] };
    for (const [to] of adj.get(curr)!) {
      if (visited.has(to)) continue;
      visited.add(to);
      q.push(to);
      yield {
        line: 5,
        note: `enqueue ${to}`,
        current: curr,
        edge: [curr, to],
        frontier: [...q],
        visited: [...result],
      };
    }
  }
  return result;
}

export function* dfs(g: Graph, start: string): Generator<Step, string[]> {
  const adj = adjacency(g);
  const result: string[] = [];
  const s = [start];
  const visited = new Set<string>();
  yield { line: 1, note: `push ${start}`, frontier: [...s], visited: [] };
  while (s.length) {
    const curr = s.pop()!;
    if (visited.has(curr)) continue;
    visited.add(curr);
    result.push(curr);
    yield { line: 3, note: `visit ${curr}`, current: curr, frontier: [...s], visited: [...result] };
    // Pushed in reverse, so neighbours are explored in insertion order.
    for (const [to] of [...adj.get(curr)!].reverse()) {
      if (visited.has(to)) continue;
      s.push(to);
      yield {
        line: 5,
        note: `push ${to}`,
        current: curr,
        edge: [curr, to],
        frontier: [...s],
        visited: [...result],
      };
    }
  }
  return result;
}

// ── Shortest paths ─────────────────────────────────────────────────────────────────────────────
export function* dijkstra(g: Graph, src: string, dest: string): Generator<Step, PathResult> {
  const adj = adjacency(g);
  const dist = new Map(g.nodes.map((n) => [n, Infinity]));
  const parent = new Map<string, string>();
  const done: string[] = [];
  dist.set(src, 0);
  const pq = new MinHeap<string>();
  pq.push(0, src);
  yield { line: 2, note: `dist[${src}] = 0`, frontier: [src], visited: [] };
  while (pq.size) {
    const [d, u] = pq.pop();
    if (d > dist.get(u)!) continue; // stale entry
    done.push(u);
    yield {
      line: 4,
      note: `settle ${u} at ${d}`,
      current: u,
      frontier: pq.values(),
      visited: [...done],
    };
    if (u === dest) break; // GraphSTL stops once the target is settled
    for (const [v, w] of adj.get(u)!) {
      const nd = dist.get(u)! + w;
      yield {
        line: 7,
        note: `try ${u}→${v}: ${nd}`,
        current: u,
        edge: [u, v],
        frontier: pq.values(),
        visited: [...done],
      };
      if (nd < dist.get(v)!) {
        dist.set(v, nd);
        parent.set(v, u);
        pq.push(nd, v);
        yield {
          line: 8,
          note: `dist[${v}] = ${nd}`,
          current: u,
          edge: [u, v],
          frontier: pq.values(),
          visited: [...done],
        };
      }
    }
  }
  if (dist.get(dest) === Infinity) return { cost: Infinity, path: [] };
  const path = pathTo(parent, src, dest);
  yield {
    line: 11,
    note: `cost ${dist.get(dest)}`,
    frontier: [],
    visited: [...done],
    lit: { nodes: path, edges: pathEdges(path) },
  };
  return { cost: dist.get(dest)!, path };
}

export function* aStar(
  g: Graph,
  src: string,
  dest: string,
  h: (a: string, b: string) => number,
): Generator<Step, PathResult> {
  const adj = adjacency(g);
  const gScore = new Map(g.nodes.map((n) => [n, Infinity]));
  const parent = new Map<string, string>();
  const closed: string[] = [];
  gScore.set(src, 0);
  const open = new MinHeap<string>();
  open.push(h(src, dest), src);
  yield {
    line: 2,
    note: `f(${src}) = h = ${h(src, dest).toFixed(1)}`,
    frontier: [src],
    visited: [],
  };
  while (open.size) {
    const [, curr] = open.pop();
    closed.push(curr);
    yield {
      line: 4,
      note: `expand ${curr}`,
      current: curr,
      frontier: open.values(),
      visited: [...closed],
    };
    if (curr === dest) break;
    for (const [to, w] of adj.get(curr)!) {
      const tentative = gScore.get(curr)! + w;
      yield {
        line: 6,
        note: `g(${to}) via ${curr} = ${tentative}`,
        current: curr,
        edge: [curr, to],
        frontier: open.values(),
        visited: [...closed],
      };
      if (tentative < gScore.get(to)!) {
        parent.set(to, curr);
        gScore.set(to, tentative);
        open.push(tentative + h(to, dest), to);
        yield {
          line: 8,
          note: `f(${to}) = ${(tentative + h(to, dest)).toFixed(1)}`,
          current: curr,
          edge: [curr, to],
          frontier: open.values(),
          visited: [...closed],
        };
      }
    }
  }
  if (gScore.get(dest) === Infinity) return { cost: Infinity, path: [] };
  const path = pathTo(parent, src, dest);
  yield {
    line: 11,
    note: `cost ${gScore.get(dest)}`,
    frontier: [],
    visited: [...closed],
    lit: { nodes: path, edges: pathEdges(path) },
  };
  return { cost: gScore.get(dest)!, path };
}

export function* bellmanFord(g: Graph, src: string, dest: string): Generator<Step, PathResult> {
  const adj = adjacency(g);
  const edges: Edge[] = [];
  for (const [u, list] of adj) for (const [v, w] of list) edges.push([u, v, w]);
  const dist = new Map(g.nodes.map((n) => [n, Infinity]));
  const parent = new Map<string, string>();
  dist.set(src, 0);
  const reached = () => g.nodes.filter((n) => dist.get(n)! < Infinity);
  for (let i = 0; i < g.nodes.length - 1; i++) {
    let updated = false;
    yield {
      line: 2,
      note: `pass ${i + 1} of ${g.nodes.length - 1}`,
      frontier: [],
      visited: reached(),
    };
    for (const [u, v, w] of edges) {
      if (dist.get(u) === Infinity || dist.get(u)! + w >= dist.get(v)!) continue;
      dist.set(v, dist.get(u)! + w);
      parent.set(v, u);
      updated = true;
      yield {
        line: 5,
        note: `dist[${v}] = ${dist.get(v)}`,
        current: v,
        edge: [u, v],
        frontier: [],
        visited: reached(),
      };
    }
    if (!updated) {
      yield { line: 7, note: "no relaxations, stop early", frontier: [], visited: reached() };
      break;
    }
  }
  for (const [u, v, w] of edges)
    if (dist.get(u) !== Infinity && dist.get(u)! + w < dist.get(v)!) {
      yield { line: 9, note: "negative cycle", edge: [u, v], frontier: [], visited: reached() };
      return { cost: -Infinity, path: [], negativeCycle: true };
    }
  if (dist.get(dest) === Infinity) return { cost: Infinity, path: [] };
  const path = pathTo(parent, src, dest);
  yield {
    line: 10,
    note: `cost ${dist.get(dest)}`,
    frontier: [],
    visited: reached(),
    lit: { nodes: path, edges: pathEdges(path) },
  };
  return { cost: dist.get(dest)!, path };
}

export function* floydWarshall(g: Graph, show?: [string, string]): Generator<Step, FwResult> {
  const { nodes } = g;
  const dist: FwResult["dist"] = {};
  const next: Record<string, Record<string, string>> = {};
  for (const u of nodes) {
    dist[u] = {};
    next[u] = { [u]: u };
    for (const v of nodes) dist[u][v] = u === v ? 0 : Infinity;
  }
  for (const [u, list] of adjacency(g))
    for (const [v, w] of list)
      if (w < dist[u][v]) {
        dist[u][v] = w;
        next[u][v] = v;
      }
  yield { line: 2, note: "dist = edge weights", frontier: [], visited: [] };
  for (const k of nodes) {
    let improved = 0;
    for (const i of nodes)
      for (const j of nodes)
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
          next[i][j] = next[i][k];
          improved++;
        }
    yield {
      line: 5,
      note: `via ${k}: ${improved} pair${improved === 1 ? "" : "s"} shortened`,
      current: k,
      frontier: [],
      visited: nodes.slice(0, nodes.indexOf(k) + 1),
    };
  }
  const path = (src: string, dest: string) => {
    if (!(dist[src]?.[dest] < Infinity)) return [];
    const out = [src];
    for (let at = src, guard = nodes.length; at !== dest && guard--;)
      out.push((at = next[at][dest]));
    return out[out.length - 1] === dest ? out : [];
  };
  const hasNegativeCycle = nodes.some((u) => dist[u][u] < 0);
  if (show) {
    const p = path(show[0], show[1]);
    yield {
      line: 8,
      note: p.length ? `${show[0]}→${show[1]} = ${dist[show[0]][show[1]]}` : "unreachable",
      frontier: [],
      visited: [...nodes],
      lit: { nodes: p, edges: pathEdges(p) },
    };
  }
  return { dist, hasNegativeCycle, path };
}

// ── Spanning tree ──────────────────────────────────────────────────────────────────────────────
export function* kruskalMst(g: Graph): Generator<Step, MstResult> {
  const index = new Map(g.nodes.map((n, i) => [n, i]));
  const all: Edge[] = [];
  for (const [u, list] of adjacency(g))
    for (const [v, w] of list) if (g.directed || index.get(u)! < index.get(v)!) all.push([u, v, w]);
  all.sort((a, b) => a[2] - b[2]); // std::sort is not stable; ties keep input order here
  const parent = new Map(g.nodes.map((n) => [n, n]));
  const find = (x: string): string =>
    parent.get(x) === x ? x : (parent.set(x, find(parent.get(x)!)), parent.get(x)!);
  const mst: [string, string][] = [];
  let total = 0;
  yield { line: 2, note: `${all.length} edges sorted by weight`, frontier: [], visited: [] };
  for (const [u, v, w] of all) {
    const lit = { nodes: [...new Set(mst.flat())], edges: [...mst] };
    if (find(u) === find(v)) {
      yield {
        line: 4,
        note: `skip ${u}–${v} (cycle)`,
        edge: [u, v],
        frontier: [],
        visited: [],
        lit,
      };
      continue;
    }
    parent.set(find(u), find(v));
    mst.push([u, v]);
    total += w;
    yield {
      line: 6,
      note: `take ${u}–${v} (${w})`,
      edge: [u, v],
      frontier: [],
      visited: [],
      lit: { nodes: [...new Set(mst.flat())], edges: [...mst] },
    };
  }
  return { total, edges: mst };
}

// ── Components and ordering ────────────────────────────────────────────────────────────────────
export function* tarjanScc(g: Graph): Generator<Step, string[][]> {
  const adj = adjacency(g);
  const ids = new Map<string, number>();
  const low = new Map<string, number>();
  const onStack = new Set<string>();
  const st: string[] = [];
  const result: string[][] = [];
  let counter = 0;
  const steps: Step[] = [];
  const snap = (s: Omit<Step, "frontier" | "visited" | "groups">) =>
    steps.push({
      ...s,
      frontier: [...st],
      visited: [...ids.keys()],
      groups: result.map((c) => [...c]),
    });

  const connect = (at: string) => {
    st.push(at);
    onStack.add(at);
    ids.set(at, counter);
    low.set(at, counter++);
    snap({ line: 2, note: `id[${at}] = low[${at}] = ${ids.get(at)}`, current: at });
    for (const [to] of adj.get(at)!) {
      if (!ids.has(to)) {
        connect(to);
        low.set(at, Math.min(low.get(at)!, low.get(to)!));
      } else if (onStack.has(to)) low.set(at, Math.min(low.get(at)!, ids.get(to)!));
      snap({ line: 5, note: `low[${at}] = ${low.get(at)}`, current: at, edge: [at, to] });
    }
    if (ids.get(at) === low.get(at)) {
      const comp: string[] = [];
      for (;;) {
        const node = st.pop()!;
        onStack.delete(node);
        comp.push(node);
        if (node === at) break;
      }
      result.push(comp);
      snap({ line: 8, note: `SCC {${comp.join(", ")}}`, current: at });
    }
  };
  for (const n of g.nodes) if (!ids.has(n)) connect(n);
  yield* steps;
  return result;
}

export function* kosarajuScc(g: Graph): Generator<Step, string[][]> {
  const adj = adjacency(g);
  const visited = new Set<string>();
  const order: string[] = [];
  const steps: Step[] = [];
  const dfs1 = (u: string) => {
    visited.add(u);
    for (const [v] of adj.get(u)!) if (!visited.has(v)) dfs1(v);
    order.push(u);
    steps.push({ line: 2, note: `finish ${u}`, current: u, frontier: [], visited: [...order] });
  };
  for (const n of g.nodes) if (!visited.has(n)) dfs1(n);
  const transposed = new Map<string, string[]>(g.nodes.map((n) => [n, []]));
  for (const [u, list] of adj) for (const [v] of list) transposed.get(v)!.push(u);
  steps.push({ line: 4, note: "transpose the graph", frontier: [], visited: [...order] });
  visited.clear();
  const result: string[][] = [];
  const dfs2 = (u: string, comp: string[]) => {
    visited.add(u);
    comp.push(u);
    for (const v of transposed.get(u)!) if (!visited.has(v)) dfs2(v, comp);
  };
  for (const u of [...order].reverse()) {
    if (visited.has(u)) continue;
    const comp: string[] = [];
    dfs2(u, comp);
    result.push(comp);
    steps.push({
      line: 6,
      note: `SCC {${comp.join(", ")}}`,
      current: u,
      frontier: [],
      visited: [...visited],
      groups: result.map((c) => [...c]),
    });
  }
  yield* steps;
  return result;
}

export function* kahnTopoSort(g: Graph): Generator<Step, string[]> {
  const adj = adjacency(g);
  const indeg = new Map(g.nodes.map((n) => [n, 0]));
  for (const list of adj.values()) for (const [v] of list) indeg.set(v, indeg.get(v)! + 1);
  const q = g.nodes.filter((n) => indeg.get(n) === 0);
  const result: string[] = [];
  yield { line: 2, note: `in-degree 0: ${q.join(", ") || "none"}`, frontier: [...q], visited: [] };
  while (q.length) {
    const curr = q.shift()!;
    result.push(curr);
    yield { line: 4, note: `emit ${curr}`, current: curr, frontier: [...q], visited: [...result] };
    for (const [v] of adj.get(curr)!) {
      indeg.set(v, indeg.get(v)! - 1);
      if (indeg.get(v) === 0) q.push(v);
      yield {
        line: 6,
        note: `in-degree[${v}] = ${indeg.get(v)}`,
        current: curr,
        edge: [curr, v],
        frontier: [...q],
        visited: [...result],
      };
    }
  }
  if (result.length !== g.nodes.length) {
    yield { line: 8, note: "cycle detected: returns {}", frontier: [], visited: [...result] };
    return [];
  }
  return result;
}

/** Drains a generator, returning its steps and final result. */
export function drain<R>(gen: Generator<Step, R>): { steps: Step[]; result: R } {
  const steps: Step[] = [];
  for (;;) {
    const r = gen.next();
    if (r.done) return { steps, result: r.value };
    steps.push(r.value);
  }
}
