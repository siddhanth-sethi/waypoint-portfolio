import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/?mode=recruiter", "/resume", "/work/logport", "/work/graphstl", "/lab"];

test("home renders the name and key sections as server HTML", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toMatch(/SIDDHANTH<br\/>SETHI/);
  // Five sections, in this order (D-061).
  const ids = [...html.matchAll(/<section id="([a-z-]+)"/g)].map((m) => m[1]);
  expect(ids).toEqual(["hero", "about", "work", "skills", "contact"]);
  // Writing stays hidden until there is writing (CONTENT_TODO §4).
  expect(html).not.toContain('id="writing"');
});

// User-facing text only: scripts and styles are stripped (they hold internal names such as storage keys).
const BANNED =
  /\b(waypoints?|objectives?|equipped|inventory|badges?|players?|quests?|missions?|loadout|commissions?|freelance|availab(le|ility)|achievements?|konami|photo ?mode|cutscenes?|character sheet|ranked|journey log|off-duty|training grounds|thanks for playing)\b/i;

test("no gaming, availability or freelance language reaches any page (D-061)", async ({
  request,
}) => {
  for (const path of [...PAGES, "/nowhere", "/rss.xml"]) {
    const body = await (await request.get(path)).text();
    const text = body
      .replace(/<script[\s\S]*?<\/script>/g, "")
      .replace(/<style[\s\S]*?<\/style>/g, "");
    expect(text.match(BANNED)?.[0], path).toBeUndefined();
  }
});

test("no placeholder token or banned content reaches any page (D-001, D-012)", async ({
  request,
}) => {
  for (const path of [...PAGES, "/rss.xml"]) {
    const body = await (await request.get(path)).text();
    const text = body.replace(/<script[\s\S]*?<\/script>/g, "");
    expect(text, path).not.toMatch(/\[[A-Z][A-Z0-9_]{2,}\]/);
    expect(body.toLowerCase(), path).not.toContain("codeforces");
    expect(body, path).not.toContain("8005514308");
  }
});

for (const theme of ["night", "day"] as const) {
  for (const path of PAGES) {
    test(`${path} (${theme}) has no axe violations`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      // Audit the settled state: scroll through so scrubbed reveals reach full ink (D-017).
      // scrollBy rather than the mouse wheel, which mobile WebKit doesn't support.
      for (let i = 0; i < 60; i++) {
        await page.evaluate(() => scrollBy(0, 700));
        await page.waitForTimeout(16);
      }
      await page.waitForTimeout(1200);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual(
        [],
      );
    });
  }
}

test("recruiter mode is one click away and reachable by URL (Hard Rule 7)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Recruiter mode/i }).click();
  await expect(page).toHaveURL(/mode=recruiter/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Siddhanth Sethi");
  await expect(page.getByRole("link", { name: /Explore full experience/i })).toHaveAttribute(
    "href",
    "/",
  );
});

test("nothing overflows horizontally at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/", "/?mode=recruiter", "/resume", "/work/logport"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("unknown routes land on the 404 page", async ({ page }) => {
  const res = await page.goto("/nowhere");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("wandered off the map");
});

test("deleted routes are gone: stats API and commission form", async ({ request }) => {
  for (const path of ["/api/stats/leetcode", "/api/stats/github", "/work/logstream"])
    expect((await request.get(path)).status(), path).toBe(404);
  const html = await (await request.get("/")).text();
  expect(html).not.toContain("commission-form");
});

test("SEO surfaces: robots, sitemap, canonical, Open Graph and valid JSON-LD (brief §15)", async ({
  request,
}) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /lab");
  expect(robots).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const p of ["/resume", "/work/logport", "/work/graphstl", "?mode=recruiter"])
    expect(sitemap).toContain(p);
  expect(sitemap).not.toContain("/lab");

  for (const [path, types] of [
    ["/", ["Person", "WebSite"]],
    ["/?mode=recruiter", ["Person"]],
    ["/work/logport", ["SoftwareSourceCode"]],
  ] as const) {
    const html = await (await request.get(path)).text();
    expect(html, path).toMatch(/<link rel="canonical" href="https?:\/\/[^"]+"/);
    expect(html, path).toMatch(/<meta property="og:image" content="[^"]+"/);
    const lds = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(
      (m) => JSON.parse(m[1]),
    );
    expect(
      lds.map((d) => d["@type"]),
      path,
    ).toEqual(types);
  }
  const og = await request.get("/opengraph-image");
  expect(og.headers()["content-type"]).toBe("image/png");
  expect((await request.get("/work/logport/opengraph-image")).status()).toBe(200);
});

test("unknown URLs get the lost-in-fog 404 with a way home", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("wandered off the map");
  await expect(page.getByRole("link", { name: /Back to home/ })).toHaveAttribute("href", "/");
});
