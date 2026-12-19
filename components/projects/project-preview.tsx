import { existsSync } from "node:fs";
import { join } from "node:path";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

function ProjectCover({ project }: { project: Project }) {
  const { coverImage, imageAlt, title, id, featured } = project;
  const number = String(id).padStart(2, "0");
  const available = coverImage && existsSync(join(process.cwd(), "public", coverImage));

  return (
    <div className={cn(
      "relative grid aspect-video place-items-center overflow-hidden rounded-sm bg-surface",
      !featured && "w-24 sm:row-span-2 sm:w-36 lg:w-48",
    )}>
      {available ? (
        <>
          <span className="pointer-events-none absolute top-2 left-2 z-10 bg-background px-2 py-1 text-meta">{number}</span>
          <Image
            src={coverImage}
            alt={imageAlt ?? `${title} project cover`}
            fill
            sizes={featured
              ? "(min-width: 1408px) 820px, (min-width: 1024px) 58vw, 100vw"
              : "(min-width: 1024px) 192px, (min-width: 640px) 144px, 96px"}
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

export function ProjectPreview({ project }: { project: Project }) {
  const { title, featured, category, shortDescription, technologies, methodologies } = project;
  const href = project.demoUrl ?? project.repositoryUrl;

  return (
    <article className={cn(
      "project-preview relative grid items-center",
      featured
        ? "gap-6 lg:grid-cols-[2fr_1fr] lg:gap-12"
        : "grid-cols-[auto_1fr] gap-x-4 gap-y-3 py-6 sm:gap-x-8 sm:grid-rows-2 lg:py-8",
    )}>
      <ProjectCover project={project} />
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
          {href ? (
            <a href={href} className="site-link after:absolute after:inset-0">
              {title}
              <ArrowUpRight aria-hidden="true" className="ml-2 inline size-[0.8em]" />
            </a>
          ) : title}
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
      {!featured && <p className="col-span-full max-w-[56ch] text-sm sm:col-start-2 sm:self-start sm:-mt-1">{shortDescription}</p>}
    </article>
  );
}

export function ProjectRow({ project }: { project: Project }) {
  return (
    <li className="border-t border-border">
      <ProjectPreview project={project} />
    </li>
  );
}
