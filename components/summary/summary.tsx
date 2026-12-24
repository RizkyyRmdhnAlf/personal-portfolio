import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactLinks } from "@/components/contact/contact-links";
import { EmailAddress } from "@/components/contact/email-address";
import { ResumeLinks } from "@/components/contact/resume-link";
import { Footer } from "@/components/layout/footer";
import { Magnetic } from "@/components/motion/magnetic";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { ProjectCover } from "@/components/projects/project-cover";
import { Clock } from "@/components/workspace/desk/clock";
import { CurrentWork, GitHubWidget, RecentWidget } from "@/components/workspace/desk/github";
import { Notes } from "@/components/workspace/desk/notes";
import { PinnedList } from "@/components/workspace/desk/pinned-projects";
import { Polaroid } from "@/components/workspace/desk/polaroid";
import { Widget, WidgetLink } from "@/components/workspace/desk/widget";
import { bio, profile } from "@/data/profile";
import { getPinnedProjects, projectHref, projects } from "@/data/projects";
import { getText } from "@/lib/text/server";

async function Profile() {
  const { language, text } = await getText();
  const { biography, field } = bio[language];
  const { name, education, location } = profile;
  const [first, middle, last] = name.split(" ");
  const clock = { timeZone: profile.timeZone, label: profile.timeZoneLabel, place: location ?? "" };

  return (
    <section aria-labelledby="profile-name" className="grid min-w-0 gap-x-10 gap-y-6 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0">
        <h1 id="profile-name" className="text-[clamp(2.75rem,11.5vw,5rem)] leading-[0.96] font-bold tracking-[-0.06em] lg:text-[clamp(3.5rem,6.1vw,6.75rem)]">
          <TextReveal>
            <span>{first} {middle} </span>
            <span>{last}<span className="text-accent">.</span></span>
          </TextReveal>
        </h1>
        <FadeIn delay={120} distance={8} className="mt-5 max-w-[50ch] space-y-2 text-[1.0625rem]">
          {biography.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </FadeIn>
        <FadeIn delay={180} distance={8} className="mt-5 flex flex-wrap items-center gap-x-6 text-sm font-medium">
          <Link href="/about" className="group inline-flex rounded-lg bg-accent px-5 text-background hover:bg-accent-hover motion-safe:transition-colors">
            <Magnetic>
              {text.aboutMe}
              <ArrowRight size={16} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </Magnetic>
          </Link>
          <Link href="/contact" className="site-link inline-flex min-h-11 items-center">{text.getInTouch}</Link>
        </FadeIn>
      </div>
      <FadeIn delay={100} distance={14} duration={600} className="order-first flex items-center gap-6 sm:order-none sm:block sm:justify-self-end">
        <Polaroid className="w-32 shrink-0 sm:w-44 xl:w-52" sizes="(min-width: 1280px) 192px, (min-width: 640px) 160px, 112px" />
        {/* On phones the time sits beside the photo; larger screens have it in the side column. */}
        <Clock {...clock} className="min-w-0 text-[clamp(2.5rem,14vw,4.5rem)] sm:hidden" />
      </FadeIn>
      <div className="grid gap-x-10 gap-y-5 sm:col-span-full sm:grid-cols-[2fr_3fr]">
        <section aria-labelledby="education-widget" className="border-t border-border pt-3">
          <h2 id="education-widget" className="text-sm tracking-[-0.01em] text-muted-foreground">{text.summary.studying}</h2>
          <p className="mt-1 font-medium">{field}, {education.university}</p>
          <p className="text-sm text-muted-foreground">{text.summary.since} <time dateTime={String(education.startYear)}>{education.startYear}</time></p>
        </section>
        <section id="now" aria-labelledby="current-widget" className="border-t border-border pt-3">
          <h2 id="current-widget" className="mb-0.5 text-sm tracking-[-0.01em] text-muted-foreground">{text.github.workingOn}</h2>
          <CurrentWork />
        </section>
      </div>
    </section>
  );
}

// The whole portfolio on one plain, scrolling page. The solid background keeps the wallpaper
// lines out from behind the text.
export async function Summary() {
  const { language, text } = await getText();
  return (
    <main id="main" tabIndex={-1} className="grow bg-background">
      <div className="mx-auto w-full max-w-[108rem] px-(--gutter) pt-6 pb-4 lg:pt-8">
      <div className="grid gap-x-10 gap-y-7 lg:grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)] xl:gap-x-14">
        <Profile />
        <StaggerReveal as="div" delay={160} distance={10} className="flex min-w-0 flex-col gap-4 md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:gap-x-10">
          <Clock className="hidden sm:block" timeZone={profile.timeZone} label={profile.timeZoneLabel} place={profile.location ?? ""} />
          <Notes />
        </StaggerReveal>
      </div>
      <StaggerReveal as="div" delay={220} distance={12} className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1.15fr)_minmax(0,0.8fr)]">
        <Widget
          id="pinned"
          title={text.projects.pinned}
          className="md:col-span-2 lg:col-span-1"
          aside={<WidgetLink href="/projects" label={text.projects.all(projects.en.length)}>{text.projects.allShort(projects.en.length)}</WidgetLink>}
        >
          <PinnedList
            projects={getPinnedProjects(language).map((project) => ({
              slug: project.slug,
              href: projectHref(project),
              title: project.title,
              category: project.category,
              description: project.shortDescription,
              cover: <ProjectCover project={project} sizes="(min-width: 1024px) 320px, 100vw" className="size-full" />,
            }))}
          />
        </Widget>
        <GitHubWidget />
        <RecentWidget />
      </StaggerReveal>
      <section id="contact" aria-labelledby="summary-contact" className="mt-10 grid items-start gap-x-10 gap-y-5 border-t border-border pt-6 sm:grid-cols-[2fr_3fr]">
        <div className="min-w-0 space-y-4">
          <div>
            <h2 id="summary-contact" className="text-title">{text.contact.title}</h2>
            <p className="mt-1 text-muted-foreground">{text.contact.basedIn} {profile.location} ({profile.timeZoneLabel})</p>
          </div>
          <EmailAddress />
          <div className="no-print"><ResumeLinks /></div>
        </div>
        <div className="min-w-0 space-y-8">
          {profile.email && <div className="no-print"><ContactForm email={profile.email} /></div>}
          <ContactLinks />
        </div>
      </section>
      <Footer />
      </div>
    </main>
  );
}
