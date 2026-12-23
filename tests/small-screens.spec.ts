import { expect, test } from "@playwright/test";
import { apps } from "../data/apps";
import { overflowsSideways } from "./helpers";

test("a project opens full screen and the bar leads back home", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Dock" }).getByRole("link", { name: "Projects" }).tap();
  await expect(page).toHaveURL(/\/projects$/);
  await page.getByRole("main").getByRole("link", { name: /EduConnect/ }).first().tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("EduConnect");
  expect(await overflowsSideways(page)).toBe(false);
  await page.getByRole("link", { name: "Back to Projects" }).tap();
  await expect(page).toHaveURL(/\/projects$/);
  await page.getByRole("link", { name: "Back to Home" }).tap();
  await expect(page.getByRole("navigation", { name: "More apps" })).toBeVisible();
  expect(await overflowsSideways(page)).toBe(false);
});

for (const [width, height] of [[360, 740], [844, 390], [820, 1180]]) {
  test(`no page scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const path of [...apps.map(({ href }) => href), "/projects/educonnect", "/ringkasan"]) {
      await page.goto(path);
      expect(await overflowsSideways(page), path).toBe(false);
    }
  });
}

test("a tablet shows each app as one window that closes to the desktop", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto("/about");
  const close = page.getByRole("link", { name: "Close and return to the desktop" });
  const box = (await close.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await close.tap();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("navigation", { name: "Dock" })).toBeVisible();
});
