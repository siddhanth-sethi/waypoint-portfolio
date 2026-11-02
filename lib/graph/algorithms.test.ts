import { describe, expect, it } from "vitest";
import { graphstlDemo } from "@/content/projects";
import {
  aStar,
  bellmanFord,
  bfs,
  dfs,
  dijkstra,
  drain,
  floydWarshall,
  kahnTopoSort,
  kosarajuScc,
  kruskalMst,
  tarjanScc,
  type Edge,
  type Graph,
} from "./algorithms";

const demo: Graph = { nodes: graphstlDemo.nodes, edges: graphstlDemo.edges, directed: true };
const zero = () => 0;

function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
function randomGraph(seed: number, directed: boolean, n = 8, p = 0.3): Graph {
  const r = rng(seed);
  const nodes = Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
  const edges: Edge[] = [];
  for (const a of nodes)
    for (const b of nodes)
      if (a < b || (directed && a !== b)) if (r() < p) edges.push([a, b, 1 + Math.floor(r() * 9)]);
  return { nodes, edges, directed };
}
const canon = (sccs: string[][]) => sccs.map((c) => [...c].sort().join("")).sort();

describe("shortest paths match GraphSTL's demo claim", () => {
  it("dijkstra, A*, Bellman-Ford and Floyd-Warshall agree: cost 8, path A C D F", () => {
    const expected = { cost: 8, path: ["A", "C", "D", "F"] };
    expect(drain(dijkstra(demo, "A", "F")).result).toEqual(expected);
    expect(drain(aStar(demo, "A", "F", zero)).result).toEqual(expected);
    expect(drain(bellmanFord(demo, "A", "F")).result).toEqual(expected);
    const fw = drain(floydWarshall(demo)).result;
    expect(fw.dist.A.F).toBe(8);
    expect(fw.path("A", "F")).toEqual(expected.path);
  });

  it("reports unreachable targets with an empty path", () => {
    const g: Graph = { nodes: ["A", "B"], edges: [["B", "A", 1]], directed: true };
    expect(drain(dijkstra(g, "A", "B")).result).toEqual({ cost: Infinity, path: [] });
    expect(drain(bellmanFord(g, "A", "B")).result).toEqual({ cost: Infinity, path: [] });
    expect(drain(floydWarshall(g)).result.path("A", "B")).toEqual([]);
  });
});

describe("cross-checks on 200 random graphs", () => {
  it("every shortest-path algorithm agrees on cost, in both directed and undirected graphs", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const g = randomGraph(seed, seed % 2 === 0);
      const fw = drain(floydWarshall(g)).result;
      for (const t of g.nodes.slice(1)) {
        const d = drain(dijkstra(g, "A", t)).result;
        expect(d.cost, `seed ${seed} A→${t}`).toBe(fw.dist.A[t]);
        expect(drain(aStar(g, "A", t, zero)).result.cost).toBe(d.cost);
        expect(drain(bellmanFord(g, "A", t)).result.cost).toBe(d.cost);
        if (d.path.length) {
          // The returned path really has that cost.
          const w = (a: string, b: string) =>
            Math.min(
              ...g.edges
                .filter(([x, y]) => (x === a && y === b) || (!g.directed && x === b && y === a))
                .map((e) => e[2]),
            );
          expect(d.path.slice(1).reduce((s, n, i) => s + w(d.path[i], n), 0)).toBe(d.cost);
        }
      }
    }
  });

  it("Kruskal's total equals a brute-force Prim on every undirected graph", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const g = randomGraph(seed, false, 7, 0.5);
      const { total, edges } = drain(kruskalMst(g)).result;
      // Prim, per connected component.
      let prim = 0;
      const seen = new Set<string>();
      for (const s of g.nodes) {
        if (seen.has(s)) continue;
        seen.add(s);
        for (;;) {
          let best: Edge | null = null;
          for (const e of g.edges) {
            const [a, b, w] = e;
            if (seen.has(a) !== seen.has(b) && (!best || w < best[2])) best = e;
          }
          if (!best) break;
          prim += best[2];
          seen.add(best[0]).add(best[1]);
        }
      }
      expect(total, `seed ${seed}`).toBe(prim);
      expect(new Set(edges.flat()).size).toBeLessThanOrEqual(g.nodes.length);
    }
  });

  it("Tarjan and Kosaraju find the same strongly connected components", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const g = randomGraph(seed, true, 9, 0.18);
      expect(canon(drain(tarjanScc(g)).result), `seed ${seed}`).toEqual(
        canon(drain(kosarajuScc(g)).result),
      );
    }
  });

  it("Kahn returns a valid order for a DAG and {} when there is a cycle", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const g = randomGraph(seed, true, 8, 0.25);
      const order = drain(kahnTopoSort(g)).result;
      const acyclic = drain(tarjanScc(g)).result.every((c) => c.length === 1);
      if (!acyclic) {
        expect(order).toEqual([]);
        continue;
      }
      expect(order).toHaveLength(g.nodes.length);
      const pos = new Map(order.map((n, i) => [n, i]));
      for (const [a, b] of g.edges) expect(pos.get(a)!).toBeLessThan(pos.get(b)!);
    }
  });
});

describe("GraphSTL semantics", () => {
  it("BFS and DFS visit in GraphSTL's order", () => {
    const g: Graph = {
      nodes: ["A", "B", "C", "D"],
      edges: [
        ["A", "B", 1],
        ["A", "C", 1],
        ["B", "D", 1],
      ],
      directed: true,
    };
    expect(drain(bfs(g, "A")).result).toEqual(["A", "B", "C", "D"]);
    expect(drain(dfs(g, "A")).result).toEqual(["A", "B", "D", "C"]);
  });

  it("Bellman-Ford returns the negative-cycle sentinel", () => {
    const g: Graph = {
      nodes: ["A", "B", "C"],
      edges: [
        ["A", "B", 1],
        ["B", "C", -3],
        ["C", "B", 1],
      ],
      directed: true,
    };
    const r = drain(bellmanFord(g, "A", "C")).result;
    expect(r.negativeCycle).toBe(true);
    expect(r.path).toEqual([]);
    expect(drain(floydWarshall(g)).result.hasNegativeCycle).toBe(true);
  });

  it("A* with an admissible heuristic expands no more nodes than Dijkstra", () => {
    const pos: Record<string, number> = { A: 0, B: 4, C: 2, D: 7, E: 5, F: 8 };
    const h = (a: string, b: string) => Math.abs(pos[b] - pos[a]) / 2;
    const a = drain(aStar(demo, "A", "F", h));
    const d = drain(dijkstra(demo, "A", "F"));
    expect(a.result).toEqual(d.result);
    const expanded = (s: typeof a.steps) => s.filter((x) => x.line === 4).length;
    expect(expanded(a.steps)).toBeLessThanOrEqual(expanded(d.steps));
  });

  it("every step points at a line of its excerpt", async () => {
    const { excerpts } = await import("./excerpts");
    const runs = {
      bfs: drain(bfs(demo, "A")).steps,
      dfs: drain(dfs(demo, "A")).steps,
      dijkstra: drain(dijkstra(demo, "A", "F")).steps,
      a_star: drain(aStar(demo, "A", "F", zero)).steps,
      bellman_ford: drain(bellmanFord(demo, "A", "F")).steps,
      floyd_warshall: drain(floydWarshall(demo, ["A", "F"])).steps,
      kruskal_mst: drain(kruskalMst({ ...demo, directed: false })).steps,
      tarjan_scc: drain(tarjanScc(demo)).steps,
      kosaraju_scc: drain(kosarajuScc(demo)).steps,
      kahn_topo_sort: drain(kahnTopoSort(demo)).steps,
    };
    for (const [id, steps] of Object.entries(runs)) {
      const lines = excerpts[id as keyof typeof excerpts].code.length;
      for (const s of steps) expect(s.line, id).toBeLessThan(lines);
    }
  });
});

describe("constellations", () => {
  it("are connected, deterministic, and keep A*'s heuristic admissible", async () => {
    const { constellation } = await import("./constellation");
    for (let seed = 1; seed <= 60; seed++) {
      const c = constellation(seed, 10, false);
      expect(c.stars).toHaveLength(10);
      expect(constellation(seed, 10, false).graph.edges).toEqual(c.graph.edges);
      const order = drain(bfs(c.graph, "A")).result;
      expect(order, `seed ${seed}`).toHaveLength(10);
      for (const t of c.graph.nodes) {
        const { cost } = drain(dijkstra(c.graph, "A", t)).result;
        expect(c.h("A", t)).toBeLessThanOrEqual(cost + 1e-9);
        expect(drain(aStar(c.graph, "A", t, c.h)).result.cost).toBe(cost);
      }
    }
  });
});
