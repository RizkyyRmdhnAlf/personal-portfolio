"use client";

import { Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { useText } from "@/components/providers/language-provider";
import { songs } from "@/data/songs";
import { cycleRepeat, isOn, music, pause, play, progress, seek, setVolume, skip, toggleMute, toggleShuffle } from "@/lib/music";
import { cn } from "@/lib/utils";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

// How much of the slider is filled, for .slider in globals.css.
const filled = (share: number) => ({ "--filled": `${share * 100}%` }) as CSSProperties;

function Progress() {
  const { music: text } = useText();
  const { time, duration } = progress.useValue();
  // Where the pointer has the handle. The song only jumps there once it is let go.
  const [held, setHeld] = useState<number | null>(null);
  const pressed = useRef(false);
  const at = held ?? Math.min(time, duration);

  function release() {
    pressed.current = false;
    if (held !== null) seek(held);
    setHeld(null);
  }

  return (
    <div className="music-progress text-meta text-muted-foreground">
      <span className="tabular-nums">{clock(at)}</span>
      <input
        type="range"
        aria-label={text.position}
        aria-valuetext={text.positionOf(clock(at), clock(duration))}
        min={0}
        max={Math.max(Math.floor(duration), 1)}
        step={1}
        value={Math.floor(at)}
        disabled={!duration}
        style={filled(duration ? at / duration : 0)}
        onPointerDown={() => { pressed.current = true; }}
        onPointerUp={release}
        onPointerCancel={() => { pressed.current = false; setHeld(null); }}
        onChange={({ target }) => (pressed.current ? setHeld(Number(target.value)) : seek(Number(target.value)))}
        className="slider min-w-0 grow"
      />
      <span className="tabular-nums">{clock(duration)}</span>
    </div>
  );
}

const plain = "music-button size-10 pointer-coarse:size-11";

export function Controls() {
  const { music: text } = useText();
  const state = music.useValue();
  const { index, shuffle, repeat, volume } = state;
  const on = isOn(state);
  const song = songs[index];
  const RepeatIcon = repeat === "one" ? Repeat1 : Repeat;
  const VolumeIcon = volume === 0 ? VolumeX : volume < 50 ? Volume1 : Volume2;

  return (
    <div role="group" aria-label={text.controls} className="music-controls">
      <div className="music-buttons">
        <button type="button" aria-label={text.shuffle} title={text.shuffle} aria-pressed={shuffle} onClick={toggleShuffle} className={cn(plain, shuffle && "text-accent")}>
          <Shuffle size={17} aria-hidden="true" />
        </button>
        <button type="button" aria-label={text.previous} title={text.previous} onClick={() => skip(-1)} className={plain}>
          <SkipBack size={19} fill="currentColor" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={on ? text.pause : text.play(song.title, song.artist)}
          onClick={() => (on ? pause() : play())}
          className="music-play mx-1.5 size-13"
        >
          {on ? <Pause size={22} fill="currentColor" aria-hidden="true" /> : <Play size={22} fill="currentColor" className="translate-x-0.5" aria-hidden="true" />}
        </button>
        <button type="button" aria-label={text.next} title={text.next} onClick={() => skip(1)} className={plain}>
          <SkipForward size={19} fill="currentColor" aria-hidden="true" />
        </button>
        <button type="button" aria-label={text.repeat[repeat]} title={text.repeat[repeat]} onClick={cycleRepeat} className={cn(plain, repeat !== "off" && "text-accent")}>
          <RepeatIcon size={17} aria-hidden="true" />
        </button>
      </div>
      <Progress />
      <div className="music-volume">
        <button type="button" aria-label={volume ? text.mute : text.unmute} title={volume ? text.mute : text.unmute} onClick={toggleMute} className={plain}>
          <VolumeIcon size={18} aria-hidden="true" />
        </button>
        <input
          type="range"
          aria-label={text.volume}
          aria-valuetext={`${volume}%`}
          min={0}
          max={100}
          step={5}
          value={volume}
          style={filled(volume / 100)}
          onChange={({ target }) => setVolume(Number(target.value))}
          className="slider min-w-0 grow"
        />
      </div>
    </div>
  );
}
