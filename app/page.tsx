import { AboutApp } from "@/components/apps/about";
import { ContactApp } from "@/components/apps/contact";
import { ExperienceApp } from "@/components/apps/experience";
import { GitHubApp } from "@/components/apps/github";
import { ProjectsWindow } from "@/components/apps/projects";
import { ResumeApp } from "@/components/apps/resume";
import { SettingsApp } from "@/components/apps/settings";
import { TerminalApp } from "@/components/apps/terminal";
import { PageTransition } from "@/components/motion/page-transition";
import { Desk } from "@/components/workspace/desk/desk";
import { WindowLayer } from "@/components/workspace/window-layer";

export default function Home() {
  return (
    <>
      <PageTransition>
        <Desk />
      </PageTransition>
      <WindowLayer
        content={{
          projects: <ProjectsWindow />,
          about: <AboutApp level={2} />,
          experience: <ExperienceApp level={2} />,
          terminal: <TerminalApp focus />,
          resume: <ResumeApp level={2} />,
          contact: <ContactApp level={2} />,
          settings: <SettingsApp level={2} />,
          github: <GitHubApp level={2} />,
        }}
      />
    </>
  );
}
