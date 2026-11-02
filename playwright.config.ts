import { defineConfig, devices } from "@playwright/test";

// E2E_PORT lets the suite run next to another server already on 3100.
const PORT = Number(process.env.E2E_PORT ?? 3100);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Headless Chromium renders WebGL and backdrop blur in software (SwiftShader) across parallel workers;
  // lazy chunks and eased scroll flights need more than the default 5s there.
  expect: { timeout: 10_000 },
  use: { baseURL: `http://localhost:${PORT}`, trace: "on-first-retry" },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 375, height: 812 } } },
    // Cross-browser (brief §17 Phase 6): Gecko and WebKit engines; "mobile" above stands in for Android
    // Chrome. The bundle budget is engine-independent, so it runs once, on desktop Chromium.
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"], viewport: { width: 1440, height: 900 } },
      testIgnore: /budget/,
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } },
      testIgnore: /budget/,
    },
    { name: "ios", use: { ...devices["iPhone 15"] }, testIgnore: /budget/ },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
