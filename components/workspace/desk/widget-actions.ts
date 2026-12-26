import { flushSync } from "react-dom";
import { easing, motionAllowed } from "@/components/motion/settings";
import { notify } from "@/lib/notice";
import { createStore } from "@/lib/store";
import { currentText } from "@/lib/text/desktop";
import { getArea } from "../use-area";
import { minimizeAll } from "../window-store";
import { gridFor, layoutStore, moveWidget, resolveLayout, type Cell, type Layout, type WidgetId } from "./widget-grid";

// While arranging, each widget has a handle over it for dragging and for the arrow keys.
export const arranging = createStore(false);
// Where the dragged widget would land.
export const dropTarget = createStore<{ id: WidgetId; cell: Cell; fits: boolean } | null>(null);

export function currentLayout() {
  const grid = gridFor(getArea());
  return { grid, layout: resolveLayout(layoutStore.get(), grid) };
}

export const planMove = (id: WidgetId, to: Cell) => {
  const { grid, layout } = currentLayout();
  return moveWidget(layout, id, to, grid);
};

// Applies a change to the desk, then lets every widget glide from where it was. Undefined keeps
// the layout, for a widget that was dropped where it doesn't fit.
export function commitLayout(next: Layout | null | undefined) {
  const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-widget]"));
  const before = elements.map((element) => element.getBoundingClientRect());
  elements.forEach((element) => { element.style.translate = ""; });
  // What the new layout has no room for keeps the place it was saved with.
  if (next !== undefined) flushSync(() => layoutStore.set(next && { ...layoutStore.get(), ...next }));
  if (!motionAllowed()) return;
  elements.forEach((element, index) => {
    const now = element.getBoundingClientRect();
    const x = before[index].left - now.left;
    const y = before[index].top - now.top;
    if (x || y) element.animate({ translate: [`${x}px ${y}px`, "0px 0px"] }, { duration: 240, easing });
  });
}

export function tidyWidgets() {
  const moved = layoutStore.get() !== null;
  if (moved) commitLayout(null);
  const { tidied, alreadyTidy } = currentText().desk;
  notify(moved ? tidied : alreadyTidy);
}

export function startArranging() {
  minimizeAll();
  arranging.set(true);
  notify(currentText().desk.howToArrange);
}
