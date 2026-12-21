import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { projectHref } from "@/data/projects";
import { publicAssetExists } from "@/lib/assets";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

// `archive` rows use larger thumbnails and list confirmed stack and year details.
type Variant = "featured" | "row" | "archive";

const thumbnail = {
  row: {
    frame: "w-24 sm:row-span-2 sm:w-36 lg:w-48",
    sizes: "(min-width: 1024px) 192px, (min-width: 640px) 144px, 96px",
  },
  archive: {
    frame: "w-24 sm:row-span-2 sm:w-40 lg:w-64",
    sizes: "(min-width: 1024px) 256px, (min-width: 640px) 160px, 96px",
  },
};

// `hero` is the full-width cover at the top of a case study.
export function ProjectCover({ project, variant }: { project: Project; variant: Variant | "hero" }) {
  const { coverImage, imageAlt, title, id } = project;
  const number = String(id).padStart(2, "0");
  const available = publicAssetExists(coverImage);
  const hero = variant === "hero";
  const featured = variant === "featured" || hero;

  return (
    <div className={cn(
      "relative grid aspect-video place-items-center overflow-hidden rounded-sm bg-surface",
      (variant === "row" || variant === "archive") && thumbnail[variant].frame,
    )}>
      {available ? (
        <>
          <span className="pointer-events-none absolute top-2 left-2 z-10 bg-background px-2 py-1 text-meta">{number}</span>
          <Image
            src={coverImage}
            alt={imageAlt ?? `${title} project cover`}
            fill
            sizes={hero
              ? "(min-width: 1408px) 1280px, 100vw"
              : variant === "featured"
                ? "(min-width: 1408px) 820px, (min-width: 1024px) 58vw, 100vw"
                : thumbnail[variant].sizes}
            preload={hero}
            className="object-cover"
          />
        </>
      ) : (
        <span className={cn(
          "font-mono tracking-tight text-muted-foreground",
          featured ? "text-[clamp(3rem,8vw,7rem)]" : "text-xl md:text-3xl",
        )}>
          <span className="sr-only">Project </span>{number}
        </span>
      )}
    </div>
  );
}

function ProjectDetails({ project }: { project: Project }) {
  const { technologies, year } = project;
  if (!technologies?.length && !year) return null;

  return (
    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-meta">
      {!!technologies?.length && (
        <div className="flex flex-wrap gap-x-2">
          <dt className="text-muted-foreground">Stack</dt>
          <dd>{technologies.join(" / ")}</dd>
        </div>
      )}
      {year && (
        <div className="flex gap-x-2">
          <dt className="text-muted-foreground">Year</dt>
          <dd>{year}</dd>
        </div>
      )}
    </dl>
  );
}

export function ProjectPreview({ project, variant = project.featured ? "featured" : "row" }: {
  project: Project;
  variant?: Variant;
}) {
  const { title, category, shortDescription, technologies, methodologies } = project;
  const featured = variant === "featured";

  return (
    <article className={cn(
      "project-preview relative grid items-center",
      featured
        ? "gap-6 lg:grid-cols-[2fr_1fr] lg:gap-12"
        : "grid-cols-[auto_1fr] gap-x-4 gap-y-3 py-6 sm:gap-x-8 sm:grid-rows-2 lg:py-8",
    )}>
      <ProjectCover project={project} variant={variant} />
      <div className={cn(
        "min-w-0",
        !featured && "sm:self-end sm:grid sm:grid-cols-[1fr_auto] sm:items-center sm:gap-x-6",
      )}>
        <p className={cn("text-meta text-accent", !featured && "sm:col-start-2 sm:row-start-1")}>
          {category}
        </p>
        <h3 className={cn(
          featured
            ? "mt-3 text-[clamp(2rem,3.6vw,3.5rem)]"
            : "mt-1 text-[clamp(1.125rem,2.2vw,1.75rem)] sm:col-start-1 sm:row-start-1 sm:mt-0",
        )}>
          <Link href={projectHref(project)} className="site-link after:absolute after:inset-0">
            {title}
            <ArrowRight aria-hidden="true" className="ml-2 inline size-[0.8em]" />
          </Link>
        </h3>
        {featured && (
          <>
            <p className="text-body-lg mt-4 max-w-[40ch]">{shortDescription}</p>
            <dl className="mt-6 space-y-2 text-sm">
              {!!technologies?.length && (
                <div className="flex flex-wrap gap-x-3">
                  <dt className="text-accent">Stack</dt>
                  <dd>{technologies.join(" / ")}</dd>
                </div>
              )}
              {!!methodologies?.length && (
                <div className="flex flex-wrap gap-x-3">
                  <dt className="text-accent">Method</dt>
                  <dd>{methodologies.join(", ")}</dd>
                </div>
              )}
            </dl>
          </>
        )}
      </div>
      {!featured && (
        <div className="col-span-full min-w-0 sm:col-start-2 sm:self-start sm:-mt-1">
          <p className="max-w-[56ch] text-sm">{shortDescription}</p>
          {variant === "archive" && <ProjectDetails project={project} />}
        </div>
      )}
    </article>
  );
}

export function ProjectRow({ project, archive = false }: { project: Project; archive?: boolean }) {
  return (
    <li className="border-t border-border">
      <ProjectPreview project={project} variant={archive ? "archive" : "row"} />
    </li>
  );
}
