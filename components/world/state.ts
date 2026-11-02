// state — per-frame world values shared by every scene component without React re-renders. The Director
// writes them first each frame; everything else only reads.
import { Color, Vector3 } from "three";
import type { WorldColors } from "@/lib/world/palette";
import type { LiveTier } from "@/lib/world/quality";

export type ColorSet = Record<keyof WorldColors, Color>;

const keys: (keyof WorldColors)[] = [
  "zenith",
  "horizon",
  "band",
  "fog",
  "light",
  "hemiSky",
  "hemiGround",
  "terrain",
  "rock",
  "grassBase",
  "grassTip",
  "cloudLit",
  "cloudShade",
];

export const world = {
  /** Spline parameter in section units. */
  u: 0,
  /** 0 = night, 1 = day, after the section's night bias. */
  day: 0,
  time: 0,
  tier: "high" as LiveTier,
  sunDir: new Vector3(-0.6, 0.4, -0.75).normalize(),
  colors: Object.fromEntries(keys.map((k) => [k, new Color()])) as ColorSet,
  /** Set by tooling (posters): pin the camera to a section index. */
  override: null as number | null,
  /** Which discipline card is hovered in About (lights its sigil stone). */
  discipline: null as string | null,
  /** Scan Mode (lib/scan.ts): wave origin in CSS pixels and start time (performance.now). */
  scan: { on: false, x: 0, y: 0, since: 0 },
};

/** Brand accents for world objects, in the palette's families (brief §6.2). */
export const accents = {
  mint: new Color("#6ee7c8"),
  ice: new Color("#9ad7ff"),
  violet: new Color("#a78bfa"),
  edge: new Color("#e2f4ff"),
};
