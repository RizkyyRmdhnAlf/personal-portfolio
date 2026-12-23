// Visitor settings and their options. Safe to import on the server; the store is in preferences.ts.

export const accents = [
  { value: "forest", label: "Forest" },
  { value: "ochre", label: "Ochre" },
  { value: "clay", label: "Clay" },
  { value: "lake", label: "Lake" },
] as const;

export const wallpapers = [
  { value: "river", label: "River" },
  { value: "grid", label: "Grid" },
  { value: "plain", label: "Plain" },
] as const;

export const dockSizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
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
  wallpaper: "river",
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
export const preferencesScript = `try{Object.assign(document.documentElement.dataset,${JSON.stringify(
  defaultPreferences,
)},JSON.parse(localStorage.getItem("${PREFERENCES_KEY}")||"{}"));if((localStorage.getItem("${WIDGETS_KEY}")||"null")!=="null")document.documentElement.dataset.widgets="pending"}catch{}if("GestureEvent"in window)delete Document.prototype.startViewTransition;`;
