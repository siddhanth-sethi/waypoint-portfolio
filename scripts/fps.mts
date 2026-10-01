// fps — measures the world per quality tier (Checkpoint 4, brief §8.4, §13). For each tier: load the home
// page, then scroll the whole page over ~16s while sampling FPS, draw calls and triangles every 250ms.
// A final run uses Auto on a software GPU (SwiftShader) to show the watchdog stepping down.
// Usage: `next start -p 3100`, then `npm run fps` (writes checkpoints/phase-4/fps.md).
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3100";
const GPU = ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"];
type Stats = { fps: number; calls: number; triangles: number; tier: string; dpr: number };

const read = (p: Page) =>
  p.evaluate(
    () =>
      (
        window as unknown as { __waypoint?: { world?: { stats(): Stats } } }
      ).__waypoint?.world?.stats() ?? null,
  );

type Opts = {
  graphics: string;
  gpu: boolean;
  w: number;
  h: number;
  dpr: number;
  mobile?: boolean;
  throttle?: number;
};

async function run(label: string, opts: Opts) {
  const browser = await chromium.launch({ args: opts.gpu ? GPU : [] });
  const ctx = await browser.newContext({
    viewport: { width: opts.w, height: opts.h },
    deviceScaleFactor: opts.dpr,
    isMobile: opts.mobile,
    hasTouch: opts.mobile,
  });
  await ctx.addInitScript((g) => {
    localStorage.setItem("waypoint:graphics", g);
    localStorage.setItem("waypoint:hinted", "1");
    sessionStorage.setItem("waypoint:booted", "1");
  }, opts.graphics);
  // Record every tier the world runs at, from the first decision on.
  await ctx.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { __tiers: string[] }).__tiers = seen;
    new MutationObserver(() => {
      const d = document.documentElement.dataset;
      const t = d.world === "off" ? "off" : d.world === "live" ? (d.tier ?? "") : "";
      if (t && seen[seen.length - 1] !== t) seen.push(t);
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-world", "data-tier"],
    });
  });
  const page = await ctx.newPage();
  await page.goto(BASE + "/");
  await page.waitForSelector("html[data-world=live]", { timeout: 60_000 });
  await page.waitForTimeout(3500); // shader warm-up, crystal assembly
  // Simulate a slower device after the GPU check: the watchdog should step the tier down.
  if (opts.throttle) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: opts.throttle });
  }
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const samples: Stats[] = [];
  const tiers: string[] = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    await page.evaluate((y) => scrollTo(0, y), (total * i) / steps);
    await page.waitForTimeout(250);
    const s = await read(page);
    const world = await page.evaluate(() => document.documentElement.dataset.world);
    if (s && world === "live") samples.push(s);
    const t = world === "live" ? (s?.tier ?? "?") : "off";
    if (tiers[tiers.length - 1] !== t) tiers.push(t);
  }
  const path = await page.evaluate(() => (window as unknown as { __tiers: string[] }).__tiers);
  await browser.close();
  const fps = samples.map((s) => s.fps).sort((a, b) => a - b);
  const avg = fps.reduce((a, b) => a + b, 0) / Math.max(1, fps.length);
  const p5 = fps[Math.floor(fps.length * 0.05)] ?? 0;
  const max = (k: "calls" | "triangles") => Math.max(0, ...samples.map((s) => s[k]));
  return {
    label,
    avg: Math.round(avg),
    p5,
    calls: max("calls"),
    tris: max("triangles"),
    dpr: samples[0]?.dpr ?? 0,
    path: (path.length ? path : tiers).join(" → "),
  };
}

const rows = [];
for (const tier of ["ultra", "high", "medium", "low"]) {
  rows.push(
    await run(`${tier} · desktop 1440×900 @2x`, {
      graphics: tier,
      gpu: true,
      w: 1440,
      h: 900,
      dpr: 2,
    }),
  );
  console.log(rows.at(-1));
}
rows.push(
  await run("auto · desktop 1440×900 @2x", {
    graphics: "auto",
    gpu: true,
    w: 1440,
    h: 900,
    dpr: 2,
  }),
);
console.log(rows.at(-1));
rows.push(
  await run("medium · phone 390×844 @3x", {
    graphics: "medium",
    gpu: true,
    w: 390,
    h: 844,
    dpr: 3,
    mobile: true,
  }),
);
console.log(rows.at(-1));
rows.push(
  // A 4K display at 2× on High is a ~25MP canvas: GPU-bound, so the watchdog should step down.
  await run("auto · 4K display 3840×2160 @2x", {
    graphics: "auto",
    gpu: true,
    w: 3840,
    h: 2160,
    dpr: 2,
  }),
);
console.log(rows.at(-1));
rows.push(
  await run("auto · software GPU (SwiftShader) 1440×900", {
    graphics: "auto",
    gpu: false,
    w: 1440,
    h: 900,
    dpr: 1,
  }),
);
console.log(rows.at(-1));

const out = fileURLToPath(new URL("../checkpoints/phase-4/", import.meta.url));
await mkdir(out, { recursive: true });
const md = [
  "# World FPS by tier (Checkpoint 4)",
  "",
  `Measured ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC on an Apple M4 (Chromium, ANGLE Metal), scrolling the whole home page over ~16s. FPS sampled every 250ms; rAF is capped at the 60Hz display rate.`,
  "",
  "| Run | Avg FPS | 5th pct FPS | Canvas DPR | Max draw calls | Max triangles | Tier path |",
  "|---|---|---|---|---|---|---|",
  ...rows.map((r) =>
    r.path === "off"
      ? `| ${r.label} | — | — | — | — | — | off (detect-gpu: software renderer) → posters |`
      : `| ${r.label} | ${r.avg} | ${r.p5} | ${r.dpr} | ${r.calls} | ${r.tris.toLocaleString("en-US")} | ${r.path} |`,
  ),
  "",
].join("\n");
await writeFile(out + "fps.md", md);
console.log(md);
