import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { getAdjacentProjects, projectHref } from "@/data/projects";
import type { PageText } from "@/lib/text/pages";
import { getText } from "@/lib/text/server";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

function PagerLink({ project, direction, text }: { project: Project; direction: "previous" | "next"; text: PageText }) {
  const next = direction === "next";
  const Arrow = next ? ArrowRight : ArrowLeft;

  return (
    <Link
      href={projectHref(project)}
      rel={next ? "next" : "prev"}
      className={cn("site-link group flex min-h-11 flex-col gap-2 py-8 @2xl:py-10", next && "@xl:col-start-2 @xl:items-end @xl:text-right")}
    >
      <span className="text-meta inline-flex items-center gap-2 text-muted-foreground">
        {!next && <Arrow aria-hidden="true" size={14} className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1" />}
        {next ? text.caseStudy.next : text.caseStudy.previous}
        {next && <Arrow aria-hidden="true" size={14} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />}
      </span>
      <span className="font-display text-[clamp(1.5rem,3cqi,2.25rem)] leading-tight font-semibold tracking-[-0.035em]">
        {project.title}
      </span>
    </Link>
  );
}

// Follows dataset order without wrapping, so the first and last projects show one link.
export async function ProjectPagination({ slug }: { slug: string }) {
  const { language, text } = await getText();
  const { previous, next } = getAdjacentProjects(slug, language);
  if (!previous && !next) return null;

  return (
    <nav aria-label={text.caseStudy.more} className="grid gap-x-12 border-t border-border @xl:grid-cols-2">
      {previous && <PagerLink project={previous} direction="previous" text={text} />}
      {next && <PagerLink project={next} direction="next" text={text} />}
    </nav>
  );
}
