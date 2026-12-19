import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Manrope } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { CursorEffects } from "@/components/motion/cursor";
import { ThemeProvider } from "@/components/providers/theme-provider";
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
    default: "Rizky Ramadhan Alfarizi | Developer Portfolio",
    template: "%s | Rizky Ramadhan Alfarizi",
  },
  description:
    "Software development, Internet of Things, and data visualization projects by Rizky Ramadhan Alfarizi, an Informatics student at Universitas Jambi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${plexMono.variable} antialiased`}
    >
      <body className="isolate flex flex-col">
        <ThemeProvider>
          <CursorEffects />
          <Navbar />
          {children}
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
