// layout — where things are in the world and where the camera stands at each waypoint (brief §8.2).
// One floating island (radius 36, top at y≈0) above a cloud sea. Five biomes share its materials:
// vista (hero, character, loadout, off-duty), ruins (missions), sky (ranked, contact),
// library (archive, training) and path (journey, commissions).

export type V3 = readonly [number, number, number];
export type Biome = "vista" | "ruins" | "sky" | "library" | "path";

export const ISLAND_R = 36;

export const features = {
  plinth: [14, 0, -6] as V3,
  crystalY: 6.2,
  meadow: [-6, 0, 8] as V3,
  ruins: [-15, 0, -13] as V3,
  ruinsR: 7.5,
  monoliths: [-46, 8, 8] as V3,
  beacon: [29, 0, 19] as V3,
  beam: [-320, -60, -640] as V3,
};

type Shot = {
  pos: V3;
  look: V3;
  biome: Biome;
  /** 0 = follow the theme; 1 = full night regardless (stars out). */
  night: number;
  /** Fog density multiplier. */
  fog: number;
  /** Optional framing for portrait screens, where the same vertical FOV sees far less width. */
  portrait?: { pos: V3; look: V3 };
};

export const shots: Record<string, Shot> = {
  origin: {
    pos: [38, 9, 3],
    look: [-0.8, 5.5, -0.3],
    biome: "vista",
    night: 0,
    fog: 1,
    // Phones: pulled back, crystal centred low, under the hero text.
    portrait: { pos: [48, 14, 8], look: [14, 14, -6] },
  },
  about: { pos: [12, 8, 27], look: [-7, 0.5, 5], biome: "vista", night: 0, fog: 1 },
  missions: { pos: [2, 7.5, 8], look: [-15, 3, -13], biome: "ruins", night: 0.15, fog: 1.1 },
  ranked: { pos: [-8, 3.5, -4], look: [-18, 30, -60], biome: "sky", night: 0.62, fog: 0.8 },
  archive: { pos: [-20, 10, 22], look: [-46, 9, 6], biome: "library", night: 0.2, fog: 1.2 },
  training: { pos: [-24, 15, 32], look: [-48, 10, 2], biome: "library", night: 0.25, fog: 1.2 },
  journey: { pos: [-4, 4, 36], look: [22, 2, 22], biome: "path", night: 0.1, fog: 1 },
  commissions: { pos: [16, 5.5, 38], look: [29, 6, 19], biome: "path", night: 0.2, fog: 1 },
  loadout: { pos: [48, 24, 64], look: [0, 0, 0], biome: "vista", night: 0.15, fog: 0.75 },
  "off-duty": { pos: [70, 38, 96], look: [0, -4, 0], biome: "vista", night: 0.3, fog: 0.6 },
  contact: { pos: [74, 60, 112], look: [-20, 50, -80], biome: "sky", night: 0.85, fog: 0.5 },
};

export const BIOMES: Biome[] = ["vista", "ruins", "sky", "library", "path"];

/** The waypoint each biome's poster is rendered from. */
export const posterShot: Record<Biome, string> = {
  vista: "origin",
  ruins: "missions",
  sky: "ranked",
  library: "training",
  path: "commissions",
};

// ── Deterministic terrain ────────────────────────────────────────────────────────────────────────
function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function vnoise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
export function fbm(x: number, y: number, oct = 4) {
  let v = 0;
  let a = 0.5;
  for (let i = 0; i < oct; i++) {
    v += a * vnoise(x, y);
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 9.7;
    a *= 0.5;
  }
  return v;
}
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const flatten = (h: number, x: number, z: number, c: V3, r: number, to: number) => {
  const d = Math.hypot(x - c[0], z - c[2]);
  return h + (to - h) * (1 - smooth(r * 0.6, r, d));
};

/** Height of the island's top surface at (x, z). */
export function islandHeight(x: number, z: number): number {
  const r = Math.hypot(x, z) / ISLAND_R;
  let h = (fbm(x * 0.055 + 3, z * 0.055 - 1) - 0.45) * 3.2;
  h += smooth(0.2, 0.9, (-x - z) / ISLAND_R) * 2.2; // gentle rise to the north-west
  h = flatten(h, x, z, features.plinth, 5, 0.6);
  h = flatten(h, x, z, features.ruins, features.ruinsR + 2.5, 0.3);
  h = flatten(h, x, z, features.meadow, 9, 0.2);
  h = flatten(h, x, z, features.beacon, 4, 1.2);
  return h - smooth(0.82, 1.0, r) * 2.2;
}
