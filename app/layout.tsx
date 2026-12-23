import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Manrope } from "next/font/google";
import { CursorEffects } from "@/components/motion/cursor";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { CommandPalette } from "@/components/workspace/command-palette";
import { Dock } from "@/components/workspace/dock";
import { LinkRouter } from "@/components/workspace/launch";
import { MenuBar } from "@/components/workspace/menu-bar";
import { ShortcutsDialog } from "@/components/workspace/shortcuts-dialog";
import { projects } from "@/data/projects";
import { preferencesScript } from "@/lib/preference-options";
import { siteTitle } from "@/lib/site";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: "%s | Rizky Ramadhan Alfarizi",
  },
  description:
    "Software development, Internet of Things, and data visualization projects by Rizky Ramadhan Alfarizi, an Informatics student at Universitas Jambi.",
};

// Lets the dock pad itself above the home indicator on notched phones.
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${plexMono.variable} antialiased`}
    >
      <body className="isolate flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
        <ThemeProvider>
          <div className="wallpaper river" aria-hidden="true" />
          <CursorEffects />
          <LinkRouter>
            <MenuBar />
            {/* Fixed to the bottom, but first in the tab order after the menu bar. */}
            <Dock />
            {children}
          </LinkRouter>
          <ShortcutsDialog />
          <CommandPalette
            projects={projects.map(({ slug, title, category, technologies = [] }) => ({
              slug, title, category, keywords: technologies.join(" "),
            }))}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
