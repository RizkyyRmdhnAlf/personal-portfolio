# Rizky OS: Workspace Plan

Rizky OS turns the portfolio into a personal desktop: a desk, a dock, and apps that open as windows. Design rules are in `DESIGN.md`. This file covers architecture, state, and progress.

Functional inspiration: https://ghufronainun.tech/. Only ideas are reused (a desk with widgets, a dock, app windows, a terminal). No layout, branding, artwork, icons, wallpaper, or text is copied.

Status legend: `[x]` done and verified, `[ ]` open.

## 1. What changed and what stayed

| Area | Kept | Changed |
|---|---|---|
| Data | `data/profile.ts`, `projects.ts`, `experience.ts`, `technologies.ts` | `data/navigation.ts` became `data/apps.ts`. `data/learning.ts` is new. |
| Routes | `/`, `/projects`, `/projects/[slug]`, `/about`, `/experience`, `/contact`, 404, `proxy.ts` | New: `/terminal`, `/resume`, `/settings`, `/ringkasan`, `/github`. |
| Projects | Case study content, gallery, pagination | The archive became a file-manager style explorer. |
| Motion | Reveal, magnetic, parallax, page transition | The cursor light reveals the wallpaper, and settings can turn effects off. |
| Shell | Theme toggle, footer | The navbar became a menu bar, a dock, and a command palette. |

## 2. Principle: pages first, windows second

Each app is one component in `components/apps/`. Its route renders it in a `PageFrame`. The homepage renders the same component inside a `Window`. Nothing is written twice, and every link is an ordinary `<a>`. On the desk of a large screen, `LinkRouter` turns plain clicks on app links into windows.

## 3. Architecture

```
proxy.ts                     picks the language, sends unknown addresses to the 404 page
app/[lang]/layout.tsx        every page is built once per language
├─ preferences script        lib/preference-options.ts   applied before first paint
├─ SceneClock, sky, wallpaper, FlowingRiver (components/workspace/flowing-river.tsx), CursorEffects
├─ LinkRouter                components/workspace/launch.tsx
│  ├─ MenuBar                menu-bar.tsx, menus in use-menus.ts
│  ├─ page
│  │  ├─ /        → Desk (desk/*) + WindowLayer (window-layer.tsx → window.tsx)
│  │  ├─ /ringkasan → Summary (components/summary)
│  │  └─ others   → PageFrame (page-frame.tsx) → components/apps/*
│  └─ Dock                   dock.tsx
├─ ShortcutsDialog           shortcuts-dialog.tsx
└─ CommandPalette            command-palette.tsx

lib/github.ts     server-only GitHub requests, cached
lib/language.ts   the two languages, and pairs of text
lib/text/         interface text: desktop.ts, pages.ts, terminal.ts
lib/paths.ts      every address, for proxy.ts and the sitemap
lib/share-image.tsx  pictures for shared links, served by app/og
lib/terminal.ts   pure command lookup over data/*
lib/store.ts      small external store, optionally saved to localStorage
```

## 4. State

| State | Where | Notes |
|---|---|---|
| Open windows, order | `sessionStorage`, `rizky-os-open` | `window-store.ts`. The array order is the stacking order. Restored after a reload in the same tab. |
| Window position, size, snap | `localStorage`, `rizky-os-windows` | One entry per app. The rules are in `window-geometry.ts`. |
| Front window | Address, `/?open=app/detail` | Opening pushes a history entry; other changes replace it. |
| Widget positions | `localStorage`, `rizky-os-widgets` | `desk/widget-grid.ts` has the rules. Empty means the first arrangement. Hidden until placed on load, so nothing jumps. |
| Mission Control, arranging | Memory | End when a window opens or the desk is left. |
| Language | Cookie, `rizky-os-language` | Read by `proxy.ts`. English when absent. A change reloads the page; windows and notes stay. |
| Theme | `next-themes` | Time of day (default), light, dark, or system. |
| Accent, background, time of day, dock size, cursor, motion | `localStorage`, `rizky-os` | Mirrored to data attributes on `<html>`. |
| Notes, explorer view | `localStorage`, `rizky-os-notes`, `rizky-os-explorer` | Never sent anywhere. |
| Project category | Address, `/projects?category=web` | On the page only. In a window it is local state. |
| Terminal history | Component state | Cleared on close. |

## 5. GitHub data

- Requests run on the server and are cached for hours, or minutes after a failure. Failures return `{ ok: false }` and show an "unavailable" message.
- `GITHUB_TOKEN` is optional and read only on the server. With it, the desk shows the official contribution calendar (GraphQL). Without it, or when GitHub answers 401, public events from the last 90 days, labelled as such.
- The cache key includes the environment variables a cached function reads, so adding or changing the token fetches fresh data.

## 6. Two languages

- Text is written as a pair next to its translation: `{ en: "…", id: "…" }`. In `data/`, a plain string is shown in both languages. TypeScript reports a missing translation inside a pair.
- `content()` and `dictionary()` split the pairs, so `projects.en` and `projects.id` are complete lists.
- Server components read text with `getText()`, client components with `useText()`, and other browser code with `currentText()`.
- Addresses have no language in them. `proxy.ts` rewrites `/about` to `/en/about` or `/id/about`. A new page needs a place in `app/[lang]` and in `lib/paths.ts`, which the sitemap uses as well.
- In client components, use `usePath()` instead of `usePathname()`.

## 7. Responsive behavior

| Screen | Desk | Apps |
|---|---|---|
| From 1024 × 568px | One screen, widget grid, desktop icons, menus | Windows, or the full page |
| 768 to 1023px | Widgets in two columns, scrolling. Dock labels stay visible on touch. | One nearly full window per page, with a close control |
| Below 768px | Home screen: profile, app row, widgets | Full screen with a back arrow and a bottom tab bar |

## 8. Milestones

### Milestone 1: Shell and desk
- [x] Top bar, dock, desk, wallpaper, paper-cut icons, and favicon
- [x] Profile, education, clock, current work, pinned projects, GitHub, recent activity, notes, launcher

### Milestone 2: Windows
- [x] Open, close, minimize, restore, maximize, stacking, drag, viewport limits, keyboard control, focus return
- [x] Address, history, and refresh support

### Milestone 3: Apps
- [x] Project explorer with grid and list views, filters, preview, and case studies in place
- [x] About, Experience, Contact, Settings, and a printable web resume

### Milestone 4: Terminal and command palette
- [x] All commands, history, completion, and a theme command
- [x] Palette with applications, projects, actions, settings, and pages

### Milestone 5: Quality
- [x] Reduced motion (system and setting), light and dark, four accents
- [x] No horizontal overflow from 320 to 1920px
- [x] Automated accessibility checks (axe, WCAG 2.2 AA rules) on every route type
- [x] GitHub calendar and failure states tested with a simulated API
- [x] Contribution calendar with a real `GITHUB_TOKEN`
- [x] Automated tests in Chrome, Firefox, and WebKit, Safari's engine
- [ ] Manual screen reader test, and tests on a real iPhone, iPad, and Android phone

### macOS-style desktop (stages, each reviewed by the owner)
- [x] 1. One-screen layout: menu bar, widget grid, desktop icons, old homepage moved to `/ringkasan`
- [x] 2. Window manager: resize from 8 sides, snap, saved position, new title bar, dock opens windows from anywhere
- [x] 3. App contents: GitHub window, large name in About, project search and filters, terminal files, dock size, contact form (waiting for an email address)
- [x] 4. Dock bounce, Mission Control, draggable widgets with "Tidy widgets", right-click menu
- [ ] 4b. Music widget, see B2.
- [x] 5. Small screens, accessibility, and tests (`npm test`)

### Before publishing (stages, each reviewed by the owner)
- [ ] A. Content. The code is ready: email, form, copy button, and CV links in Contact, Summary, and on phones, code and demo buttons in the project preview, real covers in place of the illustrations. Waiting for the data in section 9.
- [x] B1. Larger cells on wide screens, up to 200px, with a fourth pinned project and contents that scale
- [ ] B2. Music widget. The widget is there: it shows the songs of `data/songs.ts`, and "Currently learning" while that file is empty. Waiting for the song list and the text of section 6.1 for the rest: the player window, the `songs` command, and the View menu entry on six columns.
- [x] C. English and Indonesian, with the translations checked by the owner, and the flowing river wallpaper
- [x] D. Metadata, sitemap, structured data, pictures for shared links, checks on GitHub, and deployment steps in `README.md`

## 9. Needed from the owner

- The address of the site, as `NEXT_PUBLIC_SITE_URL` in the hosting environment.
- The text of section 6.1 (music widget) from the earlier prompt, before the player window is built, and the songs.
- `GITHUB_TOKEN` in the hosting environment, for the contribution calendar.
- Real project covers and screenshots, an About photo, and HMIF photos.
- `public/cv.pdf`, and the public email address and LinkedIn URL in `data/profile.ts`.
- For each project in `data/projects.ts`: year, role, contribution, problem, outcome, lessons learned, repository, and demo.
- A decision on linking the public `Project-EduConnect` repository from the EduConnect case study.
