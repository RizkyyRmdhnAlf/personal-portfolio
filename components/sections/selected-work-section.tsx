import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Magnetic } from "@/components/motion/magnetic";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { ProjectPreview, ProjectRow } from "@/components/projects/project-preview";
import { projects } from "@/data/projects";

export function SelectedWorkSection() {
  const featured = projects.find((project) => project.featured);
  const supporting = projects.filter((project) => !project.featured);

  return (
    <Container>
      <Section
        id="work"
        tabIndex={-1}
        aria-labelledby="work-title"
        className="scroll-mt-20 border-t border-border pt-12 md:scroll-mt-24 md:pt-16"
      >
        <div className="mb-8 grid gap-4 md:mb-12 md:grid-cols-[2fr_1fr] md:items-end md:gap-12">
          <h2 id="work-title">
            <TextReveal>Selected projects.</TextReveal>
          </h2>
          <p className="max-w-[40ch]">
            A selection of projects from my coursework and technical experiments.
          </p>
        </div>
        {featured && (
          <FadeIn duration={600} distance={12} className="mb-10 lg:mb-16">
            <ProjectPreview project={featured} />
          </FadeIn>
        )}
        <StaggerReveal>
          {supporting.map((project) => (
            <ProjectRow key={project.slug} project={project} />
          ))}
        </StaggerReveal>
        <div className="flex border-t border-border pt-4 md:justify-end">
          <Link
            href="/projects"
            className="site-link group inline-flex text-sm font-medium text-accent"
          >
            <Magnetic>
              View all projects
              <ArrowRight
                aria-hidden="true"
                size={16}
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
              />
            </Magnetic>
          </Link>
        </div>
      </Section>
    </Container>
  );
}
