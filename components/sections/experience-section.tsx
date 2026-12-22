import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";
import { experiences } from "@/data/experience";
import { getProject, projectHref } from "@/data/projects";
import type { Experience } from "@/types/experience";

function ExperienceImages({ entry }: { entry: Experience }) {
  const photos = [
    ...(entry.image && entry.imageAlt
      ? [{ image: entry.image, imageAlt: entry.imageAlt }]
      : []),
    ...(entry.documentation ?? []),
  ].filter(({ image }) => existsSync(join(process.cwd(), "public", image)));

  if (!photos.length) return null;

  return (
    <FadeIn distance={8} className="mt-8 grid grid-cols-2 gap-3">
      {photos.map(({ image, imageAlt }) => {
        const wide = photos.length === 1 || image === entry.image;
        return (
          <div
            key={image}
            className={`relative overflow-hidden rounded-sm ${wide ? "col-span-2 aspect-video" : "aspect-[4/3]"}`}
          >
            <Image
              src={image}
              alt={imageAlt}
              fill
              sizes={wide
                ? "(min-width: 1408px) 840px, (min-width: 768px) 64vw, 100vw"
                : "(min-width: 1408px) 420px, (min-width: 768px) 32vw, 50vw"}
              className="object-cover"
            />
          </div>
        );
      })}
    </FadeIn>
  );
}

export function ExperienceEntry({ entry }: { entry: Experience }) {
  const { id, startDate, endDate, responsibilities, activities, skills, contributions, lessonsLearned } = entry;
  const project = entry.relatedProject ? getProject(entry.relatedProject) : undefined;
  const notes = [
    { label: "My contributions", items: contributions },
    { label: "What I learned", items: lessonsLearned },
  ].filter((note): note is { label: string; items: readonly string[] } => !!note.items?.length);

  return (
    <li className="border-t border-border py-8 last:pb-0 md:py-12">
      <article
        aria-labelledby={id}
        className="grid gap-y-4 md:grid-cols-[1fr_2fr] md:gap-x-12"
      >
        <div className="text-meta flex flex-wrap items-baseline gap-x-5 gap-y-2 md:flex-col md:pt-1">
          <p>
            <time dateTime={String(startDate)}>{startDate}</time>
            {endDate && <> &mdash; {endDate}</>}
          </p>
          <p className="text-accent">{entry.category}</p>
        </div>
        <div>
          <h3 id={id} className={entry.featured ? "text-[clamp(2rem,3.5vw,3rem)]" : undefined}>
            {entry.title}
          </h3>
          <p className="mt-2 font-medium text-accent">{entry.organization}</p>
          <p className="mt-4 max-w-[58ch]">{entry.description}</p>
          {(responsibilities || activities) && (
            <dl className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              {[
                { label: "Responsibilities", items: responsibilities },
                { label: "Activities", items: activities },
              ].map(({ label, items }) => items && (
                <div key={label}>
                  <dt className="text-meta mb-3 text-accent">{label}</dt>
                  <dd>
                    <ul className="space-y-1 text-sm">
                      {items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {skills && (
            <p className="mt-5 text-sm">
              <span className="text-meta mr-3 text-accent">Skills</span>
              {skills.join(" / ")}
            </p>
          )}
          {notes.map(({ label, items }) => (
            <div key={label} className="mt-6 max-w-[58ch]">
              <h4 className="text-meta mb-2 font-normal tracking-normal text-accent">{label}</h4>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ))}
          {project && (
            <TextLink href={projectHref(project)} className="mt-4">
              View the {project.title} case study
            </TextLink>
          )}
          <ExperienceImages entry={entry} />
        </div>
      </article>
    </li>
  );
}

export function ExperienceSection() {
  return (
    <Container>
      <Section
        id="experience"
        tabIndex={-1}
        aria-labelledby="experience-title"
        className="scroll-mt-20 border-t border-border pt-12 md:scroll-mt-24 md:pt-16"
      >
        <div className="mb-8 grid gap-4 md:mb-12 md:grid-cols-[1fr_2fr] md:items-end md:gap-12">
          <h2 id="experience-title">
            <TextReveal>Experience.</TextReveal>
          </h2>
          <FadeIn>
            <p className="max-w-[44ch]">
              What I&apos;ve been involved in, both inside and outside the classroom.
            </p>
          </FadeIn>
        </div>
        <StaggerReveal>
          {experiences.map((entry) => (
            <ExperienceEntry key={entry.id} entry={entry} />
          ))}
        </StaggerReveal>
        <div className="mt-8 flex border-t border-border pt-4 md:mt-12 md:justify-end">
          <TextLink href="/experience">View experience</TextLink>
        </div>
      </Section>
    </Container>
  );
}
