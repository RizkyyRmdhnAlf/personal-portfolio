"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { useLanguage, useText } from "@/components/providers/language-provider";
import { getApp } from "@/data/apps";
import { timesOfDay, wallpapers } from "@/lib/preference-options";
import { setPreferences, usePreferences } from "@/lib/preferences";
import { useDesk, useLaunch } from "../launch";
import { useArea } from "../use-area";
import { MenuList, moveInMenu } from "../menu-list";
import { startScreensaver } from "../screensaver";
import type { MenuItem } from "../use-menus";
import { focusedWindow, useWindows } from "../window-store";
import { arranging, startArranging, tidyWidgets } from "./widget-actions";

function ArrangeBar() {
  const { desk: text, done } = useText();
  const covered = !!focusedWindow(useWindows());

  // A window opened in the meantime covers the widgets, so arranging ends.
  useEffect(() => {
    if (covered) arranging.set(false);
  }, [covered]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    document.querySelector<HTMLElement>(".widget-handle")?.focus({ preventScroll: true });
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) arranging.set(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      // The handles are gone, so focus goes back to where arranging was started.
      if (document.activeElement === document.body) opener?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div role="region" aria-label={text.arrange} className="arrange-bar on-scene">
      <p className="desk-narrow:sr-only">{text.arranging}</p>
      <button type="button" onClick={tidyWidgets} className="site-link h-6 cursor-pointer px-1 font-medium underline decoration-muted-foreground underline-offset-4">{text.tidy}</button>
      <button type="button" onClick={() => arranging.set(false)} className="h-6 cursor-pointer rounded-md bg-accent px-3 font-medium text-background hover:bg-accent-hover">{done}</button>
    </div>
  );
}

// The empty desktop and its right-click menu. Links and the notes keep the browser's own menu.
export function DesktopSurface({ children }: { children: ReactNode }) {
  const language = useLanguage();
  const ui = useText();
  const text = ui.desk;
  const desk = useDesk();
  const launch = useLaunch();
  const router = useRouter();
  const editing = arranging.useValue() && desk;
  const { wallpaper, timeOfDay } = usePreferences();
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Once the size is known, the widgets render in their saved positions and can be shown.
  // See preferencesScript.
  const { width } = useArea();
  useLayoutEffect(() => {
    if (width) delete document.documentElement.dataset.widgets;
  }, [width]);

  useEffect(() => () => arranging.set(false), [desk]);

  function openMenu(event: MouseEvent) {
    if (!desk || (event.target as Element).closest("a, textarea, .menu")) return;
    event.preventDefault();
    opener.current = document.activeElement as HTMLElement | null;
    flushSync(() => setMenu({ x: event.clientX, y: event.clientY }));
    const node = list.current;
    if (!node) return;
    node.style.left = `${Math.min(event.clientX, innerWidth - node.offsetWidth - 8)}px`;
    node.style.top = `${Math.min(event.clientY, innerHeight - node.offsetHeight - 8)}px`;
    node.focus();
  }

  function close() {
    setMenu(null);
    opener.current?.focus({ preventScroll: true });
  }

  const groups: MenuItem[][] = [
    [
      { label: text.tidy, run: tidyWidgets },
      editing ? { label: text.finish, run: () => arranging.set(false) } : { label: text.arrange, run: startArranging },
    ],
    wallpapers.map(({ value, label }) => ({
      label: ui.background(label[language]), checked: wallpaper === value, run: () => setPreferences({ wallpaper: value }),
    })),
    timesOfDay.map(({ value, label }) => ({
      label: ui.timeOfDay(label[language]), checked: timeOfDay === value, run: () => setPreferences({ timeOfDay: value }),
    })),
    [
      { label: text.startSaver, run: startScreensaver },
      { label: ui.summary, run: () => router.push("/ringkasan") },
      { label: getApp("settings").label[language], run: () => launch("/settings") },
    ],
  ];

  return (
    <main
      id="main"
      tabIndex={-1}
      onContextMenu={openMenu}
      className="grow px-(--gutter) py-5 desk:fixed desk:inset-x-0 desk:top-(--bar) desk:bottom-(--dock-space) desk:overflow-clip desk:[overflow-clip-margin:var(--dock-space)] desk:p-0"
    >
      {children}
      {editing && createPortal(<ArrangeBar />, document.body)}
      {menu && desk && createPortal(
        <div
          role="region"
          aria-label={text.menu}
          className="context-menu"
          onContextMenu={(event) => event.preventDefault()}
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setMenu(null); }}
          onKeyDown={(event) => {
            if (event.key === "Escape" || event.key === "Tab") {
              event.preventDefault();
              event.stopPropagation();
              close();
            } else moveInMenu(event);
          }}
        >
          <MenuList ref={list} label={text.icons} groups={groups} onChoose={(item) => { close(); item.run(); }} style={{ left: menu.x, top: menu.y }} />
        </div>,
        document.body,
      )}
    </main>
  );
}
