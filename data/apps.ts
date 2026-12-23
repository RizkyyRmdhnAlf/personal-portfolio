// Every app is a real route first. On the desk, the same links open windows instead.
// `size` and `min` are a window's first and smallest width and height.
export const apps = [
  { id: "home", label: "Home", href: "/", summary: "The desk", mobileDock: true },
  { id: "projects", label: "Projects", href: "/projects", summary: "Browse projects and case studies", mobileDock: true, size: [1080, 640], min: [480, 340] },
  { id: "about", label: "About", href: "/about", summary: "Who I am and what I study", mobileDock: true, size: [860, 620], min: [400, 300] },
  { id: "experience", label: "Experience", href: "/experience", summary: "Organizations, teamwork, and study", mobileDock: false, size: [820, 600], min: [400, 300] },
  { id: "terminal", label: "Terminal", href: "/terminal", summary: "Explore the portfolio by typing", mobileDock: false, size: [740, 460], min: [380, 240] },
  { id: "resume", label: "CV", href: "/resume", summary: "A one-page summary you can print", mobileDock: false, size: [820, 640], min: [420, 320] },
  { id: "contact", label: "Contact", href: "/contact", summary: "Ways to reach me", mobileDock: true, size: [660, 460], min: [360, 260] },
  { id: "settings", label: "Settings", href: "/settings", summary: "Theme, accent, background, and motion", mobileDock: false, size: [660, 580], min: [400, 300] },
  // Opened from its widget. In the dock only while it is in use, so it has to stay last.
  { id: "github", label: "GitHub", href: "/github", summary: "Public activity and recent repositories", mobileDock: false, dock: false, size: [860, 620], min: [420, 320] },
] as const;

export type App = (typeof apps)[number];
export type AppId = App["id"];
export type WindowApp = Extract<App, { size: readonly [number, number] }>;
export type WindowId = WindowApp["id"];

export const windowApps = apps.filter((app): app is WindowApp => "size" in app);

export function getApp(id: string) {
  return apps.find((app) => app.id === id);
}

// Maps an internal path to the app that shows it, plus the item inside it.
export function resolveApp(path: string): { id: WindowId; detail: string | null } | undefined {
  const [segment, detail, extra] = path.split(/[?#]/)[0].split("/").filter(Boolean);
  const app = windowApps.find(({ id }) => id === segment);
  if (!app || extra || (detail && app.id !== "projects")) return undefined;
  return { id: app.id, detail: detail ?? null };
}

// The destination's own page is the current page; nested routes, such as case studies,
// mark it as the current section.
export function currentState(href: string, pathname: string) {
  if (pathname === href) return "page";
  if (href !== "/" && pathname.startsWith(`${href}/`)) return "true";
  return undefined;
}
