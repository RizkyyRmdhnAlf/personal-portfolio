"use client";

import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useLanguage, useText } from "@/components/providers/language-provider";
import { getApp, resolveApp, windowApps, type WindowId } from "@/data/apps";
import { notify } from "@/lib/notice";
import { pageTitle, siteTitle } from "@/lib/site";
import { useDesk } from "./launch";
import { MissionControl } from "./mission-control";
import { useArea } from "./use-area";
import { Window } from "./window";
import { currentRect, overviewRects, snapRect } from "./window-geometry";
import { closeWindow, focusedWindow, getWindows, minimizeAll, openWindow, overview, snapPreview, syncAddress, toggleOverview, useWindows, type Rect } from "./window-store";

const rectStyle = ({ x, y, width, height }: Rect) => ({ left: x, top: y, width, height });

const requested = () => {
  const open = new URLSearchParams(location.search).get("open");
  return open ? resolveApp(`/${open}`) : undefined;
};

// Renders the open windows above the desk. `content` is server-rendered once with the page.
export function WindowLayer({ content }: { content: Record<WindowId, ReactNode> }) {
  const language = useLanguage();
  const { window: text } = useText();
  const desk = useDesk();
  const router = useRouter();
  const windows = useWindows();
  const area = useArea();
  const preview = snapPreview.useValue();
  const inOverview = overview.useValue();
  const top = focusedWindow(windows);
  const title = top && getApp(top.id).label[language];

  // Restore the window named in the address, or name the one that is already open.
  useEffect(() => {
    if (!area.width) return;
    const app = requested();
    if (!desk) {
      if (app) router.replace(app.detail ? `/projects/${app.detail}` : `/${app.id}`);
    } else if (app) {
      openWindow(app.id, app.detail, false);
    } else {
      syncAddress();
    }
  }, [area.width, desk, router]);

  // Back undoes the last step: it returns to the window named in the earlier address and
  // closes the one that was opened after it.
  useEffect(() => {
    if (!desk) return;
    function onPopState() {
      if (location.pathname !== "/") return;
      const app = requested();
      const current = focusedWindow(getWindows());
      if (current && current.id !== app?.id) closeWindow(current.id, false);
      if (app) openWindow(app.id, app.detail, false);
      else if (focusedWindow(getWindows())) minimizeAll();
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [desk]);

  useEffect(() => {
    if (desk) document.title = title ? pageTitle(title) : siteTitle(language);
  }, [desk, language, title]);

  // F3 opens and closes Mission Control, unless a dialog is in the way.
  useEffect(() => {
    if (!desk) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "F3" || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      if (focusedWindow(getWindows())) toggleOverview();
      else notify(text.noneOpen);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      overview.set(false);
    };
  }, [desk, text]);

  if (!desk || !area.width) return null;

  const ordered = [...windows].sort((a, b) => a.opened - b.opened);
  const visible = inOverview ? ordered.filter(({ minimized }) => !minimized) : [];
  const places = overviewRects(visible.flatMap((state) => {
    const app = windowApps.find(({ id }) => id === state.id);
    return app ? [currentRect(state, app, area)] : [];
  }), area);
  const spots = Object.fromEntries(visible.map(({ id }, index) => [id, places[index]]));

  return (
    <div className="window-layer pointer-events-none fixed inset-0 z-100 overflow-clip">
      {/* Just below the window being dragged, which is always the front one. */}
      {preview && <div aria-hidden="true" className="snap-preview" style={{ ...rectStyle(snapRect(preview, area)), zIndex: windows.length }} />}
      {inOverview && <div aria-hidden="true" className="mission-backdrop" />}
      <AnimatePresence>
        {ordered.map((state) => {
          const app = windowApps.find(({ id }) => id === state.id);
          return app && (
            <Window
              key={state.id}
              state={state}
              app={app}
              order={windows.indexOf(state) + 1}
              active={top?.id === state.id}
              area={area}
              spot={spots[state.id]}
            >
              {content[state.id]}
            </Window>
          );
        })}
      </AnimatePresence>
      {visible.length > 0 && <MissionControl windows={visible} spots={spots} front={top?.id} />}
    </div>
  );
}
