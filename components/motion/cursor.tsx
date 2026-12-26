"use client";

import { useEffect, useRef } from "react";
import { usePreferences } from "@/lib/preferences";
import { usePointerMotion } from "./settings";

// The page doesn't hear when the pointer moves onto a video. So the ring already goes away next to
// one, a little further than its own size, and never stays behind on it.
const NEAR = 32;
const nearVideo = (x: number, y: number) => [...document.querySelectorAll("iframe")].some((frame) => {
  const { left, top, right, bottom, width } = frame.getBoundingClientRect();
  return width > 0 && x > left - NEAR && x < right + NEAR && y > top - NEAR && y < bottom + NEAR;
});

// A soft lens behind the content and a small ring that trails the native cursor.
export function CursorEffects() {
  const { cursor } = usePreferences();
  const enabled = usePointerMotion() && cursor === "on";
  const light = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const spotlight = light.current;
    const follower = ring.current;
    if (!enabled || !spotlight || !follower) return;
    const layers = [spotlight, follower];

    let x = 0, y = 0, targetX = 0, targetY = 0;
    let frame = 0;
    let visible = false;

    function draw() {
      const settled = Math.hypot(targetX - x, targetY - y) < 0.2;
      x = settled ? targetX : x + (targetX - x) * 0.24;
      y = settled ? targetY : y + (targetY - y) * 0.24;
      for (const layer of layers) {
        layer.style.setProperty("--x", `${x}px`);
        layer.style.setProperty("--y", `${y}px`);
      }
      frame = settled ? 0 : requestAnimationFrame(draw);
    }

    function hide() {
      visible = false;
      cancelAnimationFrame(frame);
      frame = 0;
      layers.forEach((layer) => layer.removeAttribute("data-visible"));
    }

    function move(event: PointerEvent) {
      const target = event.target;
      if (event.pointerType !== "mouse" || !(target instanceof Element) ||
          target.closest("input, textarea, select, [contenteditable]") ||
          nearVideo(event.clientX, event.clientY)) {
        hide();
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        x = targetX;
        y = targetY;
        visible = true;
        layers.forEach((layer) => layer.toggleAttribute("data-visible", true));
      }
      follower?.toggleAttribute("data-interactive", !!target.closest(
        "a[href], button:enabled, summary, label, [role=button]:not([aria-disabled=true])",
      ));
      if (!frame) frame = requestAnimationFrame(draw);
    }

    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    window.addEventListener("pointermove", move, options);
    document.documentElement.addEventListener("pointerleave", hide, options);
    window.addEventListener("blur", hide, options);
    document.addEventListener("visibilitychange", hide, options);
    return () => {
      controller.abort();
      hide();
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={light} aria-hidden="true" className="cursor-spotlight">
        <div className="lens"><div className="river" /></div>
      </div>
      <div ref={ring} aria-hidden="true" className="cursor-follower"><div className="follower" /></div>
    </>
  );
}
