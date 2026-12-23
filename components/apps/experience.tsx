import { ExperienceEntry } from "@/components/experience/experience-entry";
import { PageHeader, type Level } from "@/components/layout/page-header";
import { StaggerReveal } from "@/components/motion/reveal";
import { AppBody } from "@/components/workspace/page-frame";
import { experiences } from "@/data/experience";

export function ExperienceApp({ level = 1 }: { level?: Level }) {
  return (
    <AppBody>
      <PageHeader id="experience-title" title="Experience" level={level}>
        My organizational and academic experience, inside and outside the classroom.
      </PageHeader>
      <StaggerReveal className="mt-10 @4xl:mt-14">
        {experiences.map((entry) => <ExperienceEntry key={entry.id} entry={entry} level={level} />)}
      </StaggerReveal>
    </AppBody>
  );
}
