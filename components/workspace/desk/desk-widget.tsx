"use client";

import { useEffect, useMemo, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useLanguage, useText } from "@/components/providers/language-provider";
import { notify } from "@/lib/notice";
import { useDesk } from "../launch";
import { useArea } from "../use-area";
import { arranging, commitLayout, currentLayout, dropTarget, planMove } from "./widget-actions";
import { clampCell, GAP, gridFor, layoutStore, resolveLayout, widgets, type Cell, type Layout, type WidgetId } from "./widget-grid";

const THRESHOLD = 6;

// The place in the grid as CSS variables. The server only knows the first arrangement; globals.css
// picks its wide or narrow version. `at` is the visitor's own place.
function placement(id: WidgetId, at?: Cell) {
  const { size: [w, h], wide, narrow } = widgets[id];
  return {
    "--w": w, "--h": h, "--col": wide[0], "--row": wide[1],
    ...(narrow && { "--narrow-col": narrow[0], "--narrow-row": narrow[1] }),
    ...(at && { "--at-col": at.col, "--at-row": at.row }),
  } as CSSProperties;
}

// Whether the songs had a place before a move and lost it.
const leavesOut = (before: Layout) => !!before.songs && !currentLayout().layout.songs;

// Swallows the click that follows a drag, before any link sees it.
function ignoreNextClick() {
  const stop = (event: MouseEvent) => { event.preventDefault(); event.stopPropagation(); };
  window.addEventListener("click", stop, { capture: true, once: true });
  setTimeout(() => window.removeEventListener("click", stop, true));
}

export function DeskWidget({ id, children }: { id: WidgetId; children: ReactNode }) {
  const { desk: text } = useText();
  const language = useLanguage();
  const label = widgets[id].label[language];
  const desk = useDesk();
  const area = useArea();
  const saved = layoutStore.useValue();
  const editing = arranging.useValue() && desk;
  const element = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number; moved: boolean; release: AbortController } | null>(null);
  const layout = useMemo(() => (area.width && saved ? resolveLayout(saved, gridFor(area)) : undefined), [area, saved]);
  const at = layout?.[id];

  // The desk can go away in the middle of a drag.
  useEffect(() => () => {
    press.current?.release.abort();
    dropTarget.set(null);
  }, []);

  function onPointerDown(event: PointerEvent) {
    if (!desk || event.button !== 0 || (event.target as Element).closest("textarea")) return;
    press.current?.release.abort();
    const release = new AbortController();
    press.current = { x: event.clientX, y: event.clientY, moved: false, release };
    // On the window, because a fast pointer has left the widget by its first move.
    window.addEventListener("pointermove", move, { signal: release.signal });
    window.addEventListener("pointerup", () => finish(true), { signal: release.signal });
    window.addEventListener("pointercancel", () => finish(false), { signal: release.signal });
  }

  function move(event: globalThis.PointerEvent) {
    const start = press.current;
    const node = element.current;
    if (!start || !node) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved) {
      if (Math.hypot(dx, dy) < THRESHOLD) return;
      start.moved = true;
      // Captured only now, so an ordinary click still reaches the link under it.
      node.setPointerCapture(event.pointerId);
      node.dataset.dragging = "";
    }
    node.style.translate = `${dx}px ${dy}px`;

    const { grid, layout } = currentLayout();
    const pitch = gridFor(area).cell + GAP;
    const from = layout[id]!;
    const cell = clampCell(id, { col: from.col + Math.round(dx / pitch), row: from.row + Math.round(dy / pitch) }, grid);
    const target = dropTarget.get();
    if (target?.cell.col !== cell.col || target.cell.row !== cell.row) {
      dropTarget.set({ id, cell, fits: !!planMove(id, cell) });
    }
  }

  function finish(drop: boolean) {
    const start = press.current;
    press.current = null;
    start?.release.abort();
    if (!start?.moved) return;
    const target = dropTarget.get();
    dropTarget.set(null);
    delete element.current?.dataset.dragging;
    ignoreNextClick();
    const { layout } = currentLayout();
    const from = layout[id]!;
    const stays = !target || (target.cell.col === from.col && target.cell.row === from.row);
    const next = drop && !stays ? planMove(id, target.cell) : undefined;
    commitLayout(next ?? undefined);
    if (drop && !stays && !next) notify(text.noRoom);
    if (next && leavesOut(layout)) notify(text.hidden(widgets.songs.label[language]));
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    const { grid, layout } = currentLayout();
    // The next place in that direction where the others still fit around it.
    let to = layout[id]!;
    let next: Layout | null = null;
    while (!next) {
      const further = clampCell(id, { col: to.col + step[0], row: to.row + step[1] }, grid);
      if (further.col === to.col && further.row === to.row) break;
      to = further;
      next = planMove(id, to);
    }
    if (next) commitLayout(next);
    if (next && leavesOut(layout)) notify(text.hidden(widgets.songs.label[language]));
    else notify(next ? text.movedTo(label, to.col, to.row) : text.noRoomThatWay);
  }

  return (
    <div
      ref={element}
      data-widget={id}
      className="desk-widget"
      hidden={desk && !!layout && !at}
      style={placement(id, at)}
      onPointerDown={onPointerDown}
      onDragStart={(event) => { if (desk) event.preventDefault(); }}
    >
      <div className="contents" inert={editing}>{children}</div>
      {editing && (
        <button type="button" className="widget-handle" onKeyDown={onKeyDown}>
          <span className="sr-only">{text.handle(label)}</span>
        </button>
      )}
    </div>
  );
}

// Marks the cells the dragged widget would take.
export function DropMark() {
  const target = dropTarget.useValue();
  if (!target) return null;
  return <div aria-hidden="true" className="desk-widget drop-mark on-scene" data-fits={target.fits} style={placement(target.id, target.cell)} />;
}
