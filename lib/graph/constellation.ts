// constellation — seeded random weighted graphs laid out as stars (brief §10.03 "Constellation
// Pathfinder"). Connected (a distance MST plus each star's nearest neighbours), weights are
// ceil(distance / 60), so straight-line distance / 60 is an admissible A* heuristic.
import type { Edge, Graph } from "./algorithms";

export type Star = { id: string; x: number; y: number };
export type Constellation = { stars: Star[]; graph: Graph; h: (a: string, b: string) => number };

const UNIT = 60;

function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export function constellation(
  seed: number,
  n: number,
  directed: boolean,
  W = 1000,
  H = 560,
): Constellation {
  const r = rng(seed);
  const stars: Star[] = [];
  const minGap = Math.sqrt((W * H) / n) * 0.62;
  for (let tries = 0; stars.length < n && tries < 5000; tries++) {
    const x = 60 + r() * (W - 120);
    const y = 50 + r() * (H - 100);
    if (stars.every((s) => Math.hypot(s.x - x, s.y - y) >= minGap))
      stars.push({ id: String.fromCharCode(65 + stars.length), x, y });
  }
  const at = new Map(stars.map((s) => [s.id, s]));
  const d = (a: string, b: string) =>
    Math.hypot(at.get(a)!.x - at.get(b)!.x, at.get(a)!.y - at.get(b)!.y);

  // Undirected skeleton: Prim's MST over distances (connected), then each star's nearest neighbour.
  const pairs = new Set<string>();
  const key = (a: string, b: string) => (a < b ? `${a}${b}` : `${b}${a}`);
  const inTree = new Set([stars[0].id]);
  while (inTree.size < stars.length) {
    let best: [string, string] | null = null;
    for (const a of inTree)
      for (const s of stars)
        if (!inTree.has(s.id) && (!best || d(a, s.id) < d(...best))) best = [a, s.id];
    pairs.add(key(...best!));
    inTree.add(best![1]);
  }
  for (const s of stars) {
    const near = stars.filter((o) => o.id !== s.id).sort((a, b) => d(s.id, a.id) - d(s.id, b.id));
    for (const o of near.slice(0, 2)) if (r() < 0.75) pairs.add(key(s.id, o.id));
  }

  const edges: Edge[] = [...pairs].map((p) => {
    let [a, b] = [p[0], p[1]];
    // Directed: mostly left → right, a quarter reversed, so cycles (and SCCs) appear naturally.
    if (directed && at.get(a)!.x > at.get(b)!.x !== r() < 0.25) [a, b] = [b, a];
    return [a, b, Math.ceil(d(a, b) / UNIT)];
  });
  return {
    stars,
    graph: { nodes: stars.map((s) => s.id), edges, directed },
    h: (a, b) => d(a, b) / UNIT,
  };
}
