// The parts of the YouTube IFrame Player API that this site uses.
export type YouTubePlayer = {
  playVideo(): void;
  pauseVideo(): void;
  loadVideoById(id: string): void;
  cueVideoById(id: string): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  setVolume(volume: number): void;
  getVolume(): number;
  isMuted(): boolean;
  unMute(): void;
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
};

type YouTube = {
  Player: new (target: HTMLElement, options: {
    host: string;
    videoId: string;
    width: string;
    height: string;
    playerVars: Record<string, string | number>;
    events: {
      onReady: () => void;
      onStateChange: (event: { data: number }) => void;
      onError: () => void;
      onAutoplayBlocked: () => void;
    };
  }) => YouTubePlayer;
};

declare global {
  interface Window {
    YT?: YouTube;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export const ENDED = 0;
export const PLAYING = 1;
export const PAUSED = 2;

let api: Promise<YouTube> | undefined;

// Adds the script to the page at the first call, so nothing comes from YouTube before that.
export function loadYouTube() {
  api ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      forgetYouTube();
      reject(new Error("The YouTube player could not be loaded"));
    };
    document.head.append(script);
  });
  return api;
}

// After a failure, so the next attempt starts over.
export function forgetYouTube() {
  api = undefined;
  delete window.YT;
}
