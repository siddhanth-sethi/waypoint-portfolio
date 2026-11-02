// Signature features: the two simulations and Scan Mode. Photo Mode, achievements and the footer key hints
// were removed in the cleanup pass (D-061); these tests also make sure they stay gone.
import { expect, test, type Page } from "@playwright/test";

const prep = (page: Page, graphics?: string) =>
  page.addInitScript((g) => {
    sessionStorage.setItem("waypoint:booted", "1");
    if (g) localStorage.setItem("waypoint:graphics", g);
  }, graphics);

/** A diagram on screen at load offers "Run simulation" (no layout shift without input); offscreen ones swap. */
async function startSim(page: Page, kind: string) {
  const mount = page.locator(`[data-sim="${kind}"]`);
  await mount.scrollIntoViewIfNeeded();
  const run = mount.getByRole("button", { name: /Run simulation/ });
  const sim = mount.locator(".sim");
  await expect(run.or(sim)).toBeVisible();
  if (await run.isVisible()) await run.click();
  await expect(sim).toBeVisible();
  return sim;
}

const ready = (page: Page) =>
  expect(page.locator("html")).toHaveAttribute("data-experience", "ready");

test.describe("simulations", () => {
  test("LogPort: the static diagram becomes a live, operable simulation", async ({ page }) => {
    await prep(page);
    await page.goto("/work/logport");
    await ready(page);
    const sim = await startSim(page, "logport");
    await expect(sim.locator("canvas")).toBeVisible();
    await expect(page.locator('[data-sim="logport"] .sim-static')).toBeHidden();

    await sim.getByRole("button", { name: "Stop worker" }).click();
    await expect(sim.getByRole("button", { name: "Stop worker" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(sim.locator("dd").nth(1)).toHaveText("Stopped");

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
    const sim = await startSim(page, "graphstl");
    await sim.locator("select").selectOption("a_star");
    await sim.getByRole("button", { name: "Step" }).click();
    await expect(sim.locator('[aria-current="step"]')).toHaveCount(1);
    await sim.locator('input[type="range"]').fill("12");
    await sim
      .getByRole("button", { name: /Play|Pause/ })
      .first()
      .click();
    await expect(sim.getByText(/^Path .* cost \d+$/)).toBeVisible({ timeout: 30_000 });

    // Kahn needs a directed graph, exactly as GraphSTL's static_assert does.
    await sim.locator("select").selectOption("kahn_topo_sort");
    await expect(sim.getByText(/static_assert\(IsDirected\)/)).toBeVisible();
    await sim.getByRole("button", { name: "Directed" }).click();
    await expect(sim.getByText(/static_assert/)).toHaveCount(0);
  });
});

test("the LogPort diagram shows the API, not the worker, publishing to Pub/Sub", async ({
  request,
}) => {
  const html = await (await request.get("/work/logport")).text();
  // The static schematic's description and its labelled API → Pub/Sub wire.
  expect(html).toContain("The worker never publishes.");
  expect(html).toMatch(/>PUBLISH</);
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
  });

  test("?scan=1 opens a sticky scan; Esc (or the button on touch) closes it without opening Settings", async ({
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
});

test("removed features stay removed: no Photo Mode, Konami, toasts or footer key hints", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "keyboard");
  await prep(page);
  await page.goto("/");
  await ready(page);
  await expect(page.locator("footer").first()).not.toContainText(/scan|photo/i);
  await page.keyboard.press("p");
  for (const k of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown"]) await page.keyboard.press(k);
  for (const k of ["ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"])
    await page.keyboard.press(k);
  await page.waitForTimeout(500);
  await expect(page.locator("html")).not.toHaveAttribute("data-photo", /.*/);
  await expect(page.locator(".photo-bar")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("waypoint:progress"))).toBeNull();
});
