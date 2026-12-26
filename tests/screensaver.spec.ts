import { expect, type Page } from "@playwright/test";
import { LANGUAGE_COOKIE } from "../lib/language";
import { PREFERENCES_KEY } from "../lib/preference-options";
import { dockItem, openDesk, widget, windowOf } from "./helpers";
import { test } from "./youtube";

const saver = (page: Page) => page.locator(".screensaver");
const root = (page: Page) => page.locator("html");
const time = (page: Page) => page.locator(".screensaver-time");
const save = (page: Page, preferences: object) =>
  page.addInitScript(([key, value]) => localStorage.setItem(key, value), [PREFERENCES_KEY, JSON.stringify(preferences)]);

// A clock that only moves on by itself and by fastForward, which runs timers that are due once.
async function openAt(page: Page, at = "13:00:10", path = "/") {
  await page.clock.install({ time: new Date(`2026-12-24T${at}+07:00`) });
  await openDesk(page, path);
  await page.mouse.move(300, 300);
}

const wait = (page: Page, duration: string) => page.clock.fastForward(duration);

async function expectDesktop(page: Page) {
  await expect(saver(page)).toHaveCount(0);
  await expect(root(page)).not.toHaveAttribute("data-saving");
  for (const part of [".menu-bar", "#main", ".dock-base"]) await expect(page.locator(part)).toHaveCSS("opacity", "1");
}

test("the screensaver comes after two minutes and goes with the first movement", async ({ page }) => {
  await openAt(page, "13:00:10", "/?open=about");
  await wait(page, "01:50");
  await expect(saver(page)).toHaveCount(0);
  // Every movement starts the two minutes again.
  await page.mouse.move(320, 300);
  await wait(page, "01:50");
  await expect(saver(page)).toHaveCount(0);
  await wait(page, "00:12");

  await expect(saver(page)).toHaveCSS("opacity", "1");
  await expect(saver(page).locator(".screensaver-logo")).toBeVisible();
  await expect(time(page)).toHaveText("13:04");
  await expect(page.locator(".screensaver-date")).toHaveText("Thursday 24 December");
  await expect(saver(page)).toHaveCSS("background-image", "linear-gradient(rgb(191, 221, 216), rgb(233, 235, 221))");
  for (const part of [".menu-bar", "#main", ".dock-base", ".window-layer"]) await expect(page.locator(part)).toHaveCSS("opacity", "0");
  // Faded, not closed.
  await expect(windowOf(page, "about")).toBeAttached();

  // A table that shakes doesn't count.
  await page.mouse.move(321, 300);
  await page.waitForTimeout(100);
  await expect(root(page)).toHaveAttribute("data-saving", "on");
  await page.mouse.move(330, 300);
  await expect(root(page)).not.toHaveAttribute("data-saving", "on");
  await expectDesktop(page);
  await expect(windowOf(page, "about").locator(".window")).toBeVisible();
});

test("the clock changes its place every minute, and the colors follow the hour", async ({ page }) => {
  await openAt(page, "17:56:30");
  await wait(page, "02:01");
  await expect(time(page)).toHaveText("17:58");
  await expect(saver(page)).toHaveAttribute("data-scene", "day");
  const place = () => page.locator(".screensaver-clock").evaluate((element) => element.style.translate);
  const before = await place();
  await wait(page, "01:00");
  await expect(time(page)).toHaveText("17:59");
  expect(await place()).not.toBe(before);
  await wait(page, "01:00");
  await expect(time(page)).toHaveText("18:00");
  await expect(saver(page)).toHaveAttribute("data-scene", "night");
  const [box, screen] = [(await page.locator(".screensaver-clock").boundingBox())!, page.viewportSize()!];
  expect(box.x > 0 && box.y > 0 && box.x + box.width < screen.width && box.y + box.height < screen.height).toBe(true);
});

test("the first click or key only wakes the page", async ({ page }) => {
  await openAt(page);
  const icon = (await page.locator("[data-icon=about]").boundingBox())!;
  const at = [icon.x + icon.width / 2, icon.y + 20] as const;
  await page.mouse.move(...at);
  // Nothing on the page may hear of the presses that wake it.
  await page.evaluate(() => {
    const heard: string[] = [];
    Object.assign(window, { heard });
    for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "contextmenu", "keydown", "keyup"]) {
      document.addEventListener(type, () => heard.push(type), true);
    }
  });
  const heard = () => page.evaluate(() => (window as unknown as { heard: string[] }).heard);

  for (const wakeUp of [
    () => page.mouse.click(...at),
    () => page.mouse.click(...at, { button: "right" }),
    () => page.keyboard.press("Control+k"),
    () => page.keyboard.press("Enter"),
  ]) {
    await wait(page, "02:01");
    await expect(root(page)).toHaveAttribute("data-saving", "on");
    await wakeUp();
    await expect(root(page)).not.toHaveAttribute("data-saving", "on");
    await expectDesktop(page);
    // The end of the press is kept from the page as well.
    await wait(page, "00:01");
  }
  expect(await heard()).toEqual([]);
  await expect(windowOf(page, "about")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("menu")).toHaveCount(0);

  // The next one works again, also right after the one that woke the page.
  await wait(page, "02:01");
  await expect(root(page)).toHaveAttribute("data-saving", "on");
  await page.mouse.click(...at);
  await page.mouse.click(...at);
  await expect(windowOf(page, "about").locator(".window")).toBeVisible();
});

test("the screensaver waits while a song plays", async ({ page }) => {
  await openAt(page);
  await dockItem(page, "music").click();
  const controls = page.getByRole("group", { name: "Player controls" });
  await controls.getByRole("button", { name: /^Play / }).click();
  await expect(windowOf(page, "music").locator(".equalizer")).toHaveAttribute("data-moving", "true");
  await wait(page, "05:00");
  await expect(controls.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(saver(page)).toHaveCount(0);

  // By hand neither, and the page says why.
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("start screensaver");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Pause the music first")).toBeVisible();
  await expect(saver(page)).toHaveCount(0);

  await controls.getByRole("button", { name: "Pause" }).click();
  await expect(controls.getByRole("button", { name: /^Play / })).toBeVisible();
  await wait(page, "02:01");
  await expect(saver(page)).toBeVisible();
});

test("the screensaver waits while something is written, and in a hidden tab", async ({ page }) => {
  await openAt(page);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("combobox")).toBeFocused();
  await wait(page, "03:00");
  await expect(saver(page)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const setHidden = (hidden: boolean) => page.evaluate((value) => {
    Object.defineProperty(document, "hidden", { configurable: true, value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
  await setHidden(true);
  await wait(page, "05:00");
  await expect(saver(page)).toHaveCount(0);
  // Back in the tab, the two minutes start again.
  await setHidden(false);
  await wait(page, "01:50");
  await expect(saver(page)).toHaveCount(0);
  await wait(page, "00:12");
  await expect(saver(page)).toBeVisible();
});

test("it can be turned off, and started by hand", async ({ page }) => {
  await openAt(page, "13:00:10", "/?open=settings");
  const toggle = windowOf(page, "settings").getByRole("switch", { name: /^Screensaver/ });
  await expect(toggle).toBeChecked();
  await windowOf(page, "settings").getByText("Screensaver", { exact: true }).click();
  await expect(toggle).not.toBeChecked();
  await wait(page, "05:00");
  await expect(saver(page)).toHaveCount(0);

  // From the search. The hand may still be moving, so the first moment doesn't count.
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("start screensaver");
  await page.keyboard.press("Enter");
  await expect(root(page)).toHaveAttribute("data-saving", "on");
  await page.mouse.move(500, 500);
  await page.waitForTimeout(100);
  await expect(root(page)).toHaveAttribute("data-saving", "on");
  await wait(page, "00:02");
  await page.keyboard.press("a");
  await expectDesktop(page);
});

test("it is in Indonesian too, and lies over an open dialog", async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: LANGUAGE_COOKIE, value: "id", url: baseURL! }]);
  await openAt(page, "21:00:10", "/?open=settings");
  await expect(windowOf(page, "settings")).toContainText("Sungai dan jam besar setelah dua menit tanpa aktivitas.");
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("pintasan");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Pintasan keyboard" })).toBeVisible();
  await wait(page, "02:01");
  await expect(page.locator(".screensaver-date")).toHaveText("Kamis, 24 Desember");
  await expect(saver(page)).toHaveCSS("opacity", "1");
  expect(await saver(page).evaluate((element) => element.matches(":popover-open"))).toBe(true);
  // The key doesn't reach the dialog.
  await page.keyboard.press("Escape");
  await expectDesktop(page);
  await expect(page.getByRole("dialog", { name: "Pintasan keyboard" })).toBeVisible();
});

test("only the desktop has it", async ({ page }) => {
  await openAt(page, "13:00:10", "/about");
  await wait(page, "05:00");
  await expect(saver(page)).toHaveCount(0);
  await page.setViewportSize({ width: 900, height: 780 });
  await page.goto("/");
  await wait(page, "05:00");
  await expect(saver(page)).toHaveCount(0);
});

for (const by of ["system", "site"] as const) {
  test(`with less motion asked for by the ${by}, the picture stands still`, async ({ page }) => {
    if (by === "system") await page.emulateMedia({ reducedMotion: "reduce" });
    else await save(page, { motion: "reduce" });
    await openAt(page);
    await wait(page, "02:01");
    await expect(saver(page)).toHaveCSS("opacity", "1");
    await expect(saver(page).locator("canvas")).toHaveCount(0);
    await expect(saver(page).locator(".river")).toBeVisible();
    const place = () => page.locator(".screensaver-clock").boundingBox().then((box) => box!.y);
    const before = await place();
    await wait(page, "01:00");
    await expect(time(page)).toHaveText("13:03");
    expect(await place()).toBe(before);
    await page.keyboard.press("a");
    await expect(saver(page)).toHaveCount(0);

    // Nothing else moves either.
    const icon = page.locator("[data-icon=projects]");
    await icon.hover();
    await expect(icon.locator(".folder-flap")).toHaveCSS("transform", "none");
    await wait(page, "01:00");
    await expect(widget(page, "clock").locator("time")).toHaveText("13:04");
    await expect(page.locator(".flap-half")).toHaveCount(0);
  });
}

test("the river moves in the screensaver, and stops below it", async ({ page }) => {
  await openDesk(page);
  await expect(root(page)).toHaveAttribute("data-river", "flowing");
  // Below the desktop icons.
  await page.mouse.click(1390, 600, { button: "right" });
  await page.getByRole("menuitem", { name: "Start screensaver" }).click();
  await expect(saver(page).locator("canvas")).toHaveAttribute("data-river", "flowing");
  const picture = (of: string) => page.locator(of).evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const [inside, below] = [await picture(".screensaver canvas"), await picture("body > canvas.flowing-river")];
  await page.waitForTimeout(500);
  expect(await picture("body > canvas.flowing-river")).toBe(below);
  expect(await picture(".screensaver canvas")).not.toBe(inside);
});
