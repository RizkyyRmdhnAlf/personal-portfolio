# Rizky OS

The portfolio of Rizky Ramadhan Alfarizi, built as a small desktop in the browser: a menu bar, widgets, a dock, and apps that open as windows. Phones and tablets get full-screen pages instead.

- `DESIGN.md`: visual and interaction rules
- `WORKSPACE_PLAN.md`: architecture, saved state, and progress
- `PLAN.md`: the original project plan

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npx next typegen; npx tsc --noEmit
npm run build
```

All personal content is in `data/`. Components contain no facts about the owner.

The site is in English and Indonesian. Text is written as a pair, `{ en: "…", id: "…" }`, in `data/` and `lib/text/`. See section 6 of `WORKSPACE_PLAN.md`.

## Tests

```bash
npm test
```

This builds the site, starts it on port 3210, and runs the Playwright tests in `tests/` with the installed Google Chrome. If something already runs on port 3210, the tests use that. To add Firefox and WebKit (Safari's engine):

```bash
npx playwright install firefox webkit
BROWSERS=all npm test                       # PowerShell: $env:BROWSERS="all"; npm test
```

## Environment

| Variable | Needed | Use |
|---|---|---|
| `GITHUB_TOKEN` | No | Read only on the server, for the official contribution calendar and a higher request limit. Without it, or when GitHub rejects it, the site shows recent public events. |
| `NEXT_PUBLIC_SITE_URL` | For the public site | The full address, with `https://`. Used for canonical addresses, the sitemap, structured data, and the pictures of shared links. Without it, the sitemap is empty and shared links have no picture. |

`NEXT_PUBLIC_SITE_URL` is built into the pages, so a change needs a new build. For local use, copy `.env.example` to `.env.local`, which Git ignores, and fill in the values there.

The weather in the clock widget comes from [Open-Meteo](https://open-meteo.com/), which is free for non-commercial use and needs no key. The place is `coordinates` in `data/profile.ts`.

The Music app plays the songs in `data/songs.ts` through YouTube's own player and needs no key. A video whose owner doesn't allow it on other sites shows a message with a link instead. The tests use a stand-in for YouTube.

## Checks on GitHub

`.github/workflows/checks.yml` runs lint, the TypeScript check, the build, and the tests in Chrome on every pull request. It needs no secrets. When a test fails, its trace is attached to the run as `test-results`.

## Search engines and shared links

- `app/sitemap.ts` and `app/robots.ts` follow the pages in `lib/paths.ts`.
- `components/person-data.tsx` describes the owner on the homepage (JSON-LD), using `data/profile.ts`.
- `app/og` draws the pictures for shared links, one for the homepage and one per project. To see one: `/og/en/home.png`.
- Both languages share one address, so search engines and shared links get the English version.

## Deploying to Vercel

1. Bring the code to the production branch. Vercel uses `main`, so merge the pull request into `main` first.
2. On [vercel.com/new](https://vercel.com/new), import the GitHub repository. Vercel recognizes Next.js, so the build settings can stay as they are. The Node.js version comes from `package.json`.
3. Under Environment Variables, add `GITHUB_TOKEN` if you want the contribution calendar. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) with access to public repositories only and no other permissions. Never put it in a variable that starts with `NEXT_PUBLIC_`, because those are sent to visitors.
4. Deploy. The project now has an address, such as `https://your-project.vercel.app`. For your own domain, add it under Settings, Domains.
5. Under Settings, Environment Variables, add `NEXT_PUBLIC_SITE_URL` with the final address, for Production only. Then open Deployments and redeploy the latest one.
6. Check `/sitemap.xml`, `/robots.txt`, and `/og/en/home.png` on the live site, and send yourself a link to see its picture.
7. Optional: add the site to [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.

From then on, a push to `main` updates the site: `.github/workflows/deploy.yml` sends it to Vercel. It needs a [Vercel token](https://vercel.com/account/settings/tokens) as the secret `VERCEL_TOKEN` in the GitHub repository, and the ids of the Vercel project in that file. Don't connect the repository on Vercel as well, or every push is deployed twice.

When the address or a token changes, redeploy with "Run workflow" on the Actions page. When the token expires, the GitHub data shows as unavailable until you replace or remove it.

## Dependencies

| Package | Why |
|---|---|
| `next`, `react`, `react-dom` | Framework, server rendering, routing |
| `tailwindcss` | Styles, with the design tokens in `app/globals.css` |
| `motion` | Dock springs and window animations |
| `next-themes` | Theme by time of day, light, dark, or system, without a flash |
| `lucide-react` | Small interface icons. App icons are drawn for this project. |
| `clsx`, `tailwind-merge` | Combining class names |
| `@playwright/test` (development) | End-to-end tests |

The fonts in `assets/fonts` (Manrope and Inter, SIL Open Font License) are only for the pictures of shared links.

Window dragging and resizing, the widget grid, and state are written in this project.
