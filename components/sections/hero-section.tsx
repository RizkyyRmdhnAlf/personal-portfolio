import { BriefcaseBusiness, CodeXml, Mail } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { ParallaxImage } from "@/components/motion/parallax-image";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { profile } from "@/data/profile";
import { HeroActions } from "./hero-actions";

const socialLinks = [
  { label: "GitHub", href: profile.github, Icon: CodeXml },
  { label: "LinkedIn", href: profile.linkedin, Icon: BriefcaseBusiness },
  { label: "Email", href: profile.email && `mailto:${profile.email}`, Icon: Mail },
];

export function HeroSection() {
  const [first, middle, last] = profile.name.split(" ");

  return (
    <Section aria-labelledby="hero-title">
      <Container className="grid items-center gap-y-8 md:grid-cols-[3fr_2fr] md:gap-x-8 lg:gap-x-16">
        <div className="min-w-0">
          <FadeIn>
            <p className="text-meta text-accent">{profile.introduction}</p>
          </FadeIn>
          <h1
            id="hero-title"
            className="mt-5 text-[clamp(3rem,12vw,5rem)] leading-[1.04] md:text-[clamp(3rem,6.6vw,6rem)]"
          >
            <TextReveal>
              <span>{first} {middle} </span>
              <span>{last}<span className="text-accent">.</span></span>
            </TextReveal>
          </h1>
          <FadeIn delay={100} className="mt-6 max-w-[48ch] space-y-4 text-[clamp(1rem,1.3vw,1.125rem)] leading-relaxed">
            {profile.biography.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </FadeIn>
          <HeroActions projectsUrl={`${profile.github}?tab=repositories`} about={profile.about} />
          <StaggerReveal className="mt-4 flex flex-wrap gap-x-6" distance={6}>
            {socialLinks.map(({ label, href, Icon }) => href && (
              <li key={label}>
                <a href={href} className="site-link inline-flex min-h-11 items-center gap-2 text-sm">
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
          </StaggerReveal>
        </div>
        <FadeIn duration={600} distance={12} className="w-full max-w-[28rem] md:justify-self-end">
          <figure>
            <div className="flex aspect-[3/4] items-end overflow-hidden rounded-sm bg-surface">
              <ParallaxImage
                {...profile.portrait}
                alt={`Portrait of ${profile.name} outdoors`}
                sizes="(min-width: 1280px) 448px, (min-width: 768px) 37vw, (min-width: 488px) 448px, calc(100vw - 40px)"
                preload
              />
            </div>
            <figcaption className="text-meta mt-3">{profile.name}</figcaption>
          </figure>
        </FadeIn>
      </Container>
    </Section>
  );
}
