import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { TechnologyIndex } from "@/components/about/technology-index";
import type { Level } from "@/components/layout/page-header";
import { ParallaxImage } from "@/components/motion/parallax-image";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { ProjectCover } from "@/components/projects/project-cover";
import { TextLink } from "@/components/ui/text-link";
import { Timeline as DatedList } from "@/components/workspace/desk/github";
import { AppBody } from "@/components/workspace/page-frame";
import { currentRole, experiences } from "@/data/experience";
import { learning } from "@/data/learning";
import { bio, profile } from "@/data/profile";
import { projectHref, projects } from "@/data/projects";
import { publicAssetExists } from "@/lib/assets";
import { getExperiencePhotos } from "@/lib/experience-photos";
import { getText } from "@/lib/text/server";

async function Portrait() {
  const { language } = await getText();
  const { portraitAlt, aboutImageAlt } = bio[language];
  const { aboutImage, portrait, location } = profile;
  // Prefer the dedicated About photo, then fall back to the profile portrait.
  const image = publicAssetExists(aboutImage.src)
    ? { ...aboutImage, alt: aboutImageAlt, width: 900, height: 1200 }
    : { ...portrait, alt: portraitAlt };

  return (
    <FadeIn duration={600} distance={12} className="w-28 @2xl:w-44 @5xl:w-60">
      <figure>
        <div className="flex aspect-[4/5] items-end overflow-hidden rounded-lg bg-surface">
          <ParallaxImage {...image} sizes="(min-width: 768px) 240px, 112px" />
        </div>
        {location && <figcaption className="text-meta mt-2 text-muted-foreground">{location}</figcaption>}
      </figure>
    </FadeIn>
  );
}

// Short answers for someone who only reads the first screen.
async function Facts() {
  const { language, text } = await getText();
  const { education, location } = profile;
  const { field, status } = bio[language];
  const role = currentRole(language);
  const facts = [
    { label: text.summary.studying, value: `${field}, ${education.university}, ${text.about.since(education.startYear)}` },
    { label: text.about.role, value: role && `${role.title}, ${role.short?.organization ?? role.organization}` },
    { label: text.contact.basedIn, value: location },
    { label: text.about.status, value: status },
  ].filter(({ value }) => value);

  return (
    <FadeIn distance={8} delay={200} className="min-w-0 @2xl:col-span-full">
      <dl className="grid gap-x-6 gap-y-2 text-sm @2xl:grid-cols-[1.4fr_1.2fr_1fr_1fr]">
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </FadeIn>
  );
}

function Row({ id, title, level, children }: { id: string; title: string; level: Level; children: ReactNode }) {
  const Heading = level === 1 ? "h2" : "h3";
  return (
    <section aria-labelledby={id} className="grid gap-4 border-t border-border py-7 @2xl:grid-cols-[1fr_2fr] @2xl:gap-10 @2xl:py-8">
      <Heading id={id} className="text-title">{title}</Heading>
      <FadeIn distance={10} className="min-w-0">{children}</FadeIn>
    </section>
  );
}

// Study and experience in one list, newest first, from data/experience.ts.
async function Timeline() {
  const { language, text } = await getText();
  return (
    <StaggerReveal as="ol" distance={6}>
      {experiences[language].map(({ id, title, organization, startDate, endDate, description }) => (
        <li key={id} className="relative border-l border-border pb-7 pl-6 last:pb-0">
          <span aria-hidden="true" className="absolute top-1.5 -left-[5px] size-[9px] rounded-full bg-accent" />
          <p className="text-meta text-muted-foreground">
            <time dateTime={String(startDate)}>{startDate}</time>{endDate ? ` \u2013 ${endDate === "Present" ? text.present : endDate}` : ""}
          </p>
          <p className="text-body-lg font-medium">{title}</p>
          <p className="text-sm text-accent">{organization}</p>
          <p className="mt-1 max-w-[58ch]">{description}</p>
        </li>
      ))}
    </StaggerReveal>
  );
}

// A strip of photos from the owner's organizations. Nothing shows until a photo is in public/.
async function Photos({ level }: { level: Level }) {
  const { language, text } = await getText();
  const photos = experiences[language].filter(({ category }) => category === "Organization").flatMap(getExperiencePhotos);
  if (!photos.length) return null;
  return (
    <Row id="photos-title" title={text.about.photos} level={level}>
      <ul className="grid grid-cols-2 gap-3 @xl:grid-cols-3">
        {photos.map(({ image, imageAlt }) => (
          <li key={image} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-surface">
            <Image src={image} alt={imageAlt} fill sizes="(min-width: 768px) 280px, 50vw" className="object-cover" />
          </li>
        ))}
      </ul>
    </Row>
  );
}

export async function AboutApp({ level = 1 }: { level?: Level }) {
  const { language, text } = await getText();
  const { name, interests } = profile;
  const { biography, story } = bio[language];
  const Heading = `h${level}` as const;

  return (
    <AppBody>
      {/* On phones the photo sits beside the facts. In a window it is beside the introduction. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-3 pb-5 @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:gap-x-10 @2xl:gap-y-4 @2xl:pb-4">
        <div className="col-span-full min-w-0 @2xl:col-span-1">
          <Heading id="about-title" className="text-[clamp(2rem,10.5cqi,2.75rem)] leading-[0.96] font-bold tracking-[-0.06em] @2xl:text-[clamp(2.75rem,5.8cqi,4.5rem)]">
            <TextReveal>
              <span>{name}<span className="text-accent">.</span></span>
            </TextReveal>
          </Heading>
          <FadeIn distance={8} delay={120} className="mt-3.5 max-w-[62ch] space-y-3">
            {biography.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </FadeIn>
          <FadeIn distance={8} delay={160} className="mt-1 flex flex-wrap gap-x-8">
            <TextLink href="/resume">CV</TextLink>
            <TextLink href="/contact">{text.getInTouch}</TextLink>
          </FadeIn>
        </div>
        <Portrait />
        <Facts />
      </div>

      <Row id="story-title" title={text.about.more} level={level}>
        <div className="max-w-[58ch] space-y-4">
          {story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </Row>

      {learning.length > 0 && (
        <Row id="learning-title" title={text.about.learning} level={level}>
          <DatedList items={learning.map(({ date, title, href }) => ({ key: date + title.en, date, title: title[language], href }))} />
        </Row>
      )}

      <Row id="timeline-title" title={text.about.timeline} level={level}>
        <Timeline />
        <TextLink href="/experience" className="mt-3">{text.about.allDetails}</TextLink>
      </Row>

      <Row id="interests-title" title={text.about.interests} level={level}>
        <ul className="border-b border-border">
          {interests.map(({ label, projectCategory }) => {
            const related = projects[language].filter(({ filterCategory }) => filterCategory === projectCategory);
            return (
              <li key={label} className="grid gap-x-6 border-t border-border py-2 @xl:grid-cols-[13rem_1fr] @xl:items-center">
                <p className="font-medium">{label}</p>
                {related.length > 0 && (
                  <ul aria-label={text.about.related} className="flex flex-wrap gap-x-6 text-sm">
                    {related.map((project) => (
                      <li key={project.slug}>
                        <Link href={projectHref(project)} className="site-link inline-flex min-h-13 items-center gap-3 underline decoration-border underline-offset-4">
                          {/* The title says it all, so the picture stays silent. */}
                          <span aria-hidden="true" className="w-16 shrink-0 overflow-hidden rounded-sm">
                            <ProjectCover project={project} sizes="64px" />
                          </span>
                          {project.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </Row>

      <Photos level={level} />

      <Row id="technology-title" title={text.about.tools} level={level}>
        <TechnologyIndex />
      </Row>
    </AppBody>
  );
}
