import { PageTransition } from "@/components/motion/page-transition";
import { AboutSection } from "@/components/sections/about-section";
import { ContactSection } from "@/components/sections/contact-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { HeroSection } from "@/components/sections/hero-section";
import { SelectedWorkSection } from "@/components/sections/selected-work-section";
import { TechnologySection } from "@/components/sections/technology-section";

export default function Home() {
  return (
    <PageTransition>
      <main>
        <HeroSection />
        <SelectedWorkSection />
        <AboutSection />
        <ExperienceSection />
        <TechnologySection />
        <ContactSection />
      </main>
    </PageTransition>
  );
}
