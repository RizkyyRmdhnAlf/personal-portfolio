import { FileText } from "lucide-react";
import type { ReactNode } from "react";
import { ResumePdf } from "@/components/contact/resume-link";
import { SocialLink } from "@/components/contact/social-link";
import type { Level } from "@/components/layout/page-header";
import { AppBody } from "@/components/workspace/page-frame";
import { PrintButton } from "@/components/ui/print-button";
import { experiences } from "@/data/experience";
import { bio, profile, professionalLinks } from "@/data/profile";
import { projects } from "@/data/projects";
import { technologies } from "@/data/technologies";
import { getText } from "@/lib/text/server";

function Block({ title, level, children }: { title: string; level: Level; children: ReactNode }) {
  const Heading = level === 1 ? "h2" : "h3";
  return (
    <section className="grid gap-x-8 gap-y-3 border-t border-border py-6 @xl:grid-cols-[9rem_1fr]">
      <Heading className="font-display text-base">{title}</Heading>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  );
}

function Entry({ title, meta, children }: { title: string; meta?: ReactNode; children?: ReactNode }) {
  return (
    <div className="break-inside-avoid">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <p className="font-medium">{title}</p>
        {meta && <p className="text-meta text-muted-foreground">{meta}</p>}
      </div>
      {children && <div className="text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

// Assembled from the same verified data as the rest of the site, so it never drifts.
export async function ResumeApp({ level = 1 }: { level?: Level }) {
  const { language, text } = await getText();
  const { field } = bio[language];
  const { name, education, location } = profile;
  const Heading = `h${level}` as const;
  const work = experiences[language].filter(({ category }) => category !== "Education");

  return (
    <AppBody className="mx-auto max-w-[54rem]">
      <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-border pb-4">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileText size={16} aria-hidden="true" />
          {text.resume.builtFrom}
        </p>
        <div className="flex flex-wrap gap-x-6">
          <ResumePdf />
          <PrintButton href={level === 1 ? undefined : "/resume"} />
        </div>
      </div>
      <div className="pb-6">
        <Heading id="resume-title" className="text-[clamp(1.875rem,5cqi,2.75rem)] tracking-[-0.045em]">{name}</Heading>
        <p className="mt-2 text-muted-foreground">
          {text.resume.studentAt(field, education.university)}{location && `, ${location}`}
        </p>
        <ul className="mt-1 flex flex-wrap gap-x-6 text-sm">
          {professionalLinks.map((link) => (
            <li key={link.label}>
              <SocialLink link={link} className="site-link inline-flex min-h-8 items-center text-accent wrap-anywhere pointer-coarse:min-h-11">
                {link.label === "Email" ? link.name : (
                  <>
                    <span className="print:hidden">{link.label}: {link.name}</span>
                    {/* Paper has no links, so it gets the address. */}
                    <span className="hidden print:inline">{link.href.replace(/^https:\/\/(www\.)?|\/$/g, "")}</span>
                  </>
                )}
              </SocialLink>
            </li>
          ))}
        </ul>
      </div>
      <Block title={text.resume.education} level={level}>
        <Entry title={education.university} meta={<>{education.startYear} &ndash; {text.resume.untilNow}</>}>{field}</Entry>
      </Block>
      <Block title={text.experience.title} level={level}>
        {work.map(({ id, title, organization, startDate, endDate, description, responsibilities }) => (
          <Entry key={id} title={title} meta={endDate ? `${startDate} \u2013 ${endDate === "Present" ? text.resume.untilNow : endDate}` : startDate}>
            <p className="text-foreground">{organization}</p>
            <p>{description}</p>
            {responsibilities && <p>{responsibilities.join(", ")}.</p>}
          </Entry>
        ))}
      </Block>
      <Block title={text.projects.title} level={level}>
        {projects[language].map(({ slug, title, category, shortDescription, technologies: stack }) => (
          <Entry key={slug} title={title} meta={category}>
            <p>{shortDescription}</p>
            {!!stack?.length && <p>{stack.join(", ")}</p>}
          </Entry>
        ))}
      </Block>
      <Block title={text.experience.skills} level={level}>
        <p>{technologies.map(({ name: skill }) => skill).join(", ")}</p>
      </Block>
    </AppBody>
  );
}
