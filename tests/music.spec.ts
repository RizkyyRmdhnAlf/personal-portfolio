import { expect, type Page } from "@playwright/test";
import { apps } from "../data/apps";
import { songs } from "../data/songs";
import { LANGUAGE_COOKIE } from "../lib/language";
import { dockItem, drag, openDesk, overflowsSideways, widget, windowOf } from "./helpers";
import { inYouTube, setSilent, setTime, test, youtube } from "./youtube";

const music = (page: Page) => windowOf(page, "music");
const controls = (page: Page) => page.getByRole("group", { name: "Player controls" });
const caption = (page: Page) => page.locator(".music-caption p").first();
const calls = async (page: Page) => (await youtube(page))?.calls ?? [];
const names = songs.map(({ title, artist }) => `Play ${title} by ${artist}`);

async function openMusic(page: Page) {
  await openDesk(page);
  await dockItem(page, "music").click();
  await expect(music(page)).toBeVisible();
}

async function startFirst(page: Page) {
  await openMusic(page);
  await controls(page).getByRole("button", { name: names[0] }).click();
  await expect(controls(page).getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(music(page).locator(".equalizer")).toHaveAttribute("data-moving", "true");
}

test("nothing comes from YouTube before a song is played", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (/^https:\/\/[^/]*(youtube|ytimg|google)/.test(request.url())) requests.push(request.url());
  });
  await openMusic(page);
  await expect(music(page).getByRole("listitem")).toHaveCount(4);
  // Choosing another song in the widget doesn't start anything either.
  await widget(page, "songs").getByRole("button", { name: "Next song" }).dispatchEvent("click");
  await expect(caption(page)).toHaveText("cardigan");
  expect(requests).toEqual([]);
  await expect(page.locator("iframe, script[src*=youtube]")).toHaveCount(0);

  await controls(page).getByRole("button", { name: names[1] }).click();
  const frame = page.locator("iframe");
  await expect(frame).toHaveAttribute("src", `https://www.youtube-nocookie.com/embed/${songs[1].youtubeId}`);
  await expect(frame).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  expect(requests[0]).toBe("https://www.youtube.com/iframe_api");
});

test("an open window that comes back after a reload stays silent", async ({ page }) => {
  await startFirst(page);
  await page.reload();
  await expect(music(page)).toBeVisible();
  await expect(controls(page).getByRole("button", { name: names[0] })).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("another song changes the title in the same player", async ({ page }) => {
  await startFirst(page);
  await page.locator("iframe").evaluate((frame) => { frame.dataset.first = ""; });
  await music(page).getByRole("button", { name: names[2] }).click();
  await expect(caption(page)).toHaveText("Style");
  await expect(widget(page, "songs").getByRole("link", { name: "Style" })).toBeAttached();
  await expect(music(page).getByRole("button", { name: "Pause Style by Taylor Swift" })).toHaveAttribute("aria-current", "true");

  // The next one starts by itself, and after the last one it stops.
  await inYouTube(page, "finish");
  await expect(caption(page)).toHaveText("Hannah Montana");
  await expect(controls(page).getByRole("button", { name: "Pause" })).toBeVisible();
  await inYouTube(page, "finish");
  await expect(controls(page).getByRole("button", { name: names[3] })).toBeVisible();

  await expect(page.locator("iframe[data-first]")).toHaveCount(1);
  await expect(page.locator("iframe")).toHaveCount(1);
  expect((await youtube(page))!.players).toBe(1);
  expect((await calls(page)).filter((call) => call.startsWith("load"))).toEqual([`load ${songs[2].youtubeId}`, `load ${songs[3].youtubeId}`]);
});

test("the sliders keep real numbers while the player has no answers yet", async ({ page }) => {
  await startFirst(page);
  const position = controls(page).getByRole("slider", { name: "Position in the song" });
  await expect(position).toHaveAttribute("max", "200");
  // Notes every value the sliders are given.
  await page.evaluate(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    new MutationObserver((changes) => changes.forEach(({ target }) => {
      const { max, value, ariaValueText } = target as HTMLInputElement;
      seen.push(`${max} ${value} ${ariaValueText}`);
    })).observe(document.querySelector(".music-controls")!, { subtree: true, attributes: true, attributeFilter: ["max", "value", "aria-valuetext"] });
  });
  await setSilent(page, true);
  await controls(page).getByRole("button", { name: "Next song" }).click();
  await expect(caption(page)).toHaveText("cardigan");
  // The player is asked four times a second.
  await page.waitForTimeout(700);
  await expect(position).toHaveAttribute("aria-valuetext", "0:00 of 0:00");
  await expect(controls(page).getByRole("slider", { name: "Volume" })).toHaveValue("80");
  await setSilent(page, false);
  await expect(position).toHaveAttribute("max", "200");
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  expect(seen.length).toBeGreaterThan(0);
  expect(seen.filter((values) => /NaN|undefined/.test(values))).toEqual([]);
});

test("closing the window stops the song", async ({ page }) => {
  await startFirst(page);
  await music(page).getByRole("button", { name: "Close Music" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  expect((await calls(page)).at(-1)).toBe("destroy");
  await expect(widget(page, "songs").getByRole("button", { name: names[0] })).toBeVisible();
});

test("a minimized window pauses, and goes on from the same second", async ({ page }) => {
  await startFirst(page);
  await setTime(page, 42);
  await expect(controls(page).getByRole("slider", { name: "Position in the song" })).toHaveAttribute("aria-valuetext", "0:42 of 3:20");
  await music(page).getByRole("button", { name: "Minimize Music" }).click();
  await expect(widget(page, "songs").getByRole("button", { name: names[0] })).toBeVisible();
  expect((await calls(page)).at(-1)).toBe("pause");

  await page.getByRole("button", { name: "Restore Music" }).click();
  await expect(controls(page).getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(controls(page).getByRole("slider", { name: "Position in the song" })).toHaveAttribute("aria-valuetext", "0:42 of 3:20");
  expect((await calls(page)).filter((call) => /load|cue|seek/.test(call))).toEqual([]);
  expect((await youtube(page))!.players).toBe(1);

  // A song the visitor paused stays paused.
  await controls(page).getByRole("button", { name: "Pause" }).click();
  await music(page).getByRole("button", { name: "Minimize Music" }).click();
  await page.getByRole("button", { name: "Restore Music" }).click();
  await expect(music(page).locator(".window")).toBeVisible();
  await expect(controls(page).getByRole("button", { name: names[0] })).toBeVisible();
});

test("dragging lets the pointer through the video, and focus never loads it again", async ({ page }) => {
  await startFirst(page);
  const frame = page.locator("iframe");
  let loads = 0;
  page.on("request", (request) => { if (request.url().includes("/embed/")) loads++; });
  const box = (await music(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + 60, { steps: 3 });
  await expect(frame).toHaveCSS("pointer-events", "none");
  await page.mouse.up();
  await expect(frame).toHaveCSS("pointer-events", "auto");

  await dockItem(page, "contact").click();
  await expect(windowOf(page, "contact")).toBeVisible();
  await dockItem(page, "music").click();
  await expect(page).toHaveURL(/open=music/);
  expect(loads).toBe(0);
});

test("the ring around the cursor stays off the video", async ({ page }) => {
  await startFirst(page);
  const ring = page.locator(".cursor-follower");
  const video = (await page.locator("iframe").boundingBox())!;
  await page.mouse.move(video.x - 100, video.y + 100);
  await expect(ring).toHaveAttribute("data-visible");
  await page.mouse.move(video.x - 10, video.y + 100);
  await expect(ring).not.toHaveAttribute("data-visible");
});

test("a press on the video brings its window to the front", async ({ page }) => {
  await startFirst(page);
  await dockItem(page, "contact").click();
  await expect(page).toHaveURL(/open=contact/);
  const contact = (await windowOf(page, "contact").boundingBox())!;
  const video = (await page.locator("iframe").boundingBox())!;
  // The part of the video beside the other window.
  expect(video.x + video.width).toBeGreaterThan(contact.x + contact.width + 20);
  await page.mouse.click(video.x + video.width - 10, video.y + 40);
  await expect(page).toHaveURL(/open=music/);
});

test("the widget opens the window with its song, and both show the same", async ({ page }) => {
  await openDesk(page);
  const tile = widget(page, "songs");
  await expect(tile.getByRole("heading")).toHaveText("On repeat");
  await tile.getByRole("button", { name: "Previous song" }).click();
  await expect(tile.getByRole("link")).toHaveText("Hannah Montana");
  await tile.getByRole("button", { name: names[3] }).click();
  await expect(music(page)).toBeVisible();
  await expect(caption(page)).toHaveText("Hannah Montana");
  await expect(tile.getByRole("button", { name: "Pause" })).toBeAttached();
  await controls(page).getByRole("button", { name: "Next song" }).click();
  await expect(tile.getByRole("link")).toHaveText("You Belong With Me");
  await controls(page).getByRole("button", { name: "Pause" }).click();
  await expect(tile.getByRole("button", { name: names[0] })).toBeAttached();
});

test("repeat, shuffle, and Play all work from the keyboard", async ({ page }) => {
  await startFirst(page);
  const bar = controls(page);
  await bar.getByRole("button", { name: "Repeat: off" }).press("Enter");
  await bar.getByRole("button", { name: "Repeat: all songs" }).press("Enter");
  await expect(bar.getByRole("button", { name: "Repeat: this song" })).toBeVisible();
  await inYouTube(page, "finish");
  await expect.poll(() => calls(page)).toContain("seek 0");
  await expect(caption(page)).toHaveText("You Belong With Me");

  const shuffle = bar.getByRole("button", { name: "Shuffle" });
  await shuffle.press("Space");
  await expect(shuffle).toHaveAttribute("aria-pressed", "true");
  // Every song once, in some order.
  const heard = new Set<string>();
  for (let i = 0; i < songs.length; i++) {
    heard.add((await caption(page).textContent())!);
    await bar.getByRole("button", { name: "Next song" }).press("Enter");
  }
  expect(heard.size).toBe(songs.length);

  await shuffle.press("Space");
  await music(page).getByRole("button", { name: "Play all" }).press("Enter");
  await expect(caption(page)).toHaveText("You Belong With Me");
});

test("the sliders and mute work from the keyboard", async ({ page }) => {
  await startFirst(page);
  const bar = controls(page);
  const position = bar.getByRole("slider", { name: "Position in the song" });
  // It is off until the length of the song is known.
  await expect(position).toBeEnabled();
  await position.press("End");
  await expect.poll(() => calls(page)).toContain("seek 200");
  await bar.getByRole("slider", { name: "Volume" }).press("Home");
  await expect(bar.getByRole("button", { name: "Unmute" })).toBeVisible();
  await bar.getByRole("button", { name: "Unmute" }).press("Enter");
  await expect(bar.getByRole("slider", { name: "Volume" })).toHaveValue("80");
  // Escape on a slider still closes the window.
  await bar.getByRole("slider", { name: "Volume" }).press("Escape");
  await expect(music(page)).toHaveCount(0);
});

test("a video that can't be played offers YouTube and the next song", async ({ page }) => {
  await startFirst(page);
  await inYouTube(page, "fail");
  const message = music(page).getByRole("alert");
  await expect(message).toContainText("This video can't be played here.");
  await expect(message.getByRole("link", { name: /Open on YouTube/ })).toHaveAttribute("href", `https://www.youtube.com/watch?v=${songs[0].youtubeId}`);
  await expect(page.locator("iframe")).toBeHidden();
  await message.getByRole("button", { name: "Next song" }).click();
  await expect(caption(page)).toHaveText("cardigan");
  await expect(page.locator("iframe")).toBeVisible();
  await expect(controls(page).getByRole("button", { name: "Pause" })).toBeFocused();
});

test("without a connection to YouTube there is a message, and a later try works", async ({ page }) => {
  await page.route("https://www.youtube.com/iframe_api", (route) => route.abort(), { times: 1 });
  await openMusic(page);
  await controls(page).getByRole("button", { name: names[0] }).click();
  await expect(music(page).getByRole("alert")).toBeVisible();
  await controls(page).getByRole("button", { name: names[0] }).click();
  await expect(controls(page).getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(1);
});

test("search and the terminal play a song", async ({ page }) => {
  await openDesk(page);
  await page.keyboard.press("Control+k");
  await page.keyboard.type("cardigan");
  await page.keyboard.press("Enter");
  await expect(caption(page)).toHaveText("cardigan");
  await expect(controls(page).getByRole("button", { name: "Pause" })).toBeVisible();

  await dockItem(page, "terminal").click();
  const terminal = windowOf(page, "terminal");
  await terminal.getByRole("textbox").fill("songs");
  await page.keyboard.press("Enter");
  await expect(terminal.getByRole("log").getByRole("link")).toHaveText(songs.map(({ title, artist }) => `${title}, ${artist} (opens in a new tab)`));
  await terminal.getByRole("textbox").fill("songs 4");
  await page.keyboard.press("Enter");
  await expect(caption(page)).toHaveText("Hannah Montana");
  await expect(page.locator("iframe")).toHaveCount(1);

  // From another page, the search brings up the desktop with the song.
  await page.goto("/about");
  await page.getByRole("banner").getByRole("button", { name: /Search/ }).click();
  await page.keyboard.type("style");
  await page.getByRole("option", { name: /^Style/ }).click();
  await expect(page).toHaveURL(/open=music/);
  await expect(caption(page)).toHaveText("Style");
  await expect(controls(page).getByRole("button", { name: "Pause" })).toBeVisible();
});

for (const [width, height] of [[1440, 780], [1024, 568]]) {
  test(`at ${width}x${height} the window is dark in the light theme, and the video is never too small`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    await page.setViewportSize({ width, height });
    await startFirst(page);
    await expect(music(page).locator(".window-bar")).toHaveCSS("background-color", "rgb(22, 30, 25)");
    await expect(music(page).locator(".music")).toHaveCSS("background-color", "rgb(14, 20, 17)");
    for (const image of await music(page).getByRole("listitem").getByRole("button").locator("img").all()) {
      const thumb = (await image.boundingBox())!;
      expect(thumb.width >= 120 && thumb.height >= 70).toBe(true);
    }

    // From the smallest window there is to the largest.
    const box = (await music(page).boundingBox())!;
    await drag(page, { x: box.x + box.width, y: box.y + box.height }, { x: box.x + 60, y: box.y + 60 });
    const smallest = apps.find((app) => app.id === "music")!.min[0];
    await expect.poll(async () => (await music(page).boundingBox())!.width).toBe(smallest);
    // Rounded, and once the window has stopped moving.
    const size = (side: "width" | "height") => expect.poll(async () => Math.round((await page.locator("iframe").boundingBox())![side]));
    await size("width").toBeGreaterThanOrEqual(480);
    await size("height").toBeGreaterThanOrEqual(270);
    await music(page).getByRole("button", { name: "Maximize Music" }).click();
    await expect.poll(async () => (await music(page).boundingBox())!.width).toBe(width - 16);
    await size("width").toBeGreaterThanOrEqual(480);
    await size("height").toBeGreaterThanOrEqual(270);
  });
}

test("the equalizer rests with reduced motion", async ({ page }) => {
  await startFirst(page);
  const bar = music(page).locator(".equalizer i").first();
  await expect(bar).toHaveCSS("animation-name", "equalizer");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(bar).toHaveCSS("animation-name", "none");
});

test("on a phone the video, the controls, and the playlist fill one screen, in Indonesian", async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: LANGUAGE_COOKIE, value: "id", url: baseURL! }]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/music");
  await page.getByRole("button", { name: "Putar semua" }).click();
  await expect(page.getByRole("button", { name: "Jeda", exact: true })).toBeVisible();
  const [video, bar, list] = await Promise.all([page.locator("iframe"), page.getByRole("group", { name: "Kontrol pemutar" }), page.getByRole("region", { name: "Playlist Rizky" })]
    .map(async (part) => (await part.boundingBox())!));
  expect(video.height).toBeGreaterThanOrEqual(200);
  expect(bar.y).toBeGreaterThanOrEqual(video.y + video.height);
  expect(list.y).toBeGreaterThanOrEqual(bar.y + bar.height);
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBe(0);
  expect(await overflowsSideways(page)).toBe(false);

  // Leaving the page stops the song.
  await page.getByRole("link", { name: "Kembali ke Beranda" }).click();
  await expect(page.getByRole("navigation", { name: "Aplikasi lain" })).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
});
