// Motion layer: boot, overlays, shortcuts, persistence. Every key action also has a visible button.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const skipBoot = (page: Page) =>
  page.addInitScript(() => sessionStorage.setItem("waypoint:booted", "1"));

/** The motion layer loads lazily; wait until it reports ready. */
const ready = (page: Page) =>
  expect(page.locator("html")).toHaveAttribute("data-experience", "ready");

test("home hydrates without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("theme", "day"));
  await page.goto("/");
  await ready(page);
  expect(errors).toEqual([]);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "day");
});

test("boot runs once per session, reports real steps and skips on any key", async ({ page }) => {
  await page.goto("/");
  const boot = page.locator("#boot");
  await expect(boot).toBeVisible();
  await expect(boot.locator('[data-step="type"] [data-res]')).toHaveText(/ok|late/);
  await expect(boot).not.toContainText(/waypoint|ranked/i);
  await page.keyboard.press("Space");
  await expect(boot).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("data-intro", "play");
  await page.reload();
  await expect(page.locator("#boot")).toHaveCount(0);
});

test("recruiter mode never boots and never loads the motion layer", async ({ page }) => {
  await page.goto("/?mode=recruiter");
  await page.waitForTimeout(3000);
  await expect(page.locator("#boot")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute("data-experience", "ready");
});

test.describe("overlays", () => {
  test.beforeEach(async ({ page }) => {
    await skipBoot(page);
    await page.goto("/");
  });

  test("settings: button and Esc, chamfered tabs, choices persist", async ({ page }) => {
    await page.getByRole("button", { name: /Settings/ }).click();
    const dialog = page.getByRole("dialog", { name: "Settings" });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("tab", { name: "Display" })).toBeFocused();

    await dialog.getByText("Day", { exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "day");

    await page.getByRole("tab", { name: "Display" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Motion" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByRole("tab")).toHaveCount(2);
    await dialog.getByText("Reduced", { exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");

    const { violations } = await new AxeBuilder({ page }).include("[role=dialog]").analyze();
    expect(violations.map((v) => v.id)).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "day");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");

    await ready(page);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
  });

  test("map: M opens it, choosing a section scrolls there", async ({ page, isMobile }) => {
    if (isMobile) await page.getByRole("button", { name: /Site map/ }).click();
    else {
      await ready(page);
      await page.keyboard.press("m");
    }
    const dialog = page.getByRole("dialog", { name: "Site map" });
    await expect(dialog).not.toContainText(/explored|visited/i);
    const { violations } = await new AxeBuilder({ page }).include("[role=dialog]").analyze();
    expect(violations.map((v) => v.id)).toEqual([]);

    await dialog.getByRole("button", { name: /^Skills/ }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("#skills")).toBeInViewport();
    await expect(page.locator("#skills")).toBeFocused();
  });

  test("command palette: ⌘K, filter, Enter", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard shortcut");
    await ready(page);
    await page.keyboard.press("ControlOrMeta+k");
    const input = page.getByRole("combobox", { name: "Command palette" });
    await expect(input).toBeFocused();
    await input.fill("skills");
    await expect(
      page.getByRole("listbox", { name: "Command palette" }).getByRole("option").first(),
    ).toContainText("Go to Skills");
    const { violations } = await new AxeBuilder({ page }).include("[role=dialog]").analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    await page.keyboard.press("Enter");
    await expect(input).toHaveCount(0);
    await expect(page.locator("#skills")).toBeInViewport();
  });

  test("R jumps to Skills", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard shortcut");
    await ready(page);
    await page.keyboard.press("r");
    await expect(page.locator("#skills")).toBeInViewport();
  });
});
