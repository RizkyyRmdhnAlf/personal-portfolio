import Link from "next/link";
import type { ReactNode } from "react";
import { TechnologyIndex } from "@/components/about/technology-index";
import type { Level } from "@/components/layout/page-header";
import { ParallaxImage } from "@/components/motion/parallax-image";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";
import { AppBody } from "@/components/workspace/page-frame";
import { experiences } from "@/data/experience";
import { bio, profile } from "@/data/profile";
import { projectHref, projects } from "@/data/projects";
import { publicAssetExists } from "@/lib/assets";
import { getText } from "@/lib/text/server";

async function Portrait() {
  const { language } = await getText();
  const { portraitAlt, aboutImageAlt } = bio[language];
  const { aboutImage, portrait, name } = profile;
  // Prefer the dedicated About photo, then fall back to the profile portrait.
  const image = publicAssetExists(aboutImage.src) 
    ? { ...aboutImage, alt: aboutImageAlt, width: 900, height: 1200 }
    : { ...portrait, alt: portraitAlt };

  return (
    <FadeIn duration={600} distance={12} className="w-full max-w-sm @2xl:justify-self-end">
      <figure>
        <div className="flex aspect-[4/5] items-end overflow-hidden rounded-lg bg-surface">
          <ParallaxImage {...image} sizes="(min-width: 768px) 384px, 100vw" />
        </div>
        <figcaption className="text-meta mt-2 text-muted-foreground">{name}</figcaption>
      </figure>
    </FadeIn>
  );
}

function Row({ id, title, level, children }: { id: string; title: string; level: Level; children: ReactNode }) {
  const Heading = level === 1 ? "h2" : "h3";
  return (
    <section aria-labelledby={id} className="grid gap-4 border-t border-border py-8 @2xl:grid-cols-[1fr_2fr] @2xl:gap-10 @2xl:py-10">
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

export async function AboutApp({ level = 1 }: { level?: Level }) {
  const { language, text } = await getText();
  const { name, interests } = profile;
  const { biography, story } = bio[language];
  const Heading = `h${level}` as const;

  return (
    <AppBody>
      <div className="grid gap-8 pb-10 @2xl:grid-cols-[3fr_2fr] @2xl:gap-10 @4xl:gap-16">
        <div className="min-w-0">
          <Heading id="about-title" className="text-[clamp(2.75rem,9cqi,6.5rem)] leading-[0.96] font-bold tracking-[-0.06em]">
            <TextReveal>
              <span>{name}<span className="text-accent">.</span></span>
            </TextReveal>
          </Heading>
          <FadeIn distance={8} delay={120} className="mt-6 max-w-[50ch] space-y-3">
            {biography.map((paragraph) => <p key={paragraph} className="text-body-lg">{paragraph}</p>)}
          </FadeIn>
          <FadeIn distance={8} delay={160} className="mt-4 flex flex-wrap gap-x-8">
            <TextLink href="/resume">CV</TextLink>
            <TextLink href="/contact">{text.getInTouch}</TextLink>
          </FadeIn>
        </div>
        <Portrait />
      </div>

      <Row id="story-title" title={text.about.more} level={level}>
        <div className="max-w-[58ch] space-y-4">
          {story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </Row>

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
                  <p className="text-sm">
                    <span className="sr-only">{text.about.related} </span>
                    {related.map((project, index) => (
                      <span key={project.slug}>
                        {index > 0 && ", "}
                        <Link href={projectHref(project)} className="site-link inline-flex min-h-11 items-center underline decoration-border underline-offset-4">
                          {project.title}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </Row>

      <Row id="technology-title" title={text.about.tools} level={level}>
        <TechnologyIndex />
      </Row>
    </AppBody>
  );
}
