"use client";

import { ArrowUpRight, SkipForward } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, type MouseEvent } from "react";
import { useText } from "@/components/providers/language-provider";
import { useDesk } from "@/components/workspace/launch";
import { focusWindow, useWindows } from "@/components/workspace/window-store";
import { songs, thumbnail, youtubeUrl } from "@/data/songs";
import { attach, music, play, setHidden, skip, stop } from "@/lib/music";
import { Controls } from "./controls";
import { Playlist } from "./playlist";

export function MusicApp() {
  const { music: text, newTab } = useText();
  const place = useRef<HTMLDivElement>(null);
  const desk = useDesk();
  const { index, status } = music.useValue();
  const state = useWindows().find(({ id }) => id === "music");
  // On its own page it is neither.
  const closed = desk && !state;
  const minimized = desk && !!state?.minimized;
  const song = songs[index];
  const failed = status === "error";

  useEffect(() => attach(place.current!), []);

  // At once, not after the window has faded out.
  useEffect(() => {
    if (closed) stop();
    else setHidden(minimized);
  }, [closed, minimized]);

  // A press inside the video never reaches this page. It only shows as focus moving into the iframe.
  useEffect(() => {
    function onBlur() {
      if (place.current?.contains(document.activeElement)) focusWindow("music");
    }
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, []);

  // The button that was pressed goes away with what it was in.
  function focusPlay(event: MouseEvent<HTMLElement>) {
    event.currentTarget.closest(".music")?.querySelector<HTMLElement>(".music-controls .music-play")?.focus({ preventScroll: true });
  }

  const link = (
    <a href={youtubeUrl(song)} target="_blank" rel="noopener" className="site-link inline-flex min-h-9 shrink-0 items-center gap-1 text-sm font-medium text-accent pointer-coarse:min-h-11">
      {text.openOnYouTube}<span className="sr-only"> {newTab}</span>
      <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );

  return (
    <div className="music">
      <div className="music-layout">
        <Playlist />
        <section aria-label={text.video} className="music-stage">
          {/* The player goes in here, and stays until the app closes. Nothing may lie on top of it. */}
          <div ref={place} className="music-video" hidden={status === "idle" || failed} />
          {status === "idle" && (
            <button type="button" aria-label={text.play(song.title, song.artist)} onClick={(event) => { play(); focusPlay(event); }} className="music-video relative cursor-pointer">
              <Image src={thumbnail(song, "sd")} alt="" fill sizes="640px" loading="eager" className="object-cover" />
            </button>
          )}
          {failed && (
            <div role="alert" className="music-video flex flex-col items-center justify-center gap-3 p-4 text-center text-sm">
              <p>{text.failed}</p>
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
                {link}
                <button type="button" onClick={(event) => { skip(1); focusPlay(event); }} className="flex min-h-9 cursor-pointer items-center gap-2 rounded-full bg-accent px-4 font-medium text-background hover:bg-accent-hover pointer-coarse:min-h-11">
                  <SkipForward size={14} fill="currentColor" aria-hidden="true" />
                  {text.next}
                </button>
              </div>
            </div>
          )}
          <div className="music-caption">
            <div className="min-w-0">
              <p className="line-clamp-2 font-display text-lg leading-snug font-semibold tracking-[-0.02em]">{song.title}</p>
              <p className="truncate text-sm text-muted-foreground">{song.artist}</p>
            </div>
            {!failed && link}
          </div>
          <p role="status" className="sr-only">{status === "playing" && text.nowPlaying(song.title, song.artist)}</p>
        </section>
        <Controls />
      </div>
    </div>
  );
}
