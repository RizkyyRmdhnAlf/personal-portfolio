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

export const dockSizes = [
  { value: "small", label: { en: "Small", id: "Kecil" } },
  { value: "medium", label: { en: "Medium", id: "Sedang" } },
  { value: "large", label: { en: "Large", id: "Besar" } },
] as const;

export type Preferences = {
  accent: (typeof accents)[number]["value"];
  wallpaper: (typeof wallpapers)[number]["value"];
  dockSize: (typeof dockSizes)[number]["value"];
  cursor: "on" | "off";
  // "system" follows prefers-reduced-motion. There is no way to override it upwards.
  motion: "system" | "reduce";
};

export const defaultPreferences: Preferences = {
  accent: "forest",
  wallpaper: "flow",
  dockSize: "medium",
  cursor: "on",
  motion: "system",
};

export const PREFERENCES_KEY = "rizky-os";
export const WIDGETS_KEY = "rizky-os-widgets";

// Runs before first paint so saved settings never flash. Unknown values match no CSS rule. When
// widgets were moved, they stay hidden until React has put them in their place.
//
// Safari's engine, which every iPhone browser uses, can crash the tab during a view transition
// (seen in WebKit 27.2). GestureEvent exists only there. Without the API, pages and themes change
// at once. Remove this when tests/small-screens.spec.ts passes without it.
//
// It is sent as text, so it can only use its own arguments.
function prepare(defaults: Preferences, preferencesKey: string, widgetsKey: string) {
  const { dataset } = document.documentElement;
  try {
    Object.assign(dataset, defaults, JSON.parse(localStorage.getItem(preferencesKey) || "{}"));
    if ((localStorage.getItem(widgetsKey) || "null") !== "null") dataset.widgets = "pending";
  } catch {}
  if ("GestureEvent" in window) delete (Document.prototype as Partial<Document>).startViewTransition;
}

const settings = [defaultPreferences, PREFERENCES_KEY, WIDGETS_KEY] as const;
export const preferencesScript = `(${prepare})(${settings.map((value) => JSON.stringify(value))})`;

// An unknown address arrives as an empty page that React fills in, and a script never runs there.
export function prepareLate() {
  if (!document.documentElement.dataset.accent) prepare(...settings);
}
