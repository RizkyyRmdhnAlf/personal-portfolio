"use client";

import { useSearchParams } from "next/navigation";
import { Fragment, useRef, useState, type ReactNode, type Ref } from "react";
import { StaggerReveal } from "@/components/motion/reveal";
import type { ProjectFilterCategory } from "@/types/project";

// `row` is a server-rendered ProjectRow, which renders its own <li>.
export type ArchiveEntry = { slug: string; category: ProjectFilterCategory; row: ReactNode };
export type ArchiveCategory = { value: ProjectFilterCategory; label: string; count: number };
type Active = ProjectFilterCategory | "all";

type ArchiveProps = {
  entries: readonly ArchiveEntry[];
  categories: readonly ArchiveCategory[];
  // Every known group, including groups that currently have no projects.
  labels: Readonly<Record<ProjectFilterCategory, string>>;
};

const pad = (count: number) => String(count).padStart(2, "0");

function FilterButton({ label, count, pressed, onSelect, ref }: {
  label: string;
  count: number;
  pressed: boolean;
  onSelect: () => void;
  ref?: Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={pressed}
      onClick={onSelect}
      className="site-link nav-link inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-muted-foreground aria-pressed:text-foreground"
    >
      <span className="inline-flex items-baseline gap-1.5">
        {label}
        <span aria-hidden="true" className="text-meta">{pad(count)}</span>
      </span>
      <span className="sr-only">, {count} {count === 1 ? "project" : "projects"}</span>
    </button>
  );
}

// Renders the archive for one category. Used directly as the prerendered "All" fallback.
export function ArchiveView({ entries, categories, labels, active }: ArchiveProps & { active: Active }) {
  const allButton = useRef<HTMLButtonElement>(null);
  const [filtered, setFiltered] = useState(false);
  const visible = active === "all" ? entries : entries.filter((entry) => entry.category === active);

  function select(next: Active) {
    if (next === active) return;
    setFiltered(true);
    // Next.js syncs pushState with useSearchParams, so back and forward restore the filter.
    window.history.pushState(null, "", next === "all" ? window.location.pathname : `?category=${next}`);
  }

  return (
    <div className="project-archive" data-filtered={filtered || undefined}>
      <div
        role="group"
        aria-labelledby="archive-filter-label"
        className="flex flex-wrap items-center gap-x-6 gap-y-1 pb-3 sm:gap-x-8"
      >
        <span id="archive-filter-label" className="text-meta w-full text-muted-foreground sm:w-auto">
          Filter by category
        </span>
        <FilterButton
          ref={allButton}
          label="All"
          count={entries.length}
          pressed={active === "all"}
          onSelect={() => select("all")}
        />
        {categories.map(({ value, label, count }) => (
          <FilterButton
            key={value}
            label={label}
            count={count}
            pressed={active === value}
            onSelect={() => select(value)}
          />
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {active === "all"
          ? `Showing all ${entries.length} projects.`
          : `Showing ${visible.length} ${labels[active]} ${visible.length === 1 ? "project" : "projects"}.`}
      </p>
      {/* The list stays mounted so its entrance animation only plays once. */}
      <StaggerReveal className={visible.length ? "border-b border-border" : "hidden"}>
        {visible.map((entry) => <Fragment key={entry.slug}>{entry.row}</Fragment>)}
      </StaggerReveal>
      {!visible.length && (
        <div className="border-y border-border py-12 md:py-16">
          <p className="text-body-lg">No projects in this category yet.</p>
          <button
            type="button"
            onClick={() => {
              allButton.current?.focus();
              select("all");
            }}
            className="site-link mt-2 inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-accent underline underline-offset-4"
          >
            Show all projects
          </button>
        </div>
      )}
    </div>
  );
}

export function ArchiveFilter(props: ArchiveProps) {
  const requested = useSearchParams().get("category")?.toLowerCase();
  // Unknown values fall back to All. Known groups without projects show the empty state.
  const active = Object.keys(props.labels).find((value) => value === requested) as ProjectFilterCategory | undefined;
  return <ArchiveView {...props} active={active ?? "all"} />;
}
