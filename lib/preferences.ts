import { accents, defaultPreferences, dockSizes, PREFERENCES_KEY, wallpapers, type Preferences } from "./preference-options";
import { createStore } from "./store";

// Settings are kept in localStorage. Each one is mirrored to a data attribute on <html>, so CSS
// can apply it. The theme itself is handled by next-themes.

const allowed: { [K in keyof Preferences]: readonly string[] } = {
  accent: accents.map(({ value }) => value),
  wallpaper: wallpapers.map(({ value }) => value),
  dockSize: dockSizes.map(({ value }) => value),
  cursor: ["on", "off"],
  motion: ["system", "reduce"],
};

function parse(value: unknown): Preferences {
  const saved = (value ?? {}) as Record<string, unknown>;
  const valid = Object.entries(saved).filter(
    ([key, option]) => key in allowed && allowed[key as keyof Preferences].includes(option as string),
  );
  return { ...defaultPreferences, ...Object.fromEntries(valid) };
}

const store = createStore(defaultPreferences, { key: PREFERENCES_KEY, parse });

function apply(preferences: Preferences) {
  Object.assign(document.documentElement.dataset, preferences);
}

export const usePreferences = store.useValue;
export const getPreferences = store.get;

export function setPreferences(change: Partial<Preferences>) {
  const next = { ...store.get(), ...change };
  store.set(next);
  apply(next);
}
