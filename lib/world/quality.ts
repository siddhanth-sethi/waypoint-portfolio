// quality — graphics tiers like a game's settings menu (brief §8.4). Auto picks a starting tier from the GPU,
// then an FPS watchdog steps down one tier when the frame rate stays under 45 for 2 seconds. It never steps
// back up during a session.

export type Tier = "ultra" | "high" | "medium" | "low" | "off";
export type GraphicsPref = "auto" | Tier;
export type LiveTier = Exclude<Tier, "off">;

export type TierSettings = {
  dpr: number;
  grass: number;
  stars: number;
  bloom: boolean;
  godRays: boolean;
  /** Physical transmission on the crystal (an extra render pass). */
  transmission: boolean;
  /** Low tier freezes the cloud layer. */
  animatedClouds: boolean;
};

export const TIERS: Record<LiveTier, TierSettings> = {
  ultra: {
    dpr: 2,
    grass: 40_000,
    stars: 3000,
    bloom: true,
    godRays: true,
    transmission: true,
    animatedClouds: true,
  },
  high: {
    dpr: 1.75,
    grass: 28_000,
    stars: 2400,
    bloom: true,
    godRays: true,
    transmission: true,
    animatedClouds: true,
  },
  medium: {
    dpr: 1.5,
    grass: 12_000,
    stars: 1500,
    bloom: true,
    godRays: false,
    transmission: false,
    animatedClouds: true,
  },
  low: {
    dpr: 1,
    grass: 3_000,
    stars: 800,
    bloom: false,
    godRays: false,
    transmission: false,
    animatedClouds: false,
  },
};

export const ORDER: Tier[] = ["ultra", "high", "medium", "low", "off"];

export const lower = (t: Tier): Tier => ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(t) + 1)];

/** The lower (cheaper) of two tiers. */
export const cheaper = (a: Tier, b: Tier): Tier => (ORDER.indexOf(a) >= ORDER.indexOf(b) ? a : b);

/** detect-gpu's tier 0–3 → our starting tier. Phones and tablets start no higher than Medium. */
export function autoTier({ tier, isMobile }: { tier: number; isMobile?: boolean }): Tier {
  if (tier <= 0) return "off";
  if (tier === 1) return "low";
  if (tier === 2 || isMobile) return "medium";
  return "high";
}

/**
 * Rolling frame-rate check. `tick` takes frame delta in seconds and returns true once when the average FPS
 * over the last `window` ms has stayed below `threshold` (after a warm-up for shader compilation). Then it
 * resets, so the next tier gets a fresh chance.
 */
export class FpsWatch {
  private frames: number[] = [];
  private sum = 0;
  private elapsed = 0;

  constructor(
    private threshold = 45,
    private window = 2000,
    private warmup = 3000,
  ) {}

  tick(dt: number): boolean {
    const ms = Math.min(dt * 1000, 1000);
    this.elapsed += ms;
    this.frames.push(ms);
    this.sum += ms;
    while (this.sum - this.frames[0] >= this.window) this.sum -= this.frames.shift()!;
    if (this.elapsed < this.warmup || this.sum < this.window * 0.95) return false;
    const fps = (this.frames.length * 1000) / this.sum;
    if (fps >= this.threshold) return false;
    this.reset();
    return true;
  }

  fps(): number {
    return this.sum ? (this.frames.length * 1000) / this.sum : 0;
  }

  reset() {
    this.frames = [];
    this.sum = 0;
    this.elapsed = 0;
  }
}
