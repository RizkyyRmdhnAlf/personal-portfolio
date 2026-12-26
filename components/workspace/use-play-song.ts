"use client";

import { play } from "@/lib/music";
import { useLaunch } from "./launch";
import { usePath } from "./use-path";

// Plays a song from anywhere, and brings up the Music app with it.
export function usePlaySong() {
  const pathname = usePath();
  const launch = useLaunch();
  return (index?: number) => {
    play(index);
    // On its own page the app is already there.
    if (pathname !== "/music") launch("/music");
  };
}
