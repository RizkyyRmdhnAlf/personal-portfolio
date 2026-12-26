import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { profile } from "../data/profile";
import { LANGUAGE_COOKIE, languages } from "../lib/language";
import { github, githubSite } from "../playwright.config";
import { kindOf } from "../lib/weather-kinds";
import type { State } from "./github-server";
import { openDesk, overflowsSideways, widget } from "./helpers";

// One stand-in server answers for all of these, so they take turns.
test.describe.configure({ mode: "serial" });
test.use({ baseURL: githubSite });

// Pages and GitHub data are cached for hours. Next.js skips both caches in draft mode, which is
// this cookie with the id of the build, so every visit asks the stand-in server again.
test.beforeEach(async ({ context }) => {
  const { preview } = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8"));
  await context.addCookies([{ name: "__prerender_bypass", value: preview.previewModeId, url: githubSite }]);
});

const answer = (state: State) => fetch(`${github}/state/${state}`, { method: "PUT" });
const rows = (page: Page) => widget(page, "now").getByRole("listitem");

async function expectNotice(page: Page, message: string) {
  const activity = widget(page, "github");
  await expect(activity.getByText(message)).toBeVisible();
  await expect(activity.getByRole("link", { name: "View on GitHub" })).toHaveAttribute("href", profile.githubUrl!);
  // No number and no chart.
  await expect(activity.locator("strong, .heatmap")).toHaveCount(0);
  const card = (await activity.boundingBox())!;
  const button = (await activity.getByRole("link", { name: "View on GitHub" }).boundingBox())!;
  expect(Math.abs(button.x + button.width / 2 - (card.x + card.width / 2)), "the button is in the middle").toBeLessThan(2);

  await page.goto("/ringkasan");
  // This part is streamed. Until React has moved it into the page, a hidden copy waits outside #main.
  const summary = page.locator("#main #github");
  await expect(summary.getByText(message)).toBeVisible();
  await expect(summary.getByRole("link", { name: "View on GitHub" })).toBeVisible();
  await expect(summary.locator(".heatmap")).toHaveCount(0);
  await expect(page.locator("#now")).toContainText("This portfolio");
}

test("the current work comes first, then the latest repositories, and the calendar shows", async ({ page }) => {
  await answer("working");
  await openDesk(page);
  const work = widget(page, "now");
  await expect(work.getByRole("paragraph").first()).toHaveText("This portfolio");
  await expect(work).toContainText("Built with Next.js and TypeScript");
  await expect(rows(page).getByRole("link")).toHaveText(["sample-one", "sample-two"]);
  await expect(page.getByText("personal-portfolio")).toHaveCount(0);

  const activity = widget(page, "github");
  await expect(activity.locator("strong")).toHaveText("12");
  await expect(activity).toContainText("contributions in the last 17 weeks");
  await expect(activity).toContainText("60 in the last year");
  // Seventeen columns of days, with the names of the months above them.
  const columns = await activity.locator(".heat-cell").evaluateAll((cells) => new Set(cells.map((cell) => (cell as HTMLElement).style.gridColumnStart)).size);
  expect(columns).toBe(17);
  await expect(activity.locator(".heatmap .text-meta").first()).toHaveText(/^[A-Z][a-z]{2}$/);
  // The token stays on the server.
  expect(await page.content()).not.toContain("not-a-real-token");
});

test("the total of the year is left out when it is the same as that of the 17 weeks", async ({ page }) => {
  await answer("recent");
  await openDesk(page);
  const activity = widget(page, "github");
  await expect(activity.locator("strong")).toHaveText("12");
  await expect(activity).toContainText("contributions in the last 17 weeks");
  await expect(activity).not.toContainText("in the last year");
});

test("a rejected token is left out, so the public data still shows", async ({ page }) => {
  await answer("badToken");
  await openDesk(page);
  await expect(rows(page).getByRole("link")).toHaveText(["sample-one", "sample-two"]);
  await expect(widget(page, "github").locator("strong")).toHaveText("3");
  const activity = widget(page, "github");
  await expect(activity).toContainText("public events");
  // Only 90 days are known. The weeks before are empty, not zero, and there is no total for the year.
  await expect(activity.locator('.heat-cell[data-level="none"]').first()).toBeVisible();
  await expect(activity).not.toContainText("in the last year");
});

test("without any activity there is a message instead of a zero", async ({ page }) => {
  await answer("empty");
  await openDesk(page);
  await expect(widget(page, "now")).toContainText("This portfolio");
  await expect(rows(page)).toHaveCount(0);
  await expectNotice(page, "No contributions in the last year.");
});

test("when GitHub fails, the current work stays and the activity says so", async ({ page }) => {
  await answer("failing");
  await openDesk(page);
  await expect(widget(page, "now")).toContainText("This portfolio");
  await expect(widget(page, "now")).toContainText("The repository list is unavailable right now.");
  await expectNotice(page, "GitHub activity is unavailable right now.");
});

test("the clock shows the weather, and nothing in its place when it can't be loaded", async ({ page }) => {
  await answer("working");
  await openDesk(page);
  const clock = widget(page, "clock");
  await expect(clock).toContainText("28°C");
  await expect(clock).toContainText("Partly cloudy");
  await expect(clock.locator("[data-weather]")).toHaveAttribute("data-weather", "partly");
  await expect(clock.getByRole("link")).toHaveAttribute("href", "https://open-meteo.com/");
  await page.context().addCookies([{ name: LANGUAGE_COOKIE, value: "id", url: githubSite }]);
  await openDesk(page);
  await expect(clock).toContainText("Cerah berawan");

  await answer("failing");
  await openDesk(page);
  await expect(clock.locator("time")).toHaveText(/^\d\d:\d\d$/);
  await expect(clock.locator("svg, a")).toHaveCount(0);
  await expect(clock).not.toContainText("°");
});

const setWeather = (code: number, day: 0 | 1 = 1) => fetch(`${github}/weather/${code}?${day}`, { method: "PUT" });

test("every kind of weather has its own icon and moves like it, only while that is wanted", async ({ page }) => {
  test.slow();
  await answer("working");
  const icon = widget(page, "clock").locator("[data-weather]");
  const moving = () => icon.evaluate((svg) => [...new Set(svg.getAnimations({ subtree: true })
    .filter(({ playState }) => playState === "running").map((animation) => (animation as CSSAnimation).animationName))].sort());
  const kinds: [string, number[], string[]][] = [
    ["clear", [0, 1], ["weather-turn"]],
    ["partly", [2], ["weather-drift", "weather-turn"]],
    ["cloudy", [3], ["weather-drift"]],
    ["fog", [45, 48], ["weather-drift"]],
    ["drizzle", [51, 53, 55, 56, 57], ["weather-drift", "weather-fall"]],
    ["rain", [61, 63, 65, 66, 67, 80, 81, 82], ["weather-drift", "weather-fall"]],
    ["snow", [71, 73, 75, 77, 85, 86], ["weather-drift", "weather-fall"]],
    ["storm", [95, 96, 99], ["weather-drift", "weather-fall"]],
  ];
  const pictures = new Set<string>();
  for (const [kind, codes, animations] of kinds) {
    for (const code of codes) {
      expect(kindOf(code), `code ${code}`).toBe(kind);
    }
    await setWeather(codes[0]);
    await openDesk(page);
    await expect(icon).toHaveAttribute("data-weather", kind);
    expect(await moving(), kind).toEqual(animations);
    pictures.add(await icon.innerHTML());
  }
  expect(pictures.size).toBe(kinds.length);

  await page.evaluate(() => { document.documentElement.dataset.motion = "reduce"; });
  expect(await moving()).toEqual([]);
  await page.evaluate(() => { document.documentElement.dataset.motion = "system"; });
  expect(await moving()).toEqual(["weather-drift", "weather-fall"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await moving()).toEqual([]);

  // The moon stands still.
  await page.emulateMedia({ reducedMotion: null });
  await setWeather(0, 0);
  await openDesk(page);
  await expect(icon).toHaveAttribute("data-weather", "clear");
  expect(await moving()).toEqual([]);
  await setWeather(2);
});

for (const state of ["working", "badToken", "empty", "failing"] as const) {
  for (const { value } of languages) {
    test(`the widgets fit every screen in ${value} while GitHub is ${state}`, async ({ page }) => {
      // Without the caches, the server renders every linked page again at each of these visits.
      test.slow();
      await answer(state);
      await page.context().addCookies([{ name: LANGUAGE_COOKIE, value, url: githubSite }]);
      for (const [width, height] of [[1024, 600], [1136, 640], [1440, 780], [1907, 902], [390, 844]]) {
        await page.setViewportSize({ width, height });
        // Phones have no clock in the menu bar to wait for.
        await (width < 1024 ? page.goto("/") : openDesk(page));
        for (const id of ["clock", "now", "github"]) {
          const fits = await widget(page, id).locator(".tile").evaluate((tile) =>
            tile.scrollHeight <= tile.clientHeight + 1 && tile.scrollWidth <= tile.clientWidth + 1);
          expect(fits, `${id} at ${width}px in ${value}`).toBe(true);
        }
        expect(await overflowsSideways(page)).toBe(false);
      }
    });
  }
}
