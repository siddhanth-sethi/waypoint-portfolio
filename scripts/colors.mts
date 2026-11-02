// colors — the acceptance checklist's pixel audit (brief §18, Hard Rules 1–2): screenshots of every section
// in Night and Day, every mode (full, Scan, Recruiter, sub-pages, 404), with the live WebGL world, and
// fails on any red pixel (hue 340°–20°, saturation > 25%) or any saturated-orange area (> 0.5% of a
// frame). Near-black pixels (lightness < 10%) are skipped: their hue is numerical noise, not colour.
// Usage: `next start -p 3100`, then `npm run colors`.
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "@playwright/test";
import sharp from "sharp";
import { isBannedOrange, isBannedRed, rgbToHsl } from "../lib/color";

const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = fileURLToPath(new URL("../checkpoints/phase-6/colors/", import.meta.url));
await mkdir(OUT, { recursive: true });

type Shot = { name: string; red: number; orange: number; total: number; worst?: string };

/** Counts banned pixels in raw RGB bytes. rgbToHsl takes channels in 0–1. */
function count(data: Buffer, width = 0) {
  let red = 0;
  let orange = 0;
  let worst: string | undefined;
  for (let i = 0; i < data.length; i += 3) {
    const hsl = rgbToHsl(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255);
    if (hsl.l < 10) continue;
    if (isBannedRed(hsl)) {
      red++;
      worst ??= `rgb(${data[i]},${data[i + 1]},${data[i + 2]}) at ${width ? `${(i / 3) % width},${Math.floor(i / 3 / width)}` : i / 3}`;
    } else if (isBannedOrange(hsl)) orange++;
  }
  return { red, orange, worst };
}

// Self-test first: a navy frame with a 10×10 crimson and a 10×10 orange patch must be caught exactly,
// so a clean audit can never come from a detector that has gone blind.
{
  const w = 100;
  const buf = Buffer.alloc(w * w * 3);
  for (let i = 0; i < w * w; i++) buf.set([11, 16, 34], i * 3);
  const patch = (x0: number, y0: number, rgb: number[]) => {
    for (let y = y0; y < y0 + 10; y++)
      for (let x = x0; x < x0 + 10; x++) buf.set(rgb, (y * w + x) * 3);
  };
  patch(10, 10, [220, 20, 60]);
  patch(50, 50, [255, 140, 0]);
  const png = await sharp(buf, { raw: { width: w, height: w, channels: 3 } })
    .png()
    .toBuffer();
  const { data } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const r = count(data);
  if (r.red !== 100 || r.orange !== 100)
    throw new Error(`detector self-test failed: ${JSON.stringify(r)}`);
  console.log("detector self-test: 100/100 red and 100/100 orange pixels caught");
}
const shots: Shot[] = [];

async function audit(page: Page, name: string) {
  const png = await page.screenshot();
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { red, orange, worst } = count(data, info.width);
  const total = info.width * info.height;
  shots.push({ name, red, orange, total, worst });
  if (red || orange / total > 0.005) await writeFile(`${OUT}${name}.png`, png);
  console.log(
    `${name.padEnd(34)} red ${String(red).padStart(6)}  orange ${((orange / total) * 100).toFixed(3)}%${worst ? `  first red: ${worst}` : ""}`,
  );
}

const browser = await chromium.launch({
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
for (const theme of ["night", "day"] as const) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript((t) => {
    localStorage.setItem("theme", t);
    localStorage.setItem("waypoint:graphics", "high");
    localStorage.setItem("waypoint:hinted", "1");
    sessionStorage.setItem("waypoint:booted", "1");
  }, theme);
  const page = await ctx.newPage();
  await page.goto(BASE + "/");
  await page.waitForSelector("html[data-world=live]", { timeout: 60_000 });
  await page.waitForTimeout(2500);
  const ids = await page.evaluate(() =>
    [...document.querySelectorAll("main section[id]")].map((s) => s.id),
  );
  for (const id of ids) {
    await page.evaluate(
      (id) => document.getElementById(id)!.scrollIntoView({ block: "start" }),
      id,
    );
    await page.waitForTimeout(2200);
    await audit(page, `${theme}-${id}`);
  }
  // Scan Mode over Work (holograms, wireframe pass).
  await page.evaluate(() => document.getElementById("work")!.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(1500);
  await page.mouse.move(720, 450);
  await page.keyboard.down("f");
  await page.waitForTimeout(1600);
  await audit(page, `${theme}-scan-work`);
  await page.keyboard.up("f");
  for (const path of ["/?mode=recruiter", "/resume", "/work/logport", "/work/graphstl", "/lost"]) {
    await page.goto(BASE + path);
    await page.waitForTimeout(2500);
    await audit(page, `${theme}-${path.replace(/[/?=]+/g, "_").replace(/^_|_$/g, "") || "home"}`);
  }
  await ctx.close();
}
await browser.close();

const red = shots.reduce((s, x) => s + x.red, 0);
const orangeBad = shots.filter((x) => x.orange / x.total > 0.005);
console.log(
  `\n${shots.length} screenshots · red pixels: ${red} · frames with orange > 0.5%: ${orangeBad.length}`,
);
process.exit(red || orangeBad.length ? 1 : 0);
