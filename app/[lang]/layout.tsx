import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Manrope } from "next/font/google";
import { CursorEffects } from "@/components/motion/cursor";
import { LanguageProvider } from "@/components/providers/language-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { CommandPalette } from "@/components/workspace/command-palette";
import { Dock } from "@/components/workspace/dock";
import { FlowingRiver } from "@/components/workspace/flowing-river";
import { LinkRouter } from "@/components/workspace/launch";
import { MenuBar } from "@/components/workspace/menu-bar";
import { SceneClock } from "@/components/workspace/scene-clock";
import { Screensaver } from "@/components/workspace/screensaver";
import { ShortcutsDialog } from "@/components/workspace/shortcuts-dialog";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { languages } from "@/lib/language";
import { preferencesScript } from "@/lib/preference-options";
import { shareCard, siteTitle, siteUrl } from "@/lib/site";
import { getLanguage, getText } from "@/lib/text/server";
import "../globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-plex-mono",
});

// Each page is built once per language. proxy.ts picks one, so addresses stay the same.
export function generateStaticParams() {
  return languages.map(({ value }) => ({ lang: value }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { language, text } = await getText();
  return {
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
    title: { default: siteTitle(language), template: `%s | ${profile.name}` },
    description: text.meta.site(profile.name),
    ...shareCard(language, "home", siteTitle(language)),
  };
}

// Lets the dock pad itself above the home indicator on notched phones.
export const viewport: Viewport = { viewportFit: "cover" };

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const language = await getLanguage();
  return (
    <html
      lang={language}
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${plexMono.variable} antialiased`}
    >
      <body className="isolate flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
        <LanguageProvider language={language}>
          <ThemeProvider>
            <SceneClock />
            {/* From back to front: the sky, the river lines, and the sun or moon. */}
            <div className="sky" aria-hidden="true" />
            <div className="wallpaper river" aria-hidden="true" />
            <FlowingRiver />
            <div className="sky-orb" aria-hidden="true" />
            <CursorEffects />
            <LinkRouter>
              <MenuBar />
              {/* Fixed to the bottom, but first in the tab order after the menu bar. */}
              <Dock />
              {children}
            </LinkRouter>
            <ShortcutsDialog />
            <CommandPalette
              projects={projects[language].map(({ slug, title, category, technologies = [] }) => ({
                slug, title, category, keywords: technologies.join(" "),
              }))}
            />
            <Screensaver />
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
