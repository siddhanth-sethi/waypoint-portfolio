import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";

// Brief §13: initial JS (excluding the lazy world chunk) ≤ 180 KB gzipped. "Initial" = the scripts the
// server HTML asks for. Chunks loaded later on demand (GSAP, toasts, the world) are excluded by design.
const BUDGET_KB = 180;

for (const path of ["/", "/?mode=recruiter"]) {
  test(`${path} initial JS stays within budget`, async ({ request }, info) => {
    test.skip(info.project.name !== "desktop", "bundle is identical across viewports");
    const html = await (await request.get(path)).text();
    const srcs = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
    let bytes = 0;
    for (const src of srcs) bytes += gzipSync(await (await request.get(src)).body()).length;
    const kb = bytes / 1024;
    console.log(`${path} initial JS: ${kb.toFixed(1)} KB gz across ${srcs.length} scripts`);
    expect(kb).toBeLessThanOrEqual(BUDGET_KB);
  });
}
