import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ResumeLink } from "@/components/contact/resume-link";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { ParallaxImage } from "@/components/motion/parallax-image";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";
import { experiences } from "@/data/experience";
import { profile } from "@/data/profile";
import { projectHref, projects } from "@/data/projects";
import { publicAssetExists } from "@/lib/assets";

export const metadata: Metadata = {
  title: "About",
  description: `Learn more about ${profile.name}, an ${profile.education.field} student at ${profile.education.university}.`,
};

function Portrait() {
  const { aboutImage, portrait, name } = profile;
  // Prefer the dedicated About photo, then fall back to the hero portrait.
  const image = publicAssetExists(aboutImage.src) ? { ...aboutImage, width: 900, height: 1200 } : portrait;

  return (
    <FadeIn duration={600} distance={12} className="w-full md:max-w-md md:justify-self-end">
      <figure>
        <div className="flex aspect-[3/4] items-end overflow-hidden rounded-sm bg-surface">
          <ParallaxImage
            {...image}
            sizes="(min-width: 1280px) 448px, (min-width: 768px) 34vw, 100vw"
            preload
          />
        </div>
        <figcaption className="text-meta mt-3">{name}</figcaption>
      </figure>
    </FadeIn>
  );
}

function AboutRow({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-5 border-t border-border py-10 md:grid-cols-[1fr_2fr] md:gap-12 md:py-14">
      <h2 id={id} className="text-[clamp(1.5rem,2.6vw,2rem)]">{title}</h2>
      <FadeIn distance={12} className="min-w-0">{children}</FadeIn>
    </section>
  );
}

export default function AboutPage() {
  const { shortName, story, education, interests } = profile;
  const organizations = experiences.filter(({ category }) => category === "Organization");

  return (
    <PageTransition>
      <main>
        <Container>
          <Section aria-labelledby="about-title" className="grid gap-y-12 md:grid-cols-[3fr_2fr] md:gap-x-12 lg:gap-x-20">
            <div className="min-w-0">
              <h1 id="about-title" className="text-[clamp(2.75rem,6vw,5rem)] leading-[1.04] tracking-[-0.05em]">
                <TextReveal>A little more about me.</TextReveal>
              </h1>
              <FadeIn distance={8} delay={150} className="mt-8 max-w-[58ch] space-y-5">
                <p className="font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-tight font-semibold tracking-[-0.035em]">
                  Hi, I&apos;m {shortName}.
                </p>
                {story.map((paragraph) => (
                  <p key={paragraph} className="text-body-lg">{paragraph}</p>
                ))}
              </FadeIn>
              <ResumeLink className="mt-6" />
            </div>
            <Portrait />
          </Section>

          <AboutRow id="education-title" title="Education">
            <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-3">
              {[
                { label: "University", value: education.university },
                { label: "Program", value: education.field },
                {
                  label: "Period",
                  value: <><time dateTime={String(education.startYear)}>{education.startYear}</time> &mdash; Present</>,
                },
              ].map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-meta text-muted-foreground">{label}</dt>
                  <dd className="mt-1 text-body-lg">{value}</dd>
                </div>
              ))}
            </dl>
          </AboutRow>

          <AboutRow id="interests-title" title="What I'm interested in">
            <ul className="border-b border-border">
              {interests.map(({ label, projectCategory }) => {
                const related = projects.filter(({ filterCategory }) => filterCategory === projectCategory);
                return (
                  <li key={label} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[14rem_1fr] sm:items-center sm:gap-6">
                    <p className="font-medium">{label}</p>
                    {related.length > 0 && (
                      <p className="text-sm text-muted-foreground">
                        <span className="sr-only">Related projects: </span>
                        {related.map((project, index) => (
                          <span key={project.slug}>
                            {index > 0 && ", "}
                            <Link href={projectHref(project)} className="site-link inline-flex min-h-11 items-center text-foreground underline decoration-border underline-offset-4">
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
          </AboutRow>

          {organizations.length > 0 && (
            <AboutRow id="involvement-title" title="Organizations">
              <StaggerReveal distance={6} className="space-y-4">
                {organizations.map(({ id, title, organization, startDate, endDate }) => (
                  <li key={id}>
                    <p className="text-body-lg font-medium">{title}</p>
                    <p className="text-sm text-muted-foreground">
                      {organization} &middot; {startDate}{endDate ? ` \u2014 ${endDate}` : ""}
                    </p>
                  </li>
                ))}
              </StaggerReveal>
            </AboutRow>
          )}

          <nav aria-label="Continue" className="flex flex-wrap gap-x-8 border-t border-border py-6 md:justify-end">
            <TextLink href="/experience">View experience</TextLink>
            <TextLink href="/contact">Get in touch</TextLink>
          </nav>
        </Container>
      </main>
    </PageTransition>
  );
}
