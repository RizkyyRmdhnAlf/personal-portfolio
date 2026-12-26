import { pathToFileURL } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const port = 3210;
const url = `http://localhost:${port}`;
// A second copy of the site and the server that stands in for GitHub and Open-Meteo, both for github.spec.ts.
export const github = "http://localhost:3211";
export const githubSite = "http://localhost:3212";
// Chrome is tested by default. BROWSERS=all adds Firefox and Safari's engine, after
// `npx playwright install firefox webkit`.
const all = process.env.BROWSERS === "all";
const desktop = { viewport: { width: 1440, height: 780 } };
const NODE_OPTIONS = `--import ${pathToFileURL("tests/thumbnails.mjs")}`;
const smallOnly = /small-screens\.spec\.ts/;

export default defineConfig({
  testDir: "tests",
  globalTeardown: "./tests/teardown.ts",
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  // No pictures in the traces: the river never stops moving, and recording it in several browsers at
  // once is slow enough to make tests time out.
  use: { baseURL: url, trace: { mode: "retain-on-failure", screenshots: false } },
  // They start one after the other. The site is the production build, as visitors get it. GitHub Actions
  // has already built it. The tests never use a real token or call GitHub, Open-Meteo, or YouTube: setting the variables here
  // keeps those in .env.local out. The first site gets no data, so the build holds none that is made up.
  webServer: [
    { command: "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tests/github-server.ts 3211", url: github, reuseExistingServer: !process.env.CI },
    {
      command: `${process.env.CI ? "" : "npm run build && "}npm run start -- --port ${port}`,
      url,
      env: { NODE_OPTIONS, NEXT_PUBLIC_SITE_URL: url, GITHUB_API_URL: `${github}/none`, WEATHER_API_URL: `${github}/none`, GITHUB_TOKEN: "" },
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
    {
      command: "npm run start -- --port 3212",
      url: githubSite,
      env: { NODE_OPTIONS, GITHUB_API_URL: github, WEATHER_API_URL: github, GITHUB_TOKEN: "not-a-real-token" },
      reuseExistingServer: !process.env.CI,
    },
  ],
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
