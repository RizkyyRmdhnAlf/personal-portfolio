"use client";

import { ChevronLeft, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useLanguage, useText } from "@/components/providers/language-provider";
import { getApp } from "@/data/apps";
import { dateFormat, timeFormat } from "@/lib/format";
import { notice } from "@/lib/notice";
import { cn } from "@/lib/utils";
import { Mark } from "./app-icon";
import { openPalette } from "./command-palette";
import { menuItems, MenuList, moveInMenu } from "./menu-list";
import { useActiveApp, useMenus, type MenuItem } from "./use-menus";

// The WAI-ARIA menubar pattern: arrows move between menus and items, Escape closes, and moving
// the pointer along the bar switches between menus once one is open.
function Menus() {
  const { bar: text } = useText();
  const menus = useMenus();
  const [open, setOpen] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const bar = useRef<HTMLUListElement>(null);

  const button = (index: number) => bar.current?.children[index]?.querySelector<HTMLElement>(".menu-button");

  // The menu has to be mounted before it can take focus, and focus is what closes it later.
  function show(index: number, focus: "first" | "last" | "menu") {
    flushSync(() => {
      setOpen(index);
      setCurrent(index);
    });
    const menu = bar.current?.children[index]?.querySelector<HTMLElement>(".menu");
    (focus === "menu" ? menu : menuItems(menu).at(focus === "first" ? 0 : -1))?.focus();
  }

  function onButton(event: MouseEvent, index: number) {
    if (open === index) setOpen(null);
    else show(index, event.detail === 0 ? "first" : "menu");
  }

  function choose(item: MenuItem, index: number) {
    setOpen(null);
    button(index)?.focus();
    item.run();
  }

  function onKeyDown(event: KeyboardEvent) {
    const inMenu = open !== null && !!(event.target as Element).closest(".menu");
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step) {
      const next = (current + step + menus.length) % menus.length;
      event.preventDefault();
      if (open !== null) return show(next, "first");
      setCurrent(next);
      return button(next)?.focus();
    }
    if (event.key === "Tab") return setOpen(null);
    if (event.key === "Escape" && open !== null) {
      event.preventDefault();
      setOpen(null);
      return button(open)?.focus();
    }
    if (!inMenu) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        show(current, event.key === "ArrowDown" ? "first" : "last");
      }
      return;
    }

    moveInMenu(event);
  }

  function onBlur(event: FocusEvent) {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null);
  }

  return (
    <ul ref={bar} role="menubar" aria-label={text.menus} onKeyDown={onKeyDown} onBlur={onBlur} className="hidden items-center text-[0.8125rem] desk:flex">
      {menus.map(({ name, groups }, index) => (
        <li key={name} role="none" className="relative">
          <button
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={open === index}
            tabIndex={current === index ? 0 : -1}
            className="menu-button"
            onFocus={() => setCurrent(index)}
            onClick={(event) => onButton(event, index)}
            onPointerEnter={(event) => {
              if (open !== null && open !== index && event.pointerType === "mouse") show(index, "menu");
            }}
          >
            {name}
          </button>
          {open === index && <MenuList label={name} groups={groups} onChoose={(item) => choose(item, index)} />}
        </li>
      ))}
    </ul>
  );
}

function everySecond(update: () => void) {
  const timer = setInterval(update, 1000);
  return () => clearInterval(timer);
}

// The visitor's own date and time. Empty on the server, which can't know it.
function MenuClock() {
  const { bar: text } = useText();
  const language = useLanguage();
  const read = useMemo(() => {
    const date = dateFormat(language, { weekday: "short", day: "numeric", month: "short" });
    const time = timeFormat();
    return () => `${date.format(Date.now()).replace(",", "")} ${time.format(Date.now())}`;
  }, [language]);
  const now = useSyncExternalStore(everySecond, read, () => "");
  return <p title={text.localTime} className="hidden min-w-32 text-right text-[0.8125rem] whitespace-nowrap tabular-nums desk:block">{now}</p>;
}

function Notice() {
  const message = notice.useValue();
  return (
    <p role="status" className="fixed top-[calc(var(--bar)+0.5rem)] right-(--gutter)">
      {message && <span className="block rounded-lg bg-foreground px-3 py-2 text-sm font-medium text-background">{message}</span>}
    </p>
  );
}

export function MenuBar() {
  const language = useLanguage();
  const { bar: text, summary } = useText();
  const { label, pathname } = useActiveApp();
  const onSummary = pathname === "/ringkasan";
  // Phones have no window controls, so the bar has the way back.
  const back = pathname === "/" ? null : pathname.startsWith("/projects/") ? getApp("projects") : getApp("home");

  return (
    <header id="top" tabIndex={-1} className="menu-bar on-scene">
      <a
        href="#main"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        {text.skip}
      </a>
      <div className="flex h-full items-center justify-between gap-3 px-(--gutter) desk:px-3">
        <div className="flex min-w-0 items-center gap-1">
          {back && (
            <Link href={back.href} aria-label={text.back(back.label[language])} className="site-link -ml-3 grid size-11 shrink-0 place-items-center md:hidden">
              <ChevronLeft size={22} aria-hidden="true" />
            </Link>
          )}
          <Link href="/" aria-label={text.home} className={cn("site-link size-11 shrink-0 place-items-center max-lg:-ml-3 desk:size-8", back ? "hidden md:grid" : "grid")}>
            <Mark className="size-5 desk:size-4.5" />
          </Link>
          {label && <p className="truncate font-display text-[0.9375rem] font-bold tracking-[-0.02em] desk:pr-2 desk:text-[0.8125rem]">{label}</p>}
          <Menus />
        </div>
        <div className="flex items-center gap-1">
          <Link href={onSummary ? "/" : "/ringkasan"} className="site-link inline-flex min-h-11 items-center px-2 text-sm font-medium whitespace-nowrap desk:min-h-8 desk:text-[0.8125rem]">
            {onSummary ? "Desktop" : summary}
          </Link>
          {/* On phones the dock's last item opens the same search. */}
          <button
            type="button"
            aria-label={text.search}
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+K Meta+K"
            title={`${text.search} (Ctrl K)`}
            onClick={openPalette}
            className="site-link hidden size-11 cursor-pointer place-items-center md:grid desk:h-8 desk:w-9"
          >
            <Search size={16} aria-hidden="true" />
          </button>
          <LanguageToggle />
          <ThemeToggle />
          <MenuClock />
        </div>
      </div>
      <Notice />
    </header>
  );
}
