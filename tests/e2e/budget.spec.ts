import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";

// Brief §13: initial JS (excluding the lazy world chunk) ≤ 180 KB gzipped.
const BUDGET_KB = 180;

test("home initial JS stays within budget", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "bundle is identical across viewports");
  await page.goto("/");
  const srcs = await page.$$eval("script[src]", (els) =>
    els.map((e) => (e as HTMLScriptElement).src),
  );
  let bytes = 0;
  for (const src of srcs) bytes += gzipSync(await (await request.get(src)).body()).length;
  const kb = bytes / 1024;
  console.log(`initial JS: ${kb.toFixed(1)} KB gz across ${srcs.length} scripts`);
  expect(kb).toBeLessThanOrEqual(BUDGET_KB);
});
