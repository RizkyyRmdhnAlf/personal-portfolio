"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useText } from "@/components/providers/language-provider";
import { profile } from "@/data/profile";
import { songs, thumbnail, youtubeUrl } from "@/data/songs";
import { isOn, music, pause, play, playAll } from "@/lib/music";

export function Playlist() {
  const { music: text, newTab } = useText();
  const state = music.useValue();
  const on = isOn(state);

  return (
    <section aria-labelledby="playlist-title" className="music-list">
      <div className="flex items-center justify-between gap-3 p-4 pb-3">
        <div className="min-w-0">
          <h2 id="playlist-title" className="text-lg">{text.playlist(profile.shortName)}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{text.count(songs.length)}</p>
        </div>
        <button type="button" onClick={playAll} className="flex min-h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-border px-4 text-sm font-medium hover:border-muted-foreground pointer-coarse:min-h-11">
          <Play size={13} fill="currentColor" aria-hidden="true" />
          {text.playAll}
        </button>
      </div>
      <ol className="px-2 pb-2">
        {songs.map((song, index) => {
          const { title, artist, youtubeId } = song;
          const current = index === state.index;
          const playing = current && on;
          return (
            <li key={youtubeId} className="song-row">
              <button
                type="button"
                aria-current={current || undefined}
                aria-label={playing ? text.pauseSong(title, artist) : text.play(title, artist)}
                onClick={() => (playing ? pause() : play(index))}
                className="song-button"
              >
                <span className="song-number text-sm tabular-nums text-muted-foreground">
                  {current && state.status !== "idle"
                    ? <span className="equalizer" data-moving={state.status === "playing"}><i /><i /><i /></span>
                    : <span>{index + 1}</span>}
                  {playing ? <Pause size={15} fill="currentColor" aria-hidden="true" /> : <Play size={15} fill="currentColor" aria-hidden="true" />}
                </span>
                <Image src={thumbnail(song)} alt="" width={125} height={71} className="h-[4.4375rem] w-[7.8125rem] shrink-0 rounded-md bg-surface object-cover" />
                <span className="min-w-0 text-sm leading-snug">
                  <span className={current ? "block font-medium text-accent" : "block font-medium"}>{title}</span>
                  <span className="mt-0.5 block text-[0.8125rem] text-muted-foreground">{artist}</span>
                </span>
              </button>
              <a
                href={youtubeUrl(song)}
                target="_blank"
                rel="noopener"
                aria-label={`${text.openSong(title)} ${newTab}`}
                title={text.openOnYouTube}
                className="music-button size-9 pointer-coarse:size-11"
              >
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
