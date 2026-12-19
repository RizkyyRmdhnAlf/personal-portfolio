"use client";

import { useEffect, useRef, type Ref } from "react";
import { usePointerMotion } from "./settings";

export function CursorSpotlight({ ref }: { ref: Ref<HTMLDivElement> }) {
  return <div ref={ref} aria-hidden="true" className="cursor-spotlight" />;
}

export function CursorFollower({ ref }: { ref: Ref<HTMLDivElement> }) {
  return <div ref={ref} aria-hidden="true" className="cursor-follower"><span /></div>;
}

export function CursorEffects() {
  const enabled = usePointerMotion();
  const light = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const spotlight = light.current;
    const follower = ring.current;
    if (!enabled || !spotlight || !follower) return;

    let x = 0, y = 0, targetX = 0, targetY = 0;
    let frame = 0;
    let visible = false;

    function draw() {
      const settled = Math.hypot(targetX - x, targetY - y) < 0.2;
      x = settled ? targetX : x + (targetX - x) * 0.24;
      y = settled ? targetY : y + (targetY - y) * 0.24;
      for (const layer of [spotlight, follower]) {
        layer?.style.setProperty("--pointer", `${x}px, ${y}px`);
      }
      frame = settled ? 0 : requestAnimationFrame(draw);
    }

    function hide() {
      visible = false;
      cancelAnimationFrame(frame);
      frame = 0;
      spotlight?.removeAttribute("data-visible");
      follower?.removeAttribute("data-visible");
    }

    function move(event: PointerEvent) {
      const target = event.target;
      if (event.pointerType !== "mouse" || !(target instanceof Element) ||
          target.closest("input, textarea, select, [contenteditable], iframe")) {
        hide();
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        x = targetX;
        y = targetY;
        visible = true;
        spotlight?.toggleAttribute("data-visible", true);
        follower?.toggleAttribute("data-visible", true);
      }
      follower?.toggleAttribute("data-interactive", !!target.closest(
        "a[href], button:enabled, summary, [role=button]:not([aria-disabled=true])",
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
      <CursorSpotlight ref={light} />
      <CursorFollower ref={ring} />
    </>
  );
}
