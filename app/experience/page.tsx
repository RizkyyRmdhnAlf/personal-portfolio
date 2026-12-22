import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { StaggerReveal } from "@/components/motion/reveal";
import { ExperienceEntry } from "@/components/sections/experience-section";
import { TextLink } from "@/components/ui/text-link";
import { experiences } from "@/data/experience";

export const metadata: Metadata = {
  title: "Experience",
  description: "Explore Rizky's organizational leadership, academic collaboration, and development experience.",
};

export default function ExperiencePage() {
  return (
    <PageTransition>
      <main>
        <Container>
          <Section aria-labelledby="experience-title">
            <PageHeader id="experience-title" title="Experience.">
              A closer look at my organizational and academic experiences.
            </PageHeader>
            <StaggerReveal className="mt-14 md:mt-20 lg:mt-24">
              {experiences.map((entry) => (
                <ExperienceEntry key={entry.id} entry={entry} />
              ))}
            </StaggerReveal>
            <div className="mt-10 flex border-t border-border pt-4 md:mt-16 md:justify-end">
              <TextLink href="/contact">Get in touch</TextLink>
            </div>
          </Section>
        </Container>
      </main>
    </PageTransition>
  );
}
