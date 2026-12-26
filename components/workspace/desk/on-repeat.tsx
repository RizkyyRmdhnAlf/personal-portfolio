"use client";

import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useText } from "@/components/providers/language-provider";
import { songs, thumbnail } from "@/data/songs";
import { isOn, music, pause, skip } from "@/lib/music";
import { usePlaySong } from "../use-play-song";

// The song of the Music app, with its main controls. The sound and the video stay in the app.
export function OnRepeat() {
  const { music: text } = useText();
  const state = music.useValue();
  const playSong = usePlaySong();
  const on = isOn(state);
  const song = songs[state.index];

  return (
    <div className="my-auto flex flex-wrap items-center gap-3 desk:flex-nowrap">
      <Image src={thumbnail(song)} alt="" width={125} height={71} className="aspect-video w-[max(7.8125rem,var(--cell)*0.95)] shrink-0 rounded-md bg-surface object-cover" />
      <div className="min-w-24 grow basis-0 desk:min-w-0">
        <p className="line-clamp-2 text-(length:--tile-text) leading-[1.35] font-medium">
          <Link href="/music" className="site-link">{song.title}</Link>
        </p>
        <p className="truncate text-(length:--tile-small) text-muted-foreground">{song.artist}</p>
      </div>
      <div className="mx-auto flex shrink-0 items-center gap-0.5 desk:mx-0">
        <button type="button" aria-label={text.previous} title={text.previous} onClick={() => skip(-1)} className="music-button size-8 pointer-coarse:size-11">
          <SkipBack size={16} fill="currentColor" aria-hidden="true" />
        </button>
        <button type="button" aria-label={on ? text.pause : text.play(song.title, song.artist)} onClick={() => (on ? pause() : playSong())} className="music-play size-10 pointer-coarse:size-11">
          {on ? <Pause size={17} fill="currentColor" aria-hidden="true" /> : <Play size={17} fill="currentColor" className="translate-x-px" aria-hidden="true" />}
        </button>
        <button type="button" aria-label={text.next} title={text.next} onClick={() => skip(1)} className="music-button size-8 pointer-coarse:size-11">
          <SkipForward size={16} fill="currentColor" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
