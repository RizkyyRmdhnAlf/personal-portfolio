import { defineConfig, devices } from "@playwright/test";

const port = 3210;
const url = `http://localhost:${port}`;
// Chrome is tested by default. BROWSERS=all adds Firefox and Safari's engine, after
// `npx playwright install firefox webkit`.
const all = process.env.BROWSERS === "all";
const desktop = { viewport: { width: 1440, height: 780 } };
const smallOnly = /small-screens\.spec\.ts/;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  // No pictures in the traces: the river never stops moving, and recording it in several browsers at
  // once is slow enough to make tests time out.
  use: { baseURL: url, trace: { mode: "retain-on-failure", screenshots: false } },
  // The production build, as visitors get it. GitHub Actions has already built it.
  webServer: {
    command: `${process.env.CI ? "" : "npm run build && "}npm run start -- --port ${port}`,
    url,
    env: { NEXT_PUBLIC_SITE_URL: url },
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: "chrome", testIgnore: smallOnly, use: { ...devices["Desktop Chrome"], ...desktop, channel: "chrome" } },
    { name: "phone", testMatch: smallOnly, use: { ...devices["Pixel 7"], channel: "chrome", viewport: { width: 390, height: 844 } } },
    ...(all ? [
      { name: "firefox", testIgnore: smallOnly, use: { ...devices["Desktop Firefox"], ...desktop } },
      { name: "safari", testIgnore: smallOnly, use: { ...devices["Desktop Safari"], ...desktop } },
      { name: "iphone", testMatch: smallOnly, use: { ...devices["iPhone 14"], viewport: { width: 390, height: 844 } } },
    ] : []),
  ],
});
