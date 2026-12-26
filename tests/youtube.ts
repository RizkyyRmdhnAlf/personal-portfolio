import { test as base, type Page } from "@playwright/test";

// Stands in for YouTube in the browser: the script of the player and the page inside the iframe. The
// thumbnails come from the site's own server, see thumbnails.mjs.
export type FakeYouTube = { players: number; calls: string[]; time: number; silent: boolean; finish: () => void; fail: () => void };

function install() {
  const fake: FakeYouTube = { players: 0, calls: [], time: 0, silent: false, finish: () => {}, fail: () => {} };
  type Options = {
    host: string;
    videoId: string;
    events: { onReady: () => void; onStateChange: (event: { data: number }) => void; onError: () => void };
  };
  class Player {
    iframe = document.createElement("iframe");
    volume = 100;
    constructor(target: HTMLElement, { host, videoId, events }: Options) {
      fake.players++;
      for (const { name, value } of target.attributes) this.iframe.setAttribute(name, value);
      this.iframe.src = `${host}/embed/${videoId}`;
      target.replaceWith(this.iframe);
      this.tell = (data) => setTimeout(() => events.onStateChange({ data }));
      fake.finish = () => events.onStateChange({ data: 0 });
      fake.fail = () => events.onError();
      setTimeout(events.onReady, 20);
    }
    tell: (data: number) => void;
    playVideo() { fake.calls.push("play"); this.tell(1); }
    pauseVideo() { fake.calls.push("pause"); this.tell(2); }
    loadVideoById(id: string) { fake.calls.push(`load ${id}`); fake.time = 0; this.tell(1); }
    cueVideoById(id: string) { fake.calls.push(`cue ${id}`); fake.time = 0; this.tell(5); }
    seekTo(time: number) { fake.calls.push(`seek ${time}`); fake.time = time; }
    setVolume(volume: number) { this.volume = volume; }
    getVolume() { return fake.silent ? undefined : this.volume; }
    isMuted() { return fake.silent ? undefined : false; }
    unMute() {}
    getCurrentTime() { return fake.silent ? undefined : fake.time; }
    getDuration() { return fake.silent ? undefined : 200; }
    destroy() { fake.calls.push("destroy"); this.iframe.remove(); }
  }
  Object.assign(window, { YT: { Player }, fakeYouTube: fake });
  (window as unknown as { onYouTubeIframeAPIReady: () => void }).onYouTubeIframeAPIReady();
}

// Only for tests that play something. Watching the requests turns off the browser's cache, which would
// make every other test slower.
export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.route(/^https:\/\/[^/]*(youtube|ytimg|google)/, (route) => {
      const url = route.request().url();
      if (url.endsWith("/iframe_api")) return route.fulfill({ contentType: "text/javascript", body: `(${install})()` });
      if (url.includes("/embed/")) return route.fulfill({ contentType: "text/html", body: "<p>Video</p>" });
      return route.abort();
    });
    await provide(context);
  },
});

// What the player was told so far. Undefined until something is played.
export const youtube = (page: Page) =>
  page.evaluate(() => {
    const fake = (window as unknown as { fakeYouTube?: FakeYouTube }).fakeYouTube;
    return fake && { players: fake.players, calls: fake.calls };
  });

export const inYouTube = (page: Page, action: "finish" | "fail") =>
  page.evaluate((name) => (window as unknown as { fakeYouTube: FakeYouTube }).fakeYouTube[name](), action);

// The real player has no answers yet right after a change of song.
export const setSilent = (page: Page, silent: boolean) =>
  page.evaluate((value) => { (window as unknown as { fakeYouTube: FakeYouTube }).fakeYouTube.silent = value; }, silent);

export const setTime = (page: Page, time: number) =>
  page.evaluate((value) => { (window as unknown as { fakeYouTube: FakeYouTube }).fakeYouTube.time = value; }, time);
