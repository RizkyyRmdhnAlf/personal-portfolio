import { expect, test } from "@playwright/test";
import { profile } from "../data/profile";
import { dockItem, drag, openDesk, overflowsSideways, widget, windowOf } from "./helpers";

test("a window opens from the dock, moves, minimizes, comes back, and closes", async ({ page }) => {
  await openDesk(page);
  await dockItem(page, "about").click();
  const about = windowOf(page, "about");
  await expect(about).toBeVisible();
  await expect(page).toHaveURL(/open=about/);
  await expect.poll(() => about.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);

  const before = (await about.boundingBox())!;
  const grip = { x: before.x + before.width / 2, y: before.y + 20 };
  await drag(page, grip, { x: grip.x + 90, y: grip.y + 40 });
  await expect.poll(async () => Math.round((await about.boundingBox())!.x - before.x)).toBe(90);

  await about.getByRole("button", { name: "Minimize About" }).click();
  await expect(about.locator(".window")).toBeHidden();
  await page.getByRole("button", { name: "Restore About" }).click();
  await expect(about.locator(".window")).toBeVisible();
  await about.getByRole("button", { name: "Close About" }).click();
  await expect(about).toHaveCount(0);
  await expect(page).not.toHaveURL(/open=/);
});

test("a window snapped to the left is still there after a reload", async ({ page }) => {
  await openDesk(page, "/?open=projects");
  const projects = windowOf(page, "projects");
  const box = (await projects.boundingBox())!;
  await drag(page, { x: box.x + box.width / 2, y: box.y + 20 }, { x: 2, y: 300 });
  const left = { x: 8, y: 40, width: 708, height: 652 };
  await expect.poll(() => projects.boundingBox()).toEqual(left);
  await page.reload();
  await expect.poll(() => projects.boundingBox()).toEqual(left);
});

test("search opens a case study with the keyboard alone", async ({ page }) => {
  await openDesk(page);
  await page.keyboard.press("Control+k");
  await page.keyboard.type("educonnect");
  await page.keyboard.press("Enter");
  await expect(windowOf(page, "projects").getByRole("heading", { name: "EduConnect", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/open=projects\/educonnect/);
});

test("addresses open the right content, and Back returns", async ({ page }) => {
  await page.goto("/projects/smart-parking");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Smart Parking/);

  await openDesk(page, "/?open=projects/educonnect");
  await expect(windowOf(page, "projects").getByRole("heading", { name: "EduConnect", exact: true })).toBeVisible();
  await dockItem(page, "terminal").click();
  await expect(windowOf(page, "terminal")).toBeVisible();
  await page.goBack();
  await expect(windowOf(page, "terminal")).toHaveCount(0);
  await expect(page).toHaveURL(/open=projects\/educonnect/);
});

test("the summary has a working CV link and every contact that is set", async ({ page, request }) => {
  await page.goto("/ringkasan");
  const main = page.getByRole("main");
  const resume = await main.getByRole("link", { name: /CV/ }).first().getAttribute("href");
  expect((await request.get(resume!)).ok()).toBe(true);
  await expect(main.locator(`a[href="${profile.githubUrl}"]`).first()).toBeVisible();
  // In the contact section and in the footer.
  await expect(main.locator('a[href^="mailto:"]')).toHaveCount(profile.email ? 2 : 0);
});

test("one click on a desktop icon opens its window, and so does Enter", async ({ page }) => {
  await openDesk(page);
  for (const id of ["projects", "resume", "about", "contact"]) {
    await page.locator(`[data-icon=${id}]`).click();
    await expect(windowOf(page, id)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(windowOf(page, id)).toHaveCount(0);
    await page.locator(`[data-icon=${id}]`).press("Enter");
    await expect(windowOf(page, id)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(windowOf(page, id)).toHaveCount(0);
  }
  // Still on the desk: no page was loaded instead.
  await expect(page).toHaveURL("/");
});

test("the logo has the color of the bar's text and a gold sun", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [time, color] of [["07:00", "rgb(27, 33, 29)"], ["13:00", "rgb(27, 33, 29)"], ["21:00", "rgb(235, 232, 218)"]]) {
    await page.clock.setFixedTime(new Date(`2026-07-25T${time}:00+07:00`));
    await openDesk(page);
    const link = page.getByRole("banner").getByRole("link", { name: "Rizky OS, go to the desktop" });
    await expect(link).toHaveAttribute("href", "/");
    const logo = link.locator("svg");
    await expect(logo).toHaveCSS("color", color);
    await expect(page.getByRole("banner").getByRole("menuitem", { name: "File" })).toHaveCSS("color", color);
    await expect(logo.locator("circle")).toHaveCSS("fill", "rgb(219, 165, 72)");
    // 22px, and level with the words next to it.
    const box = (await logo.boundingBox())!;
    const text = (await page.getByRole("banner").getByRole("menuitem", { name: "File" }).boundingBox())!;
    expect([box.width, box.height]).toEqual([22, 22]);
    expect(Math.abs(box.y + box.height / 2 - text.y - text.height / 2)).toBeLessThanOrEqual(0.5);
  }
});

// Not with the fixed clock of the test above: it can hold up animations for seconds.
test("the logo leads to the desktop", async ({ page }) => {
  await openDesk(page);
  await dockItem(page, "projects").click();
  await expect(windowOf(page, "projects").locator(".window")).toBeVisible();
  await page.getByRole("banner").getByRole("link", { name: "Rizky OS, go to the desktop" }).click();
  await expect(windowOf(page, "projects").locator(".window")).toBeHidden();
});

test("the tab icon has the same shapes as the logo", async ({ page, request }) => {
  await openDesk(page);
  const icon = await page.locator('link[rel="icon"]').first().getAttribute("href");
  const svg = await (await request.get(icon!)).text();
  const shapes = await page.getByRole("banner").getByRole("link", { name: /^Rizky OS/ }).locator("path").evaluateAll((all) => all.map((path) => path.getAttribute("d")!));
  expect(shapes).toHaveLength(2);
  for (const shape of shapes) expect(svg).toContain(`d="${shape}"`);
  expect(svg).toContain('<circle cx="34.5" cy="24.5" r="8.5" fill="#dba548"/>');
});

test("the menu bar names the app in front, and nothing on the empty desk", async ({ page }) => {
  await openDesk(page);
  const name = page.getByRole("banner").getByRole("paragraph").first();
  // The name comes first. Without one, that is the visitor's clock.
  await expect(name).toHaveAttribute("title", "Your local time");
  await expect(page.getByRole("banner").getByText("Rizky OS", { exact: true })).toHaveCount(0);
  await dockItem(page, "projects").click();
  await expect(name).toHaveText("Projects");
  await expect(name).toHaveCSS("font-weight", "700");
  // A window in the dock is not in front.
  await windowOf(page, "projects").getByRole("button", { name: "Minimize Projects" }).click();
  await expect(name).toHaveAttribute("title", "Your local time");
  await page.getByRole("button", { name: "Restore Projects" }).click();
  await expect(name).toHaveText("Projects");
  await windowOf(page, "projects").getByRole("button", { name: "Close Projects" }).click();
  await expect(name).toHaveAttribute("title", "Your local time");
});

test("theme and settings survive a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openDesk(page, "/?open=settings");
  const settings = windowOf(page, "settings");
  await settings.getByText("Dark", { exact: true }).click();
  await settings.getByText("Clay", { exact: true }).click();
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(root).toHaveAttribute("data-accent", "clay");
});

test("a moved widget stays put and can be tidied", async ({ page }) => {
  await openDesk(page);
  const clock = widget(page, "clock");
  const start = (await clock.boundingBox())!;
  await drag(page, { x: start.x + 12, y: start.y + 12 }, { x: 40, y: 80 });
  await expect.poll(async () => Math.round((await clock.boundingBox())!.x)).toBe(24);
  await page.reload();
  await expect.poll(async () => Math.round((await clock.boundingBox())!.x)).toBe(24);

  await page.mouse.click(1250, 650, { button: "right" });
  await page.getByRole("menuitem", { name: "Tidy widgets" }).click();
  await expect.poll(async () => Math.round((await clock.boundingBox())!.x)).toBe(Math.round(start.x));
});

test("notes are kept in the browser", async ({ page }) => {
  await openDesk(page);
  const paper = widget(page, "notes");
  const notes = paper.getByRole("textbox", { name: "Your notes" });
  // A first visit starts with the note from the owner.
  await expect(paper.getByRole("tab", { name: "From Rizky" })).toHaveAttribute("aria-selected", "true");
  await expect(notes).toBeHidden();
  await paper.getByRole("tab", { name: "Your notes" }).click();
  await notes.fill("Remember this");
  expect(await page.evaluate(() => localStorage.getItem("rizky-os-notes"))).toBe('"Remember this"');

  // With saved notes, those come first.
  await page.reload();
  await expect(notes).toBeVisible();
  await expect(notes).toHaveValue("Remember this");
  // Clearing them does not take the paper away while writing.
  await notes.fill("");
  await expect(notes).toBeVisible();
});

test("the note from Rizky links to the summary, a project, and the search", async ({ page }) => {
  await openDesk(page);
  const note = widget(page, "notes").getByRole("tabpanel", { name: "From Rizky" });
  await expect(note.getByRole("paragraph")).toHaveText([
    "Hi, I'm Rizky. Welcome!",
    "In a hurry? Open Summary.",
    "Curious? Start with EduConnect.",
    "Love shortcuts? Press Ctrl+K.",
    "Drag things around. You can't break anything.",
    "- Rizky",
  ]);
  // Only these words can be clicked, and they look like links.
  await expect(note.locator("a, button")).toHaveText(["Summary", "EduConnect", "Ctrl+K"]);
  for (const word of await note.locator("a, button").all()) await expect(word).toHaveCSS("text-decoration-line", "underline");

  await note.getByRole("button", { name: "Ctrl+K" }).click();
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(note.getByRole("button", { name: "Ctrl+K" })).toBeFocused();

  await note.getByRole("link", { name: "EduConnect" }).click();
  await expect(windowOf(page, "projects").getByRole("heading", { name: "EduConnect", exact: true })).toBeVisible();
  await windowOf(page, "projects").getByRole("button", { name: "Close Projects" }).click();

  await note.getByRole("link", { name: "Summary" }).click();
  await expect(page).toHaveURL(/\/ringkasan$/);
  // There, the paper is only for the visitor.
  await expect(page.getByRole("textbox", { name: "Quick notes" })).toBeVisible();
  await expect(page.getByRole("tablist")).toHaveCount(0);
});

test("the tabs on the note work with the arrow keys", async ({ page }) => {
  await openDesk(page);
  const paper = widget(page, "notes");
  const welcome = paper.getByRole("tablist", { name: "Quick notes" }).getByRole("tab", { name: "From Rizky" });
  const yours = paper.getByRole("tab", { name: "Your notes" });
  await welcome.focus();
  await page.keyboard.press("ArrowRight");
  await expect(yours).toBeFocused();
  await expect(yours).toHaveAttribute("aria-selected", "true");
  await expect(welcome).toHaveAttribute("tabindex", "-1");
  await expect(paper.getByRole("tabpanel", { name: "Your notes" })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(welcome).toBeFocused();
  await expect(paper.getByRole("tabpanel", { name: "From Rizky" })).toBeVisible();
});

test("Mission Control picks a window with the keyboard", async ({ page }) => {
  await openDesk(page);
  await dockItem(page, "projects").click();
  await dockItem(page, "contact").click();
  await expect(windowOf(page, "contact")).toBeVisible();
  await page.keyboard.press("F3");
  const overview = page.getByRole("dialog", { name: "Mission Control" });
  await expect(overview.getByRole("button")).toHaveCount(2);
  await expect(overview.getByRole("button", { name: "Contact" })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expect(overview).toHaveCount(0);
  await expect(page).toHaveURL(/open=projects/);
});

test("the desktop is one screen with nothing under the dock", async ({ page }) => {
  for (const [width, height] of [[1440, 780], [1920, 900], [1024, 600]]) {
    await page.setViewportSize({ width, height });
    await openDesk(page);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
    expect(await overflowsSideways(page)).toBe(false);
    const dock = (await page.locator(".dock-base").boundingBox())!;
    for (const box of await page.locator("[data-widget]").evaluateAll((all) => all.map((one) => one.getBoundingClientRect().bottom))) {
      expect(box).toBeLessThanOrEqual(dock.y);
    }
  }
});

test("the menus and the skip link work from the keyboard", async ({ page, browserName }) => {
  await openDesk(page, "/about");
  // Safari only tabs to links when the visitor turns that on.
  if (browserName !== "webkit") {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  }
  await page.getByRole("menuitem", { name: "File" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menu", { name: "Edit" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused();
});

test("the river flows, and stops when motion is reduced", async ({ page }) => {
  await openDesk(page);
  const river = page.locator("canvas.flowing-river");
  const picture = () => river.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  await expect(page.locator("html")).toHaveAttribute("data-river", "flowing");
  const before = await picture();
  await expect.poll(picture).not.toBe(before);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(river).toHaveCount(0);
  await expect(page.locator(".wallpaper")).toBeVisible();
});
