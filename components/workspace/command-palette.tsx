"use client";

import { AppWindow, ArrowUpRight, Copy, FileText, Keyboard, LayoutGrid, Minus, MousePointer2, MoonStar, Palette, Search, Sparkles, Wallpaper, X, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { apps } from "@/data/apps";
import { profile } from "@/data/profile";
import { accents, wallpapers } from "@/lib/preference-options";
import { setPreferences, usePreferences } from "@/lib/preferences";
import { copyText } from "@/lib/notice";
import { createStore } from "@/lib/store";
import { AppIcon } from "./app-icon";
import { startArranging, tidyWidgets } from "./desk/widget-actions";
import { useDesk, useLaunch } from "./launch";
import { openShortcuts } from "./shortcuts-dialog";
import { useThemeSwitch } from "./use-theme-switch";
import { closeAll, focusedWindow, minimizeAll, toggleOverview, useWindows } from "./window-store";

const visible = createStore(false);
export const openPalette = () => visible.set(true);

type Item = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords?: string;
  icon: ReactNode;
  // Shown only once something is typed, to keep the first view short.
  searchOnly?: boolean;
  run: () => void;
};

export type PaletteProject = { slug: string; title: string; category: string; keywords: string };

const glyph = (Icon: LucideIcon) => <Icon size={16} aria-hidden="true" className="text-muted-foreground" />;

function useItems(projects: readonly PaletteProject[]): Item[] {
  const launch = useLaunch();
  const router = useRouter();
  const desk = useDesk();
  const windows = useWindows();
  const { cursor, motion } = usePreferences();
  const { change, toggle } = useThemeSwitch();

  return [
    ...apps.map(({ id, label, href, summary }): Item => ({
      id: `app-${id}`, group: "Applications", label, hint: summary, keywords: "open app launch",
      icon: <AppIcon id={id} className="size-6" />, run: () => launch(href),
    })),
    ...projects.map(({ slug, title, category, keywords }): Item => ({
      id: `project-${slug}`, group: "Projects", label: title, hint: category, keywords: `${keywords} case study`,
      icon: <AppIcon id="projects" className="size-6" />, run: () => launch(`/projects/${slug}`),
    })),
    { id: "theme", group: "Actions", label: "Switch between light and dark", keywords: "theme mode toggle", icon: glyph(MoonStar), run: toggle },
    ...(profile.githubUrl ? [{
      id: "github", group: "Actions", label: "Open my GitHub profile", keywords: "code repositories", icon: glyph(ArrowUpRight),
      run: () => window.open(profile.githubUrl, "_blank", "noopener"),
    }] : []),
    { id: "copy", group: "Actions", label: "Copy a link to this view", keywords: "share url address", icon: glyph(Copy),
      run: () => void copyText(location.href, "Link copied") },
    { id: "shortcuts", group: "Actions", label: "Keyboard shortcuts", keywords: "help keys", icon: glyph(Keyboard), run: openShortcuts },
    { id: "ringkasan", group: "Pages", label: "Ringkasan", hint: "Everything on one page", keywords: "summary overview print",
      icon: glyph(FileText), run: () => router.push("/ringkasan") },
    ...(desk ? [
      { id: "arrange", group: "Actions", label: "Arrange widgets", keywords: "move drag layout desktop geser", icon: glyph(LayoutGrid), run: startArranging },
      { id: "tidy", group: "Actions", label: "Rapikan widget", keywords: "tidy reset layout widgets", icon: glyph(LayoutGrid), run: tidyWidgets },
    ] : []),
    ...(desk && focusedWindow(windows) ? [
      { id: "mission", group: "Actions", label: "Mission Control", hint: "F3", keywords: "overview all windows expose", icon: glyph(AppWindow), run: toggleOverview },
    ] : []),
    ...(desk && windows.length ? [
      { id: "show-desk", group: "Actions", label: "Minimize all windows", keywords: "show desk hide", icon: glyph(Minus), run: minimizeAll },
      { id: "close-all", group: "Actions", label: "Close all windows", keywords: "quit exit", icon: glyph(X), run: closeAll },
    ] : []),
    ...(["light", "dark", "system"] as const).map((theme): Item => ({
      id: `theme-${theme}`, group: "Settings", label: `Theme: ${theme}`, keywords: "appearance mode", searchOnly: true,
      icon: glyph(MoonStar), run: () => change(theme),
    })),
    ...accents.map(({ value, label }): Item => ({
      id: `accent-${value}`, group: "Settings", label: `Accent: ${label.toLowerCase()}`, keywords: "color colour appearance", searchOnly: true,
      icon: glyph(Palette), run: () => setPreferences({ accent: value }),
    })),
    ...wallpapers.map(({ value, label }): Item => ({
      id: `wallpaper-${value}`, group: "Settings", label: `Background: ${label.toLowerCase()}`, keywords: "wallpaper appearance", searchOnly: true,
      icon: glyph(Wallpaper), run: () => setPreferences({ wallpaper: value }),
    })),
    { id: "cursor", group: "Settings", label: cursor === "on" ? "Turn off cursor effects" : "Turn on cursor effects", keywords: "pointer spotlight follower", searchOnly: true,
      icon: glyph(MousePointer2), run: () => setPreferences({ cursor: cursor === "on" ? "off" : "on" }) },
    { id: "motion", group: "Settings", label: motion === "reduce" ? "Follow the system motion setting" : "Reduce motion", keywords: "animation accessibility", searchOnly: true,
      icon: glyph(Sparkles), run: () => setPreferences({ motion: motion === "reduce" ? "system" : "reduce" }) },
    ...apps.filter(({ id }) => id !== "home").map(({ id, label, href }): Item => ({
      id: `page-${id}`, group: "Pages", label: `${label} as a page`, hint: href, keywords: "full screen route", searchOnly: true,
      icon: glyph(ArrowUpRight), run: () => router.push(href),
    })),
  ];
}

function search(items: Item[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return items.filter(({ searchOnly }) => !searchOnly);
  return items
    .filter(({ label, hint, group, keywords }) => {
      const text = `${label} ${hint ?? ""} ${group} ${keywords ?? ""}`.toLowerCase();
      return words.every((word) => text.includes(word));
    })
    // Labels that start with the query come first; groups keep their order otherwise.
    .sort((a, b) => Number(b.label.toLowerCase().startsWith(words[0])) - Number(a.label.toLowerCase().startsWith(words[0])));
}

function Panel({ projects, close }: { projects: readonly PaletteProject[]; close: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const list = useRef<HTMLDivElement>(null);
  const results = search(useItems(projects), query);
  const groups = [...new Set(results.map(({ group }) => group))]
    .map((name) => ({ name, items: results.filter(({ group }) => group === name) }));
  const ordered = groups.flatMap(({ items }) => items);
  const current = ordered[Math.min(active, ordered.length - 1)];

  useEffect(() => {
    list.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
  }, [current?.id]);

  function run(item: Item) {
    close();
    item.run();
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = ordered.length - 1;
    const next = {
      ArrowDown: active >= last ? 0 : active + 1,
      ArrowUp: active <= 0 ? last : active - 1,
      Home: query ? undefined : 0,
      End: query ? undefined : last,
    }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      setActive(next);
    } else if (event.key === "Enter" && current && !event.nativeEvent.isComposing) {
      event.preventDefault();
      run(current);
    }
  }

  return (
    <div className="flex max-h-[inherit] flex-col">
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search size={17} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <input
          autoFocus
          role="combobox"
          aria-label="Search apps, projects, actions, and settings"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={current && `${listId}-${current.id}`}
          autoComplete="off"
          spellCheck={false}
          placeholder="Search or run a command"
          value={query}
          onChange={(event) => { setQuery(event.target.value); setActive(0); }}
          onKeyDown={onKeyDown}
          className="h-14 min-w-0 grow bg-transparent outline-none placeholder:text-muted-foreground"
        />
        <button type="button" onClick={close} className="site-link text-meta min-h-11 cursor-pointer px-1 text-muted-foreground">
          Esc<span className="sr-only"> to close</span>
        </button>
      </div>
      <div ref={list} id={listId} role="listbox" aria-label="Results" className="min-h-0 grow overflow-y-auto overscroll-contain p-2">
        {groups.map(({ name, items }) => (
          <div key={name} role="group" aria-labelledby={`${listId}-${name}`} className="pb-2">
            <p id={`${listId}-${name}`} className="text-meta px-2.5 pt-2 pb-1 text-muted-foreground">{name}</p>
            {items.map((item) => (
              <div
                key={item.id}
                id={`${listId}-${item.id}`}
                role="option"
                aria-selected={item.id === current?.id}
                data-current={item.id === current?.id}
                onClick={() => run(item)}
                onPointerMove={() => setActive(ordered.indexOf(item))}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2.5 data-[current=true]:bg-surface"
              >
                <span className="grid w-6 shrink-0 place-items-center">{item.icon}</span>
                <span className="shrink-0 text-sm font-medium">{item.label}</span>
                {item.hint && <span className="ml-auto min-w-0 truncate text-sm text-muted-foreground">{item.hint}</span>}
              </div>
            ))}
          </div>
        ))}
        {!ordered.length && <p className="px-3 py-8 text-center text-sm text-muted-foreground">Nothing matches “{query}”.</p>}
      </div>
      <p role="status" className="sr-only">{ordered.length} {ordered.length === 1 ? "result" : "results"}</p>
    </div>
  );
}

export function CommandPalette({ projects }: { projects: readonly PaletteProject[] }) {
  const open = visible.useValue();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        visible.set(!visible.get());
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  // The native dialog traps focus, closes on Escape, and returns focus to where it was.
  return (
    <dialog
      ref={dialog}
      aria-label="Command palette"
      className="palette"
      onClose={() => visible.set(false)}
      onClick={(event) => { if (event.target === event.currentTarget) visible.set(false); }}
    >
      {open && <Panel projects={projects} close={() => { dialog.current?.close(); }} />}
    </dialog>
  );
}
