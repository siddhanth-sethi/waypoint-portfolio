// dijkstra — mirrors GraphSTL's dijkstra(g, src, dest) → { cost, path }. Grows into the Phase 5 simulation.

export type WeightedEdge = readonly [from: string, to: string, weight: number];

export function dijkstra(
  nodes: readonly string[],
  edges: readonly WeightedEdge[],
  src: string,
  dest: string,
  directed = true,
): { cost: number; path: string[] } {
  const adj = new Map<string, [string, number][]>(nodes.map((n) => [n, []]));
  for (const [a, b, w] of edges) {
    adj.get(a)!.push([b, w]);
    if (!directed) adj.get(b)!.push([a, w]);
  }
  const dist = new Map(nodes.map((n) => [n, Infinity]));
  const prev = new Map<string, string>();
  const done = new Set<string>();
  dist.set(src, 0);
  while (done.size < nodes.length) {
    let u: string | undefined;
    for (const n of nodes)
      if (!done.has(n) && (u === undefined || dist.get(n)! < dist.get(u)!)) u = n;
    if (u === undefined || dist.get(u) === Infinity) break;
    done.add(u);
    for (const [v, w] of adj.get(u)!) {
      const alt = dist.get(u)! + w;
      if (alt < dist.get(v)!) {
        dist.set(v, alt);
        prev.set(v, u);
      }
    }
  }
  if (dist.get(dest) === Infinity) return { cost: Infinity, path: [] };
  const path = [dest];
  while (path[0] !== src) path.unshift(prev.get(path[0])!);
  return { cost: dist.get(dest)!, path };
}
