"use client";

import { LayoutGrid } from "lucide-react";
import { motion, motionValue, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { dockSpring, motionAllowed, usePointerMotion } from "@/components/motion/settings";
import { useLanguage, useText } from "@/components/providers/language-provider";
import { apps, currentState, getApp, type App } from "@/data/apps";
import { cn } from "@/lib/utils";
import { AppIcon } from "./app-icon";
import { openPalette } from "./command-palette";
import { useDesk, useLaunch, useRoomForWindows } from "./launch";
import { usePath } from "./use-path";
import { focusedWindow, launched, openWindow, useWindows } from "./window-store";

// Pixels from an icon's center where magnification ends, and the largest scale.
const REACH = 130;
const GROWTH = 0.42;

type Lift = { scale: MotionValue<number>; x: MotionValue<number> };

function DockItem({ app, lift, magnify }: { app: App; lift: Lift; magnify: boolean }) {
  const pathname = usePath();
  const language = useLanguage();
  const { dock: text } = useText();
  const desk = useDesk();
  const room = useRoomForWindows();
  const launch = useLaunch();
  const windows = useWindows();
  const scale = useSpring(lift.scale, dockSpring);
  const x = useSpring(lift.x, dockSpring);

  const top = desk ? focusedWindow(windows) : undefined;
  const open = desk && windows.some(({ id }) => id === app.id);
  const active = desk ? (app.id === "home" ? !top : top?.id === app.id) : !!currentState(app.href, pathname);

  // One bounce when the app opens a new window.
  const icon = useRef<HTMLSpanElement>(null);
  const bounce = launched.useValue() === app.id;
  useEffect(() => {
    if (!bounce) return;
    launched.set(null);
    if (!motionAllowed()) return;
    icon.current?.animate(
      { translate: ["0 0", "0 -16px", "0 0", "0 -5px", "0 0"], offset: [0, 0.32, 0.64, 0.82, 1], easing: ["ease-out", "ease-in", "ease-out", "ease-in"] },
      { duration: 620 },
    );
  }, [bounce]);

  function onClick(event: MouseEvent) {
    if (!room || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    launch(app.href, true);
    // The front window doesn't change state, so it has to be given focus here.
    if (active) document.getElementById(`window-${app.id}`)?.focus({ preventScroll: true });
  }

  return (
    <li className={cn("min-w-0", !app.mobileDock && "hidden md:block")}>
      <motion.div style={magnify ? { x } : undefined}>
        <Link
          href={app.href}
          data-page
          data-dock={app.id}
          data-open={open || undefined}
          data-active={active || undefined}
          aria-current={desk ? undefined : currentState(app.href, pathname)}
          onClick={onClick}
          className="dock-link min-h-14 gap-1 rounded-lg pb-2 md:min-h-0"
        >
          <motion.span style={magnify ? { scale } : undefined} className="block origin-bottom">
            <span ref={icon} className="block"><AppIcon id={app.id} className="size-8 md:size-(--dock-icon)" /></span>
          </motion.span>
          <span className="dock-tip">{app.label[language]}</span>
          {open && <span className="sr-only">{" "}{active ? text.openInFront : text.open}</span>}
          <span aria-hidden="true" className="dock-mark" />
        </Link>
      </motion.div>
    </li>
  );
}

// Minimized windows, to the right of the apps.
function MinimizedWindows({ shift }: { shift: MotionValue<number> | undefined }) {
  const language = useLanguage();
  const { dock: text } = useText();
  const desk = useDesk();
  const windows = useWindows();
  const minimized = desk ? windows.filter((window) => window.minimized).sort((a, b) => a.opened - b.opened) : [];
  if (!minimized.length) return null;

  return (
    <motion.ul aria-label={text.minimizedWindows} style={shift && { x: shift }} className="relative ml-2.5 flex gap-1.5 border-l border-border pl-2.5">
      {minimized.map(({ id, detail }) => {
        const label = getApp(id).label[language];
        return (
          <li key={id}>
            <button type="button" data-minimized={id} onClick={() => openWindow(id)} className="dock-link gap-1 rounded-lg pb-2">
              <span className="mini-window"><AppIcon id={id} className="size-6" /></span>
              <span className="dock-tip"><span className="sr-only">{text.restore} </span>{label}{detail && ` / ${detail}`}</span>
            </button>
          </li>
        );
      })}
    </motion.ul>
  );
}

export function Dock() {
  const magnify = usePointerMotion();
  const pathname = usePath();
  const { dock: text } = useText();
  const desk = useDesk();
  const windows = useWindows();
  const shown = apps.filter((app) => !("dock" in app) || pathname === app.href || (desk && windows.some(({ id }) => id === app.id)));
  const list = useRef<HTMLUListElement>(null);
  const [lifts] = useState<Lift[]>(() => apps.map(() => ({ scale: motionValue(1), x: motionValue(0) })));
  // The dock's own surface stretches by as much as the icons grew.
  const extra = useMotionValue(0);
  const grown = useSpring(extra, dockSpring);
  const stretch = useTransform(grown, (value) => -value / 2);
  const shift = useTransform(grown, (value) => value / 2);

  function rest() {
    lifts.forEach(({ scale, x }) => { scale.set(1); x.set(0); });
    extra.set(0);
  }

  // Icons near the pointer grow and push the others aside. Transforms only, so nothing reflows.
  function follow(clientX: number) {
    const items = Array.from(list.current?.children ?? []).slice(0, shown.length) as HTMLElement[];
    const tile = items[0]?.offsetWidth ?? 0;
    const left = list.current?.getBoundingClientRect().left ?? 0;
    const growth = items.map((item) => {
      const distance = Math.abs(clientX - left - item.offsetLeft - item.offsetWidth / 2);
      return GROWTH * Math.cos((Math.min(distance / REACH, 1) * Math.PI) / 2) ** 2;
    });
    const total = growth.reduce((sum, value) => sum + value, 0);
    extra.set(total * tile);
    let before = 0;
    growth.forEach((value, index) => {
      lifts[index].scale.set(1 + value);
      lifts[index].x.set((before + value / 2 - total / 2) * tile);
      before += value;
    });
  }

  return (
    <nav aria-label="Dock" className="dock on-scene md:flex">
      <motion.div aria-hidden="true" className="dock-base" style={magnify ? { left: stretch, right: stretch } : undefined} />
      <ul
        ref={list}
        className="relative grid grid-cols-5 md:flex md:gap-1.5"
        onPointerMove={(event) => {
          if (magnify && event.pointerType === "mouse") follow(event.clientX);
        }}
        onPointerLeave={rest}
        onPointerCancel={rest}
      >
        {shown.map((app, index) => (
          <DockItem key={app.id} app={app} lift={lifts[index]} magnify={magnify} />
        ))}
        <li className="md:hidden">
          <button type="button" className="dock-link min-h-14 w-full gap-1 pb-2" aria-haspopup="dialog" onClick={openPalette}>
            <span className="grid size-8 place-items-center rounded-lg bg-surface text-foreground">
              <LayoutGrid size={17} aria-hidden="true" />
            </span>
            <span className="dock-tip">{text.more}</span>
          </button>
        </li>
      </ul>
      <MinimizedWindows shift={magnify ? shift : undefined} />
    </nav>
  );
}
