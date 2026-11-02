import { describe, expect, it } from "vitest";
import { graphstlDemo } from "@/content/projects";
import { dijkstra } from "./dijkstra";

describe("dijkstra", () => {
  it("matches the claim shown next to GraphSTL's demo graph", () => {
    const { nodes, edges } = graphstlDemo;
    expect(dijkstra(nodes, edges, "A", "F")).toEqual({ cost: 8, path: ["A", "C", "D", "F"] });
    expect(graphstlDemo.code.join("\n")).toContain("// cost = 8, path = A C D F");
  });

  it("returns an empty path when unreachable", () => {
    expect(dijkstra(["A", "B"], [], "A", "B")).toEqual({ cost: Infinity, path: [] });
  });

  it("respects direction", () => {
    expect(dijkstra(["A", "B"], [["B", "A", 1]], "A", "B").path).toEqual([]);
    expect(dijkstra(["A", "B"], [["B", "A", 1]], "A", "B", false).path).toEqual(["A", "B"]);
  });
});
