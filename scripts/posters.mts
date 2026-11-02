// posters — renders the "Off" tier's biome posters from the real world (brief §8.4): each biome's section,
// Ultra tier, DOM hidden, in Night and Day, encoded to AVIF. Usage: start `next start -p 3100`, then
// `npm run posters`. Needs a GPU: headless Chromium uses Metal on macOS via the flags below.
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { BIOMES, posterShot } from "../lib/world/layout";

const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = fileURLToPath(new URL("../public/posters/", import.meta.url));
const W = 1920;
const H = 1200;

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});

for (const theme of ["night", "day"] as const) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript((t) => {
    localStorage.setItem("theme", t);
    localStorage.setItem("waypoint:graphics", "ultra");
    localStorage.setItem("waypoint:hinted", "1");
    sessionStorage.setItem("waypoint:booted", "1");
  }, theme);
  const page = await ctx.newPage();
  await page.goto(BASE + "/");
  await page.waitForSelector("html[data-world=live]", { timeout: 60_000 });
  // Only the canvas stays visible.
  await page.addStyleTag({
    content: "body > *:not(.world-canvas) { visibility: hidden !important; }",
  });
  for (const biome of BIOMES) {
    // A hidden section (Writing, until there is writing) has no place on the camera path: keep its poster.
    if (!(await page.evaluate((id) => !!document.getElementById(id), posterShot[biome]))) {
      console.log(`${biome}-${theme}.avif  kept (section "${posterShot[biome]}" is hidden)`);
      continue;
    }
    await page.evaluate((id) => {
      (
        window as unknown as { __waypoint: { world: { frame: (id: string) => void } } }
      ).__waypoint.world.frame(id);
    }, posterShot[biome]);
    await page.waitForTimeout(2500); // crystal assembled, time of day settled
    const png = await page.screenshot({ type: "png" });
    const info = await sharp(png)
      .avif({ quality: 50, effort: 6 })
      .toFile(`${OUT}${biome}-${theme}.avif`);
    console.log(`${biome}-${theme}.avif  ${(info.size / 1024).toFixed(0)} KB`);
  }
  await ctx.close();
}
await browser.close();
