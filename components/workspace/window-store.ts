import { windowApps, type WindowId } from "@/data/apps";
import { createStore } from "@/lib/store";

export type Rect = { x: number; y: number; width: number; height: number };
export type Mode = "normal" | "maximized" | "left" | "right";
export type SnapMode = Exclude<Mode, "normal">;

type Placement = {
  mode: Mode;
  // The free position and size. Kept while snapped or maximized, to return to.
  rect?: Rect;
};

export type WindowState = Placement & {
  id: WindowId;
  // Order of opening. Keeps the DOM order stable while the stacking order changes.
  opened: number;
  detail: string | null;
  minimized: boolean;
};

type Windows = readonly WindowState[];
type Saved = Record<string, unknown>;

const modes: readonly unknown[] = ["normal", "maximized", "left", "right"];
const ids = windowApps.map(({ id }) => id);
const isId = (id: unknown): id is WindowId => ids.includes(id as WindowId);

// Saved values may be old or edited by hand, so everything is checked when it is read back.
function parsePlacement(value: unknown): Placement {
  const { mode, rect } = (value ?? {}) as Saved;
  const { x, y, width, height } = (rect ?? {}) as Saved;
  return {
    mode: modes.includes(mode) ? (mode as Mode) : "normal",
    ...([x, y, width, height].every(Number.isFinite) && { rect: { x, y, width, height } as Rect }),
  };
}

// Where each app's window was last, kept between visits.
const placements = createStore<Partial<Record<WindowId, Placement>>>({}, {
  key: "rizky-os-windows",
  parse: (value) => Object.fromEntries(
    Object.entries((value ?? {}) as Saved).filter(([id]) => isId(id)).map(([id, placement]) => [id, parsePlacement(placement)]),
  ),
});

// The open windows in stacking order, back to front. Kept for this tab, so a reload restores them.
const store = createStore<Windows>([], {
  key: "rizky-os-open",
  session: true,
  parse: (value) => {
    const saved = (Array.isArray(value) ? value : []) as Saved[];
    return saved
      .filter((window, index) => isId(window?.id) && saved.findIndex((other) => other?.id === window.id) === index)
      .map((window, index) => ({
        ...parsePlacement(window),
        id: window.id as WindowId,
        opened: Number.isFinite(window.opened) ? (window.opened as number) : index + 1,
        detail: typeof window.detail === "string" ? window.detail : null,
        minimized: window.minimized === true,
      }));
  },
});

export const useWindows = store.useValue;
export const getWindows = store.get;
export const focusedWindow = (windows: Windows) => windows.findLast(({ minimized }) => !minimized);

// The part of the screen a window would snap to if it were released now.
export const snapPreview = createStore<SnapMode | null>(null);

// Mission Control: every open window side by side.
export const overview = createStore(false);
// The app whose dock icon should bounce, because its window was just opened.
export const launched = createStore<WindowId | null>(null);

// The address of a window, for example /?open=projects/educonnect.
export const windowUrl = (id: WindowId, detail?: string | null) => `/?open=${id}${detail ? `/${detail}` : ""}`;

// The address names the focused window, so a refresh or a shared link restores it. Opening adds
// a history entry; other changes replace the current one.
function sync(mode: "pushState" | "replaceState") {
  if (location.pathname !== "/") return;
  const top = focusedWindow(store.get());
  const url = top ? windowUrl(top.id, top.detail) : "/";
  if (url !== location.pathname + location.search) history[mode](null, "", url);
}

function commit(windows: Windows, mode: "pushState" | "replaceState" | null = "replaceState") {
  store.set(windows);
  // Anything that changes the windows from outside, such as the dock, ends Mission Control.
  if (overview.get()) overview.set(false);
  if (mode) sync(mode);
}

const update = (id: WindowId, change: Partial<WindowState>) =>
  store.get().map((window) => (window.id === id ? { ...window, ...change } : window));

function place(id: WindowId, change: Partial<Placement>) {
  commit(update(id, change), null);
  const window = store.get().find((item) => item.id === id);
  if (window) placements.set({ ...placements.get(), [id]: { mode: window.mode, rect: window.rect } });
}

// `detail` selects an item inside the app: undefined keeps the current one, null clears it.
export function openWindow(id: WindowId, detail?: string | null, addHistory = true) {
  const windows = store.get();
  const existing = windows.find((window) => window.id === id);
  const next: WindowState = existing
    ? { ...existing, minimized: false, detail: detail === undefined ? existing.detail : detail }
    : {
        mode: "normal",
        ...placements.get()[id],
        id,
        opened: Math.max(0, ...windows.map(({ opened }) => opened)) + 1,
        detail: detail ?? null,
        minimized: false,
      };
  if (!existing) launched.set(id);
  commit([...windows.filter((window) => window.id !== id), next], addHistory ? "pushState" : null);
}

export function focusWindow(id: WindowId) {
  const windows = store.get();
  if (windows.at(-1)?.id === id) return;
  const target = windows.find((window) => window.id === id);
  if (target) commit([...windows.filter((window) => window.id !== id), target]);
}

export function closeWindow(id: WindowId, updateAddress = true) {
  commit(store.get().filter((window) => window.id !== id), updateAddress ? "replaceState" : null);
}

export const minimizeWindow = (id: WindowId) => commit(update(id, { minimized: true }));
export const setMode = (id: WindowId, mode: Mode) => place(id, { mode });
export const placeWindow = (id: WindowId, rect: Rect) => place(id, { mode: "normal", rect });
export const toggleMaximized = (id: WindowId) =>
  setMode(id, store.get().find((window) => window.id === id)?.mode === "maximized" ? "normal" : "maximized");
// Forgets every saved position and size, and puts open windows back where they first appear.
export function resetLayout() {
  placements.set({});
  commit(store.get().map(({ id, detail, minimized }, index) => ({ id, detail, minimized, opened: index + 1, mode: "normal" })), null);
}

export const minimizeAll = () => commit(store.get().map((window) => ({ ...window, minimized: true })));
export function toggleOverview() {
  overview.set(!overview.get() && !!focusedWindow(store.get()));
}
export const closeAll = () => commit([]);
export const syncAddress = () => sync("replaceState");
