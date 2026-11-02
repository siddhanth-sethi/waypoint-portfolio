// lighthouse — measures the brief's §13 targets against a production build (`next start -p 3100`).
// Mobile runs use Lighthouse's default simulated mid-tier phone on slow 4G; desktop uses its desktop
// preset. Usage: `npm run lighthouse` (all) or `npm run lighthouse -- recruiter-mobile home-desktop`.
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";

const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = fileURLToPath(new URL("../checkpoints/phase-6/", import.meta.url));

type Run = { id: string; path: string; desktop: boolean; target: { perf: number }; note: string };
const RUNS: Run[] = [
  {
    id: "recruiter-mobile",
    path: "/?mode=recruiter",
    desktop: false,
    target: { perf: 95 },
    note: "Recruiter Mode, mobile (brief: ≥95)",
  },
  {
    id: "recruiter-desktop",
    path: "/?mode=recruiter",
    desktop: true,
    target: { perf: 95 },
    note: "Recruiter Mode, desktop",
  },
  {
    id: "home-mobile",
    path: "/",
    desktop: false,
    target: { perf: 85 },
    note: "Full experience, mobile",
  },
  {
    id: "home-desktop",
    path: "/",
    desktop: true,
    target: { perf: 85 },
    note: "Full experience, desktop (brief: ≥85)",
  },
  {
    id: "work-mobile",
    path: "/work/logport",
    desktop: false,
    target: { perf: 90 },
    note: "Case study, mobile",
  },
  {
    id: "resume-mobile",
    path: "/resume",
    desktop: false,
    target: { perf: 95 },
    note: "Resume page, mobile",
  },
];

const pick = process.argv.slice(2);
const runs = pick.length ? RUNS.filter((r) => pick.includes(r.id)) : RUNS;
await mkdir(OUT, { recursive: true });

const rows: string[] = [];
for (const r of runs) {
  const chrome = await chromeLauncher.launch({
    chromePath: chromium.executablePath(),
    chromeFlags: ["--headless=new", "--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
  });
  const result = await lighthouse(
    BASE + r.path,
    { port: chrome.port, output: "json", logLevel: "error" },
    r.desktop ? desktopConfig : undefined,
  );
  await chrome.kill();
  const lhr = result!.lhr;
  const score = (k: string) => Math.round((lhr.categories[k]?.score ?? 0) * 100);
  const a = (k: string) => lhr.audits[k];
  const ms = (k: string) => `${((a(k)?.numericValue ?? 0) / 1000).toFixed(2)} s`;
  const lcpEl = (
    a("largest-contentful-paint-element")?.details as {
      items?: { items?: { node?: { snippet?: string } }[] }[];
    }
  )?.items?.[0]?.items?.[0]?.node?.snippet;
  await writeFile(`${OUT}lh-${r.id}.json`, JSON.stringify(lhr));
  const failing = Object.values(lhr.audits)
    .filter(
      (x) =>
        x.score !== null &&
        x.score < 0.9 &&
        x.scoreDisplayMode !== "informative" &&
        x.scoreDisplayMode !== "notApplicable",
    )
    .map((x) => x.id);
  rows.push(
    `| ${r.note} | **${score("performance")}** | ${score("accessibility")} | ${score("best-practices")} | ${score("seo")} | ${ms("largest-contentful-paint")} | ${a("cumulative-layout-shift")?.displayValue} | ${Math.round(a("total-blocking-time")?.numericValue ?? 0)} ms |`,
  );
  console.log(
    `${r.id}: perf ${score("performance")} a11y ${score("accessibility")} bp ${score("best-practices")} seo ${score("seo")} · LCP ${ms("largest-contentful-paint")} · CLS ${a("cumulative-layout-shift")?.displayValue} · TBT ${Math.round(a("total-blocking-time")?.numericValue ?? 0)}ms`,
  );
  console.log(`   LCP element: ${lcpEl?.slice(0, 140)}`);
  console.log(`   below 0.9: ${failing.join(", ")}`);
}

const md = [
  "# Lighthouse (Checkpoint 6)",
  "",
  `Lighthouse ${"13.5"} against \`next start\`, ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Mobile = Lighthouse's simulated mid-tier phone on slow 4G (4× CPU); desktop = its desktop preset. First visit (empty storage), so the boot sequence runs on the home page.`,
  "",
  "| Page | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |",
  "|---|---|---|---|---|---|---|---|",
  ...rows,
  "",
].join("\n");
if (!pick.length) await writeFile(`${OUT}lighthouse.md`, md);
console.log(md);
