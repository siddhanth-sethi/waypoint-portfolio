import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const theme of ["night", "day"] as const) {
  for (const path of ["/lab", "/lab/hero"]) {
    test(`${path} (${theme}) has no axe violations`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      // Audit the settled state: scroll through so scrubbed reveals (WordFill) reach full ink,
      // and let entrance effects finish. The 18% interim ink is intentional (DECISIONS D-017).
      for (let i = 0; i < 40; i++) await page.mouse.wheel(0, 600);
      await page.waitForTimeout(1200);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual(
        [],
      );
    });
  }
}

test("hero name fits the frame at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/lab/hero");
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("scrambled labels expose their final text to screen readers", async ({ page }) => {
  await page.goto("/lab/hero");
  await expect(page.getByRole("link", { name: "View missions" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Recruiter mode/i })).toHaveAttribute(
    "href",
    "/?mode=recruiter",
  );
});
