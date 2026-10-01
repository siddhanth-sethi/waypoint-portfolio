// palette — the world's colours across the day (brief §6.1, §8.3). Three keyframes: night (0), blue hour
// (0.5) and day (1). Dusk passes through lavender, indigo and teal, never orange. Every keyframe and every
// interpolated step is checked against the banned-hue rules in lib/world/palette.test.ts.

export type WorldColors = {
  zenith: string;
  horizon: string;
  /** Low band just above the horizon: the teal of blue hour. */
  band: string;
  fog: string;
  /** Sun by day, moon by night. */
  light: string;
  hemiSky: string;
  hemiGround: string;
  terrain: string;
  rock: string;
  grassBase: string;
  grassTip: string;
  cloudLit: string;
  cloudShade: string;
};

export const keyframes: Record<"night" | "blue" | "day", WorldColors> = {
  night: {
    zenith: "#04060d",
    horizon: "#161d3a",
    band: "#1b2c4c",
    fog: "#0b1022",
    light: "#9ab8e8",
    hemiSky: "#27315c",
    hemiGround: "#06080f",
    terrain: "#15343a",
    rock: "#1a2034",
    grassBase: "#0b2a2c",
    grassTip: "#2f7f72",
    cloudLit: "#2c355c",
    cloudShade: "#0b1022",
  },
  blue: {
    zenith: "#2a2f6e",
    horizon: "#8c7dc9",
    band: "#5aa9b0",
    fog: "#6b679f",
    light: "#c9c2f0",
    hemiSky: "#6d6bb0",
    hemiGround: "#1d2140",
    terrain: "#2e5a5e",
    rock: "#3a3f66",
    grassBase: "#1e4c52",
    grassTip: "#6cc7b4",
    cloudLit: "#b3a8e0",
    cloudShade: "#3d3f78",
  },
  day: {
    zenith: "#7fb2de",
    horizon: "#dce8f2",
    band: "#eaf2f8",
    fog: "#d5e2ec",
    light: "#ffffff",
    hemiSky: "#cfe0f0",
    hemiGround: "#6c7e8c",
    terrain: "#5d8f86",
    rock: "#8a97aa",
    grassBase: "#2f6e63",
    grassTip: "#8fd9c0",
    cloudLit: "#ffffff",
    cloudShade: "#b8c8d8",
  },
};

export const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const toHex = (c: number[]) =>
  "#" +
  c
    .map((v) =>
      Math.round(Math.min(1, Math.max(0, v)) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

function mixHex(a: string, b: string, t: number) {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}

/** Colours at `day` ∈ [0, 1]: 0 = night, 0.5 = blue hour, 1 = day. */
export function sample(day: number): WorldColors {
  const t = Math.min(1, Math.max(0, day));
  const [a, b, k] =
    t < 0.5 ? [keyframes.night, keyframes.blue, t * 2] : [keyframes.blue, keyframes.day, t * 2 - 1];
  const out = {} as WorldColors;
  for (const key of Object.keys(a) as (keyof WorldColors)[]) out[key] = mixHex(a[key], b[key], k);
  return out;
}
