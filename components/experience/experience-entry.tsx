import Image from "next/image";
import type { Level } from "@/components/layout/page-header";
import { FadeIn } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";
import { experienceCategories } from "@/data/experience";
import { getProject, projectHref } from "@/data/projects";
import { publicAssetExists } from "@/lib/assets";
import { getText } from "@/lib/text/server";
import type { Experience } from "@/types/experience";

function ExperienceImages({ entry }: { entry: Experience }) {
  const photos = [
    ...(entry.image && entry.imageAlt
      ? [{ image: entry.image, imageAlt: entry.imageAlt }]
      : []),
    ...(entry.documentation ?? []),
  ].filter(({ image }) => publicAssetExists(image));

  if (!photos.length) return null;

  return (
    <FadeIn distance={8} className="mt-8 grid grid-cols-2 gap-3">
      {photos.map(({ image, imageAlt }) => {
        const wide = photos.length === 1 || image === entry.image;
        return (
          <div
            key={image}
            className={`relative overflow-hidden rounded-sm ${wide ? "col-span-2 aspect-video" : "aspect-[4/3]"}`}
          >
            <Image
              src={image}
              alt={imageAlt}
              fill
              sizes={wide
                ? "(min-width: 1408px) 840px, (min-width: 768px) 64vw, 100vw"
                : "(min-width: 1408px) 420px, (min-width: 768px) 32vw, 50vw"}
              className="object-cover"
            />
          </div>
        );
      })}
    </FadeIn>
  );
}

export async function ExperienceEntry({ entry, level = 1 }: { entry: Experience; level?: Level }) {
  const { language, text } = await getText();
  const Heading = level === 1 ? "h2" : "h3";
  const { id, startDate, endDate, responsibilities, activities, skills, contributions, lessonsLearned } = entry;
  const project = entry.relatedProject ? getProject(entry.relatedProject, language) : undefined;
  const notes = [
    { label: text.experience.contributions, items: contributions },
    { label: text.whatILearned, items: lessonsLearned },
  ].filter((note): note is { label: string; items: readonly string[] } => !!note.items?.length);

  return (
    <li className="border-t border-border py-7 last:pb-0 @2xl:py-10">
      <article
        aria-labelledby={id}
        className="grid gap-y-4 @2xl:grid-cols-[1fr_2fr] @2xl:gap-x-12"
      >
        <div className="text-meta flex flex-wrap items-baseline gap-x-5 gap-y-2 @2xl:flex-col @2xl:pt-1">
          <p>
            <time dateTime={String(startDate)}>{startDate}</time>
            {endDate && <> &mdash; {endDate === "Present" ? text.present : endDate}</>}
          </p>
          <p className="text-accent">{experienceCategories[entry.category][language]}</p>
        </div>
        <div>
          <Heading id={id} className={entry.featured ? "text-[clamp(1.75rem,4.5cqi,2.75rem)]" : "text-title"}>
            {entry.title}
          </Heading>
          <p className="mt-2 font-medium text-accent">{entry.organization}</p>
          <p className="mt-4 max-w-[58ch]">{entry.description}</p>
          {(responsibilities || activities) && (
            <dl className="mt-6 grid gap-6 @xl:grid-cols-2 @2xl:grid-cols-1 @4xl:grid-cols-2">
              {[
                { label: text.experience.responsibilities, items: responsibilities },
                { label: text.experience.activities, items: activities },
              ].map(({ label, items }) => items && (
                <div key={label}>
                  <dt className="text-meta mb-3 text-accent">{label}</dt>
                  <dd>
                    <ul className="space-y-1 text-sm">
                      {items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {skills && (
            <p className="mt-5 text-sm">
              <span className="text-meta mr-3 text-accent">{text.experience.skills}</span>
              {skills.join(" / ")}
            </p>
          )}
          {notes.map(({ label, items }) => (
            <div key={label} className="mt-6 max-w-[58ch]">
              <p className="text-meta mb-2 font-normal tracking-normal text-accent">{label}</p>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ))}
          {project && (
            <TextLink href={projectHref(project)} className="mt-4">
              {text.experience.caseStudy(project.title)}
            </TextLink>
          )}
          <ExperienceImages entry={entry} />
        </div>
      </article>
    </li>
  );
}
