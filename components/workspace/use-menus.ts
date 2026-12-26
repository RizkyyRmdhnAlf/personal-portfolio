"use client";

import { useRouter } from "next/navigation";
import { useLanguage, useText } from "@/components/providers/language-provider";
import { getApp, resolveApp, windowApps } from "@/data/apps";
import { profile } from "@/data/profile";
import { viewStore } from "@/lib/explorer-view";
import { copyText } from "@/lib/notice";
import { notes } from "@/lib/notes";
import { themes, wallpapers } from "@/lib/preference-options";
import { setPreferences, usePreferences } from "@/lib/preferences";
import { printPage } from "@/lib/print";
import { openPalette } from "./command-palette";
import { useDesk, useLaunch } from "./launch";
import { startArranging, tidyWidgets } from "./desk/widget-actions";
import { openShortcuts } from "./shortcuts-dialog";
import { usePath } from "./use-path";
import { useThemeSwitch } from "./use-theme-switch";
import { closeAll, closeWindow, focusedWindow, minimizeAll, minimizeWindow, setMode, toggleMaximized, toggleOverview, useWindows, windowUrl } from "./window-store";

// `checked` makes the item one choice of a set. `hint` is a shortcut or a state.
export type MenuItem = { label: string; run: () => void; checked?: boolean; hint?: string };
// Items in separate groups are divided by a line.
export type Menu = { name: string; groups: MenuItem[][] };

const SUMMARY = "/ringkasan";

// The app in front: the focused window on the desktop, otherwise the page itself. The empty
// desk has no label.
export function useActiveApp() {
  const pathname = usePath();
  const language = useLanguage();
  const { summary } = useText();
  const top = focusedWindow(useWindows());
  const desk = useDesk();
  const shown = desk ? top : resolveApp(pathname);
  const label = pathname === SUMMARY ? summary : shown ? getApp(shown.id).label[language] : undefined;
  return { label, shown, window: desk ? top : undefined, desk, pathname };
}

// Every item does something in the current context; what doesn't apply is left out.
export function useMenus(): Menu[] {
  const { shown, window: top, desk, pathname } = useActiveApp();
  const language = useLanguage();
  const ui = useText();
  const text = ui.menus;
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
  const back = go(text.backToDesktop, "/");
  const print: MenuItem = { label: text.print, run: () => window.print() };
  const summary = pathname === SUMMARY ? [] : [go(ui.summary, SUMMARY)];

  let file: MenuItem[][];
  if (top) {
    const page = go(text.openAsPage, `/${target}`);
    file = [top.id === "resume" ? [page, { label: text.print, run: () => printPage("/resume") }] : [page], [{ label: text.closeWindow, run: () => closeWindow(top.id) }]];
  } else if (desk) {
    file = [[open(text.open(getApp("projects").label[language]), "/projects"), open(text.open("CV"), "/resume"), go(text.open(ui.summary), SUMMARY)]];
  } else if (shown) {
    file = [[go(text.openAsWindow, windowUrl(shown.id, shown.detail)), print], [back]];
  } else {
    file = pathname === SUMMARY ? [[print], [back]] : [[back]];
  }

  return [
    { name: text.file, groups: file },
    {
      name: text.edit,
      groups: [
        [{ label: text.find, hint: "Ctrl K", run: openPalette }],
        [
          { label: ui.copyLink, run: () => void copyText(location.href, ui.linkCopied) },
          ...(note.trim() ? [{ label: text.copyNotes, run: () => void copyText(note, text.notesCopied) }] : []),
        ],
      ],
    },
    {
      name: text.view,
      groups: [
        ...(shown?.id === "projects" && !shown.detail ? [[
          { label: text.projectsAsGrid, checked: view === "grid", run: () => viewStore.set("grid") },
          { label: text.projectsAsList, checked: view === "list", run: () => viewStore.set("list") },
        ]] : []),
        themes.map((value) => ({
          label: { time: text.timeTheme, light: text.lightTheme, dark: text.darkTheme, system: text.systemTheme }[value],
          checked: theme === value,
          run: () => change(value),
        })),
        wallpapers.map(({ value, label }) => ({
          label: ui.background(label[language]), checked: wallpaper === value, run: () => setPreferences({ wallpaper: value }),
        })),
        ...(desk ? [[{ label: ui.desk.arrange, run: startArranging }, { label: ui.desk.tidy, run: tidyWidgets }]] : []),
        [open(ui.githubActivity, "/github"), open(getApp("music").label[language], "/music"), ...summary],
      ],
    },
    {
      name: text.window,
      groups: [
        ...(top ? [[
          { label: ui.window.minimize, run: () => minimizeWindow(top.id) },
          { label: top.mode === "maximized" ? text.restoreSize : ui.window.maximize, run: () => toggleMaximized(top.id) },
          ...(top.mode === "left" ? [] : [{ label: text.fillLeft, run: () => setMode(top.id, "left") }]),
          ...(top.mode === "right" ? [] : [{ label: text.fillRight, run: () => setMode(top.id, "right") }]),
        ]] : []),
        ...(desk && windows.length ? [[
          ...(top ? [{ label: "Mission Control", hint: "F3", run: toggleOverview }, { label: text.minimizeAll, run: minimizeAll }] : []),
          { label: text.closeAll, run: closeAll },
        ]] : []),
        windowApps.map(({ id, label, href }) => {
          const state = desk ? windows.find((window) => window.id === id) : undefined;
          return { ...open(label[language], href), hint: state && (state.minimized ? text.minimized : text.opened) };
        }),
      ],
    },
    {
      name: text.help,
      groups: [
        [{ label: ui.keyboardShortcuts, run: openShortcuts }, open("Terminal", "/terminal")],
        [
          open(text.about(profile.shortName), "/about"),
          open(getApp("contact").label[language], "/contact"),
          ...(profile.githubUrl ? [{ label: text.githubProfile, run: () => void window.open(profile.githubUrl, "_blank", "noopener") }] : []),
        ],
      ],
    },
  ];
}
