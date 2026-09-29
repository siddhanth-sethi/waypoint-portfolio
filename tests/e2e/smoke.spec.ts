import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/?mode=recruiter", "/resume", "/work/logstream", "/work/graphstl", "/lab"];

test("home renders the name and key sections as server HTML", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toMatch(/SIDDHANTH<br\/>SETHI/);
  for (const id of [
    "about",
    "missions",
    "ranked",
    "journey",
    "commissions",
    "loadout",
    "contact",
  ]) {
    expect(html).toContain(`id="${id}"`);
  }
  // The Archive stays hidden until there is writing (CONTENT_TODO §4).
  expect(html).not.toContain('id="archive"');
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
      for (let i = 0; i < 60; i++) await page.mouse.wheel(0, 700);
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
  for (const path of ["/", "/?mode=recruiter", "/resume", "/work/logstream"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("commission form reports field errors without sending", async ({ page }) => {
  await page.goto("/#commission-form");
  await page.getByRole("button", { name: /Send commission/i }).click();
  await expect(page.locator("#commission-form [role=alert]")).toContainText(
    "Check the highlighted fields",
  );
  await expect(page.getByLabel(/Email/)).toHaveAttribute("aria-invalid", "true");
});

test("unknown routes land on the 404 map", async ({ page }) => {
  const res = await page.goto("/nowhere");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("wandered off the map");
});

test("stats API answers with an honest source label", async ({ request }) => {
  for (const k of ["leetcode", "github"]) {
    const json = await (await request.get(`/api/stats/${k}`)).json();
    expect(typeof json.live).toBe("boolean");
    expect(json.data.username).toBeTruthy();
  }
});
