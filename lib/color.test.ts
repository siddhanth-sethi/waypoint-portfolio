import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hexToHsl, isBannedOrange, isBannedRed } from "./color";

describe("hue guards", () => {
  it("flags reds and crimsons", () => {
    expect(isBannedRed(hexToHsl("#ff0000"))).toBe(true);
    expect(isBannedRed(hexToHsl("#dc143c"))).toBe(true);
    expect(isBannedRed(hexToHsl("#6ee7c8"))).toBe(false);
  });

  it("flags saturated orange but allows pale gold", () => {
    expect(isBannedOrange(hexToHsl("#ff8c00"))).toBe(true);
    expect(isBannedOrange(hexToHsl("#eadfb4"))).toBe(false);
  });

  it("globals.css contains no banned hex colours", () => {
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    const hexes = css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    expect(hexes.length).toBeGreaterThan(0);
    const bad = hexes.filter((h) => isBannedRed(hexToHsl(h)) || isBannedOrange(hexToHsl(h)));
    expect(bad).toEqual([]);
  });
});
