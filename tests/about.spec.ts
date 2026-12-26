import { existsSync } from "node:fs";
import { expect, test, type Locator } from "@playwright/test";
import { learning } from "../data/learning";
import { projects } from "../data/projects";
import { LANGUAGE_COOKIE, languages } from "../lib/language";
import { openDesk, widget, windowOf } from "./helpers";

// Where the text itself ends. A heading's box can be taller than its text.
const textEnd = (heading: Locator) => heading.evaluate((element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect().bottom;
});
const lines = (heading: Locator) => heading.evaluate((element) =>
  Math.round(element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight)));

for (const { value: language, label } of languages) {
  test(`the first screen of About leads on to the next section in ${label}`, async ({ page, baseURL }) => {
    await page.context().addCookies([{ name: LANGUAGE_COOKIE, value: language, url: baseURL! }]);
    await page.emulateMedia({ reducedMotion: "reduce" });
    // A small laptop, where the window gets less than its own height.
    await page.setViewportSize({ width: 1366, height: 650 });
    await openDesk(page, "/?open=about");
    const about = windowOf(page, "about");
    const next = about.locator("#story-title");
    await expect(next).toBeInViewport();
    expect(await lines(about.locator("#about-title"))).toBeLessThanOrEqual(2);
    const frame = (await about.locator(".window").boundingBox())!;
    expect(await textEnd(next)).toBeLessThanOrEqual(frame.y + frame.height);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/about");
    expect(await lines(page.locator("#about-title"))).toBeLessThanOrEqual(2);
    const dock = (await page.locator(".dock-base").boundingBox())!;
    expect(await textEnd(page.locator("#story-title"))).toBeLessThanOrEqual(dock.y);
  });
}

test("About lists the facts, what is being learned, and a picture for each project", async ({ page }) => {
  await page.goto("/about");
  const main = page.getByRole("main");
  for (const [term, fact] of [
    ["Studying", "Informatics, Universitas Jambi, since 2024"],
    ["Role", "Head of PSDA Division, HMIF"],
    ["Based in", "Jambi, Indonesia"],
    ["Status", "Open to internships"],
  ]) {
    await expect(main.locator("dl > div").filter({ has: page.getByText(term, { exact: true }) }).locator("dd")).toHaveText(fact);
  }
  await expect(main.locator("figcaption")).toHaveText("Jambi, Indonesia");
  await expect(main.getByRole("region", { name: "Currently learning" }).getByRole("listitem")).toHaveCount(learning.length);

  const interests = main.getByRole("region", { name: "What I'm interested in" });
  for (const { title } of projects.en) {
    await expect(interests.getByRole("link", { name: title, exact: true }).locator("svg, img")).toHaveCount(1);
  }
  // The photos wait for their files.
  const hasPhotos = ["cover", "iforia", "makrab"].some((name) => existsSync(`public/images/experience/hmif/${name}.webp`));
  await expect(main.getByRole("region", { name: "Activity photos" })).toHaveCount(hasPhotos ? 1 : 0);
});

test("the profile widget shows the role and the status", async ({ page }) => {
  await openDesk(page);
  await expect(widget(page, "profile")).toContainText("Head of PSDA, HMIF");
  await expect(widget(page, "profile")).toContainText("Open to internships");
});
