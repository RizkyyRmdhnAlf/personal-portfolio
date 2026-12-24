import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { profile } from "../data/profile";
import { projects } from "../data/projects";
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
    await expect(place.getByRole("button", { name: "Copy email address" })).toHaveCount(email ? 1 : 0);
    await expect(place.getByRole("button", { name: "Write the email" })).toHaveCount(email ? 1 : 0);
    const mail = place.locator('a[href^="mailto:"]');
    if (email) await expect(mail.first()).toHaveAttribute("href", `mailto:${email}`);
    else await expect(mail).toHaveCount(0);
  });
}

test("the form checks its fields and then opens the email app", async ({ page, browserName }) => {
  test.skip(!email, noEmail);
  await openDesk(page, "/?open=contact");
  const contact = windowOf(page, "contact");
  const send = contact.getByRole("button", { name: "Write the email" });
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
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(page.getByText("Copied to clipboard.")).toBeVisible();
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
