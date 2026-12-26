"use client";

import { useEffect, useRef } from "react";
import { mediaPreference, useMotionAllowed } from "@/components/motion/settings";
import { usePreferences } from "@/lib/preferences";
import { useHydrated } from "@/lib/store";
import { usePath } from "./use-path";

// The river wallpaper, moving. It draws the same lines as river.svg, so the still wallpaper can
// stand in until this is ready, and whenever motion is off, the screen is small, or drawing is slow.

const SOURCE = "/wallpapers/river.svg";
const WIDTH = 1600;
const HEIGHT = 1000;
const FRAME = 1000 / 30;
// How many seconds the sway of the lines takes to build up.
const EASE_IN = 4;
// Glints of light that travel downstream. Length and speed are in SVG units.
const GLINT_LENGTH = 440;
// How far the lines sway, in SVG units, the number of glints, and how much stronger than in river.svg
// the lines are. The screensaver has nothing in front of it, so its river is a little stronger.
type Look = { sway: number; glints: number; opacity: number; width: number };
const WALLPAPER: Look = { sway: 11, glints: 9, opacity: 1, width: 1 };
export const SCREENSAVER: Look = { sway: 14, glints: 12, opacity: 1.25, width: 1.15 };
// The same radius and strength as .lens .river in globals.css.
const LENS = 256;
const LENS_OPACITY = 0.34;
// Without a graphics card a frame can take 30 ms and keep the processor busy. The first frames
// are timed, before the lines have moved noticeably, and the still wallpaper returns if they are
// slower than this many milliseconds.
const TIMED_FRAMES = 30;
const SLOW = 12;
// A little longer than the fade between times of day in globals.css.
const SCENE_FADE = 2200;

const useLargeScreen = mediaPreference("(min-width: 64rem) and (min-height: 35.5rem)");

type Line = { points: Float32Array; moved: Float32Array; width: number; opacity: number };
type Glint = { line: number; x: number; speed: number; strength: number };

// Every line is one "M x y Q cx cy x y ..." path.
function parseLines(svg: string, look: Look): Line[] {
  const paths = new DOMParser().parseFromString(svg, "image/svg+xml").querySelectorAll("path");
  return [...paths].map((path) => {
    const points = Float32Array.from(path.getAttribute("d")?.match(/-?[\d.]+/g) ?? [], Number);
    return {
      points,
      moved: new Float32Array(points.length),
      width: Number(path.getAttribute("stroke-width")) * look.width,
      opacity: Math.min(Number(path.getAttribute("opacity")) * look.opacity, 1),
    };
  });
}

// Draws a line, or only the curves between two x positions.
function trace(context: CanvasRenderingContext2D, { moved }: Line, from = -Infinity, to = Infinity) {
  let started = false;
  context.beginPath();
  for (let i = 2; i + 3 < moved.length; i += 4) {
    if (moved[i + 2] < from || moved[i - 2] > to) continue;
    if (!started) context.moveTo(moved[i - 2], moved[i - 1]);
    started = true;
    context.quadraticCurveTo(moved[i], moved[i + 1], moved[i + 2], moved[i + 3]);
  }
}

function startRiver(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, lines: Line[], look: Look) {
  const root = document.documentElement;
  const wallpaper = look === WALLPAPER;
  // Told when the lines move, so CSS can hide the still ones behind them.
  const { dataset } = wallpaper ? root : canvas;
  // What the colors come from: <html>, or the screensaver, which has its own scene.
  const scene = canvas.closest("[data-scene]") ?? root;
  const newGlint = (x: number): Glint => ({
    line: Math.floor(Math.random() * lines.length),
    x,
    speed: 90 + Math.random() * 70,
    strength: 0.45 + Math.random() * 0.4,
  });
  const glints = Array.from({ length: look.glints }, () => newGlint(Math.random() * (WIDTH + GLINT_LENGTH)));

  let frame = 0, last = 0, time = 0;
  let scale = 1, left = 0, top = 0, ratio = 1;
  let cleared = true;
  const times: number[] = [];
  let lineColor = "", accent = "";
  let fadingUntil = 0;

  function readColors() {
    const style = getComputedStyle(canvas);
    lineColor = style.color;
    accent = style.outlineColor;
  }

  // The same placement as `mask: center / cover`.
  function resize() {
    ratio = Math.min(window.devicePixelRatio, 1.5);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    scale = Math.max(window.innerWidth / WIDTH, window.innerHeight / HEIGHT);
    left = (window.innerWidth - WIDTH * scale) / 2;
    top = (window.innerHeight - HEIGHT * scale) / 2;
    // A new size empties the canvas.
    cleared = true;
  }

  // One smooth field moves all the lines, so neighbours sway together and never cross.
  function sway(strength: number) {
    for (const { points, moved } of lines) {
      for (let i = 0; i < points.length; i += 2) {
        const x = points[i], y = points[i + 1];
        const wave = Math.sin(x * 0.011 + y * 0.004 - time * 0.55) +
          0.6 * Math.sin(x * 0.006 - y * 0.009 - time * 0.34 + 1.7);
        moved[i] = x + strength * 0.5 * Math.sin(y * 0.01 - time * 0.4);
        moved[i + 1] = y + strength * wave;
      }
    }
  }

  const accentAt = (alpha: number) => {
    const [r = 0, g = 0, b = 0] = accent.match(/[\d.]+/g) ?? [];
    return `rgb(${r} ${g} ${b} / ${alpha})`;
  };

  // The lines run from left to right, so one horizontal gradient fades a glint along its line.
  function drawGlints(seconds: number) {
    glints.forEach((glint, index) => {
      glint.x += glint.speed * seconds;
      if (glint.x - GLINT_LENGTH > WIDTH) glints[index] = newGlint(0);
      const line = lines[glint.line];
      const light = context.createLinearGradient(glint.x - GLINT_LENGTH, 0, glint.x, 0);
      light.addColorStop(0, accentAt(0));
      light.addColorStop(0.7, accentAt(glint.strength));
      light.addColorStop(1, accentAt(0));
      context.globalAlpha = 1;
      context.strokeStyle = light;
      context.lineWidth = line.width + 0.5;
      trace(context, line, glint.x - GLINT_LENGTH, glint.x);
      context.stroke();
    });
  }

  // The cursor light redraws the lines in the accent color. The still wallpaper does this in CSS.
  function drawLens(lens: HTMLElement) {
    const x = (parseFloat(lens.style.getPropertyValue("--x")) - left) / scale;
    const y = (parseFloat(lens.style.getPropertyValue("--y")) - top) / scale;
    const radius = LENS / scale;
    if (!Number.isFinite(x + y)) return;
    const light = context.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, accentAt(1));
    light.addColorStop(1, accentAt(0));
    context.save();
    context.beginPath();
    context.rect(x - radius, y - radius, radius * 2, radius * 2);
    context.clip();
    context.strokeStyle = light;
    for (const line of lines) {
      context.globalAlpha = line.opacity * LENS_OPACITY;
      context.lineWidth = line.width;
      trace(context, line);
      context.stroke();
    }
    context.restore();
  }

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    // Behind the screensaver, time stands still for the wallpaper.
    if (wallpaper && root.dataset.saving === "on") return;
    const lens = wallpaper ? document.querySelector<HTMLElement>(".cursor-spotlight[data-visible]") : null;
    // 30 frames a second is enough for the water. The cursor light needs every frame.
    if (!lens && !cleared && now - last < FRAME - 2) return;
    // Time stands still while the tab is hidden, so the river never jumps.
    const seconds = Math.min((now - last) / 1000, 0.1);
    last = now;
    time += seconds;
    cleared = false;
    const started = performance.now();
    if (started < fadingUntil) readColors();

    const eased = Math.min(time / EASE_IN, 1);
    sway(look.sway * eased * eased * (3 - 2 * eased));

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * left, ratio * top);
    context.strokeStyle = lineColor;
    for (const line of lines) {
      context.globalAlpha = line.opacity;
      context.lineWidth = line.width;
      trace(context, line);
      context.stroke();
    }
    drawGlints(seconds);
    if (lens) drawLens(lens);
    // The first frame matches the still wallpaper, so the switch can't be seen.
    dataset.river = "flowing";

    if (times.length < TIMED_FRAMES && times.push(performance.now() - started) === TIMED_FRAMES) {
      times.sort((a, b) => a - b);
      if (times[TIMED_FRAMES / 2] > SLOW) stop();
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    colors.disconnect();
    window.removeEventListener("resize", resize);
    canvas.width = 0;
    delete dataset.river;
  }

  readColors();
  resize();
  const colors = new MutationObserver((changes) => {
    readColors();
    if (changes.some(({ attributeName }) => attributeName === "data-scene")) fadingUntil = performance.now() + SCENE_FADE;
  });
  colors.observe(scene, { attributeFilter: ["data-theme", "data-time-theme", "data-accent", "data-scene", "class"] });
  window.addEventListener("resize", resize);
  frame = requestAnimationFrame((now) => {
    last = now;
    draw(now);
  });

  return stop;
}

// For a <canvas className="flowing-river">.
export function useRiver(enabled: boolean, look: Look) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!enabled || !element || !context) return;
    const controller = new AbortController();
    let stop: (() => void) | undefined;

    fetch(SOURCE, { signal: controller.signal })
      .then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.statusText))))
      .then((svg) => {
        const lines = parseLines(svg, look);
        if (lines.length && !controller.signal.aborted) stop = startRiver(element, context, lines, look);
      })
      // The still wallpaper stays.
      .catch(() => {});

    return () => {
      controller.abort();
      stop?.();
    };
  }, [enabled, look]);

  return canvas;
}

export function FlowingRiver() {
  const hydrated = useHydrated();
  const { wallpaper } = usePreferences();
  const allowed = useMotionAllowed();
  const large = useLargeScreen();
  // The summary has a solid background, so nothing would be seen there.
  const covered = usePath() === "/ringkasan";
  const enabled = hydrated && wallpaper === "flow" && allowed && large && !covered;
  const canvas = useRiver(enabled, WALLPAPER);

  return enabled ? <canvas ref={canvas} aria-hidden="true" className="flowing-river" /> : null;
}
