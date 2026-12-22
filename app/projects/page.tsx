import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { ProjectArchive } from "@/components/projects/project-archive";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore projects by Rizky Ramadhan Alfarizi across web development, data visualization, Internet of Things, and cloud computing.",
};

export default function ProjectsPage() {
  return (
    <PageTransition>
      <main>
        <Container>
          <Section aria-labelledby="projects-title">
            <PageHeader id="projects-title" title="Projects.">
              A collection of things I&apos;ve built, explored, and learned from.
            </PageHeader>
            <div className="mt-14 md:mt-20 lg:mt-24">
              <ProjectArchive />
            </div>
          </Section>
        </Container>
      </main>
    </PageTransition>
  );
}
