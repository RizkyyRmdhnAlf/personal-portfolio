import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ProjectCover } from "@/components/projects/project-cover";
import { profile } from "@/data/profile";
import { pinnedProjects, projectHref, projects } from "@/data/projects";
import { getRecentRepositories, githubLogin } from "@/lib/github";
import { cn } from "@/lib/utils";
import { describeCalendar, formatDay, Heatmap, loadCalendar, localDay, Unavailable } from "./github";
import { Polaroid } from "./polaroid";

// Small widgets for the desktop grid. Their full versions are on /ringkasan.
function Tile({ id, title, className, children }: { id: string; title: string; className?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={cn("panel tile flex flex-col", className)}>
      <h2 id={id} className="mb-1.5 text-[calc(var(--tile-small)+0.0625rem)] tracking-[-0.01em] text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

export function ProfileTile({ className }: { className?: string }) {
  const { name, education } = profile;
  return (
    <section aria-labelledby="desk-name" className={cn("panel tile flex flex-col justify-between gap-4", className)}>
      <div className="flex justify-between gap-3">
        <div>
          <h1 id="desk-name" className="text-[1.4375rem] leading-[1.12] font-bold tracking-[-0.045em]">{name}</h1>
          <p className="mt-2.5 text-[calc(var(--tile-small)+0.0625rem)] leading-snug text-muted-foreground">
            {education.field}, <span className="block">{education.university}</span>
          </p>
        </div>
        <Polaroid sizes="150px" className="mt-0.5 mr-1 w-[calc(var(--cell)*0.8)] shrink-0 self-start p-1.5 pb-1" />
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm font-medium">
        <Link href="/about" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent text-background hover:bg-accent-hover motion-safe:transition-colors desk:min-h-9 desk:pointer-coarse:min-h-11">
          About me
        </Link>
        <Link href="/resume" className="row-link inline-flex min-h-11 items-center justify-center border border-border desk:min-h-9 desk:pointer-coarse:min-h-11">
          CV
        </Link>
      </div>
    </section>
  );
}

const loading = <p className="text-sm text-muted-foreground">Loading</p>;

async function Repositories() {
  const result = await getRecentRepositories();
  if (!result.ok) return <Unavailable what="Repository activity" />;
  if (!result.data.length) return <p className="text-sm">No recent public repositories.</p>;
  return (
    <ul className="my-auto text-(length:--tile-text) leading-[1.43]">
      {result.data.slice(0, 2).map(({ name, url, language, pushedAt }) => (
        <li key={name} className="relative flex items-baseline justify-between gap-3 border-t border-border first:border-t-0 desk:py-1.5 desk:pointer-coarse:py-2">
          {/* The whole row is the target. */}
          <a href={url} className="site-link min-w-0 truncate py-3 font-medium after:absolute after:inset-0 desk:py-0.5 pointer-coarse:after:-inset-y-0.5">{name}</a>
          <span className="shrink-0 text-(length:--tile-small) text-muted-foreground">
            {language && `${language}, `}<time dateTime={pushedAt}>{localDay.format(new Date(pushedAt))}</time>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function NowTile({ className }: { className?: string }) {
  if (!githubLogin) return null;
  return (
    <Tile id="desk-now" title="Currently working on" className={className}>
      <Suspense fallback={loading}><Repositories /></Suspense>
    </Tile>
  );
}

async function Activity() {
  const calendar = await loadCalendar();
  if (!calendar) return <Unavailable what="GitHub activity" />;
  const contributions = calendar.source === "contributions";
  const total = calendar.total.toLocaleString("en");
  return (
    <div className={cn("flex min-h-0 grow justify-between", contributions ? "flex-col" : "gap-5")}>
      <p className={cn("text-(length:--tile-small) leading-[1.35] text-muted-foreground", contributions && "flex items-baseline gap-2")}>
        <strong className="block font-display text-[calc(var(--cell)*0.216)] leading-none font-semibold tracking-[-0.04em] text-foreground">{total}</strong>
        <span className="mt-1.5 block">
          {contributions ? "contributions in the last year" : <>public events<br />since {formatDay(calendar.from)}</>}
        </span>
        <span className="sr-only">{describeCalendar(calendar)}</span>
      </p>
      <div className={cn("shrink-0", contributions ? "w-full" : "-mt-5 w-[calc(var(--cell)*1.42)]")}>
        <Heatmap calendar={calendar} months={false} />
      </div>
    </div>
  );
}

// The whole tile opens the details.
export function GitHubTile({ className }: { className?: string }) {
  if (!githubLogin) return null;
  return (
    <section aria-labelledby="desk-github" className={cn("panel tile flex flex-col hover:border-muted-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent motion-safe:transition-colors", className)}>
      <h2 id="desk-github" className="mb-1.5 text-[calc(var(--tile-small)+0.0625rem)] tracking-[-0.01em] text-muted-foreground">
        <Link href="/github" className="outline-none after:absolute after:inset-0 after:z-1">
          GitHub activity<span className="sr-only">, open the details</span>
        </Link>
      </h2>
      <Suspense fallback={loading}><Activity /></Suspense>
    </section>
  );
}

export function PinnedTile({ className }: { className?: string }) {
  return (
    <section aria-labelledby="desk-pinned" className={cn("panel tile pinned-tile flex flex-col", className)}>
      <div className="mb-1 flex items-center justify-between">
        <h2 id="desk-pinned" className="text-[calc(var(--tile-small)+0.0625rem)] tracking-[-0.01em] text-muted-foreground">Pinned projects</h2>
        <Link href="/projects" aria-label={`All ${projects.length} projects`} className="site-link group -my-2 inline-flex min-h-11 min-w-11 items-center justify-end gap-1 text-[0.8125rem] font-medium text-accent desk:-my-1 desk:min-h-7 desk:pointer-coarse:-my-3 desk:pointer-coarse:min-h-11">
          All
          <ArrowRight size={14} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
        </Link>
      </div>
      <ul className="-mx-2 my-auto">
        {pinnedProjects.map((project, index) => (
          <li key={project.slug} className={index > 2 ? "pinned-more" : undefined}>
            <Link href={projectHref(project)} className="row-link flex min-h-11 items-center gap-2.5 px-2 text-(length:--tile-text) leading-5 desk:min-h-(--row)">
              <ProjectCover project={project} sizes="44px" className="w-9 shrink-0 rounded-[3px] desk:w-[calc(var(--row)*1.17)]" />
              <span className="truncate font-medium">{project.title}</span>
              <span className="ml-auto shrink-0 text-(length:--tile-small) text-muted-foreground">{project.category}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
