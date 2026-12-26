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

for (const [width, height] of [[1907, 902], [1440, 780], [1366, 768], [1136, 640], [1024, 768]]) {
  test(`the sun and the moon stay clear of everything at ${width}x${height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    for (const [time, scene] of [["07:00:00", "morning"], ["13:00:00", "day"], ["21:00:00", "night"]]) {
      await page.clock.setFixedTime(wib(time));
      await openDesk(page);
      const orb = (await page.locator(".sky-orb").boundingBox())!;
      const icon = (await page.locator("[data-icon=contact]").boundingBox())!;
      const label = (await page.locator("[data-icon=contact] span").boundingBox())!;
      expect(Math.abs(orb.x + orb.width / 2 - icon.x - icon.width / 2), "in the middle of the icons").toBeLessThan(1);
      const gap = orb.y - label.y - label.height;
      if (scene === "morning") expect(gap).toBeGreaterThan(39);
      else expect(Math.abs(gap - 40), `${scene}: 40px below the label`).toBeLessThan(1.5);
      if (scene === "morning" && width >= 1440) expect(height - orb.y - orb.height).toBeCloseTo(24, 0);
      expect(width - orb.x - orb.width, `${scene}: from the right edge`).toBeGreaterThanOrEqual(24);
      expect(height - orb.y - orb.height, `${scene}: from the bottom edge`).toBeGreaterThanOrEqual(24);
      const covering = await page.locator("[data-widget], [data-icon], .dock-base").evaluateAll((all, sun) => all.filter((element) => {
        const box = element.getBoundingClientRect();
        return box.right > sun.x && box.left < sun.x + sun.width && box.bottom > sun.y && box.top < sun.y + sun.height;
      }).length, orb);
      expect(covering, scene).toBe(0);
    }
  });
}

test("without room below the icons there is no sun", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 620 });
  await openDesk(page);
  await expect(page.locator(".sky")).toBeVisible();
  await expect(page.locator(".sky-orb")).toBeHidden();
});

const light = "rgb(235, 230, 217)";
const dark = "rgb(14, 20, 17)";
const body = (page: Page) => page.locator("body");
const saveTheme = (page: Page, theme: string) => page.addInitScript((value) => localStorage.setItem("theme", value), theme);

for (const colorScheme of ["light", "dark"] as const) {
  test(`new visitors get the theme of the hour from the first frame, with a ${colorScheme} system`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    // The background in the first frames.
    await page.addInitScript(() => {
      const seen: string[] = [];
      Object.assign(window, { seen });
      (function look() {
        if (document.body) seen.push(getComputedStyle(document.body).backgroundColor);
        if (seen.length < 15) requestAnimationFrame(look);
      })();
    });
    for (const [time, color] of [["07:00:00", light], ["13:00:00", light], ["21:00:00", dark]]) {
      await page.clock.setFixedTime(wib(time));
      await page.goto("/");
      const seen = () => page.evaluate(() => (window as unknown as { seen: string[] }).seen);
      await expect.poll(async () => (await seen()).length).toBeGreaterThanOrEqual(15);
      expect([...new Set(await seen())], time).toEqual([color]);
    }
    await expect(root(page)).toHaveCSS("color-scheme", "dark");
    // Nothing is saved for them until they choose.
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
  });
}

for (const [theme, colorScheme, color] of [["light", "dark", light], ["dark", "light", dark], ["system", "light", light], ["system", "dark", dark]] as const) {
  test(`a saved ${theme} theme is kept at every hour, with a ${colorScheme} system`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await saveTheme(page, theme);
    for (const time of ["13:00:00", "21:00:00"]) {
      await page.clock.setFixedTime(wib(time));
      await openDesk(page, "/?open=settings");
      await expect(body(page)).toHaveCSS("background-color", color);
      await expect(windowOf(page, "settings").getByRole("radio", { name: { light: "Light", dark: "Dark", system: "System" }[theme], exact: true })).toBeChecked();
      expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe(theme);
    }
  });
}

test("the theme turns dark at 18:00 without a reload, also without a scene", async ({ page }) => {
  for (const timeOfDay of ["auto", "off"]) {
    await page.clock.setFixedTime(wib("17:59:00"));
    await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [PREFERENCES_KEY, JSON.stringify({ timeOfDay })]);
    await openDesk(page);
    await expect(body(page)).toHaveCSS("background-color", light);
    await page.clock.setFixedTime(wib("18:00:00"));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(body(page)).toHaveCSS("background-color", dark);
  }
});

test("the theme by time of day can be chosen again, and the button in the bar switches from it", async ({ page }) => {
  await page.clock.setFixedTime(wib("21:00:00"));
  await openDesk(page, "/?open=settings");
  const themes = windowOf(page, "settings").getByRole("radiogroup", { name: "Theme" });
  await expect(themes.getByRole("radio", { name: "Time of day" })).toBeChecked();
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(body(page)).toHaveCSS("background-color", light);
  await expect(themes.getByRole("radio", { name: "Light" })).toBeChecked();
  await themes.getByText("Time of day", { exact: true }).click();
  await expect(body(page)).toHaveCSS("background-color", dark);
  await page.reload();
  await expect(themes.getByRole("radio", { name: "Time of day" })).toBeChecked();
  await expect(body(page)).toHaveCSS("background-color", dark);
});

const glass = ".menu-bar, .dock-base";

for (const [width, height] of [[1440, 780], [390, 844]]) {
  test(`text on the menu bar and the dock can be read over anything at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(root(page)).toHaveAttribute("data-scene", /./);
    if (width >= 1024) {
      // The words for arranging widgets lie on the menu bar as well.
      await openDesk(page);
      // The desk can be ready a moment after the menu bar, and a right-click before that is lost.
      const arrange = page.getByRole("menuitem", { name: "Arrange widgets" });
      await expect(async () => {
        await page.mouse.click(1250, 650, { button: "right" });
        await expect(arrange).toBeVisible({ timeout: 1000 });
      }).toPass();
      await arrange.click();
    }
    // Every color a scene, a window, or a photo can have lies between black and white, and so does
    // the contrast over it.
    const { count, unreadable } = await page.evaluate(() => {
      const root = document.documentElement;
      const parse = (color: string) => color.match(/[\d.]+/g)!.map(Number);
      const luminance = (color: number[]) => {
        const [r, g, b] = color.map((part) => part / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const texts = [...document.querySelectorAll(".menu-bar *, .dock *, .arrange-bar *")].filter((element) =>
        element.checkVisibility({ opacityProperty: true }) && !element.closest(".sr-only, .skip-link, [role=status]")
        && getComputedStyle(element).backgroundColor === "rgba(0, 0, 0, 0)"
        && [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()));
      const unreadable: string[] = [];
      for (const theme of ["light", "dark"]) for (const scene of ["morning", "day", "night"]) for (const accent of ["forest", "ochre", "clay", "lake"]) {
        Object.assign(root.dataset, { theme, scene, accent });
        for (const element of texts) {
          const [r, g, b, alpha = 1] = parse(getComputedStyle(document.querySelector(element.closest(".dock") ? ".dock-base" : ".menu-bar")!).backgroundColor);
          for (const behind of [0, 255]) {
            const surface = luminance([r, g, b].map((part) => part * alpha + behind * (1 - alpha)));
            const [light, dark] = [luminance(parse(getComputedStyle(element).color).slice(0, 3)), surface].sort((a, b) => b - a);
            const ratio = (light + 0.05) / (dark + 0.05);
            if (ratio < 4.5) unreadable.push(`"${element.textContent}" ${ratio.toFixed(2)}: ${theme} theme, ${accent}, over ${behind}`);
          }
        }
      }
      return { count: texts.length, unreadable };
    });
    expect(count).toBeGreaterThan(5);
    expect(unreadable).toEqual([]);
  });
}

test("the glass is light by day and dark at night, whatever the theme", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const cream = { surface: "rgba(248, 245, 236, 0.84)", text: "rgb(27, 33, 29)" };
  const night = { surface: "rgba(22, 30, 25, 0.84)", text: "rgb(235, 232, 218)" };
  for (const theme of ["light", "dark"]) {
    await saveTheme(page, theme);
    for (const [time, { surface, text }] of [["07:00:00", cream], ["13:00:00", cream], ["21:00:00", night]] as const) {
      await page.clock.setFixedTime(wib(time));
      await openDesk(page);
      await expect(root(page)).toHaveAttribute("data-theme", theme);
      for (const part of await page.locator(glass).all()) await expect(part, `${time}, ${theme}`).toHaveCSS("background-color", surface);
      await expect(page.getByRole("banner").getByRole("paragraph").first()).toHaveCSS("color", text);
    }
  }
});

test("the menu bar and the dock are glass, and solid where that is not wanted or not possible", async ({ page, browserName }) => {
  await page.clock.setFixedTime(wib("13:00:00"));
  await openDesk(page);
  const surfaces = () => page.locator(glass).evaluateAll((all) => all.map((element) => {
    const { backgroundColor, backdropFilter } = getComputedStyle(element);
    return `${backgroundColor} ${backdropFilter}`;
  }));
  const clear = "rgba(248, 245, 236, 0.84) blur(20px) saturate(1.2)";
  const solid = "rgb(248, 245, 236) none";
  expect(await surfaces()).toEqual([clear, clear]);
  // Widgets stay solid.
  await expect(widget(page, "clock").locator(".tile")).toHaveCSS("background-color", "rgb(248, 245, 236)");

  await page.emulateMedia({ contrast: "more" });
  expect(await surfaces()).toEqual([solid, solid]);
  await page.emulateMedia({ contrast: "no-preference" });
  if (browserName === "chromium") {
    const session = await page.context().newCDPSession(page);
    await session.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-transparency", value: "reduce" }] });
    expect(await surfaces()).toEqual([solid, solid]);
    await session.send("Emulation.setEmulatedMedia", { features: [] });
  }
  expect(await surfaces()).toEqual([clear, clear]);

  // A browser without the filter skips the rules that depend on it.
  await page.evaluate(() => {
    function drop(parent: CSSStyleSheet | CSSGroupingRule) {
      for (const rule of [...parent.cssRules].reverse()) {
        if (rule instanceof CSSSupportsRule && rule.conditionText.includes("backdrop-filter")) parent.deleteRule([...parent.cssRules].indexOf(rule));
        else if (rule instanceof CSSGroupingRule) drop(rule);
      }
    }
    for (const sheet of document.styleSheets) drop(sheet);
  });
  expect(await surfaces()).toEqual([solid, solid]);
});

test("the window in front has a deeper shadow than the ones behind it", async ({ page }) => {
  await openDesk(page);
  await page.locator('[data-dock="projects"]').click();
  await page.locator('[data-dock="contact"]').click();
  await expect(windowOf(page, "contact")).toBeVisible();
  const depth = (id: string) => windowOf(page, id).evaluate((element) => {
    const node = element.matches(".window") ? element : element.querySelector(".window") ?? element.closest(".window")!;
    // The blur of the largest layer.
    return Math.max(...[...getComputedStyle(node).boxShadow.matchAll(/-?[\d.]+px -?[\d.]+px ([\d.]+)px/g)].map(([, blur]) => Number(blur)));
  });
  // The shadows change over 200ms.
  await expect.poll(async () => (await depth("contact")) > 3 * (await depth("projects"))).toBe(true);
});
