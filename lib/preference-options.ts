import { profile } from "@/data/profile";

// Visitor settings and their options. Safe to import on the server; the store is in preferences.ts.

export const accents = [
  { value: "forest", label: { en: "Forest", id: "Hutan" } },
  { value: "ochre", label: { en: "Ochre", id: "Oker" } },
  { value: "clay", label: { en: "Clay", id: "Tanah liat" } },
  { value: "lake", label: { en: "Lake", id: "Danau" } },
] as const;

export const wallpapers = [
  { value: "flow", label: { en: "Flowing river", id: "Sungai mengalir" } },
  { value: "river", label: { en: "River", id: "Sungai" } },
  { value: "grid", label: { en: "Grid", id: "Grid" } },
  { value: "plain", label: { en: "Plain", id: "Polos" } },
] as const;

// The background follows the time of day, stays at one, or keeps the plain theme colors.
export const timesOfDay = [
  { value: "auto", label: { en: "Automatic", id: "Otomatis" } },
  { value: "morning", label: { en: "Morning", id: "Pagi" } },
  { value: "day", label: { en: "Day", id: "Siang" } },
  { value: "night", label: { en: "Night", id: "Malam" } },
  { value: "off", label: { en: "Off", id: "Nonaktif" } },
] as const;

export const dockSizes = [
  { value: "small", label: { en: "Small", id: "Kecil" } },
  { value: "medium", label: { en: "Medium", id: "Sedang" } },
  { value: "large", label: { en: "Large", id: "Besar" } },
] as const;

// Kept by next-themes under "theme". "time" is light in the morning and during the day, and dark at night.
export const themes = ["time", "light", "dark", "system"] as const;
export type ThemeChoice = (typeof themes)[number];

export type Preferences = {
  accent: (typeof accents)[number]["value"];
  wallpaper: (typeof wallpapers)[number]["value"];
  timeOfDay: (typeof timesOfDay)[number]["value"];
  dockSize: (typeof dockSizes)[number]["value"];
  cursor: "on" | "off";
  // Whether it comes by itself. It can always be started by hand.
  screensaver: "on" | "off";
  // "system" follows prefers-reduced-motion. There is no way to override it upwards.
  motion: "system" | "reduce";
};

export const defaultPreferences: Preferences = {
  accent: "forest",
  wallpaper: "flow",
  timeOfDay: "auto",
  dockSize: "medium",
  cursor: "on",
  screensaver: "on",
  motion: "system",
};

export const PREFERENCES_KEY = "rizky-os";
export const WIDGETS_KEY = "rizky-os-widgets";
// Must not change, or the notes visitors have saved would be lost.
export const NOTES_KEY = "rizky-os-notes";

// The scene behind the desk, kept in data-scene on <html>. The hours are the owner's, like the
// clock widget: morning from 5:00, day from 10:00, and night from 18:00. It is sent as text inside
// preferencesScript, so it can only use its own arguments.
export function sceneFor(choice: string | undefined, timeZone: string, now: number) {
  if (choice === "morning" || choice === "day" || choice === "night" || choice === "off") return choice;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone }).format(now));
  if (hour >= 5 && hour < 10) return "morning";
  return hour >= 10 && hour < 18 ? "day" : "night";
}

// Sets the scene, and the theme that goes with it for visitors whose theme follows the time of day.
// Without a scene, that theme still follows the clock. Also sent as text.
export function showScene(choice: string | undefined, timeZone: string, now: number, scene: typeof sceneFor) {
  const { dataset } = document.documentElement;
  dataset.scene = scene(choice, timeZone, now);
  dataset.timeTheme = scene(choice === "off" ? "auto" : choice, timeZone, now) === "night" ? "dark" : "light";
}

// Runs before first paint so saved settings never flash. Unknown values match no CSS rule. When
// widgets were moved, they stay hidden until React has put them in their place. The same goes for the
// note paper when there are saved notes, because it then opens on another tab.
//
// Safari's engine, which every iPhone browser uses, can crash the tab during a view transition
// (seen in WebKit 27.2). GestureEvent exists only there. Without the API, pages and themes change
// at once. Remove this when tests/small-screens.spec.ts passes without it.
//
// It is sent as text, so it can only use its own arguments.
function prepare(defaults: Preferences, preferencesKey: string, widgetsKey: string, notesKey: string, timeZone: string, show: typeof showScene, scene: typeof sceneFor) {
  const { dataset } = document.documentElement;
  try {
    Object.assign(dataset, defaults, JSON.parse(localStorage.getItem(preferencesKey) || "{}"));
    if ((localStorage.getItem(widgetsKey) || "null") !== "null") dataset.widgets = "pending";
    if (JSON.parse(localStorage.getItem(notesKey) || '""').trim()) dataset.notes = "pending";
  } catch {}
  show(dataset.timeOfDay, timeZone, Date.now(), scene);
  if ("GestureEvent" in window) delete (Document.prototype as Partial<Document>).startViewTransition;
}

const settings = [defaultPreferences, PREFERENCES_KEY, WIDGETS_KEY, NOTES_KEY, profile.timeZone] as const;
export const preferencesScript = `(${prepare})(${settings.map((value) => JSON.stringify(value))},${showScene},${sceneFor})`;

// An unknown address arrives as an empty page that React fills in, and a script never runs there.
export function prepareLate() {
  if (!document.documentElement.dataset.accent) prepare(...settings, showScene, sceneFor);
}
