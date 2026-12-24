import { expect, test, type Page } from "@playwright/test";
import { profile } from "../data/profile";
import { PREFERENCES_KEY, sceneFor } from "../lib/preference-options";
import { openDesk, widget, windowOf } from "./helpers";

// A time in Jambi, where the owner lives.
const wib = (time: string) => new Date(`2026-12-24T${time}+07:00`);

const skies = {
  morning: "linear-gradient(rgb(244, 211, 176), rgb(239, 230, 211))",
  day: "linear-gradient(rgb(191, 221, 216), rgb(233, 235, 221))",
  night: "linear-gradient(rgb(11, 18, 38), rgb(17, 28, 28))",
};

const root = (page: Page) => page.locator("html");
const save = (page: Page, preferences: object) =>
  page.addInitScript(([key, value]) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, value);
  }, [PREFERENCES_KEY, JSON.stringify(preferences)]);

test("the hours of morning, day, and night", () => {
  const at = (time: string) => sceneFor("auto", profile.timeZone, wib(time).getTime());
  expect(["00:00:00", "04:59:59", "05:00:00", "09:59:59", "10:00:00", "17:59:59", "18:00:00"].map(at))
    .toEqual(["night", "night", "morning", "morning", "day", "day", "night"]);
});

for (const timezoneId of ["Asia/Jakarta", "America/New_York"]) {
  test.describe(`in a browser set to ${timezoneId}`, () => {
    test.use({ timezoneId });

    for (const [time, scene] of [["07:00:00", "morning"], ["13:00:00", "day"], ["21:00:00", "night"]] as const) {
      test(`${time.slice(0, 5)} in Jambi is ${scene}`, async ({ page }) => {
        await page.clock.setFixedTime(wib(time));
        await page.goto("/");
        await expect(root(page)).toHaveAttribute("data-scene", scene);
        await expect(page.locator(".sky")).toHaveCSS("background-image", skies[scene]);
        // The same time as the clock widget.
        await expect(widget(page, "clock").locator("time")).toHaveText(time.slice(0, 5));
      });
    }
  });
}

test("day turns into night at 18:00 without a reload", async ({ page }) => {
  await page.clock.install({ time: wib("17:59:20") });
  await openDesk(page);
  await expect(root(page)).toHaveAttribute("data-scene", "day");
  await expect(page.locator(".sky")).toHaveCSS("background-image", skies.day);
  await page.evaluate(() => Object.assign(window, { samePage: true }));

  // Timers that are due run once, without the thousands of river frames in between.
  await page.clock.fastForward("00:41");
  await expect(root(page)).toHaveAttribute("data-scene", "night");
  await expect(page.locator(".sky")).toHaveCSS("background-image", skies.night);
  expect(await page.evaluate(() => "samePage" in window)).toBe(true);
});

test("the scene catches up when the tab is opened again", async ({ page }) => {
  await page.clock.setFixedTime(wib("16:00:00"));
  await openDesk(page);
  await expect(root(page)).toHaveAttribute("data-scene", "day");
  await page.clock.setFixedTime(wib("20:00:00"));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(root(page)).toHaveAttribute("data-scene", "night");
});

test("the change takes about two seconds, or none with reduced motion", async ({ page }) => {
  await page.clock.setFixedTime(wib("13:00:00"));
  await openDesk(page);
  const fades = () => root(page).evaluate((element) => {
    const style = getComputedStyle(element);
    return style.transitionProperty.includes("--scene-top") ? style.transitionDuration.split(", ")[0] : "none";
  });
  // Nothing fades until the first change, so the page never opens in the wrong colors.
  expect(await fades()).toBe("none");
  await page.clock.setFixedTime(wib("20:00:00"));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(await fades()).toBe("2s");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await fades()).toBe("none");
});

test("Night stays after a reload, and is there from the first frame", async ({ page }) => {
  await page.clock.setFixedTime(wib("13:00:00"));
  // Notes every scene the page goes through, and the sky in the first frames.
  await page.addInitScript(() => {
    const seen: (string | undefined)[] = [];
    Object.assign(window, { seen });
    new MutationObserver(() => seen.push(document.documentElement?.dataset.scene))
      .observe(document, { subtree: true, attributeFilter: ["data-scene"] });
    let frames = 0;
    function look() {
      const sky = document.querySelector(".sky");
      if (sky) seen.push(getComputedStyle(sky).backgroundImage);
      if (!sky || ++frames < 10) requestAnimationFrame(look);
    }
    requestAnimationFrame(look);
  });
  await openDesk(page, "/?open=settings");
  await windowOf(page, "settings").getByText("Night", { exact: true }).click();
  await expect(root(page)).toHaveAttribute("data-scene", "night");

  await page.reload();
  await expect(windowOf(page, "settings").getByRole("radio", { name: "Night" })).toBeChecked();
  await expect.poll(() => page.evaluate(() => (window as unknown as { seen: string[] }).seen.length)).toBeGreaterThanOrEqual(10);
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  expect([...new Set(seen)].sort()).toEqual([skies.night, "night"].sort());
});

test("saved settings from before are kept, and Off brings the old background back", async ({ page }) => {
  await page.clock.setFixedTime(wib("13:00:00"));
  await page.emulateMedia({ colorScheme: "light" });
  await save(page, { accent: "clay", wallpaper: "grid", dockSize: "large", cursor: "off", motion: "system" });
  await openDesk(page);
  for (const [name, value] of [["accent", "clay"], ["wallpaper", "grid"], ["dock-size", "large"], ["scene", "day"]]) {
    await expect(root(page)).toHaveAttribute(`data-${name}`, value);
  }

  await page.mouse.click(1250, 650, { button: "right" });
  await page.getByRole("menuitemradio", { name: "Time of day: Off" }).click();
  await expect(page.locator(".sky")).toBeHidden();
  await expect(page.locator(".sky-orb")).toBeHidden();
  await expect(page.locator(".wallpaper")).toHaveCSS("background-color", "rgb(211, 204, 185)");
  await expect(root(page)).toHaveAttribute("data-wallpaper", "grid");

  await page.keyboard.press("Control+k");
  await page.keyboard.type("time of day morning");
  await page.keyboard.press("Enter");
  await expect(root(page)).toHaveAttribute("data-scene", "morning");
  await expect(root(page)).toHaveAttribute("data-accent", "clay");
});

test("the moving river takes the colors of the new scene", async ({ page }) => {
  await page.clock.setFixedTime(wib("13:00:00"));
  await openDesk(page);
  await expect(root(page)).toHaveAttribute("data-river", "flowing");
  // The middle brightness of what is drawn. The glints cover too little to change it. Where drawing
  // is slow, the river has stopped by now and the still lines are measured.
  const brightness = () => page.locator("canvas.flowing-river").evaluate((canvas: HTMLCanvasElement) => {
    if (!canvas.width) {
      const [r, g, b] = getComputedStyle(document.querySelector(".wallpaper")!).backgroundColor.match(/[\d.]+/g)!.map(Number);
      return (r + g + b) / 3;
    }
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    const found: number[] = [];
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 100) found.push(data[i] + data[i + 1] + data[i + 2]);
    return found.sort((a, b) => a - b)[found.length >> 1] / 3;
  });
  expect(await brightness()).toBeGreaterThan(150);
  await page.clock.setFixedTime(wib("20:00:00"));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect.poll(brightness).toBeLessThan(70);
});

test("text right on the background can be read in every scene, theme, and accent", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Every visible text in .on-scene below 4.5:1, with its own background or both ends of the sky.
  const check = () => page.evaluate(() => {
    const root = document.documentElement;
    const luminances = new Map<string, number>();
    function luminance(color: string) {
      let value = luminances.get(color);
      if (value === undefined) {
        const [r, g, b] = color.match(/[\d.]+/g)!.map((part) => Number(part) / 255)
          .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
        value = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        luminances.set(color, value);
      }
      return value;
    }
    function backgroundOf(element: Element) {
      for (let at: Element | null = element; at && at !== document.body; at = at.parentElement) {
        const color = getComputedStyle(at).backgroundColor;
        if (color !== "rgba(0, 0, 0, 0)") return color;
      }
    }
    const texts = [...document.querySelectorAll(".on-scene, .on-scene *")].filter((element) =>
      element.checkVisibility() && [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()));
    const unreadable: string[] = [];
    for (const theme of ["light", "dark"]) for (const scene of ["morning", "day", "night"]) for (const accent of ["forest", "ochre", "clay", "lake"]) {
      Object.assign(root.dataset, { theme, scene, accent });
      const sky = getComputedStyle(document.querySelector(".sky")!).backgroundImage.match(/rgb\([^)]+\)/g)!;
      for (const element of texts) {
        const own = backgroundOf(element);
        for (const behind of own ? [own] : sky) {
          const [light, dark] = [luminance(getComputedStyle(element).color), luminance(behind)].sort((a, b) => b - a);
          const ratio = (light + 0.05) / (dark + 0.05);
          if (ratio < 4.5) unreadable.push(`"${element.textContent}" ${ratio.toFixed(2)}: ${theme} theme, ${scene}, ${accent}`);
        }
      }
    }
    return { count: texts.length, unreadable };
  });

  for (const path of ["/", "/about", "/not-a-page"]) {
    await page.goto(path);
    await expect(root(page)).toHaveAttribute("data-scene", /./);
    await expect(page.locator(".on-scene:visible").first()).toBeVisible();
    const { count, unreadable } = await check();
    expect(count, path).toBeGreaterThan(2);
    expect(unreadable, path).toEqual([]);
  }
});

test("the sky is left out of print, and the sun of small screens", async ({ page }) => {
  await page.clock.setFixedTime(wib("13:00:00"));
  await page.goto("/about");
  await expect(page.locator(".sky-orb")).toBeVisible();
  await page.setViewportSize({ width: 820, height: 1180 });
  await expect(page.locator(".sky")).toBeVisible();
  await expect(page.locator(".sky-orb")).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 780 });
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".sky")).toBeHidden();
  await expect(page.locator(".sky-orb")).toBeHidden();
  await page.emulateMedia({ media: "screen", forcedColors: "active" });
  await expect(page.locator(".sky")).toBeHidden();
  await expect(page.locator(".sky-orb")).toBeHidden();
});
