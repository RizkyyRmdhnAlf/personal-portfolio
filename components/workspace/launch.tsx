"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { mediaPreference } from "@/components/motion/settings";
import { resolveApp } from "@/data/apps";
import { usePath } from "./use-path";
import { getWindows, minimizeAll, openWindow, windowUrl } from "./window-store";

// Windows need room: the same condition as the `desk` variant in globals.css. Smaller screens use each app's own page.
export const useRoomForWindows = mediaPreference("(min-width: 64rem) and (min-height: 35.5rem)");

// True on the desk of a large screen, where links open windows.
export function useDesk() {
  const pathname = usePath();
  const room = useRoomForWindows();
  return pathname === "/" && room;
}

// Opens an app from anywhere: a window where there is room, its page elsewhere. From another
// page, the address brings up the desktop with that window open.
export function useLaunch() {
  const pathname = usePath();
  const room = useRoomForWindows();
  const router = useRouter();

  // `keepDetail` returns to what an open window was showing, such as a case study.
  return function launch(href: string, keepDetail = false) {
    const app = resolveApp(href);
    const desk = room && pathname === "/";
    if (desk && app) openWindow(app.id, keepDetail ? undefined : app.detail);
    else if (desk && href === "/") minimizeAll();
    else if (room && app) {
      const open = keepDetail ? getWindows().find(({ id }) => id === app.id) : undefined;
      router.push(windowUrl(app.id, open?.detail ?? app.detail));
    } else router.push(href);
  };
}

// Every link stays an ordinary link. On the desk, a plain click on one that belongs to an app
// opens that app's window instead. `data-page` opts a link out.
export function LinkRouter({ children }: { children: ReactNode }) {
  const desk = useDesk();
  const launch = useLaunch();

  function onClickCapture(event: MouseEvent) {
    if (!desk || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element).closest("a");
    const href = anchor?.getAttribute("href");
    if (!anchor || !href?.startsWith("/") || anchor.target || "page" in anchor.dataset) return;
    if (href !== "/" && !resolveApp(href)) return;
    event.preventDefault();
    launch(href);
  }

  return <div className="contents" onClickCapture={onClickCapture}>{children}</div>;
}
