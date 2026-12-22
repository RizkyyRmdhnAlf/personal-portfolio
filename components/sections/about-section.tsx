import { existsSync } from "node:fs";
import { join } from "node:path";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { ParallaxImage } from "@/components/motion/parallax-image";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

function AboutPhoto() {
  const { aboutImage, name } = profile;
  const hasPhoto = existsSync(join(process.cwd(), "public", aboutImage.src));

  return (
    <div
      className={cn(
        "grid w-full max-w-md items-center self-center overflow-hidden rounded-sm bg-surface md:col-start-1 md:row-span-2 md:row-start-1",
        hasPhoto ? "aspect-[4/5]" : "aspect-[2/1] md:aspect-[4/5]",
      )}
    >
      {hasPhoto ? (
        <ParallaxImage
          {...aboutImage}
          width={900}
          height={1200}
          sizes="(min-width: 1280px) 448px, (min-width: 768px) 37vw, (min-width: 488px) 448px, calc(100vw - 40px)"
          style={{ aspectRatio: "3 / 4", objectFit: "cover" }}
        />
      ) : (
        <span aria-hidden="true" className="text-center font-display text-5xl font-semibold tracking-tight text-muted-foreground">
          {name.split(" ").map((part) => part[0]).join("")}
        </span>
      )}
    </div>
  );
}

export function AboutSection() {
  const { about, education, interests } = profile;

  return (
    <Container>
      <Section
        id="about"
        tabIndex={-1}
        aria-labelledby="about-title"
        className="grid scroll-mt-20 gap-y-8 border-t border-border pt-12 md:scroll-mt-24 md:grid-cols-[2fr_3fr] md:gap-x-10 md:pt-16 lg:gap-x-20"
      >
        <div className="md:col-start-2 md:row-start-1">
          <h2 id="about-title">
            <TextReveal>A little about me.</TextReveal>
          </h2>
          <FadeIn distance={12} className="mt-6 max-w-[58ch] space-y-4">
            {about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </FadeIn>
          <TextLink href="/about" className="mt-4">More about me</TextLink>
        </div>
        <AboutPhoto />
        <div className="grid gap-6 border-t border-border pt-6 sm:grid-cols-2 md:col-start-2 lg:gap-10">
          <div>
            <h3 className="text-meta mb-3 font-normal tracking-normal text-accent">Education</h3>
            <StaggerReveal distance={6} className="space-y-1">
              <li className="font-medium">{education.university}</li>
              <li>{education.field}</li>
              <li className="text-sm">{education.startYear} &mdash; Present</li>
            </StaggerReveal>
          </div>
          <div>
            <h3 className="text-meta mb-3 font-normal tracking-normal text-accent">Areas of interest</h3>
            <StaggerReveal distance={6} className="space-y-1">
              {interests.map(({ label }) => <li key={label}>{label}</li>)}
            </StaggerReveal>
          </div>
        </div>
      </Section>
    </Container>
  );
}
