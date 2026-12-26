import { expect, test } from "@playwright/test";
import { profile } from "../data/profile";
import { projects } from "../data/projects";
import { LANGUAGE_COOKIE } from "../lib/language";
import { palette } from "../lib/palette";
import { paths } from "../lib/paths";

// These read what search engines and chat apps get, so one browser is enough.
test.skip(({ browserName }) => browserName !== "chromium");

const content = (html: string, name: string) =>
  html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1];

test("every page has its own address, title, and picture for shared links", async ({ request, baseURL }) => {
  const titles = new Set<string>();
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    expect(new URL(canonical!).href, path).toBe(new URL(path, baseURL).href);
    titles.add(content(html, "og:title")!);
    expect(content(html, "og:description"), path).toBeTruthy();
    expect(content(html, "twitter:card"), path).toBe("summary_large_image");
    const image = path.startsWith("/projects/") ? path.split("/")[2] : "home";
    expect(content(html, "og:image"), path).toBe(`${baseURL}/og/en/${image}.png`);
  }
  expect(titles.size).toBe(paths.length);
});

test("the pictures exist in both languages", async ({ request }) => {
  for (const language of ["en", "id"]) {
    for (const name of ["home", ...projects.en.map(({ slug }) => slug)]) {
      const response = await request.get(`/og/${language}/${name}.png`);
      expect(response.headers()["content-type"], name).toBe("image/png");
      const picture = await response.body();
      expect([picture.readUInt32BE(16), picture.readUInt32BE(20)], name).toEqual([1200, 630]);
    }
  }
  expect((await request.get("/og/en/nope.png")).status()).toBe(404);
  const html = await (await request.get("/projects/educonnect", { headers: { cookie: `${LANGUAGE_COOKIE}=id` } })).text();
  expect(content(html, "og:image")).toMatch(/\/og\/id\/educonnect\.png$/);
  expect(content(html, "og:locale")).toBe("id_ID");
});

test("the pictures use the colors of the dark theme", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.goto("/");
  const colors = await page.evaluate((names) => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]));
  }, Object.keys(palette));
  expect(colors).toEqual(palette);
});

test("the sitemap and robots.txt list the site", async ({ request, baseURL }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, url]) => url);
  expect(listed).toEqual(paths.filter((path) => path !== "/settings").map((path) => new URL(path, baseURL).href));
  for (const url of listed) expect((await request.get(url)).status(), url).toBe(200);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toContain(`Sitemap: ${baseURL}/sitemap.xml`);
});

test("the homepage says who it is about, with known facts only", async ({ page, baseURL }) => {
  await page.goto("/");
  const person = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(person).toMatchObject({ "@type": "Person", name: profile.name, url: `${baseURL}/`, sameAs: [profile.githubUrl, profile.linkedinUrl].filter(Boolean) });
  expect(person.email).toBe(profile.email && `mailto:${profile.email}`);
});
