import { expect, test, type Page } from "@playwright/test";
import { apps } from "../data/apps";
import { projects } from "../data/projects";
import { LANGUAGE_COOKIE } from "../lib/language";
import { dockItem, openDesk, overflowsSideways, widget, windowOf } from "./helpers";

const useIndonesian = (page: Page) =>
  page.context().addCookies([{ name: LANGUAGE_COOKIE, value: "id", domain: "localhost", path: "/" }]);

test("the site starts in English, and the choice in the menu bar is kept", async ({ page }) => {
  await openDesk(page, "/?open=about");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("lang", "en");
  await expect(page.getByRole("banner").getByRole("link", { name: "Summary", exact: true })).toBeVisible();
  await expect(windowOf(page, "about").getByText("I'm an Informatics student")).toBeVisible();

  await page.getByRole("button", { name: /Ganti ke Bahasa Indonesia/ }).click();
  await expect(root).toHaveAttribute("lang", "id");
  // The address and the open window stay.
  await expect(page).toHaveURL(/\/\?open=about$/);
  await expect(windowOf(page, "about").getByText("Saya mahasiswa Informatika")).toBeVisible();
  await expect(page).toHaveTitle(/^Tentang \|/);
  await expect(page.getByRole("menuitem", { name: "Tampilan" })).toBeVisible();
  await expect(widget(page, "notes").getByRole("heading")).toHaveText("Catatan cepat");

  await page.getByRole("banner").getByRole("link", { name: "Ringkasan", exact: true }).click();
  await expect(page).toHaveURL(/\/ringkasan$/);
  await expect(page.getByRole("heading", { name: "Proyek pilihan" })).toBeVisible();
  await page.reload();
  await expect(root).toHaveAttribute("lang", "id");

  await page.getByRole("button", { name: /Switch to English/ }).click();
  await expect(root).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: "Pinned projects" })).toBeVisible();
});

test("Settings and search change the language too", async ({ page }) => {
  await openDesk(page, "/?open=settings");
  await windowOf(page, "settings").getByText("Bahasa Indonesia").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
  await expect(windowOf(page, "settings").getByRole("radio", { name: "Bahasa Indonesia" })).toBeChecked();

  await openDesk(page, "/");
  await page.keyboard.press("Control+k");
  await page.keyboard.type("english");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("every page has an Indonesian version without errors", async ({ page }) => {
  // It loads every page of the site in turn.
  test.slow();
  const errors: string[] = [];
  page.on("pageerror", ({ message }) => errors.push(message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await useIndonesian(page);
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of [...apps.map(({ href }) => href), "/ringkasan", ...projects.id.map(({ slug }) => `/projects/${slug}`)]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
    expect(await overflowsSideways(page), path).toBe(false);
    // The bar has little room here, and Indonesian words are longer.
    const name = page.getByRole("banner").getByRole("paragraph").first();
    // Home has no name in the bar, only the mark.
    if (path === "/") await expect(name).toHaveCount(0);
    else expect(await name.evaluate((element) => element.scrollWidth <= element.clientWidth), `name in the bar of ${path}`).toBe(true);
  }
  await expect(page.getByText(projects.id.at(-1)!.shortDescription)).toBeVisible();
  expect(errors).toEqual([]);
});

test("links between pages keep the language", async ({ page }) => {
  await useIndonesian(page);
  await page.goto("/about");
  await page.getByRole("link", { name: "Hubungi saya" }).click();
  await expect(page).toHaveURL(/\/contact$|open=contact/);
  await expect(page.getByRole("heading", { name: "Hubungi saya" })).toBeVisible();
});

test("the terminal answers in Indonesian, with the same commands", async ({ page }) => {
  await useIndonesian(page);
  await openDesk(page);
  await dockItem(page, "terminal").click();
  const terminal = windowOf(page, "terminal");
  await terminal.getByRole("textbox").fill("help");
  await page.keyboard.press("Enter");
  await expect(terminal.getByText("Perkenalan singkat")).toBeVisible();
  await terminal.getByRole("textbox").fill("open kontak");
  await page.keyboard.press("Enter");
  await expect(windowOf(page, "contact")).toBeVisible();
});

test("unknown addresses are a real 404 that follows the visitor's settings", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("rizky-os", JSON.stringify({ accent: "clay" })));
  // The last two carry the name of a language folder, which is not part of any address.
  for (const path of ["/nope", "/projects/nope", "/en", "/id/projects"]) {
    expect((await page.goto(path))!.status(), path).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  }
  await expect(page.locator("html")).toHaveAttribute("data-accent", "clay");
  await useIndonesian(page);
  expect((await page.goto("/nope"))!.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Halaman tidak ditemukan");
});
