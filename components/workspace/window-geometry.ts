import type { WindowApp } from "@/data/apps";
import type { Rect, SnapMode, WindowState } from "./window-store";

// `bottom` is the space the dock takes.
export type Area = { width: number; height: number; bottom: number };
export type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

export const MENU_BAR = 32;
const GAP = 8;
const TOP = MENU_BAR + GAP;
const TITLE_BAR = 40;
// How much of a window stays on screen sideways, so its title bar can always be grabbed.
const REACHABLE = 160;
// How close the pointer has to be to an edge of the screen to snap.
const SNAP = 12;
const CASCADE = 28;

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

// The part of the screen between the menu bar and the dock, or one half of it.
export function snapRect(mode: SnapMode, area: Area): Rect {
  const full = { x: GAP, y: TOP, width: area.width - GAP * 2, height: area.height - TOP - area.bottom };
  if (mode === "maximized") return full;
  const width = Math.floor((full.width - GAP) / 2);
  return { ...full, width, x: mode === "left" ? GAP : area.width - GAP - width };
}

export function snapAt(x: number, y: number, area: Area): SnapMode | null {
  if (x <= SNAP) return "left";
  if (x >= area.width - SNAP) return "right";
  return y <= MENU_BAR + 4 ? "maximized" : null;
}

// The title bar never leaves the screen or slides under the menu bar or the dock.
export function keepReachable(rect: Rect, area: Area): Rect {
  return {
    ...rect,
    x: clamp(rect.x, REACHABLE - rect.width, area.width - REACHABLE),
    y: clamp(rect.y, TOP, area.height - area.bottom - TITLE_BAR),
  };
}

// The free position and size, fitted to the current screen.
export function freeRect({ rect, opened }: WindowState, app: WindowApp, area: Area): Rect {
  const full = snapRect("maximized", area);
  const width = Math.min(rect?.width ?? app.size[0], full.width);
  const height = Math.min(rect?.height ?? app.size[1], full.height);
  if (rect) return keepReachable({ x: rect.x, y: rect.y, width, height }, area);

  // New windows step down and to the right, so they never cover each other exactly.
  const step = ((opened - 1) % 5) * CASCADE;
  return {
    x: Math.round(clamp((area.width - width) / 2 - 60 + step, GAP, area.width - GAP - width)),
    y: Math.round(clamp(TOP + (full.height - height) / 3 + step, TOP, area.height - area.bottom - height)),
    width,
    height,
  };
}

// Places for every window in Mission Control: the number of rows that keeps them largest, each
// with room for its name below. One scale for all, so their sizes stay comparable.
export function overviewRects(rects: readonly Rect[], area: Area): Rect[] {
  const space = snapRect("maximized", area);
  const gap = 40;
  const label = 36;
  let best: { scale: number; places: Rect[] } | undefined;
  for (let perRow = 1; perRow <= rects.length; perRow++) {
    const rows: Rect[][] = [];
    for (let at = 0; at < rects.length; at += perRow) rows.push(rects.slice(at, at + perRow));
    const widths = rows.map((row) => row.reduce((sum, { width }) => sum + width, 0));
    const heights = rows.map((row) => Math.max(...row.map(({ height }) => height)));
    const tall = heights.reduce((sum, height) => sum + height, 0);
    const spare = space.height - gap * (rows.length + 1) - label * rows.length;
    const scale = Math.min(0.75, spare / tall, ...rows.map((row, index) => (space.width - gap * (row.length + 1)) / widths[index]));
    if (best && best.scale >= scale) continue;
    let y = space.y + gap + (spare - tall * scale) / 2;
    const places = rows.flatMap((row, index) => {
      const height = heights[index] * scale;
      let x = space.x + (space.width - widths[index] * scale - gap * (row.length - 1)) / 2;
      const placed = row.map((rect) => {
        const size = { width: rect.width * scale, height: rect.height * scale };
        const place = { ...size, x, y: y + (height - size.height) / 2 };
        x += size.width + gap;
        return place;
      });
      y += height + label + gap;
      return placed;
    });
    best = { scale, places };
  }
  return best?.places ?? [];
}

export const currentRect = (state: WindowState, app: WindowApp, area: Area) =>
  state.mode === "normal" ? freeRect(state, app, area) : snapRect(state.mode, area);

// The opposite edge stays where it is, down to the app's smallest size.
export function resizeRect(from: Rect, edge: Edge, dx: number, dy: number, app: WindowApp, area: Area): Rect {
  const full = snapRect("maximized", area);
  const minWidth = Math.min(app.min[0], full.width);
  const minHeight = Math.min(app.min[1], full.height);
  const right = from.x + from.width;
  const bottom = from.y + from.height;
  const next = { ...from };
  if (edge.includes("e")) next.width = clamp(from.width + dx, minWidth, Math.max(area.width - GAP, right) - from.x);
  if (edge.includes("w")) next.width = clamp(from.width - dx, minWidth, right - Math.min(GAP, from.x));
  if (edge.includes("s")) next.height = clamp(from.height + dy, minHeight, Math.max(area.height - area.bottom, bottom) - from.y);
  if (edge.includes("n")) next.height = clamp(from.height - dy, minHeight, bottom - TOP);
  if (edge.includes("w")) next.x = right - next.width;
  if (edge.includes("n")) next.y = bottom - next.height;
  return next;
}
