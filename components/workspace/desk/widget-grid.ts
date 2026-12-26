import { songs } from "@/data/songs";
import { WIDGETS_KEY } from "@/lib/preference-options";
import { createStore } from "@/lib/store";
import { MENU_BAR, type Area } from "../window-geometry";

// Sizes in cells and first positions (column, row), for the seven and six column grids. The six column
// grid is full without the songs, so they have no place there, and .desk-widget hides them.
export const widgets = {
  profile: { label: { en: "Profile", id: "Profil" }, size: [2, 2], wide: [1, 1], narrow: [1, 1] },
  clock: { label: { en: "Clock", id: "Jam" }, size: [2, 1], wide: [3, 1], narrow: [3, 1] },
  now: { label: { en: "Currently working on", id: "Sedang dikerjakan" }, size: [2, 1], wide: [1, 3], narrow: [3, 2] },
  notes: { label: { en: "Quick notes", id: "Catatan cepat" }, size: [2, 2], wide: [3, 2], narrow: [5, 1] },
  github: { label: { en: "GitHub activity", id: "Aktivitas GitHub" }, size: [3, 1], wide: [5, 1], narrow: [4, 3] },
  pinned: { label: { en: "Pinned projects", id: "Proyek pilihan" }, size: [3, 1], wide: [5, 3], narrow: [1, 3] },
  // What the owner is learning, until there are songs. See SongsTile.
  songs: {
    label: songs.length ? { en: "Songs I listen to", id: "Lagu yang Saya Dengar" } : { en: "Currently learning", id: "Sedang dipelajari" },
    size: [3, 1], wide: [5, 2], narrow: null,
  },
} as const;

export type WidgetId = keyof typeof widgets;
export type Cell = { col: number; row: number };
// The songs are left out where there is no room for them.
export type Layout = Record<Exclude<WidgetId, "songs">, Cell> & { songs?: Cell };
export type Grid = { cols: number; rows: number; narrow: boolean };

export const widgetIds = Object.keys(widgets) as WidgetId[];
const always = widgetIds.filter((id) => id !== "songs") as Exclude<WidgetId, "songs">[];
export const GAP = 16;
const MARGIN = 24;
const ICONS = 120;
const WIDE = 1136;

// The visitor's own arrangement. Null while the widgets are where they started.
export const layoutStore = createStore<Partial<Layout> | null>(null, {
  key: WIDGETS_KEY,
  parse: (value) => {
    if (!value || typeof value !== "object") return null;
    const valid = widgetIds.flatMap((id) => {
      const cell = (value as Record<string, Partial<Cell> | null>)[id];
      return Number.isInteger(cell?.col) && Number.isInteger(cell?.row) ? [[id, { col: cell!.col, row: cell!.row }]] : [];
    });
    return valid.length ? Object.fromEntries(valid) : null;
  },
});

// How many cells fit left of the icons and above the dock. The cell size is the same formula as
// .desk-grid in globals.css, and tests/wide-screens.spec.ts compares them. Larger screens have more cells than the first arrangement uses.
export function gridFor({ width, height, bottom }: Area): Grid & { cell: number } {
  const narrow = width < WIDE;
  const across = narrow ? (width - 224) / 6 : (width - 240) / 7;
  const down = (height - MENU_BAR - bottom - MARGIN - GAP * 2) / 3;
  const cell = Math.min(Math.max(Math.min(across, down), 128), 200);
  // The half pixel absorbs rounding when the cells fit exactly.
  const count = (space: number) => Math.floor((space + GAP + 0.5) / (cell + GAP));
  return {
    cell,
    narrow,
    cols: Math.max(count(width - MARGIN - ICONS), narrow ? 6 : 7),
    rows: Math.max(count(height - MENU_BAR - bottom - MARGIN), 3),
  };
}

export function defaultLayout({ narrow }: Grid): Layout {
  return Object.fromEntries(widgetIds.flatMap((id) => {
    const cell = widgets[id][narrow ? "narrow" : "wide"];
    return cell ? [[id, { col: cell[0], row: cell[1] }]] : [];
  })) as Layout;
}

export function clampCell(id: WidgetId, { col, row }: Cell, { cols, rows }: Grid): Cell {
  const [width, height] = widgets[id].size;
  return { col: Math.min(Math.max(col, 1), cols - width + 1), row: Math.min(Math.max(row, 1), rows - height + 1) };
}

function overlaps(a: WidgetId, at: Cell, b: WidgetId, bt: Cell) {
  const [aw, ah] = widgets[a].size;
  const [bw, bh] = widgets[b].size;
  return at.col < bt.col + bw && bt.col < at.col + aw && at.row < bt.row + bh && bt.row < at.row + ah;
}

const isFree = (id: WidgetId, cell: Cell, layout: Partial<Layout>) =>
  widgetIds.every((other) => other === id || !layout[other] || !overlaps(id, cell, other, layout[other]));

// Puts each widget in the free spot closest to where it wants to be, or gives up.
function settle(placed: Partial<Layout>, waiting: { id: WidgetId; near: Cell }[], grid: Grid): Layout | null {
  const layout = { ...placed };
  for (const { id, near } of waiting) {
    const [width, height] = widgets[id].size;
    let best: { cell: Cell; distance: number } | undefined;
    for (let row = 1; row <= grid.rows - height + 1; row++) {
      for (let col = 1; col <= grid.cols - width + 1; col++) {
        const distance = Math.hypot(col - near.col, row - near.row);
        if ((!best || distance < best.distance) && isFree(id, { col, row }, layout)) best = { cell: { col, row }, distance };
      }
    }
    if (!best) return null;
    layout[id] = best.cell;
  }
  return layout as Layout;
}

// Rearranges every waiting widget with the least total movement. Small screens have only a few
// empty cells, so moving one widget often means shifting several others.
function rearrange(placed: Partial<Layout>, waiting: { id: WidgetId; near: Cell }[], grid: Grid): Layout | null {
  const options = waiting.map(({ id, near }) => {
    const [width, height] = widgets[id].size;
    const cells: { cell: Cell; distance: number }[] = [];
    for (let row = 1; row <= grid.rows - height + 1; row++) {
      for (let col = 1; col <= grid.cols - width + 1; col++) {
        cells.push({ cell: { col, row }, distance: Math.hypot(col - near.col, row - near.row) });
      }
    }
    return cells.sort((a, b) => a.distance - b.distance);
  });
  const layout = { ...placed };
  let best: Layout | null = null;
  let least = Infinity;
  // A limit, so that a drag never waits for this.
  let steps = 20000;
  function place(index: number, total: number) {
    if (index === waiting.length) {
      best = { ...layout } as Layout;
      least = total;
      return;
    }
    const { id } = waiting[index];
    for (const { cell, distance } of options[index]) {
      if (total + distance >= least || steps-- <= 0) break;
      if (!isFree(id, cell, layout)) continue;
      layout[id] = cell;
      place(index + 1, total + distance);
      delete layout[id];
    }
  }
  place(0, 0);
  return best;
}

const area = (id: WidgetId) => widgets[id].size[0] * widgets[id].size[1];

// The saved arrangement, adapted to this screen. Falls back to the first one when it can't fit. The
// songs take what the others leave, so an arrangement from before they existed stays as it was.
export function resolveLayout(saved: Partial<Layout> | null, grid: Grid): Layout {
  const first = defaultLayout(grid);
  if (!saved) return first;
  const placed: Partial<Layout> = {};
  const waiting: { id: WidgetId; near: Cell }[] = [];
  for (const id of always) {
    const wanted = saved[id] ?? first[id];
    const cell = clampCell(id, wanted, grid);
    if (cell.col === wanted.col && cell.row === wanted.row && isFree(id, cell, placed)) placed[id] = cell;
    else waiting.push({ id, near: cell });
  }
  const bySize = (list: typeof waiting) => list.sort((a, b) => area(b.id) - area(a.id));
  const layout = settle(placed, bySize(waiting), grid)
    ?? rearrange({}, bySize(always.map((id) => ({ id, near: clampCell(id, saved[id] ?? first[id], grid) }))), grid);
  if (!layout) return first;
  if (!first.songs) return layout;
  return settle(layout, [{ id: "songs", near: clampCell("songs", saved.songs ?? first.songs, grid) }], grid) ?? layout;
}

// Moves one widget. The ones in its way go to the nearest free spot or trade places with it. If
// that isn't enough, the others shift too, and then the songs give up their place. Null when nothing fits.
export function moveWidget(layout: Layout, id: WidgetId, to: Cell, grid: Grid): Layout | null {
  const moved = shift(layout, id, to, grid);
  if (moved || !layout.songs || id === "songs") return moved;
  return shift({ ...layout, songs: undefined }, id, to, grid);
}

function shift(layout: Layout, id: WidgetId, to: Cell, grid: Grid): Layout | null {
  const cell = clampCell(id, to, grid);
  const placed: Partial<Layout> = { [id]: cell };
  const displaced: WidgetId[] = [];
  const others = widgetIds.filter((other) => other !== id && layout[other]);
  for (const other of others) {
    if (overlaps(id, cell, other, layout[other]!)) displaced.push(other);
    else placed[other] = layout[other];
  }
  displaced.sort((a, b) => area(b) - area(a));
  return settle(placed, displaced.map((other) => ({ id: other, near: layout[other]! })), grid)
    ?? settle(placed, displaced.map((other) => ({ id: other, near: layout[id]! })), grid)
    ?? rearrange({ [id]: cell }, others
      .sort((a, b) => area(b) - area(a)).map((other) => ({ id: other, near: layout[other]! })), grid);
}
