// tokens.server — reads the colour tokens declared in app/globals.css (build time only), so /lab
// and the contrast test always describe the CSS that actually ships.
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

const css = readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");

export function readTokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf("\n}", start));
  const out: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/--([a-z0-9-]+):\s*([^;]+);/gi))
    out[name] = value.trim();
  return out;
}

export const themeSelectors = {
  night: ':root,\n[data-theme="night"]',
  day: '[data-theme="day"]',
} as const;
