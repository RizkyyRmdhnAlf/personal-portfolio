import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { bio, profile, socialLinks } from "../data/profile";
import { projects } from "../data/projects";
import { LANGUAGE_COOKIE } from "../lib/language";
import { openDesk, overflowsSideways, windowOf } from "./helpers";

const email = profile.email ?? "";
const hasPdf = !!profile.resume && existsSync(`public${profile.resume}`);
const noEmail = "profile.email in data/profile.ts is empty";

// The same contact options in all three places.
const places = [
  { name: "the Contact window", open: async (page: Page) => { await openDesk(page, "/?open=contact"); return windowOf(page, "contact"); } },
  { name: "Summary", open: async (page: Page) => { await page.goto("/ringkasan"); return page.getByRole("main"); } },
  { name: "a phone", open: async (page: Page) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/contact");
    expect(await overflowsSideways(page)).toBe(false);
    return page.getByRole("main");
  } },
];

for (const { name, open } of places) {
  test(`${name} offers email, a form, and the CV only when they exist`, async ({ page }) => {
    const place = await open(page);
    await expect(place.getByRole("link", { name: "View my CV" })).toBeVisible();
    await expect(place.getByRole("link", { name: "Download PDF" })).toHaveCount(hasPdf ? 1 : 0);
    await expect(place.getByRole("button", { name: "Copy email" })).toHaveCount(email ? 1 : 0);
    await expect(place.getByRole("link", { name: "Send email" })).toHaveCount(email ? 1 : 0);
    await expect(place.getByRole("button", { name: "Write the email" })).toHaveCount(email ? 1 : 0);
    const mail = place.locator('a[href^="mailto:"]');
    if (email) await expect(mail.first()).toHaveAttribute("href", `mailto:${email}`);
    else await expect(mail).toHaveCount(0);
  });

  test(`${name} shows LinkedIn, GitHub, and Instagram by name, and opens them in a new tab`, async ({ page }) => {
    const place = await open(page);
    for (const { label, name: shown, href } of socialLinks.filter((link) => link.label !== "Email")) {
      const link = place.getByRole("listitem").getByRole("link", { name: `${label} ${shown} (opens in a new tab)` });
      await expect(link).toHaveAttribute("href", href);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link.locator("svg").first()).toBeVisible();
    }
    await expect(place.getByRole("link", { name: /^(LinkedIn|GitHub|Instagram) \S+.*\(opens in a new tab\)$/ }).filter({ has: page.locator("svg") })).toHaveText([/^LinkedIn/, /^GitHub/, /^Instagram/]);
    await expect(place.getByText(/linkedin\.com|instagram\.com/)).toHaveCount(0);
  });
}

test("the contact details are the owner's own", async () => {
  expect(profile.email).toBe("rizkyramadhanalfarizi8@gmail.com");
  expect(profile.linkedinUrl).toBe("https://www.linkedin.com/in/rizky-ramadhan-alfarizi-389894314/");
  expect(profile.instagramUrl).toBe("https://www.instagram.com/rzkyrmdhnalf/");
  expect(socialLinks.map(({ label, name }) => [label, name])).toEqual([
    ["Email", profile.email], ["LinkedIn", "Rizky Ramadhan Alfarizi"], ["GitHub", "RizkyyRmdhnAlf"], ["Instagram", "@rzkyrmdhnalf"],
  ]);
});

for (const { language, texts } of [
  { language: "en", texts: ["Have an internship, a project, or a question? Email is the best way to reach me.", "Copy email", "Send email", "This opens your own email app"] },
  { language: "id", texts: ["Ada info magang, proyek, atau pertanyaan? Cara terbaik menghubungi saya adalah lewat email.", "Salin email", "Kirim email", "Tombol ini membuka aplikasi email Anda"] },
] as const) {
  test(`Contact on a phone is complete in ${language}, and the address is not cut off`, async ({ page, baseURL }) => {
    await page.context().addCookies([{ name: LANGUAGE_COOKIE, value: language, url: baseURL! }]);
    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 740 });
      await page.goto("/contact");
      const main = page.getByRole("main");
      for (const text of [...texts, bio[language].status!, "Jambi, Indonesia (WIB)"]) await expect(main.getByText(text)).toBeVisible();
      const address = main.locator("[data-email]");
      await expect(address).toHaveText(email);
      expect(await address.evaluate((node) => {
        const text = document.createRange();
        text.selectNodeContents(node);
        return text.getBoundingClientRect().right <= node.getBoundingClientRect().right + 1 && getComputedStyle(node).textOverflow === "clip";
      }), `${width}px`).toBe(true);
      // Nothing else on the page is larger, except for the title.
      expect(await main.locator("p, a, button, li").evaluateAll((all) => {
        const size = (node: Element) => parseFloat(getComputedStyle(node).fontSize);
        const own = size(document.querySelector("[data-email]")!);
        return own >= 16 && all.filter((node) => node.closest("form, footer") === null && Number(getComputedStyle(node).fontWeight) >= 700 && size(node) > own).length === 0;
      })).toBe(true);
      expect(await overflowsSideways(page)).toBe(false);
    }
  });
}

test("the CV, the terminal, and the search have the email and LinkedIn, and only the CV leaves out Instagram", async ({ page }) => {
  await page.goto("/resume");
  const cv = page.getByRole("main");
  await expect(cv.getByRole("link", { name: email })).toHaveAttribute("href", `mailto:${email}`);
  await expect(cv.getByRole("link", { name: "LinkedIn: Rizky Ramadhan Alfarizi" })).toHaveAttribute("target", "_blank");
  await expect(page.locator('a[href*="instagram"]')).toHaveCount(0);
  await expect(page.getByText(/instagram|@rzkyrmdhnalf/i)).toHaveCount(0);
  // Paper has no links, so the address is printed.
  await page.emulateMedia({ media: "print" });
  await expect(cv.getByText("linkedin.com/in/rizky-ramadhan-alfarizi-389894314", { exact: true })).toBeVisible();
  await page.emulateMedia({ media: "screen" });

  await page.goto("/terminal");
  await page.getByRole("textbox", { name: "Terminal command" }).fill("contact");
  await page.keyboard.press("Enter");
  const terminal = page.getByRole("main");
  await expect(terminal.getByRole("link", { name: email })).toHaveAttribute("href", `mailto:${email}`);
  await expect(terminal.getByRole("link", { name: "Rizky Ramadhan Alfarizi" })).toHaveAttribute("href", profile.linkedinUrl!);
  await expect(terminal.getByRole("link", { name: "@rzkyrmdhnalf" })).toHaveAttribute("href", profile.instagramUrl!);
  await expect(terminal.getByRole("link", { name: "@rzkyrmdhnalf" })).toHaveAttribute("target", "_blank");
  await expect(terminal.getByRole("link", { name: "Rizky Ramadhan Alfarizi" })).toHaveAttribute("target", "_blank");

  await page.setViewportSize({ width: 360, height: 740 });
  await page.keyboard.press("Control+k");
  await page.keyboard.type("email");
  for (const name of ["Copy email", "Send email"]) {
    const hint = page.getByRole("option", { name }).getByText(email);
    await expect(hint).toBeVisible();
    expect(await hint.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  }
  // Only notes the address, so the test needs no connection to these sites.
  await page.evaluate(() => { window.open = (url, target) => { document.title = `${url} ${target}`; return null; }; });
  await page.keyboard.press("Escape");
  for (const [site, url] of [["LinkedIn", profile.linkedinUrl], ["Instagram", profile.instagramUrl]]) {
    await page.keyboard.press("Control+k");
    await page.keyboard.type(site!.toLowerCase());
    await page.getByRole("option", { name: `Open my ${site} profile` }).click();
    await expect(page).toHaveTitle(`${url} _blank`);
  }
});

test("the form checks its fields and then opens the email app", async ({ page, browserName }) => {
  test.skip(!email, noEmail);
  await openDesk(page, "/?open=contact");
  const contact = windowOf(page, "contact");
  const send = contact.getByRole("button", { name: "Write the email" });
  // Before anything is typed, it says what the button does.
  await expect(send).toHaveAccessibleDescription(/opens your own email app/);
  await send.click();
  await expect(contact.locator("[aria-invalid=true]")).toHaveCount(3);
  await expect(contact.getByLabel("Your name")).toBeFocused();

  await contact.getByLabel("Your name").fill("Budi & Ani");
  await contact.getByLabel("Your email").fill("budi@example.org");
  await contact.getByLabel("Message").fill("Hello?");

  // Only Chrome reports a navigation that leaves for another app.
  const opened: string[] = [];
  if (browserName === "chromium") {
    const session = await page.context().newCDPSession(page);
    await session.send("Page.enable");
    session.on("Page.frameRequestedNavigation", ({ url }) => opened.push(url));
  }
  await send.click();
  await expect(contact.getByText("Your email app should open")).toBeVisible();
  if (browserName === "chromium") {
    await expect.poll(() => opened[0]).toBe(
      `mailto:${email}?subject=Message%20from%20Budi%20%26%20Ani&body=Hello%3F%0A%0ABudi%20%26%20Ani%0Abudi%40example.org`,
    );
  }
});

test("the address can be copied", async ({ page, context, browserName }) => {
  test.skip(!email, noEmail);
  test.skip(browserName !== "chromium", "Only Chrome lets a test read the clipboard");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openDesk(page, "/?open=contact");
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.getByText("Email copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email);
});

test("the CV file can be downloaded", async ({ request }) => {
  test.skip(!hasPdf, "public/cv.pdf is missing");
  const response = await request.get(profile.resume!);
  expect(response.headers()["content-type"]).toBe("application/pdf");
});

test("the project preview links to the code and the demo when they exist", async ({ page }) => {
  await openDesk(page, "/?open=projects");
  const preview = windowOf(page, "projects").getByRole("complementary");
  for (const { title, repositoryUrl, demoUrl } of projects.en) {
    await windowOf(page, "projects").getByRole("listitem").getByRole("link", { name: title }).click();
    await expect(preview).toHaveAttribute("aria-label", `Preview: ${title}`);
    await expect(preview.getByRole("link", { name: /^Repository/ })).toHaveCount(repositoryUrl ? 1 : 0);
    await expect(preview.getByRole("link", { name: /^Live demo/ })).toHaveCount(demoUrl ? 1 : 0);
  }
});
