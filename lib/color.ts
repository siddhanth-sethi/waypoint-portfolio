// color — hue guards for Hard Rules 1 and 2 (no red, no saturated orange).

export type Hsl = { h: number; s: number; l: number };

export function hexToHsl(hex: string): Hsl {
  const m = hex.replace("#", "");
  const full = m.length === 3 ? [...m].map((c) => c + c).join("") : m.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  return rgbToHsl(r, g, b);
}

export function rgbToHsl(r: number, g: number, b: number): Hsl {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  return { h, s: s * 100, l: l * 100 };
}

/** Red band: 340°–20° with visible saturation (>25%, per the acceptance checklist). */
export function isBannedRed({ h, s }: Hsl): boolean {
  return s > 25 && (h >= 340 || h <= 20);
}

/** Orange band: 20°–45°, allowed only as pale desaturated gold (s ≤ 35, l ≥ 75). */
export function isBannedOrange({ h, s, l }: Hsl): boolean {
  return s > 25 && h > 20 && h < 45 && !(s <= 35 && l >= 75);
}
