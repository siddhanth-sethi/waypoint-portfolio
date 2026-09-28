import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("home renders the name as server-rendered text", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Siddhanth Sethi");
  await expect(page.getByRole("link", { name: "+ Email" })).toHaveAttribute(
    "href",
    "mailto:siddhanth1105@gmail.com",
  );
});

test("home has no axe violations", async ({ page }) => {
  await page.goto("/");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});
