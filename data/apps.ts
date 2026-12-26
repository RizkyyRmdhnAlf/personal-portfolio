// Every app is a real route first. On the desk, the same links open windows instead.
// `size` and `min` are a window's first and smallest width and height. `dark` apps are dark in every theme.
export const apps = [
  { id: "home", label: { en: "Home", id: "Beranda" }, href: "/", summary: { en: "The desk", id: "Desktop utama" }, mobileDock: true },
  { id: "projects", label: { en: "Projects", id: "Proyek" }, href: "/projects", summary: { en: "Browse projects and case studies", id: "Jelajahi proyek dan studi kasus" }, mobileDock: true, size: [1080, 640], min: [480, 340] },
  { id: "about", label: { en: "About", id: "Tentang" }, href: "/about", summary: { en: "Who I am and what I study", id: "Siapa saya dan apa yang saya pelajari" }, mobileDock: true, size: [860, 620], min: [400, 300] },
  { id: "experience", label: { en: "Experience", id: "Pengalaman" }, href: "/experience", summary: { en: "Organizations, teamwork, and study", id: "Organisasi, kerja tim, dan kuliah" }, mobileDock: false, size: [820, 600], min: [400, 300] },
  { id: "terminal", label: { en: "Terminal", id: "Terminal" }, href: "/terminal", summary: { en: "Explore the portfolio by typing", id: "Jelajahi portofolio dengan mengetik" }, mobileDock: false, size: [740, 460], min: [380, 240] },
  { id: "music", label: { en: "Music", id: "Musik" }, href: "/music", summary: { en: "Rizky's playlist, played from YouTube", id: "Playlist Rizky, diputar dari YouTube" }, mobileDock: false, dark: true, size: [960, 620], min: [500, 448] },
  { id: "resume", label: { en: "CV", id: "CV" }, href: "/resume", summary: { en: "A one-page summary you can print", id: "Ringkasan satu halaman yang bisa dicetak" }, mobileDock: false, size: [820, 640], min: [420, 320] },
  { id: "contact", label: { en: "Contact", id: "Kontak" }, href: "/contact", summary: { en: "Ways to reach me", id: "Cara menghubungi saya" }, mobileDock: true, size: [660, 460], min: [360, 260] },
  { id: "settings", label: { en: "Settings", id: "Pengaturan" }, href: "/settings", summary: { en: "Language, theme, accent, background, and motion", id: "Bahasa, tema, warna, latar, dan animasi" }, mobileDock: false, size: [660, 580], min: [400, 300] },
  // Opened from its widget. In the dock only while it is in use, so it has to stay last.
  { id: "github", label: { en: "GitHub", id: "GitHub" }, href: "/github", summary: { en: "Public activity and recent repositories", id: "Aktivitas publik dan repository terbaru" }, mobileDock: false, dock: false, size: [860, 620], min: [420, 320] },
] as const;

export type App = (typeof apps)[number];
export type AppId = App["id"];
export type WindowApp = Extract<App, { size: readonly [number, number] }>;
export type WindowId = WindowApp["id"];

export const windowApps = apps.filter((app): app is WindowApp => "size" in app);

export function getApp(id: AppId): App {
  return apps.find((app) => app.id === id)!;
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
