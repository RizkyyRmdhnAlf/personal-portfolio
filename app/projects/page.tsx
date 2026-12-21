import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { FadeIn, TextReveal } from "@/components/motion/reveal";
import { ProjectArchive } from "@/components/projects/project-archive";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore projects by Rizky Ramadhan Alfarizi across web development, data visualization, Internet of Things, and cloud computing.",
};

export default function ProjectsPage() {
  return (
    <main>
      <Container>
        <Section aria-labelledby="projects-title">
          <div className="grid gap-6 md:grid-cols-[3fr_2fr] md:items-end md:gap-12">
            <h1 id="projects-title" className="text-display tracking-[-0.05em]">
              <TextReveal>Projects.</TextReveal>
            </h1>
            <FadeIn distance={8} delay={150}>
              <p className="text-body-lg max-w-[34ch] md:pb-3">
                A collection of things I&apos;ve built, explored, and learned from.
              </p>
            </FadeIn>
          </div>
          <div className="mt-14 md:mt-20 lg:mt-24">
            <ProjectArchive />
          </div>
        </Section>
      </Container>
    </main>
  );
}
