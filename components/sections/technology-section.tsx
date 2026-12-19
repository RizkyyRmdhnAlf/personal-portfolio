import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { technologies } from "@/data/technologies";

const groups = Object.groupBy(technologies, (tool) => tool.category);

export function TechnologySection() {
  return (
    <Container>
      <Section
        id="technology"
        aria-labelledby="technology-title"
        className="border-t border-border pt-12 md:pt-16"
      >
        <div className="mb-8 grid gap-4 md:mb-12 md:grid-cols-[3fr_2fr] md:items-end md:gap-12">
          <h2 id="technology-title">
            <TextReveal>Tools &amp; technologies.</TextReveal>
          </h2>
          <FadeIn>
            <p className="max-w-[42ch]">
              Technologies I&apos;ve worked with throughout my projects and coursework.
            </p>
          </FadeIn>
        </div>
        <StaggerReveal stagger={55} distance={8}>
          {Object.entries(groups).map(([category, tools], index) => (
            <li
              key={category}
              className="grid gap-3 border-t border-border py-6 last:pb-0 md:grid-cols-[2fr_3fr] md:items-baseline md:gap-10 md:py-8"
            >
              <h3 className="flex items-baseline gap-4 text-[clamp(1.125rem,1.65vw,1.375rem)] leading-snug tracking-tight">
                <span aria-hidden="true" className="text-meta font-normal tracking-normal text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {category}
              </h3>
              <ul
                aria-label={category}
                className="flex flex-wrap gap-x-6 gap-y-2 font-sans"
              >
                {tools.map(({ id, name }) => (
                  <li
                    key={id}
                    className="hover:text-accent motion-safe:transition-colors motion-safe:duration-250"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </StaggerReveal>
      </Section>
    </Container>
  );
}
