import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast } from "./contrast";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

/** Reads the hex tokens declared in the first block that opens with `selector {`. */
function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf("\n}", start));
  const out: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{3,6})\s*;/gi)) {
    out[name] = value;
  }
  return out;
}

const themes = { night: tokens(':root,\n[data-theme="night"]'), day: tokens('[data-theme="day"]') };

// Text tokens need 4.5:1 (body copy). Gold is graphics-only (sigils, emblems) → 3:1 (WCAG 1.4.11).
const textTokens = ["text", "text-muted", "accent", "accent-2", "accent-3"];

describe.each(Object.entries(themes))("%s theme meets WCAG AA", (_, t) => {
  it("declares every token under test", () => {
    for (const k of [...textTokens, "gold-pale", "bg", "bg-elev"]) expect(t[k], k).toBeDefined();
  });

  for (const surface of ["bg", "bg-elev"]) {
    it.each(textTokens)(`%s on ${surface} ≥ 4.5`, (k) => {
      expect(contrast(t[k], t[surface])).toBeGreaterThanOrEqual(4.5);
    });
    it(`gold-pale on ${surface} ≥ 3`, () => {
      expect(contrast(t["gold-pale"], t[surface])).toBeGreaterThanOrEqual(3);
    });
    it(`bg text on text fill (primary button) ≥ 4.5`, () => {
      expect(contrast(t.bg, t.text)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
