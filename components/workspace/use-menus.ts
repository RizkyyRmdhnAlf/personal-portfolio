"use client";

import { usePathname, useRouter } from "next/navigation";
import { getApp, resolveApp, windowApps } from "@/data/apps";
import { profile } from "@/data/profile";
import { viewStore } from "@/lib/explorer-view";
import { copyText } from "@/lib/notice";
import { notes } from "@/lib/notes";
import { wallpapers } from "@/lib/preference-options";
import { setPreferences, usePreferences } from "@/lib/preferences";
import { printPage } from "@/lib/print";
import { openPalette } from "./command-palette";
import { useDesk, useLaunch } from "./launch";
import { startArranging, tidyWidgets } from "./desk/widget-actions";
import { openShortcuts } from "./shortcuts-dialog";
import { useThemeSwitch } from "./use-theme-switch";
import { closeAll, closeWindow, focusedWindow, minimizeAll, minimizeWindow, setMode, toggleMaximized, toggleOverview, useWindows, windowUrl } from "./window-store";

// `checked` makes the item one choice of a set. `hint` is a shortcut or a state.
export type MenuItem = { label: string; run: () => void; checked?: boolean; hint?: string };
// Items in separate groups are divided by a line.
export type Menu = { name: string; groups: MenuItem[][] };

const SUMMARY = "/ringkasan";

// The app in front: the focused window on the desktop, otherwise the page itself.
export function useActiveApp() {
  const pathname = usePathname();
  const top = focusedWindow(useWindows());
  const desk = useDesk();
  const shown = desk ? top : resolveApp(pathname);
  const label = pathname === SUMMARY ? "Ringkasan" : (shown && getApp(shown.id)?.label) ?? "Rizky OS";
  return { label, shown, window: desk ? top : undefined, desk, pathname };
}

// Every item does something in the current context; what doesn't apply is left out.
export function useMenus(): Menu[] {
  const { shown, window: top, desk, pathname } = useActiveApp();
  const windows = useWindows();
  const launch = useLaunch();
  const router = useRouter();
  const { wallpaper } = usePreferences();
  const { theme, change } = useThemeSwitch();
  const view = viewStore.useValue();
  const note = notes.useValue();

  const target = shown && `${shown.id}${shown.detail ? `/${shown.detail}` : ""}`;
  const go = (label: string, href: string): MenuItem => ({ label, run: () => router.push(href) });
  const open = (label: string, href: string): MenuItem => ({ label, run: () => launch(href, true) });
  const back = go("Back to desktop", "/");
  const print: MenuItem = { label: "Print…", run: () => window.print() };
  const summary = pathname === SUMMARY ? [] : [go("Ringkasan", SUMMARY)];

  let file: MenuItem[][];
  if (top) {
    const page = go("Open as page", `/${target}`);
    file = [top.id === "resume" ? [page, { label: "Print…", run: () => printPage("/resume") }] : [page], [{ label: "Close window", run: () => closeWindow(top.id) }]];
  } else if (desk) {
    file = [[open("Open Projects", "/projects"), open("Open CV", "/resume"), go("Open Ringkasan", SUMMARY)]];
  } else if (shown) {
    file = [[go("Open as window", windowUrl(shown.id, shown.detail)), print], [back]];
  } else {
    file = pathname === SUMMARY ? [[print], [back]] : [[back]];
  }

  return [
    { name: "File", groups: file },
    {
      name: "Edit",
      groups: [
        [{ label: "Find…", hint: "Ctrl K", run: openPalette }],
        [
          { label: "Copy link", run: () => void copyText(location.href, "Link copied") },
          ...(note.trim() ? [{ label: "Copy quick notes", run: () => void copyText(note, "Quick notes copied") }] : []),
        ],
      ],
    },
    {
      name: "View",
      groups: [
        ...(shown?.id === "projects" && !shown.detail ? [[
          { label: "Projects as grid", checked: view === "grid", run: () => viewStore.set("grid") },
          { label: "Projects as list", checked: view === "list", run: () => viewStore.set("list") },
        ]] : []),
        (["light", "dark", "system"] as const).map((value) => ({
          label: { light: "Light theme", dark: "Dark theme", system: "Match system theme" }[value],
          checked: theme === value,
          run: () => change(value),
        })),
        wallpapers.map(({ value, label }) => ({
          label: `${label} background`, checked: wallpaper === value, run: () => setPreferences({ wallpaper: value }),
        })),
        ...(desk ? [[{ label: "Arrange widgets", run: startArranging }, { label: "Rapikan widget", run: tidyWidgets }]] : []),
        [open("GitHub activity", "/github"), ...summary],
      ],
    },
    {
      name: "Window",
      groups: [
        ...(top ? [[
          { label: "Minimize", run: () => minimizeWindow(top.id) },
          { label: top.mode === "maximized" ? "Restore size" : "Maximize", run: () => toggleMaximized(top.id) },
          ...(top.mode === "left" ? [] : [{ label: "Fill left half", run: () => setMode(top.id, "left") }]),
          ...(top.mode === "right" ? [] : [{ label: "Fill right half", run: () => setMode(top.id, "right") }]),
        ]] : []),
        ...(desk && windows.length ? [[
          ...(top ? [{ label: "Mission Control", hint: "F3", run: toggleOverview }, { label: "Minimize all", run: minimizeAll }] : []),
          { label: "Close all", run: closeAll },
        ]] : []),
        windowApps.map(({ id, label, href }) => {
          const state = desk ? windows.find((window) => window.id === id) : undefined;
          return { ...open(label, href), hint: state && (state.minimized ? "Minimized" : "Open") };
        }),
      ],
    },
    {
      name: "Help",
      groups: [
        [{ label: "Keyboard shortcuts", run: openShortcuts }, open("Terminal", "/terminal")],
        [
          open(`About ${profile.shortName}`, "/about"),
          open("Contact", "/contact"),
          ...(profile.githubUrl ? [{ label: "GitHub profile", run: () => void window.open(profile.githubUrl, "_blank", "noopener") }] : []),
        ],
      ],
    },
  ];
}
