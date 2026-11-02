import { describe, expect, it } from "vitest";
import { score } from "./search";

describe("palette score", () => {
  it("matches everything on an empty query", () => {
    expect(score("Go to Work", "")).toBeGreaterThan(0);
  });

  it("requires every word to appear", () => {
    expect(score("Go to Work", "wor")).toBeGreaterThan(0);
    expect(score("Go to Work", "wor skills")).toBe(0);
    expect(score("Go to Work", "xyz")).toBe(0);
  });

  it("is case-insensitive", () => {
    expect(score("LOGPORT case study", "logport")).toBeGreaterThan(0);
  });

  it("ranks word-start matches above mid-word matches", () => {
    expect(score("Open settings", "set")).toBeGreaterThan(score("Reset progress", "set"));
  });

  it("ranks earlier matches above later ones", () => {
    expect(score("Skills · core", "skills")).toBeGreaterThan(score("Go to Skills", "skills"));
  });
});
