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
npx tsc --noEmit
npm run build
```

All personal content is in `data/`. Components contain no facts about the owner.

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
| `GITHUB_TOKEN` | No | Read only on the server, for the official contribution calendar. Without it, the site shows recent public events. |

## Dependencies

| Package | Why |
|---|---|
| `next`, `react`, `react-dom` | Framework, server rendering, routing |
| `tailwindcss` | Styles, with the design tokens in `app/globals.css` |
| `motion` | Dock springs and window animations |
| `next-themes` | Light, dark, and system theme without a flash |
| `lucide-react` | Small interface icons. App icons are drawn for this project. |
| `clsx`, `tailwind-merge` | Combining class names |
| `@playwright/test` (development) | End-to-end tests |

Window dragging and resizing, the widget grid, and state are written in this project.
