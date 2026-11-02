import { describe, expect, it } from "vitest";
import { SCRAMBLE_CHARS, scrambleDuration, scrambleFrame } from "./scramble";

describe("scrambleFrame", () => {
  it("is fully noise at 0 and exact at 1", () => {
    const zero = scrambleFrame("SKILLS", 0, () => 0);
    expect(zero).toBe(SCRAMBLE_CHARS[0].repeat(6));
    expect(scrambleFrame("SKILLS", 1)).toBe("SKILLS");
  });

  it("resolves left to right and keeps length", () => {
    const mid = scrambleFrame("PROJECTS", 0.5, () => 0.99);
    expect(mid.slice(0, 4)).toBe("PROJ");
    expect(mid).toHaveLength(8);
  });

  it("preserves spaces", () => {
    expect(scrambleFrame("A B C", 0, () => 0.5)[1]).toBe(" ");
  });

  it("clamps progress", () => {
    expect(scrambleFrame("OK", 7)).toBe("OK");
  });

  it("keeps duration inside 400–600ms", () => {
    expect(scrambleDuration("A")).toBe(400);
    expect(scrambleDuration("A".repeat(100))).toBe(600);
  });
});
