import { expect, test, type Locator, type Page } from "@playwright/test";
import { profile } from "../data/profile";
import { drag, openDesk, widget, windowOf } from "./helpers";

const cardOf = (page: Page) => widget(page, "profile").getByRole("button", { name: "Turn the ID card over" });
const savedLayout = (page: Page) => page.evaluate(() => localStorage.getItem("rizky-os-widgets"));

async function middle(target: Locator) {
  const { x, y, width, height } = (await target.boundingBox())!;
  return { x: x + width / 2, y: y + height / 2 };
}

// Which part of the page a visitor sees at that point.
const topmost = (page: Page, { x, y }: { x: number; y: number }) =>
  page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("[data-widget], [id^=window-], header")?.outerHTML.slice(0, 60) ?? "", [x, y]);

// Presses the card and pulls it, without letting go.
async function pull(page: Page, by: { x: number; y: number }) {
  const from = await middle(cardOf(page));
  const to = { x: from.x + by.x, y: from.y + by.y };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await expect(cardOf(page)).toHaveAttribute("data-dragging", "");
  return to;
}

test("a click turns the ID card over, and so does Enter", async ({ page }) => {
  await openDesk(page);
  const card = cardOf(page);
  await expect(card).toHaveAttribute("aria-pressed", "false");
  const at = await middle(card);
  await page.mouse.click(at.x, at.y);
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await expect(card.getByText("Head of PSDA, HMIF")).toBeVisible();
  await card.press("Enter");
  await expect(card).toHaveAttribute("aria-pressed", "false");
  await expect(card.getByText(profile.shortName, { exact: true })).toBeVisible();
});

test("pulling the ID card leaves the widget where it is", async ({ page }) => {
  await openDesk(page);
  const tile = widget(page, "profile");
  const card = cardOf(page);
  // Above the other widgets from its first swing on.
  await expect(tile).toHaveCSS("animation-name", "swing-above");
  // The widgets slide in first.
  await expect.poll(async () => (await tile.boundingBox())!.y).toBe(56);
  const before = await tile.boundingBox();
  const layout = await savedLayout(page);

  const at = await pull(page, { x: 260, y: 190 });
  // The card follows the pointer out of the widget, over the notes.
  await expect.poll(async () => Math.abs((await middle(card)).x - at.x)).toBeLessThan(40);
  expect(at.x).toBeGreaterThan(before!.x + before!.width);
  expect(await topmost(page, at)).toContain('data-widget="profile"');
  expect(await tile.boundingBox()).toEqual(before);
  await expect(page.locator(".drop-mark")).toHaveCount(0);

  await page.mouse.up();
  await expect(card).not.toHaveAttribute("data-dragging");
  // Letting go is not a click, and the card swings back into its widget.
  await expect(card).toHaveAttribute("aria-pressed", "false");
  await expect.poll(async () => (await middle(card)).x).toBeLessThan(before!.x + before!.width);
  expect(await tile.boundingBox()).toEqual(before);
  expect(await savedLayout(page)).toBe(layout);

  // Any other part of the widget still moves it.
  await drag(page, { x: before!.x + 30, y: before!.y + before!.height - 8 }, { x: before!.x + 430, y: before!.y + before!.height - 8 });
  await expect.poll(async () => (await tile.boundingBox())!.x).toBeGreaterThan(before!.x + 100);
  expect(await savedLayout(page)).not.toBe(layout);
});

test("a pulled ID card stays below windows and the menu bar", async ({ page }) => {
  await openDesk(page, "/?open=about");
  const about = windowOf(page, "about");
  await expect(about.locator(".window")).toBeVisible();
  await expect.poll(() => about.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
  // Out of the way of the card, but still over part of the desk.
  const box = (await about.boundingBox())!;
  await drag(page, { x: box.x + box.width / 2, y: box.y + 20 }, { x: box.x + box.width / 2 + 180, y: box.y + 20 });
  await expect.poll(async () => Math.round((await about.boundingBox())!.x - box.x)).toBe(180);

  const at = await pull(page, { x: 260, y: 40 });
  await expect.poll(async () => Math.abs((await middle(cardOf(page))).x - at.x)).toBeLessThan(40);
  expect(await topmost(page, at)).toContain('id="window-about"');

  const bar = { x: 300, y: 12 };
  await page.mouse.move(bar.x, bar.y, { steps: 10 });
  await expect.poll(async () => (await cardOf(page).boundingBox())!.y).toBeLessThan(20);
  expect(await topmost(page, bar)).toContain("<header");

  // Next to the dock there is nothing above the card, and it isn't cut off there.
  const corner = { x: 200, y: 740 };
  await page.mouse.move(corner.x, corner.y, { steps: 10 });
  await expect.poll(() => topmost(page, corner)).toContain('data-widget="profile"');
  await page.mouse.up();
});

for (const by of ["system", "site"] as const) {
  test(`with less motion asked for by the ${by}, the ID card hangs still but turns over`, async ({ page }) => {
    if (by === "system") await page.emulateMedia({ reducedMotion: "reduce" });
    else await page.addInitScript(() => localStorage.setItem("rizky-os", JSON.stringify({ motion: "reduce" })));
    await openDesk(page);
    const card = cardOf(page);
    const transform = () => card.evaluate((element) => element.style.transform);
    await expect.poll(transform).toContain("rotate(0rad)");
    const still = await transform();
    const tile = await widget(page, "profile").boundingBox();

    const at = await middle(card);
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    for (let step = 1; step <= 10; step++) {
      await page.mouse.move(at.x + step * 20, at.y + step * 15);
      expect(await transform()).toBe(still);
    }
    await page.mouse.up();
    expect(await transform()).toBe(still);
    expect(await widget(page, "profile").boundingBox()).toEqual(tile);

    await card.press("Enter");
    await expect(card).toHaveAttribute("aria-pressed", "true");
    await expect(card.locator("[data-flipped]")).toHaveCSS("transition-duration", "0s");

    // It still hangs from the top edge, at the right length, when the browser window changes size.
    await page.setViewportSize({ width: 1907, height: 902 });
    await expect.poll(() => card.evaluate((element: HTMLElement) => {
      const strap = element.parentElement!.querySelector("path")!.getAttribute("d")!;
      return Math.abs(Number(strap.split(" ").at(-1)) - element.offsetTop) < 0.1;
    })).toBe(true);
  });
}

test("the strap starts at the top edge of the widget, and the card ends above the buttons", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [[1907, 902], [1440, 780], [1024, 600]]) {
    await page.setViewportSize({ width, height });
    await openDesk(page);
    const tile = widget(page, "profile");
    const top = (await tile.boundingBox())!.y;
    const lanyard = (await cardOf(page).locator("..").boundingBox())!;
    const card = (await cardOf(page).boundingBox())!;
    const about = (await tile.getByRole("link", { name: "About me" }).boundingBox())!;
    expect(Math.abs(lanyard.y - top)).toBeLessThan(0.5);
    expect(card.y + card.height).toBeLessThan(about.y);
    // The paper photo is only for smaller screens.
    await expect(tile.locator("figure")).toBeHidden();
  }
});

test("smaller screens and Summary keep the paper photo", async ({ page }) => {
  await page.goto("/ringkasan");
  await expect(page.locator("#main figure").filter({ hasText: profile.location! })).toBeVisible();
  await expect(cardOf(page)).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(widget(page, "profile").locator("figure")).toBeVisible();
  await expect(cardOf(page)).toBeHidden();
});
