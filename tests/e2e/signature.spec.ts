// Phase 5 signature features: the two simulations, Scan Mode and Photo Mode.
import { expect, test, type Page } from "@playwright/test";

const prep = (page: Page, graphics?: string) =>
  page.addInitScript((g) => {
    sessionStorage.setItem("waypoint:booted", "1");
    localStorage.setItem("waypoint:hinted", "1");
    if (g) localStorage.setItem("waypoint:graphics", g);
  }, graphics);

const ready = (page: Page) =>
  expect(page.locator("html")).toHaveAttribute("data-experience", "ready");
const unlocked = (page: Page) =>
  page.evaluate(() =>
    Object.keys(JSON.parse(localStorage.getItem("waypoint:progress") ?? "{}").unlocked ?? {}),
  );

test.describe("simulations", () => {
  test("LogStream: the static diagram becomes a live, operable simulation", async ({ page }) => {
    await prep(page);
    await page.goto("/work/logstream");
    await ready(page);
    const sim = page.locator('[data-sim="logstream"] .sim');
    await sim.scrollIntoViewIfNeeded();
    await expect(sim.locator("canvas")).toBeVisible();
    await expect(page.locator('[data-sim="logstream"] .sim-static')).toBeHidden();

    await sim.getByRole("button", { name: "Stop worker" }).click();
    await expect(sim.getByRole("button", { name: "Stop worker" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(sim.locator("dd").nth(1)).toHaveText("Stopped");
    expect(await unlocked(page)).toContain("stress-test");

    await sim.getByRole("button", { name: "Abuse svc-c key" }).click();
    await expect
      .poll(async () => Number((await sim.locator("dd").nth(4).textContent())?.replace(/,/g, "")), {
        timeout: 20_000,
      })
      .toBeGreaterThan(0);
  });

  test("GraphSTL: runs to a real result with the C++ line in sync", async ({ page }) => {
    await prep(page);
    await page.goto("/work/graphstl");
    await ready(page);
    const sim = page.locator('[data-sim="graphstl"] .sim');
    await sim.scrollIntoViewIfNeeded();
    await sim.locator("select").selectOption("a_star");
    await sim.getByRole("button", { name: "Step" }).click();
    await expect(sim.locator('[aria-current="step"]')).toHaveCount(1);
    await sim.locator('input[type="range"]').fill("12");
    await sim
      .getByRole("button", { name: /Play|Pause/ })
      .first()
      .click();
    await expect(sim.getByText(/^Path .* cost \d+$/)).toBeVisible({ timeout: 30_000 });
    expect(await unlocked(page)).toContain("pathfinder");

    // Kahn needs a directed graph, exactly as GraphSTL's static_assert does.
    await sim.locator("select").selectOption("kahn_topo_sort");
    await expect(sim.getByText(/static_assert\(IsDirected\)/)).toBeVisible();
    await sim.getByRole("button", { name: "Directed" }).click();
    await expect(sim.getByText(/static_assert/)).toHaveCount(0);
  });
});

test.describe("scan mode", () => {
  test("holding F scans the page; releasing ends it", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard");
    await prep(page);
    await page.goto("/");
    await ready(page);
    await page.keyboard.down("f");
    await expect(page.locator(".scan-overlay")).toBeVisible();
    await expect(page.locator(".scan-card").first()).toContainText(".tsx");
    await expect(page.locator(".scan-perf")).toContainText("FPS");
    await expect(page.locator("html")).toHaveAttribute("data-scan", "");
    await page.keyboard.up("f");
    await expect(page.locator(".scan-overlay")).toHaveCount(0);
    expect(await unlocked(page)).toContain("curious-mind");
  });

  test("the scan button and ?scan=1 open a sticky scan; Esc closes it without opening Settings", async ({
    page,
    isMobile,
  }) => {
    await prep(page);
    await page.goto("/?scan=1");
    await ready(page);
    await expect(page.locator(".scan-overlay")).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
    if (isMobile) {
      await page.getByRole("button", { name: "Scan mode" }).click();
    } else {
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog", { name: "Settings" })).toHaveCount(0);
    }
    await expect(page.locator(".scan-overlay")).toHaveCount(0);
  });

  test("Recruiter Mode keeps a link to how the site is built", async ({ page }) => {
    await page.goto("/?mode=recruiter");
    await expect(page.getByRole("link", { name: /How this site is built/ })).toHaveAttribute(
      "href",
      "/?scan=1",
    );
  });
});

test("photo mode hides the HUD, captures a watermarked PNG and exits", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "desktop only (brief §9.10)");
  // CI renders WebGL in software (SwiftShader); a small canvas keeps it from starving parallel workers.
  await page.setViewportSize({ width: 1024, height: 600 });
  test.setTimeout(90_000);
  await prep(page, "low");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-world", "live", { timeout: 60_000 });
  await page.keyboard.press("p");
  await expect(page.locator("html")).toHaveAttribute("data-photo", "");
  const bar = page.getByRole("toolbar", { name: "Photo mode" });
  await expect(bar).toBeVisible();
  await expect(page.locator("main")).toHaveCSS("opacity", "0");

  const download = page.waitForEvent("download");
  await bar.getByRole("button", { name: /Capture/ }).click();
  expect((await download).suggestedFilename()).toMatch(/^waypoint-.*\.png$/);
  expect(await unlocked(page)).toContain("photographer");

  await page.keyboard.press("Escape");
  await expect(page.locator("html")).not.toHaveAttribute("data-photo", "");
  await expect(page.getByRole("dialog", { name: "Settings" })).toHaveCount(0);
});
