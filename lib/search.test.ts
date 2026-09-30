import { describe, expect, it } from "vitest";
import { score } from "./search";

describe("palette score", () => {
  it("matches everything on an empty query", () => {
    expect(score("Go to Missions", "")).toBeGreaterThan(0);
  });

  it("requires every word to appear", () => {
    expect(score("Go to Missions", "miss")).toBeGreaterThan(0);
    expect(score("Go to Missions", "miss ranked")).toBe(0);
    expect(score("Go to Missions", "xyz")).toBe(0);
  });

  it("is case-insensitive", () => {
    expect(score("LOGSTREAM case study", "logstream")).toBeGreaterThan(0);
  });

  it("ranks word-start matches above mid-word matches", () => {
    expect(score("Open settings", "set")).toBeGreaterThan(score("Reset progress", "set"));
  });

  it("ranks earlier matches above later ones", () => {
    expect(score("Ranked · live stats", "ranked")).toBeGreaterThan(score("Go to Ranked", "ranked"));
  });
});
