import type { Metadata } from "next";
import { AboutApp } from "@/components/apps/about";
import { ContactApp } from "@/components/apps/contact";
import { ExperienceApp } from "@/components/apps/experience";
import { GitHubApp } from "@/components/apps/github";
import { MusicApp } from "@/components/apps/music/music";
import { ProjectsWindow } from "@/components/apps/projects";
import { ResumeApp } from "@/components/apps/resume";
import { SettingsApp } from "@/components/apps/settings";
import { TerminalApp } from "@/components/apps/terminal";
import { PageTransition } from "@/components/motion/page-transition";
import { PersonData } from "@/components/person-data";
import { Desk } from "@/components/workspace/desk/desk";
import { WindowLayer } from "@/components/workspace/window-layer";

// Open windows are kept in the address, and all of those are this page.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <PersonData />
      <PageTransition>
        <Desk />
      </PageTransition>
      <WindowLayer
        content={{
          projects: <ProjectsWindow />,
          about: <AboutApp level={2} />,
          experience: <ExperienceApp level={2} />,
          terminal: <TerminalApp focus />,
          music: <MusicApp />,
          resume: <ResumeApp level={2} />,
          contact: <ContactApp level={2} />,
          settings: <SettingsApp level={2} />,
          github: <GitHubApp level={2} />,
        }}
      />
    </>
  );
}
