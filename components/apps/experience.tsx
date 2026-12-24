import { ExperienceEntry } from "@/components/experience/experience-entry";
import { PageHeader, type Level } from "@/components/layout/page-header";
import { StaggerReveal } from "@/components/motion/reveal";
import { AppBody } from "@/components/workspace/page-frame";
import { experiences } from "@/data/experience";
import { getText } from "@/lib/text/server";

export async function ExperienceApp({ level = 1 }: { level?: Level }) {
  const { language, text } = await getText();
  return (
    <AppBody>
      <PageHeader id="experience-title" title={text.experience.title} level={level}>
        {text.experience.intro}
      </PageHeader>
      <StaggerReveal className="mt-10 @4xl:mt-14">
        {experiences[language].map((entry) => <ExperienceEntry key={entry.id} entry={entry} level={level} />)}
      </StaggerReveal>
    </AppBody>
  );
}
