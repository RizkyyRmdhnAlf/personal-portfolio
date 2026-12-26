import { expect, test, type Page } from "@playwright/test";
import { openDesk, widget } from "./helpers";

const clock = (page: Page) => widget(page, "clock").locator("time");
const halves = (page: Page) => page.locator(".flap-half");

async function openAt(page: Page, at: string) {
  await page.clock.install({ time: new Date(`2026-12-24T${at}+07:00`) });
  await openDesk(page);
  await expect(clock(page)).toHaveText(at.slice(0, 5));
}

// To just before the start of a minute, and then on until the clock shows it.
async function pass(page: Page, moment: string) {
  await page.clock.pauseAt(new Date(new Date(`2026-12-24T${moment}+07:00`).getTime() - 500));
  for (let step = 0; step < 20 && await clock(page).textContent() !== moment.slice(0, 5); step++) await page.clock.runFor(100);
}

// Notes which digits turned over, because the halves are gone after half a second.
const watchFlaps = (page: Page) => page.evaluate(() => {
  const turned: string[] = [];
  Object.assign(window, { turned });
  new MutationObserver((changes) => changes.forEach(({ target, addedNodes }) => {
    if (addedNodes.length && (target as Element).matches(".flap")) turned.push(target.textContent!);
  })).observe(document.querySelector("[data-widget=clock] time")!, { childList: true, subtree: true });
});
const turned = (page: Page) => page.evaluate(() => (window as unknown as { turned: string[] }).turned);

test("only the digits that change turn over, and the clock shows the right time", async ({ page }) => {
  await openAt(page, "13:08:30");
  await expect(halves(page)).toHaveCount(0);
  const digits = () => clock(page).locator(".flap").evaluateAll((all) => all.map((digit) => digit.getBoundingClientRect().height));
  const before = await digits();
  await watchFlaps(page);

  await pass(page, "13:09:00");
  await expect(clock(page)).toHaveText("13:09");
  await expect(clock(page)).toHaveAttribute("datetime", "13:09");
  expect(await turned(page)).toEqual(["9"]);
  await expect(halves(page)).toHaveCount(4);
  await page.clock.runFor(1000);
  await expect(halves(page)).toHaveCount(0);

  await pass(page, "13:10:00");
  await expect(clock(page)).toHaveText("13:10");
  expect(await turned(page)).toEqual(["9", "1", "0"]);
  await page.clock.runFor(1000);
  await expect(halves(page)).toHaveCount(0);
  expect(await digits()).toEqual(before);
});

test("a clock that was behind shows the right time at once", async ({ page }) => {
  await openAt(page, "13:08:30");
  await watchFlaps(page);
  // A tab that comes back in the middle of the next minute.
  await page.clock.pauseAt(new Date("2026-12-24T13:08:50+07:00"));
  await page.clock.fastForward("00:30");
  await expect(clock(page)).toHaveText("13:09");
  // And one that comes back much later, right at the start of a minute.
  await page.clock.fastForward("50:40");
  await expect(clock(page)).toHaveText("14:00");
  expect(await turned(page)).toEqual([]);
});

test("the folder of Projects opens under the mouse and with focus, and nothing around it moves", async ({ page }) => {
  await openDesk(page);
  const icon = page.locator("[data-icon=projects]");
  const covers = icon.locator(".folder-cover");
  const flap = icon.locator(".folder-flap");
  await expect(covers).toHaveCount(3);
  const places = () => page.locator("[data-icon], [data-icon] span").evaluateAll((all) => all.map((element) => JSON.stringify(element.getBoundingClientRect())));
  const before = await places();
  const closed = await covers.evaluateAll((all) => all.map((cover) => cover.getBoundingClientRect().top));

  for (const [open, close] of [
    [() => icon.hover(), () => page.mouse.move(600, 600)],
    [() => page.locator("[data-icon=resume]").focus().then(() => page.keyboard.press("Shift+Tab")), () => page.keyboard.press("Tab")],
  ]) {
    await open();
    await expect(flap).not.toHaveCSS("transform", "none");
    await expect.poll(() => covers.evaluateAll((all, from) => all.every((cover, index) => cover.getBoundingClientRect().top < from[index] - 12), closed)).toBe(true);
    expect(await places()).toEqual(before);
    await close();
    await expect(flap).toHaveCSS("transform", "none");
  }
  await expect(icon).toHaveAccessibleName("Projects");
  // The covers don't make the link larger than it looks.
  const box = (await icon.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y - 4);
  await expect(flap).toHaveCSS("transform", "none");
});
