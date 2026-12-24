import type { Page } from "@playwright/test";

export const windowOf = (page: Page, id: string) => page.locator(`#window-${id}`);
export const dockItem = (page: Page, id: string) => page.locator(`[data-dock="${id}"]`);
export const widget = (page: Page, id: string) => page.locator(`[data-widget="${id}"]`);

// The desk listens for clicks once React has taken over; the menu bar clock appears at that moment.
export async function openDesk(page: Page, path = "/") {
  await page.goto(path);
  await page.getByTitle(/^(Your local time|Waktu setempat Anda)$/).filter({ hasText: /\d\d:\d\d/ }).waitFor();
}

export async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 5 });
  await page.mouse.move(to.x, to.y, { steps: 5 });
  await page.mouse.up();
}

export const overflowsSideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
