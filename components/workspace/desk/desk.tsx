import { Suspense } from "react";
import { StaggerReveal } from "@/components/motion/reveal";
import { profile, welcomeNote } from "@/data/profile";
import { getLanguage } from "@/lib/text/server";
import { AppRow } from "./app-row";
import { Clock } from "./clock";
import { DeskWidget, DropMark } from "./desk-widget";
import { DesktopIcons } from "./desktop-icons";
import { DesktopSurface } from "./desktop-surface";
import { Notes } from "./notes";
import { GitHubTile, NowTile, PinnedTile, ProfileTile, SongsTile } from "./tiles";
import { Weather } from "./weather";

// The desktop: one screen, no scrolling, between the menu bar and the dock. Widgets sit on a
// grid of square cells (widget-grid.ts) and can be moved. Smaller screens show the same widgets
// as a scrolling home screen, in source order.
export async function Desk() {
  const welcome = welcomeNote[await getLanguage()];
  return (
    <DesktopSurface>
      <StaggerReveal as="div" stagger={50} distance={8} className="desk-grid">
        <DeskWidget id="profile"><ProfileTile /></DeskWidget>
        <AppRow />
        <DeskWidget id="clock">
          <Clock timeZone={profile.timeZone} label={profile.timeZoneLabel} place={profile.location ?? ""} compact>
            <Suspense fallback={null}><Weather /></Suspense>
          </Clock>
        </DeskWidget>
        <DeskWidget id="now"><NowTile /></DeskWidget>
        <DeskWidget id="notes"><Notes welcome={welcome} signature={`- ${profile.shortName}`} className="desk:min-h-0" /></DeskWidget>
        <DeskWidget id="github"><GitHubTile /></DeskWidget>
        <DeskWidget id="songs"><SongsTile /></DeskWidget>
        <DeskWidget id="pinned"><PinnedTile /></DeskWidget>
        <DropMark />
      </StaggerReveal>
      <DesktopIcons />
    </DesktopSurface>
  );
}
