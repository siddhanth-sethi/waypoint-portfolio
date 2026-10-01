import { describe, expect, it } from "vitest";
import { hexToHsl, isBannedOrange, isBannedRed } from "../color";
import { keyframes, sample, type WorldColors } from "./palette";
import { progressAt, valueAt } from "./path";
import { autoTier, cheaper, FpsWatch, lower } from "./quality";

describe("world palette (Hard Rules 1–2)", () => {
  const bad = (c: WorldColors) =>
    Object.entries(c).filter(
      ([, hex]) => isBannedRed(hexToHsl(hex)) || isBannedOrange(hexToHsl(hex)),
    );

  it("no keyframe colour is red or orange", () => {
    for (const k of Object.values(keyframes)) expect(bad(k)).toEqual([]);
  });

  it("no moment of the day is red or orange, including every dusk step", () => {
    for (let i = 0; i <= 200; i++) expect(bad(sample(i / 200)), `t=${i / 200}`).toEqual([]);
  });

  it("blue hour is violet and teal", () => {
    const { h: horizon } = hexToHsl(sample(0.5).horizon);
    const { h: band } = hexToHsl(sample(0.5).band);
    expect(horizon).toBeGreaterThan(240);
    expect(horizon).toBeLessThan(290);
    expect(band).toBeGreaterThan(160);
    expect(band).toBeLessThan(200);
  });
});

describe("scroll → spline", () => {
  const anchors = [0, 1000, 2000, 4000];

  it("sits exactly on a waypoint at its anchor", () => {
    expect(progressAt(0, anchors)).toBe(0);
    expect(progressAt(1000, anchors)).toBe(1);
    expect(progressAt(4000, anchors)).toBe(3);
  });

  it("clamps before the first and after the last anchor", () => {
    expect(progressAt(-50, anchors)).toBe(0);
    expect(progressAt(9999, anchors)).toBe(3);
  });

  it("eases between anchors and is monotonic", () => {
    expect(progressAt(1500, anchors)).toBeCloseTo(1.5);
    expect(progressAt(1100, anchors) - 1).toBeLessThan(0.1);
    let prev = -1;
    for (let y = 0; y <= 4000; y += 25) {
      const u = progressAt(y, anchors);
      expect(u).toBeGreaterThanOrEqual(prev);
      prev = u;
    }
  });

  it("blends per-waypoint values", () => {
    expect(valueAt(0.5, [0, 1, 1])).toBeCloseTo(0.5);
    expect(valueAt(2, [0, 1, 0.4])).toBeCloseTo(0.4);
  });
});

describe("quality tiers (brief §8.4)", () => {
  it("maps detect-gpu tiers, capping phones at Medium", () => {
    expect(autoTier({ tier: 0 })).toBe("off");
    expect(autoTier({ tier: 1 })).toBe("low");
    expect(autoTier({ tier: 2 })).toBe("medium");
    expect(autoTier({ tier: 3 })).toBe("high");
    expect(autoTier({ tier: 3, isMobile: true })).toBe("medium");
  });

  it("steps down one tier at a time, ending at Off", () => {
    expect(lower("ultra")).toBe("high");
    expect(lower("low")).toBe("off");
    expect(lower("off")).toBe("off");
    expect(cheaper("high", "low")).toBe("low");
  });

  it("downgrades after 2s under 45fps, not during warm-up, and not when fast", () => {
    const slow = new FpsWatch();
    let fired = 0;
    for (let i = 0; i < 30 * 6; i++) if (slow.tick(1 / 30)) fired++; // 6s at 30fps
    expect(fired).toBeGreaterThanOrEqual(1);

    const fast = new FpsWatch();
    for (let i = 0; i < 60 * 6; i++) expect(fast.tick(1 / 60)).toBe(false);

    const warm = new FpsWatch();
    for (let i = 0; i < 30 * 2.5; i++) expect(warm.tick(1 / 30)).toBe(false); // still warming up
  });
});

describe("poster fallback (brief §8.4)", () => {
  it("has a Night and Day AVIF poster for every biome, each under 200 KB", async () => {
    const { statSync } = await import("node:fs");
    const { BIOMES } = await import("./layout");
    for (const b of BIOMES)
      for (const t of ["night", "day"]) {
        const f = new URL(`../../public/posters/${b}-${t}.avif`, import.meta.url);
        expect(statSync(f).size, `${b}-${t}`).toBeLessThan(200 * 1024);
      }
  });

  it("every waypoint has a camera shot and belongs to a biome", async () => {
    const { shots, BIOMES } = await import("./layout");
    const { waypointDefs } = await import("../../content/waypoints");
    for (const w of waypointDefs) {
      expect(shots[w.id], w.id).toBeDefined();
      expect(BIOMES).toContain(shots[w.id].biome);
    }
  });
});
