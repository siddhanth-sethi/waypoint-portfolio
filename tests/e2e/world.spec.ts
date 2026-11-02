// The world turns on and off correctly. CI's headless Chromium has only a software GPU, so Auto
// must fall back to posters there; an explicit tier still renders (slowly) and must never throw.
import { expect, test, type Page } from "@playwright/test";

const prep = (page: Page, graphics?: string) =>
  page.addInitScript((g) => {
    sessionStorage.setItem("waypoint:booted", "1");
    if (g) localStorage.setItem("waypoint:graphics", g);
  }, graphics);

const posterImage = (page: Page) =>
  page.evaluate(() => {
    const el = document.querySelector<HTMLElement>(
      `.poster[data-poster="${document.documentElement.dataset.biome}"]`,
    );
    return el ? getComputedStyle(el).backgroundImage : "none";
  });

test("reduced motion shows the biome poster, never the canvas", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await prep(page);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-world", "off");
  expect(await posterImage(page)).toContain("/posters/vista-night.avif");
  await page.waitForTimeout(1500);
  await expect(page.locator(".world-canvas")).toHaveCount(0);
});

test("a software GPU on Auto falls back to posters", async ({ page, browserName }) => {
  // Only headless Chromium renders WebGL in software (SwiftShader); Gecko and WebKit here use the GPU.
  test.skip(browserName !== "chromium", "SwiftShader is Chromium's");
  await prep(page);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-world", "off", { timeout: 20_000 });
  await expect(page.locator(".world-canvas")).toHaveCount(0);
});

test("an explicit tier renders the world without errors, and Settings can switch it off", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "one viewport is enough for a software-rendered world");
  // CI renders WebGL in software (SwiftShader); a small canvas keeps it from starving parallel workers.
  await page.setViewportSize({ width: 800, height: 500 });
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await prep(page, "low");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-world", "live", { timeout: 60_000 });
  await expect(page.locator(".world-canvas canvas")).toHaveCount(1);
  await expect(page.locator("html")).toHaveAttribute("data-tier", "low");
  expect(errors).toEqual([]);

  await page.getByRole("button", { name: /Settings/ }).click();
  await page.getByRole("dialog", { name: "Settings" }).getByText("Off", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-world", "off");
  await expect(page.locator(".world-canvas")).toHaveCount(0);
});

test("the world never loads in Recruiter Mode or on sub-pages", async ({ page }) => {
  await prep(page, "low");
  for (const path of ["/?mode=recruiter", "/work/logport"]) {
    await page.goto(path);
    await page.waitForTimeout(3000);
    await expect(page.locator(".world-canvas"), path).toHaveCount(0);
    await expect(page.locator("html"), path).not.toHaveAttribute("data-world", /./);
  }
});
