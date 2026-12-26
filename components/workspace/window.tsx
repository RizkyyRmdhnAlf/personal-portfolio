"use client";

import { animate } from "motion";
import { motion, useMotionValue, usePresence } from "motion/react";
import { Maximize2, Minimize2, Minus, X } from "lucide-react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ease, easing, useMotionAllowed } from "@/components/motion/settings";
import { useLanguage, useText } from "@/components/providers/language-provider";
import type { WindowApp } from "@/data/apps";
import { cn } from "@/lib/utils";
import { AppIcon } from "./app-icon";
import { currentRect, freeRect, keepReachable, resizeRect, snapAt, snapRect, type Area, type Edge } from "./window-geometry";
import {
  closeWindow, focusedWindow, focusWindow, getWindows, minimizeWindow, placeWindow, setMode, snapPreview, toggleMaximized,
  type Rect, type SnapMode, type WindowState,
} from "./window-store";

const NUDGE = 24;
// Pointer travel before a press on the title bar counts as a drag.
const THRESHOLD = 4;
const edges: readonly Edge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

type Gesture = { edge?: Edge; startX: number; startY: number; from: Rect; moved: boolean; snap: SnapMode | null };

// Set while a window is moved or resized. An iframe under the pointer would swallow its moves, so
// globals.css turns those off for the time being.
const holdFrames = (hold: boolean) => document.documentElement.toggleAttribute("data-gesture", hold);

export function Window({ state, app, order, active, area, spot, children }: {
  state: WindowState;
  app: WindowApp;
  order: number;
  active: boolean;
  area: Area;
  // Its place in Mission Control, while that is open.
  spot?: Rect;
  children: ReactNode;
}) {
  const { id, minimized, mode, detail } = state;
  const maximized = mode === "maximized";
  const { close, window: text } = useText();
  const label = app.label[useLanguage()];
  const titleId = useId();
  const hintId = useId();
  const allowed = useMotionAllowed();
  const [present, remove] = usePresence();
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const settledArea = useRef(area);
  const mounted = useRef(false);

  // Motion values write to the element once per frame, without rendering React. The store is
  // updated only when a drag or resize ends.
  const target = currentRect(state, app, area);
  const x = useMotionValue(target.x);
  const y = useMotionValue(target.y);
  const width = useMotionValue(target.width);
  const height = useMotionValue(target.height);

  const read = useCallback((): Rect => ({ x: x.get(), y: y.get(), width: width.get(), height: height.get() }), [x, y, width, height]);
  const write = useCallback((rect: Rect) => {
    x.set(rect.x);
    y.set(rect.y);
    width.set(rect.width);
    height.set(rect.height);
  }, [x, y, width, height]);

  // Takes the new place at once, then animates from the old one with a transform only.
  const settle = useCallback((next: Rect, smooth: boolean) => {
    const last = read();
    const same = (Object.keys(next) as (keyof Rect)[]).every((key) => next[key] === last[key]);
    if (same) return;
    write(next);
    if (!smooth) return;
    panel.current?.animate(
      [
        {
          transformOrigin: "0 0",
          transform: `translate(${last.x - next.x}px, ${last.y - next.y}px) scale(${last.width / next.width}, ${last.height / next.height})`,
        },
        { transformOrigin: "0 0", transform: "none" },
      ],
      { duration: 220, easing },
    );
  }, [read, write]);

  // Maximize, snap, restore, and keyboard moves glide. A resized browser window doesn't.
  useLayoutEffect(() => {
    const next = { x: target.x, y: target.y, width: target.width, height: target.height };
    settle(next, allowed && !minimized && settledArea.current === area);
    settledArea.current = area;
  }, [allowed, area, minimized, settle, target.x, target.y, target.width, target.height]);

  // From the window's own place to its place in Mission Control.
  const spotScale = spot && spot.width / target.width;
  const spotX = spot && spot.x + spot.width / 2 - target.x - target.width / 2;
  const spotY = spot && spot.y + spot.height / 2 - target.y - target.height / 2;

  // Open, close, minimize to the dock and restore from it, and Mission Control.
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    let current = true;
    const first = !mounted.current;
    mounted.current = true;
    const time = (seconds: number) => ({ duration: seconds, ease });

    if (!allowed && !(minimized && first)) {
      // Reduced motion: a short fade in place, whatever happens to the window.
      const leaving = !present || minimized;
      const place = { scale: spotScale ?? 1, x: spotX ?? 0, y: spotY ?? 0 };
      if (!leaving) {
        element.style.visibility = "visible";
        animate(element, place, { duration: 0 });
      }
      animate(element, { opacity: leaving ? 0 : [0, 1] }, { duration: 0.12, ease: "linear" }).then(() => {
        if (!current) return;
        if (!present) remove();
        else if (minimized) element.style.visibility = "hidden";
      });
    } else if (!present) {
      animate(element, { opacity: 0, scale: 0.96, y: 10 }, time(0.16)).then(() => current && remove());
    } else if (minimized && first) {
      // Restored after a reload: already in the dock.
      element.style.opacity = "0";
      element.style.visibility = "hidden";
    } else if (minimized) {
      const dock = (document.querySelector(`[data-minimized="${id}"]`) ?? document.querySelector(`[data-dock="${id}"]`))?.getBoundingClientRect();
      const toX = dock ? dock.left + dock.width / 2 - (x.get() + width.get() / 2) : 0;
      const toY = dock ? dock.top + dock.height / 2 - (y.get() + height.get() / 2) : 0;
      animate(element, { opacity: 0, scale: 0.08, x: toX, y: toY }, time(0.32)).then(() => {
        if (current) element.style.visibility = "hidden";
      });
    } else if (spotScale !== undefined) {
      element.style.visibility = "visible";
      animate(element, { opacity: 1, scale: spotScale, x: spotX, y: spotY }, time(0.28));
    } else {
      // Only a new window starts from nothing. Others return from the dock or Mission Control.
      const restored = !first;
      element.style.visibility = "visible";
      animate(
        element,
        restored
          ? { opacity: 1, scale: 1, x: 0, y: 0 }
          : { opacity: [0, 1], scale: [0.95, 1], x: 0, y: [18, 0] },
        time(restored ? 0.28 : 0.22),
      );
    }
    return () => { current = false; };
  }, [allowed, height, id, minimized, present, remove, spotScale, spotX, spotY, width, x, y]);

  const inOverview = !!spot;

  // Focus follows the active window, unless something inside it already has focus.
  useEffect(() => {
    const element = section.current;
    if (active && !inOverview && element && !element.contains(document.activeElement)) element.focus({ preventScroll: true });
  }, [active, inOverview]);

  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    // The control that changed the content may be gone or hidden.
    const lost = document.activeElement === document.body || !document.activeElement?.checkVisibility();
    if (lost && focusedWindow(getWindows())?.id === id) section.current?.focus({ preventScroll: true });
  }, [detail, id]);

  // The window can close in the middle of a drag.
  useEffect(() => () => { if (gesture.current) holdFrames(false); }, []);

  // After closing or minimizing the last window, focus returns to its dock item.
  function leave(action: (id: WindowState["id"]) => void) {
    action(id);
    if (!focusedWindow(getWindows())) document.querySelector<HTMLElement>(`[data-dock="${"dock" in app ? "home" : id}"]`)?.focus();
  }

  function start(event: PointerEvent<HTMLElement>, edge?: Edge) {
    if (event.button !== 0 || (!edge && (event.target as Element).closest("[data-controls]"))) return;
    gesture.current = { edge, startX: event.clientX, startY: event.clientY, from: read(), moved: false, snap: null };
    event.currentTarget.setPointerCapture(event.pointerId);
    holdFrames(true);
  }

  function move(event: PointerEvent<HTMLElement>) {
    const current = gesture.current;
    if (!current) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.moved && Math.hypot(dx, dy) < THRESHOLD) return;

    if (current.edge) {
      current.moved = true;
      write(resizeRect(current.from, current.edge, dx, dy, app, area));
      return;
    }
    if (!current.moved && mode !== "normal") {
      // Dragging a snapped window frees it: it takes its own size again, under the pointer.
      const { width: freeWidth, height: freeHeight } = freeRect(state, app, area);
      const grip = (current.startX - current.from.x) / current.from.width;
      current.from = { x: current.startX - grip * freeWidth, y: current.from.y, width: freeWidth, height: freeHeight };
    }
    current.moved = true;
    write(keepReachable({ ...current.from, x: current.from.x + dx, y: current.from.y + dy }, area));
    current.snap = snapAt(event.clientX, event.clientY, area);
    if (snapPreview.get() !== current.snap) snapPreview.set(current.snap);
  }

  function end() {
    const current = gesture.current;
    gesture.current = null;
    holdFrames(false);
    if (snapPreview.get()) snapPreview.set(null);
    if (!current?.moved) return;
    if (current.snap) {
      settle(snapRect(current.snap, area), allowed);
      setMode(id, current.snap);
    } else {
      placeWindow(id, read());
    }
  }

  function cancel() {
    gesture.current = null;
    holdFrames(false);
    if (snapPreview.get()) snapPreview.set(null);
    settle(target, allowed);
  }

  function onTitleKey(event: KeyboardEvent) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (step && !maximized) {
      event.preventDefault();
      const [dx, dy] = step.map((direction) => direction * NUDGE);
      placeWindow(id, event.shiftKey
        ? resizeRect(target, "se", dx, dy, app, area)
        : keepReachable({ ...target, x: target.x + dx, y: target.y + dy }, area));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleMaximized(id);
    }
  }

  const Zoom = maximized ? Minimize2 : Maximize2;
  const zoomLabel = maximized ? text.restore : text.maximize;

  return (
    <motion.section
      ref={section}
      id={`window-${id}`}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      inert={minimized || !present || inOverview}
      onPointerDownCapture={() => focusWindow(id)}
      onKeyDown={(event) => {
        // Escape never throws away something half typed.
        const typing = (event.target as Element).matches("textarea, input:not([type=radio], [type=checkbox], [type=range])") &&
          !!(event.target as HTMLInputElement).value;
        if (event.key === "Escape" && !event.defaultPrevented && !typing) leave(closeWindow);
      }}
      className="pointer-events-auto absolute top-0 left-0 outline-none"
      style={{ x, y, width, height, zIndex: order }}
    >
      <div ref={frame} className="size-full origin-center" style={minimized ? { pointerEvents: "none" } : undefined}>
        <div ref={panel} className={cn("window", "dark" in app && "always-dark")} data-active={active}>
          <div
            className="window-bar touch-none select-none"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={cancel}
            onDoubleClick={(event) => {
              if (!(event.target as Element).closest("[data-controls]")) toggleMaximized(id);
            }}
          >
            <div data-controls className="window-controls">
              <button type="button" aria-label={`${close} ${label}`} title={close} data-control="close" onClick={() => leave(closeWindow)}>
                <X size={9} strokeWidth={3.5} aria-hidden="true" />
              </button>
              <button type="button" aria-label={`${text.minimize} ${label}`} title={text.minimize} data-control="minimize" onClick={() => leave(minimizeWindow)}>
                <Minus size={9} strokeWidth={3.5} aria-hidden="true" />
              </button>
              <button type="button" aria-label={`${zoomLabel} ${label}`} title={zoomLabel} data-control="maximize" onClick={() => toggleMaximized(id)}>
                <Zoom size={8} strokeWidth={3.5} aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              aria-describedby={hintId}
              onKeyDown={onTitleKey}
              className="window-title flex h-full min-w-0 grow cursor-grab items-center gap-2 px-2 text-left active:cursor-grabbing"
            >
              <AppIcon id={id} className="size-4.5 shrink-0" />
              <span id={titleId} className="truncate font-display text-sm font-semibold">{label}</span>
              {detail && <span className="text-meta truncate text-muted-foreground">/ {detail}</span>}
            </button>
            <span id={hintId} hidden>
              {text.hint}
            </span>
          </div>
          <div ref={body} className="@container min-h-0 grow overflow-y-auto overscroll-contain">{children}</div>
        </div>
        {!maximized && edges.map((edge) => (
          <div
            key={edge}
            aria-hidden="true"
            data-edge={edge}
            className="window-edge"
            onPointerDown={(event) => start(event, edge)}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={cancel}
          />
        ))}
      </div>
    </motion.section>
  );
}
