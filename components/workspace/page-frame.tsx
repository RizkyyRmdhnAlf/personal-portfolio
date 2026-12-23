import { PictureInPicture2, X } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { PageTransition } from "@/components/motion/page-transition";
import { getApp, type AppId } from "@/data/apps";
import { AppIcon } from "./app-icon";

// An app on its own page: the whole screen on phones, a nearly full window from tablets up.
export function PageFrame({ app: id, detail, children }: { app: AppId; detail?: string; children: ReactNode }) {
  const app = getApp(id);
  const target = detail ? `${id}/${detail}` : id;

  return (
    <PageTransition key={target}>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[84rem] grow md:px-(--gutter) md:pt-5">
        <div className="page-sheet bg-panel md:overflow-hidden md:rounded-xl md:border md:border-border md:max-lg:min-h-[calc(100dvh-var(--bar)-var(--dock-space)-1.25rem)]">
          <div className="window-bar hidden md:flex">
            <div className="window-controls">
              <Link href="/" aria-label="Close and return to the desktop" title="Back to the desktop" data-control="close">
                <X size={9} strokeWidth={3.5} aria-hidden="true" />
              </Link>
            </div>
            <p aria-hidden="true" className="flex items-center gap-2 px-2 font-display text-sm font-semibold">
              <AppIcon id={id} className="size-4.5" />
              {app?.label}
              {detail && <span className="text-meta font-normal text-muted-foreground">/ {detail}</span>}
            </p>
            <Link href={`/?open=${target}`} aria-label="Open as a window on the desktop" title="Open as a window" className="site-link ml-auto hidden h-full w-11 place-items-center desk:grid">
              <PictureInPicture2 size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="@container">{children}</div>
        </div>
        <Footer />
      </main>
    </PageTransition>
  );
}

// Shared inner spacing for app content, on a page and in a window.
export function AppBody({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`px-5 py-8 @2xl:px-10 @2xl:py-10 @5xl:px-14 @5xl:py-14 ${className}`}>{children}</div>;
}
