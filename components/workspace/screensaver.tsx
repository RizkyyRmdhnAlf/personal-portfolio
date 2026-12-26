"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { motionAllowed, useMotionAllowed } from "@/components/motion/settings";
import { profile } from "@/data/profile";
import { isOn, music } from "@/lib/music";
import { notify } from "@/lib/notice";
import { sceneFor } from "@/lib/preference-options";
import { usePreferences } from "@/lib/preferences";
import { createStore } from "@/lib/store";
import { currentText } from "@/lib/text/desktop";
import { SCREENSAVER, useRiver } from "./flowing-river";
import { useDesk } from "./launch";
import { Logo } from "./logo";
import { useLocalTime } from "./use-local-time";

const IDLE = 2 * 60_000;
// The same as the fade of .screensaver in globals.css.
const FADE = 600;
// Whoever starts it by hand is still moving the mouse.
const PATIENCE = 1200;
// In pixels. Less than this is a table that shakes.
const MOVED = 2;
// The click comes right after the press that woke the page has ended.
const REST_OF_PRESS = 100;

// "leaving" while it fades away. The desktop works again from then on.
const saver = createStore<"off" | "on" | "leaving">("off");
export const useSaver = saver.useValue;

let fading: ReturnType<typeof setTimeout> | undefined;
let guard: AbortController | undefined;
// Where the mouse was last seen.
let pointer: { x: number; y: number } | undefined;

// Also kept on <html>, where CSS fades the desktop and stops what moves on it.
function set(state: "off" | "on" | "leaving") {
  clearTimeout(fading);
  saver.set(state);
  const { dataset } = document.documentElement;
  if (state === "off") delete dataset.saving;
  else dataset.saving = state;
}

function wake() {
  if (saver.get() !== "on") return;
  if (!motionAllowed()) return set("off");
  set("leaving");
  fading = setTimeout(() => set("off"), FADE);
}

// Without a fade, and without waiting for the visitor.
function leave() {
  guard?.abort();
  if (saver.get() !== "off") set("off");
}

const input = [
  "pointermove", "pointerdown", "pointerup", "pointercancel", "mousedown", "mouseup", "click", "auxclick", "dblclick",
  "contextmenu", "touchstart", "touchend", "wheel", "keydown", "keypress", "keyup",
];

function show(patience = 0) {
  if (saver.get() === "on") return;
  set("on");
  let released = false;
  const patientUntil = performance.now() + patience;
  // What woke the page: the code of a key, or "pointer".
  let wokenBy = "";
  guard?.abort();
  const controller = guard = new AbortController();

  // Hears everything before the page does. The press that wakes the page is kept from it entirely, up
  // to its click or the release of its key, and so are other keys until then, such as the K of Ctrl+K.
  function onInput(event: Event) {
    const { type } = event;
    const { code, repeat } = event as KeyboardEvent;
    const key = type === "keydown" && !repeat;
    // A new press is for the page again. The same key twice was let go where the page couldn't hear it.
    if (wokenBy && (type === "pointerdown" || (key && (released || wokenBy === "pointer" || wokenBy === code)))) {
      return controller.abort();
    }
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();

    if (!wokenBy) {
      if (type === "pointermove") {
        const { screenX: x, screenY: y } = event as PointerEvent;
        const still = pointer && Math.hypot(x - pointer.x, y - pointer.y) <= MOVED;
        if (performance.now() < patientUntil) pointer = { x, y };
        else if (!still) {
          wake();
          controller.abort();
        }
        return;
      }
      // A click without a press comes from a screen reader, for example.
      if (performance.now() < patientUntil || !(key || type === "pointerdown" || type === "wheel" || type === "click")) return;
      wake();
      if (type === "wheel") return controller.abort();
      wokenBy = key ? code || "key" : "pointer";
    }
    if (["pointerup", "pointercancel", "click"].includes(type) || (type === "keyup" && code === wokenBy)) {
      released = true;
      setTimeout(() => controller.abort(), REST_OF_PRESS);
    }
  }
  for (const type of input) window.addEventListener(type, onInput, { capture: true, passive: false, signal: controller.signal });
}

// From the right-click menu and the search. A song has its video in view, and nothing goes over that.
export function startScreensaver() {
  if (isOn(music.get())) notify(currentText().desk.saverWaits);
  else show(PATIENCE);
}

const typing = () => !!document.activeElement?.closest(
  "textarea, [contenteditable], input:not([type=radio], [type=checkbox], [type=range], [type=button])",
);

// Shows it after two minutes without any input.
function watch() {
  let last = Date.now();
  let timer = 0;
  // Something can be held in its place, such as a window that is being moved.
  let held = false;

  function check() {
    clearTimeout(timer);
    if (document.hidden) return;
    if (held || typing()) last = Date.now();
    const left = last + IDLE - Date.now();
    if (left > 0) timer = window.setTimeout(check, left);
    else show();
  }
  function onInput(event: Event) {
    if (event.type === "pointermove") {
      const { screenX: x, screenY: y } = event as PointerEvent;
      // Browsers can repeat the last position when something moves under the mouse.
      if (x === pointer?.x && y === pointer.y) return;
      pointer = { x, y };
    }
    if (event.type.startsWith("pointer") && event.type !== "pointermove") held = event.type === "pointerdown";
    last = Date.now();
  }
  function onVisible() {
    last = Date.now();
    check();
  }

  check();
  const controller = new AbortController();
  const options = { capture: true, passive: true, signal: controller.signal };
  for (const type of ["pointermove", "pointerdown", "pointerup", "pointercancel", "keydown", "wheel", "touchmove"]) window.addEventListener(type, onInput, options);
  document.addEventListener("visibilitychange", onVisible, options);
  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}

// The river, the logo, and the time over the whole desktop, which stays as it was underneath.
export function Screensaver() {
  const state = useSaver();
  const desk = useDesk();
  const { screensaver } = usePreferences();
  const playing = isOn(music.useValue());
  const waiting = desk && screensaver === "on" && !playing && state === "off";

  useEffect(() => (waiting ? watch() : undefined), [waiting]);

  // The page can change or a song can start without touching the page, with the keys of a keyboard for media.
  useEffect(() => {
    if (!desk || playing) leave();
  }, [desk, playing]);

  return state === "off" ? null : <Picture />;
}

// Where the clock can be, in hundredths of the screen from its usual place. It changes place every
// minute, so nothing burns into the screen.
const places = [[0, 0], [2, -3], [-1.5, 2.5], [-2.5, -2], [1.5, 3], [2.5, 0.5], [-2, 1]];

function Picture() {
  const { time, date } = useLocalTime();
  const { timeOfDay } = usePreferences();
  const allowed = useMotionAllowed();
  const canvas = useRiver(allowed, SCREENSAVER);
  const layer = useRef<HTMLDivElement>(null);
  const [x, y] = allowed ? places[Number(time.slice(3)) % places.length] : places[0];

  // Above everything, open dialogs included. Where popovers are missing, its z-index has to do.
  useLayoutEffect(() => layer.current?.showPopover?.(), []);

  // Decorative: the clock widget tells the same, and everything below can still be read.
  return (
    <div ref={layer} popover="manual" aria-hidden="true" data-scene={sceneNow(timeOfDay)} className="screensaver">
      {allowed && <canvas ref={canvas} className="flowing-river" />}
      <div className="wallpaper river" />
      <div className="screensaver-clock" style={{ translate: `calc(-50% + ${x}vw) calc(-50% + ${y}vh)` }}>
        <Logo className="screensaver-logo" />
        <p className="screensaver-time">{time}</p>
        <p className="screensaver-date">{date}</p>
      </div>
    </div>
  );
}

// Without a time of day on the desktop, the colors follow the clock.
const sceneNow = (choice: string) => sceneFor(choice === "off" ? "auto" : choice, profile.timeZone, Date.now());
