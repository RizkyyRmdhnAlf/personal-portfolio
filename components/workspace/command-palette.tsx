"use client";

import { AppWindow, ArrowUpRight, Copy, FileText, Keyboard, Languages, LayoutGrid, Mail, Minus, MonitorPlay, MousePointer2, MoonStar, Palette, Search, Sparkles, SunMoon, Wallpaper, X, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { setLanguage, useLanguage, useText } from "@/components/providers/language-provider";
import { apps } from "@/data/apps";
import { profile } from "@/data/profile";
import { songs } from "@/data/songs";
import { languages, type Pair } from "@/lib/language";
import { accents, themes, timesOfDay, wallpapers } from "@/lib/preference-options";
import { setPreferences, usePreferences } from "@/lib/preferences";
import { copyText } from "@/lib/notice";
import { createStore } from "@/lib/store";
import { desktopText } from "@/lib/text/desktop";
import { cn } from "@/lib/utils";
import { AppIcon } from "./app-icon";
import { startArranging, tidyWidgets } from "./desk/widget-actions";
import { useDesk, useLaunch } from "./launch";
import { startScreensaver } from "./screensaver";
import { openShortcuts } from "./shortcuts-dialog";
import { usePlaySong } from "./use-play-song";
import { useThemeSwitch } from "./use-theme-switch";
import { closeAll, focusedWindow, minimizeAll, toggleOverview, useWindows } from "./window-store";

const visible = createStore(false);
export const openPalette = () => visible.set(true);

type Item = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  // Moves below the label where there is no room, instead of being cut off.
  wholeHint?: boolean;
  // Never shown. They hold words in both languages, so either one finds the item.
  keywords?: string;
  icon: ReactNode;
  // Shown only once something is typed, to keep the first view short.
  searchOnly?: boolean;
  run: () => void;
};

export type PaletteProject = { slug: string; title: string; category: string; keywords: string };

const glyph = (Icon: LucideIcon) => <Icon size={16} aria-hidden="true" className="text-muted-foreground" />;

const either = ({ en, id }: Pair) => `${en} ${id}`;

function useItems(projects: readonly PaletteProject[]): Item[] {
  const language = useLanguage();
  const ui = useText();
  const text = ui.palette;
  const launch = useLaunch();
  const playSong = usePlaySong();
  const router = useRouter();
  const desk = useDesk();
  const windows = useWindows();
  const { cursor, motion } = usePreferences();
  const { change, toggle } = useThemeSwitch();

  return [
    ...apps.map(({ id, label, href, summary }): Item => ({
      id: `app-${id}`, group: text.applications, label: label[language], hint: summary[language], keywords: `${either(label)} open app launch buka aplikasi`,
      icon: <AppIcon id={id} className="size-6" />, run: () => launch(href),
    })),
    ...projects.map(({ slug, title, category, keywords }): Item => ({
      id: `project-${slug}`, group: text.projects, label: title, hint: category, keywords: `${keywords} case study studi kasus`,
      icon: <AppIcon id="projects" className="size-6" />, run: () => launch(`/projects/${slug}`),
    })),
    ...songs.map(({ title, artist, youtubeId }, index): Item => ({
      id: `song-${youtubeId}`, group: text.songs, label: title, hint: artist, keywords: "music song play youtube musik lagu putar",
      icon: <AppIcon id="music" className="size-6" />, run: () => playSong(index),
    })),
    { id: "theme", group: text.actions, label: text.switchTheme, keywords: "theme mode toggle tema", icon: glyph(MoonStar), run: toggle },
    ...(profile.email ? [
      { id: "copy-email", group: text.actions, label: ui.contact.copy, hint: profile.email, wholeHint: true, keywords: "contact address kontak surel salin", icon: glyph(Copy),
        run: () => void copyText(profile.email!, ui.contact.copied) },
      { id: "send-email", group: text.actions, label: ui.contact.send, hint: profile.email, wholeHint: true, keywords: "contact mail kontak surel kirim", icon: glyph(Mail),
        run: () => { location.href = `mailto:${profile.email}`; } },
    ] : []),
    ...(profile.linkedinUrl ? [{
      id: "linkedin", group: text.actions, label: text.openLinkedIn, keywords: "contact kontak", icon: glyph(ArrowUpRight),
      run: () => window.open(profile.linkedinUrl, "_blank", "noopener"),
    }] : []),
    ...(profile.githubUrl ? [{
      id: "github", group: text.actions, label: text.openGitHub, keywords: "code repositories kode", icon: glyph(ArrowUpRight),
      run: () => window.open(profile.githubUrl, "_blank", "noopener"),
    }] : []),
    ...(profile.instagramUrl ? [{
      id: "instagram", group: text.actions, label: text.openInstagram, keywords: "contact kontak", icon: glyph(ArrowUpRight),
      run: () => window.open(profile.instagramUrl, "_blank", "noopener"),
    }] : []),
    { id: "copy", group: text.actions, label: text.copyView, keywords: "share url address bagikan alamat", icon: glyph(Copy),
      run: () => void copyText(location.href, ui.linkCopied) },
    { id: "shortcuts", group: text.actions, label: ui.keyboardShortcuts, keywords: "help keys bantuan tombol", icon: glyph(Keyboard), run: openShortcuts },
    { id: "ringkasan", group: text.pages, label: ui.summary, hint: text.onePage, keywords: `${desktopText.en.summary} ${desktopText.id.summary} overview print cetak`,
      icon: glyph(FileText), run: () => router.push("/ringkasan") },
    ...(desk ? [
      { id: "arrange", group: text.actions, label: ui.desk.arrange, keywords: "move drag layout desktop geser atur", icon: glyph(LayoutGrid), run: startArranging },
      { id: "tidy", group: text.actions, label: ui.desk.tidy, keywords: "tidy reset layout rapikan", icon: glyph(LayoutGrid), run: tidyWidgets },
      { id: "screensaver", group: text.actions, label: ui.desk.startSaver, keywords: "screensaver idle clock river mulai layar jam sungai", icon: glyph(MonitorPlay), run: startScreensaver },
    ] : []),
    ...(desk && focusedWindow(windows) ? [
      { id: "mission", group: text.actions, label: "Mission Control", hint: "F3", keywords: "overview all windows expose semua jendela", icon: glyph(AppWindow), run: toggleOverview },
    ] : []),
    ...(desk && windows.length ? [
      { id: "show-desk", group: text.actions, label: text.minimizeAll, keywords: "show desk hide sembunyikan", icon: glyph(Minus), run: minimizeAll },
      { id: "close-all", group: text.actions, label: text.closeAll, keywords: "quit exit keluar", icon: glyph(X), run: closeAll },
    ] : []),
    ...themes.map((theme): Item => ({
      id: `theme-${theme}`, group: text.settings, label: text.theme(ui.themes[theme].toLowerCase()), keywords: `appearance mode tema ${theme}`, searchOnly: true,
      icon: glyph(MoonStar), run: () => change(theme),
    })),
    ...languages.filter(({ value }) => value !== language).map(({ value, label }): Item => ({
      id: `language-${value}`, group: text.settings, label: `${ui.settings.language}: ${label}`, keywords: "language bahasa translate terjemahan english inggris indonesian",
      icon: glyph(Languages), run: () => setLanguage(value),
    })),
    ...accents.map(({ value, label }): Item => ({
      id: `accent-${value}`, group: text.settings, label: text.accent(label[language].toLowerCase()), keywords: `${either(label)} color colour appearance warna`, searchOnly: true,
      icon: glyph(Palette), run: () => setPreferences({ accent: value }),
    })),
    ...wallpapers.map(({ value, label }): Item => ({
      id: `wallpaper-${value}`, group: text.settings, label: text.background(label[language].toLowerCase()), keywords: `${either(label)} wallpaper appearance latar`, searchOnly: true,
      icon: glyph(Wallpaper), run: () => setPreferences({ wallpaper: value }),
    })),
    ...timesOfDay.map(({ value, label }): Item => ({
      id: `time-${value}`, group: text.settings, label: ui.timeOfDay(label[language].toLowerCase()), keywords: `${either(label)} background wallpaper sky sun moon latar langit matahari bulan`, searchOnly: true,
      icon: glyph(SunMoon), run: () => setPreferences({ timeOfDay: value }),
    })),
    { id: "cursor", group: text.settings, label: cursor === "on" ? text.cursorOff : text.cursorOn, keywords: "pointer spotlight follower kursor", searchOnly: true,
      icon: glyph(MousePointer2), run: () => setPreferences({ cursor: cursor === "on" ? "off" : "on" }) },
    { id: "motion", group: text.settings, label: motion === "reduce" ? text.systemMotion : ui.settings.motion, keywords: "animation accessibility animasi aksesibilitas", searchOnly: true,
      icon: glyph(Sparkles), run: () => setPreferences({ motion: motion === "reduce" ? "system" : "reduce" }) },
    ...apps.filter(({ id }) => id !== "home").map(({ id, label, href }): Item => ({
      id: `page-${id}`, group: text.pages, label: text.asPage(label[language]), hint: href, keywords: `${either(label)} full screen route halaman`, searchOnly: true,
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
  const { palette: text } = useText();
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
          aria-label={text.label}
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={current && `${listId}-${current.id}`}
          autoComplete="off"
          spellCheck={false}
          placeholder={text.placeholder}
          value={query}
          onChange={(event) => { setQuery(event.target.value); setActive(0); }}
          onKeyDown={onKeyDown}
          className="h-14 min-w-0 grow bg-transparent outline-none placeholder:text-muted-foreground"
        />
        <button type="button" onClick={close} className="site-link text-meta min-h-11 cursor-pointer px-1 text-muted-foreground">
          Esc<span className="sr-only"> {text.toClose}</span>
        </button>
      </div>
      <div ref={list} id={listId} role="listbox" aria-label={text.results} className="min-h-0 grow overflow-y-auto overscroll-contain p-2">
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
                <span className={cn("flex min-w-0 grow items-center gap-x-3 text-sm", item.wholeHint && "flex-wrap py-1")}>
                  <span className="shrink-0 font-medium">{item.label}</span>
                  {item.hint && <span className={cn("min-w-0 text-muted-foreground sm:ml-auto", !item.wholeHint && "ml-auto truncate")}>{item.hint}</span>}
                </span>
              </div>
            ))}
          </div>
        ))}
        {!ordered.length && <p className="px-3 py-8 text-center text-sm text-muted-foreground">{text.nothing(query)}</p>}
      </div>
      <p role="status" className="sr-only">{text.count(ordered.length)}</p>
    </div>
  );
}

export function CommandPalette({ projects }: { projects: readonly PaletteProject[] }) {
  const { palette: text } = useText();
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
      aria-label={text.title}
      className="palette"
      onClose={() => visible.set(false)}
      onClick={(event) => { if (event.target === event.currentTarget) visible.set(false); }}
    >
      {open && <Panel projects={projects} close={() => { dialog.current?.close(); }} />}
    </dialog>
  );
}
