import { songs } from "@/data/songs";
import { createStore } from "./store";
import { ENDED, forgetYouTube, loadYouTube, PAUSED, PLAYING, type YouTubePlayer } from "./youtube";

// The one music player of the site. The Music app shows it, and the widget, the search, and the
// terminal control it. Nothing is loaded from YouTube until play() is called.

export type Repeat = "off" | "all" | "one";
type Music = {
  // The place of the current song in data/songs.ts.
  index: number;
  // Idle until something is played, and again after the player is closed.
  status: "idle" | "loading" | "playing" | "paused" | "error";
  shuffle: boolean;
  repeat: Repeat;
  // 0 to 100.
  volume: number;
};

export const music = createStore<Music>({ index: 0, status: "idle", shuffle: false, repeat: "off", volume: 80 });
// Apart from the rest, because it changes several times a second. Both are in seconds.
export const progress = createStore({ time: 0, duration: 0 });

export const isOn = ({ status }: Music) => status === "playing" || status === "loading";

// How long the player may take to answer before it counts as unavailable.
const PATIENCE = 15_000;

const natural = songs.map((_, index) => index);
let order = natural;

// Where the player goes: an element of the open Music app.
let host: HTMLElement | null = null;
let player: YouTubePlayer | null = null;
let ready = false;
// The song in the player.
let loaded: number | null = null;
// While its window is in the dock the player is paused, and `resume` says to go on afterwards.
let hidden = false;
let resume = false;
let attempt = 0;
let patience: ReturnType<typeof setTimeout> | undefined;
let ticker: ReturnType<typeof setInterval> | undefined;
// The player reports a new time or volume a little late, so its answers are ignored until then.
let quietUntil = 0;
let lastVolume = music.get().volume;

const update = (change: Partial<Music>) => music.set({ ...music.get(), ...change });

function shuffled(first?: number) {
  const rest = natural.filter((index) => index !== first);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return first === undefined ? rest : [first, ...rest];
}

function tick() {
  if (!player || !ready || Date.now() < quietUntil) return;
  const time = player.getCurrentTime();
  const duration = player.getDuration();
  // It can also be changed in the video itself.
  const volume = player.isMuted() ? 0 : player.getVolume();
  // Not known yet for this song.
  if (time === undefined || duration === undefined || volume === undefined) return;
  progress.set({ time, duration });
  if (volume !== music.get().volume) update({ volume });
}

function fail() {
  clearTimeout(patience);
  clearInterval(ticker);
  loaded = null;
  update({ status: "error" });
}

// Brings the player in line with the chosen song and whether it should play.
function sync() {
  if (!player || !ready) return;
  const state = music.get();
  const plays = isOn(state) && !hidden;
  if (loaded !== state.index) {
    loaded = state.index;
    const { youtubeId } = songs[state.index];
    if (plays) player.loadVideoById(youtubeId);
    else player.cueVideoById(youtubeId);
  } else if (plays) player.playVideo();
  else player.pauseVideo();
}

function onStateChange({ data }: { data: number }) {
  if (data === PLAYING) {
    // Started just before its window went to the dock.
    if (hidden) return player?.pauseVideo();
    update({ status: "playing" });
    clearInterval(ticker);
    ticker = setInterval(tick, 250);
    tick();
  } else if (data === PAUSED) {
    clearInterval(ticker);
    tick();
    if (music.get().status !== "error") update({ status: "paused" });
  } else if (data === ENDED) {
    clearInterval(ticker);
    finish();
  }
}

function finish() {
  const { index, repeat, shuffle } = music.get();
  if (repeat === "one") {
    player?.seekTo(0, true);
    player?.playVideo();
  } else if (order.indexOf(index) < order.length - 1) {
    select(order[order.indexOf(index) + 1], true);
  } else if (repeat === "all") {
    if (shuffle) order = shuffled();
    select(order[0], true);
  } else {
    update({ status: "paused" });
  }
}

async function create() {
  if (!host) return;
  const turn = ++attempt;
  clearTimeout(patience);
  patience = setTimeout(() => {
    discard();
    forgetYouTube();
    fail();
  }, PATIENCE);
  let YouTube;
  try {
    YouTube = await loadYouTube();
  } catch {
    if (turn === attempt) fail();
    return;
  }
  // Closed, or started again, while the script was loading.
  if (turn !== attempt || !host) return;
  // The API puts the iframe in place of this element and copies its attributes.
  const target = document.createElement("div");
  target.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  target.className = "block size-full";
  host.replaceChildren(target);
  loaded = music.get().index;
  player = new YouTube.Player(target, {
    host: "https://www.youtube-nocookie.com",
    videoId: songs[loaded].youtubeId,
    width: "100%",
    height: "100%",
    playerVars: { playsinline: 1, rel: 0, hl: document.documentElement.lang },
    events: {
      onReady: () => {
        ready = true;
        clearTimeout(patience);
        player?.setVolume(music.get().volume);
        quietUntil = Date.now() + 500;
        sync();
      },
      onStateChange,
      onError: fail,
      // The browser wants a press on the video itself.
      onAutoplayBlocked: () => update({ status: "paused" }),
    },
  });
}

function discard() {
  attempt++;
  clearTimeout(patience);
  clearInterval(ticker);
  player?.destroy();
  player = null;
  ready = false;
  loaded = null;
  host?.replaceChildren();
}

function select(index: number, plays: boolean) {
  if (index !== music.get().index) progress.set({ time: 0, duration: 0 });
  const { status } = music.get();
  update({ index, status: plays ? "loading" : status === "idle" ? "idle" : "paused" });
  // In the dock it waits for its window.
  if (hidden) resume = plays;
  if (player) sync();
  else if (plays) void create();
}

// Plays a song, or goes on with the current one. The Music app has to be open or about to open.
export function play(index = music.get().index) {
  select(index, true);
}

export function pause() {
  resume = false;
  update({ status: "paused" });
  sync();
}

export function playAll() {
  if (music.get().shuffle) order = shuffled();
  select(order[0], true);
}

// The next song, or with -1 the previous one. Before anything has played, this only chooses it.
export function skip(step: 1 | -1) {
  const { index, status } = music.get();
  const next = order[(order.indexOf(index) + step + order.length) % order.length];
  select(next, status !== "idle" && !hidden);
}

export function toggleShuffle() {
  const { shuffle, index } = music.get();
  order = shuffle ? natural : shuffled(index);
  update({ shuffle: !shuffle });
}

export function cycleRepeat() {
  const next = { off: "all", all: "one", one: "off" } as const;
  update({ repeat: next[music.get().repeat] });
}

export function seek(time: number) {
  progress.set({ ...progress.get(), time });
  quietUntil = Date.now() + 500;
  player?.seekTo(time, true);
}

export function setVolume(volume: number) {
  if (volume) lastVolume = volume;
  update({ volume });
  if (!ready) return;
  quietUntil = Date.now() + 500;
  if (volume) player?.unMute();
  player?.setVolume(volume);
}

export const toggleMute = () => setVolume(music.get().volume ? 0 : lastVolume);

// In the dock the song waits, and goes on from the same second when the window is back.
export function setHidden(next: boolean) {
  if (next === hidden) return;
  hidden = next;
  if (hidden) {
    resume = isOn(music.get());
    if (resume) update({ status: "paused" });
    sync();
  } else if (resume) {
    resume = false;
    play();
  }
}

export function stop() {
  discard();
  hidden = false;
  resume = false;
  progress.set({ time: 0, duration: 0 });
  update({ status: "idle" });
}

// Called with the place for the player when the Music app appears. Returns what to do when it goes.
export function attach(element: HTMLElement) {
  // An iframe that moves in the page loads again, so a new place starts with a new player.
  if (player) stop();
  host = element;
  if (music.get().status === "loading") void create();
  return () => {
    discard();
    host = null;
    // In development, React attaches everything twice in a row.
    setTimeout(() => { if (!host && music.get().status !== "idle") stop(); });
  };
}
