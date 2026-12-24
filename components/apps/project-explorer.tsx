"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, LayoutGrid, List, Search, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { StaggerReveal } from "@/components/motion/reveal";
import { useText } from "@/components/providers/language-provider";
import { openWindow, useWindows } from "@/components/workspace/window-store";
import { viewStore, type View } from "@/lib/explorer-view";
import { cn } from "@/lib/utils";
import { inGroup, type ExplorerGroup, type ExplorerItem, type Selection } from "./project-groups";

type Props = { items: readonly ExplorerItem[]; groups: readonly ExplorerGroup[]; heading?: ReactNode };
const ANY = "";

function Filters({ items, groups, selected, onSelect }: Pick<Props, "items" | "groups"> & {
  selected: Selection;
  onSelect: (value: Selection) => void;
}) {
  const { explorer: text } = useText();
  return (
    // A row that scrolls sideways, edge to edge, until there is room for a sidebar. Relative, so
    // the hidden labels inside scroll with it.
    <div role="group" aria-label={text.filter} className="relative -mx-5 flex gap-x-1 overflow-x-auto px-5 py-1 [scrollbar-width:none] @2xl:-mx-8 @2xl:px-8 @4xl:mx-0 @4xl:flex-col @4xl:overflow-visible @4xl:p-0">
      {[{ value: "all" as const, label: text.allProjects, count: items.length }, ...groups].map(({ value, label, count }) => (
        <button
          key={value}
          type="button"
          aria-pressed={selected === value}
          data-current={selected === value}
          onClick={() => onSelect(value)}
          className="row-link flex min-h-11 shrink-0 cursor-pointer items-center justify-between gap-3 px-3 text-left text-sm whitespace-nowrap aria-pressed:font-medium @4xl:min-h-10 @4xl:pointer-coarse:min-h-11"
        >
          {label}
          <span className="text-meta text-muted-foreground">
            <span aria-hidden="true">{count}</span>
            <span className="sr-only">, {text.count(count)}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function ViewButton({ value, label, icon: Icon }: { value: View; label: string; icon: LucideIcon }) {
  const view = viewStore.useValue();
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={view === value}
      data-current={view === value}
      onClick={() => viewStore.set(value)}
      className="row-link grid size-11 cursor-pointer place-items-center text-muted-foreground aria-pressed:text-foreground"
    >
      <Icon size={17} aria-hidden="true" />
    </button>
  );
}

function Toolbar({ items, query, onQuery, technology, onTechnology }: {
  items: readonly ExplorerItem[];
  query: string;
  onQuery: (value: string) => void;
  technology: string;
  onTechnology: (value: string) => void;
}) {
  const { explorer: text } = useText();
  const technologies = [...new Set(items.flatMap((item) => item.technologies))].sort((a, b) => a.localeCompare(b));
  const field = "min-h-11 rounded-lg border border-border bg-background text-sm pointer-coarse:text-base";
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div className="relative min-w-48 grow">
        <Search size={15} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          aria-label={text.search}
          placeholder={text.search}
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !query) return;
            event.preventDefault();
            onQuery("");
          }}
          className={cn(field, "w-full pr-3 pl-9 placeholder:text-muted-foreground")}
        />
      </div>
      <select aria-label={text.technology} value={technology} onChange={(event) => onTechnology(event.target.value)} className={cn(field, "max-w-full cursor-pointer px-3")}>
        <option value={ANY}>{text.anyTechnology}</option>
        {technologies.map((name) => <option key={name}>{name}</option>)}
      </select>
      <div role="group" aria-label={text.view} className="flex shrink-0">
        <ViewButton value="grid" label={text.grid} icon={LayoutGrid} />
        <ViewButton value="list" label={text.list} icon={List} />
      </div>
    </div>
  );
}

function Preview({ item }: { item: ExplorerItem }) {
  const { explorer: text, newTab } = useText();
  return (
    <aside data-preview aria-label={text.preview(item.title)} className="hidden border-l border-border pl-6 @4xl:block">
      <div className="sticky top-6">
        <div className="overflow-hidden rounded-lg">{item.cover}</div>
        <p className="mt-4 font-display text-lg leading-snug font-semibold tracking-[-0.02em]">{item.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
        <dl className="mt-4 text-sm">
          {item.details.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-4 border-t border-border py-1.5">
              <dt className="shrink-0 text-muted-foreground">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
        {item.links.length > 0 && (
          <ul className="mb-3 flex gap-2 border-t border-border pt-4 text-sm font-medium">
            {item.links.map(({ label, href }) => (
              <li key={href} className="grow">
                <a href={href} target="_blank" rel="noopener noreferrer" className="row-link flex min-h-10 items-center justify-center gap-1.5 border border-border px-3 pointer-coarse:min-h-11">
                  {label} <ArrowUpRight size={15} aria-hidden="true" />
                  <span className="sr-only">{newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <div className="border-t border-border pt-1 text-sm font-medium text-accent">
          <Link href={item.href} className="site-link group inline-flex min-h-11 items-center gap-1.5">
            {text.openCaseStudy}
            <ArrowRight size={15} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </aside>
  );
}

// With `onOpen`, a click selects and a double-click opens while the preview is in view, as in a
// file manager. Without it, items are plain links and the preview follows the pointer.
function Explorer({ items, groups, heading, selected, onSelect, onOpen }: Props & {
  selected: Selection;
  onSelect: (value: Selection) => void;
  onOpen?: (slug: string) => void;
}) {
  const { explorer: text } = useText();
  const view = viewStore.useValue();
  const [query, setQuery] = useState("");
  const [technology, setTechnology] = useState(ANY);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter((item) => {
    const content = `${item.title} ${item.category} ${item.description} ${item.stack}`.toLowerCase();
    return inGroup(item, selected) && (!technology || item.technologies.includes(technology)) && words.every((word) => content.includes(word));
  });
  const [previewed, setPreviewed] = useState(shown[0]?.slug);
  const preview = shown.find(({ slug }) => slug === previewed) ?? shown[0];
  const root = useRef<HTMLDivElement>(null);
  const pointer = useRef("");

  function onItemClick(event: MouseEvent, slug: string) {
    if (!onOpen || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const previewing = !!root.current?.querySelector<HTMLElement>("[data-preview]")?.offsetParent;
    // Detail 0 is a click from the keyboard or a screen reader.
    if (!previewing || event.detail === 0 || event.detail === 2 || pointer.current === "touch") onOpen(slug);
    else setPreviewed(slug);
  }

  return (
    <div ref={root} className="px-5 py-6 @2xl:px-8 @4xl:px-6">
      {heading}
      <Toolbar items={items} query={query} onQuery={setQuery} technology={technology} onTechnology={setTechnology} />
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 @4xl:grid-cols-[10rem_minmax(0,1fr)_17rem]">
        <Filters items={items} groups={groups} selected={selected} onSelect={onSelect} />
        <p role="status" className="sr-only">{text.showing(shown.length)}</p>
        <StaggerReveal
          key={`${selected}-${view}`}
          stagger={45}
          distance={8}
          className={cn("min-w-0 content-start", view === "grid" ? "grid gap-x-4 gap-y-5 @xl:grid-cols-2" : "border-b border-border")}
        >
          {shown.map((item) => (
            <li key={item.slug} className={view === "list" ? "border-t border-border" : undefined}>
              <Link
                href={item.href}
                data-page={onOpen ? "" : undefined}
                draggable={onOpen ? false : undefined}
                onPointerDown={(event) => { pointer.current = event.pointerType; }}
                onClick={(event) => onItemClick(event, item.slug)}
                onPointerEnter={() => { if (!onOpen) setPreviewed(item.slug); }}
                onFocus={() => setPreviewed(item.slug)}
                data-current={item.slug === preview?.slug}
                className={cn(
                  "cover-zoom row-link group p-2",
                  view === "grid" ? "block data-[current=true]:not-hover:bg-transparent @4xl:data-[current=true]:bg-surface!" : "my-1 grid grid-cols-[5rem_1fr_auto] items-center gap-4",
                )}
              >
                <div className="overflow-hidden rounded-md">{item.cover}</div>
                <div className={cn("min-w-0", view === "grid" && "px-1 pt-3 pb-1")}>
                  <h2 className="text-base leading-snug tracking-[-0.02em]">{item.title}</h2>
                  <p className="text-sm text-muted-foreground">{item.category}</p>
                  <p className={cn("text-meta mt-1.5 text-muted-foreground", view === "list" && "mt-0.5")}>{item.stack}</p>
                </div>
                {view === "list" && (
                  <ArrowRight size={16} aria-hidden="true" className="mr-2 text-muted-foreground motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                )}
              </Link>
            </li>
          ))}
        </StaggerReveal>
        {preview ? <Preview item={preview} /> : (
          <div className="py-10 text-center text-sm @4xl:col-span-2 @4xl:col-start-2 @4xl:row-start-1">
            <p className="mx-auto">{text.noMatch}</p>
            <button
              type="button"
              onClick={() => { setQuery(""); setTechnology(ANY); onSelect("all"); }}
              className="site-link min-h-11 cursor-pointer font-medium text-accent"
            >
              {text.clear}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// On the page the category lives in the address: /projects?category=web.
export function ExplorerPage(props: Props) {
  const requested = useSearchParams().get("category")?.toLowerCase();
  const selected = props.groups.find(({ value }) => value === requested)?.value ?? "all";

  return (
    <Explorer
      {...props}
      selected={selected}
      onSelect={(value) => {
        if (value !== selected) window.history.pushState(null, "", value === "all" ? "/projects" : `/projects?category=${value}`);
      }}
    />
  );
}

// Prerendered while the query string is unknown.
export function ExplorerFallback(props: Props) {
  return <Explorer {...props} selected="all" onSelect={() => {}} />;
}

// In a window the case study opens in place. The list stays mounted behind it, so the search and
// filters are still there on the way back.
export function ExplorerWindow({ caseStudies, ...props }: Props & { caseStudies: Record<string, ReactNode> }) {
  const { explorer: text } = useText();
  const [selected, setSelected] = useState<Selection>("all");
  const slug = useWindows().find(({ id }) => id === "projects")?.detail;
  const study = slug ? caseStudies[slug] : undefined;

  return (
    <>
      <div hidden={!!study}>
        <Explorer {...props} selected={selected} onSelect={setSelected} onOpen={(item) => openWindow("projects", item)} />
      </div>
      {study && (
        <div>
          <div className="sticky top-0 z-10 border-b border-border bg-panel px-5 @2xl:px-8">
            <button
              type="button"
              onClick={() => openWindow("projects", null)}
              className="site-link group inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium"
            >
              <ArrowLeft size={16} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1" />
              {text.allProjects}
            </button>
          </div>
          <div key={slug}>{study}</div>
        </div>
      )}
    </>
  );
}
