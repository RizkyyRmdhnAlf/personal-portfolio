"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import styles from "./lanyard.module.css";

// An ID card on a strap. It swings in, can be dragged and thrown, and turns over on click.
// The strap is a chain of points. The card is one more, longer link, which gives it its angle.

const LINKS = 5;
const CLIP = LINKS;
const FOOT = LINKS + 1;
const STEP = 1 / 120;
const GRAVITY = 2600;
const DRAG = 0.9885;
// How far the strap stretches while the card is held.
const STRETCH = 2.1;
const CLICK_DISTANCE = 5;

type Point = { x: number; y: number; px: number; py: number };
type Hold = { id: number; x: number; y: number; along: number; startX: number; startY: number; moved: boolean };

const straps = [-13, 13];

// Two bands start apart at the top and meet at the clip.
function strapPath(points: readonly { x: number; y: number }[], offset: number) {
  const at = points.slice(0, CLIP + 1).map(({ x, y }, index) => ({ x: x + offset * (1 - index / CLIP), y }));
  let path = `M${at[0].x.toFixed(1)} ${at[0].y.toFixed(1)}`;
  for (let i = 1; i < CLIP; i++) {
    const end = i === CLIP - 1 ? at[CLIP] : { x: (at[i].x + at[i + 1].x) / 2, y: (at[i].y + at[i + 1].y) / 2 };
    path += `Q${at[i].x.toFixed(1)} ${at[i].y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  }
  return path;
}

export function Lanyard({ front, back, label, still = false, className }: {
  front: ReactNode;
  back: ReactNode;
  // What the button does, for screen readers.
  label: string;
  // Hangs without moving, for visitors who asked for less motion. The card still turns over.
  still?: boolean;
  className?: string;
}) {
  const card = useRef<HTMLButtonElement>(null);
  const strap = useRef<SVGSVGElement>(null);
  const turn = useRef<HTMLSpanElement>(null);
  const hold = useRef<Hold | null>(null);
  const wake = useRef<() => void>(() => {});
  const dragged = useRef(false);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const element = card.current;
    const lines = strap.current?.querySelectorAll("path");
    if (!element || !lines) return;

    let length = 0, height = 0;
    let points: Point[] = [];
    let frame = 0, last = 0, spare = 0, calm = 0, stretch = 1, tilt = 0;

    function rest() {
      length = element!.offsetTop;
      height = element!.offsetHeight;
      points = Array.from({ length: FOOT + 1 }, (_, i) => {
        const y = i <= CLIP ? (length * i) / CLIP : length + height;
        return { x: 0, y, px: 0, py: y };
      });
    }

    function paint() {
      const clip = points[CLIP], foot = points[FOOT];
      const angle = Math.atan2(clip.x - foot.x, foot.y - clip.y);
      element!.style.transform = `translate(calc(-50% + ${clip.x.toFixed(2)}px), ${(clip.y - length).toFixed(2)}px) rotate(${angle.toFixed(4)}rad)`;
      turn.current?.style.setProperty("--tilt", `${tilt.toFixed(1)}deg`);
      lines!.forEach((line) => line.setAttribute("d", strapPath(points, Number(line.dataset.offset))));
    }

    function link(a: Point, b: Point, distance: number, rigid: boolean, weightA: number) {
      const dx = b.x - a.x, dy = b.y - a.y;
      const now = Math.hypot(dx, dy) || 0.001;
      // Strap links can go slack but not grow. The card is stiff.
      if (!rigid && now <= distance) return;
      const pull = (now - distance) / now;
      a.x += dx * pull * weightA;
      a.y += dy * pull * weightA;
      b.x -= dx * pull * (1 - weightA);
      b.y -= dy * pull * (1 - weightA);
    }

    function simulate() {
      const held = hold.current;
      stretch += ((held?.moved ? STRETCH : 1) - stretch) * 0.07;
      for (let i = 1; i < points.length; i++) {
        const point = points[i];
        const vx = (point.x - point.px) * DRAG, vy = (point.y - point.py) * DRAG;
        point.px = point.x;
        point.py = point.y;
        point.x += vx;
        point.y += vy + GRAVITY * STEP * STEP;
      }
      const clip = points[CLIP], foot = points[FOOT];
      for (let pass = 0; pass < 14; pass++) {
        if (held?.moved) {
          const near = 1 - held.along, far = held.along;
          const share = 0.5 / (near * near + far * far);
          const dx = held.x - (clip.x * near + foot.x * far), dy = held.y - (clip.y * near + foot.y * far);
          clip.x += dx * near * share;
          clip.y += dy * near * share;
          foot.x += dx * far * share;
          foot.y += dy * far * share;
        }
        link(clip, foot, height, true, 0.5);
        // The card is heavy, so the strap gives way first.
        for (let i = CLIP; i > 0; i--) link(points[i - 1], points[i], (length / CLIP) * stretch, false, i === CLIP ? 0.8 : 0.5);
        points[0].x = 0;
        points[0].y = 0;
      }
    }

    function tick(now: number) {
      spare += Math.min((now - last) / 1000, 0.05);
      last = now;
      while (spare >= STEP) {
        simulate();
        spare -= STEP;
      }
      const speed = points[FOOT].x - points[FOOT].px;
      tilt += (Math.max(-28, Math.min(28, speed * 5)) - tilt) * 0.12;
      const moving = points.some(({ x, y, px, py }) => Math.hypot(x - px, y - py) > 0.03) || Math.abs(points[FOOT].x) > 0.4;
      calm = moving || hold.current ? 0 : calm + 1;
      // Once it hangs still there is nothing to draw, so the loop stops.
      if (calm > 40) {
        frame = 0;
        tilt = 0;
        rest();
        paint();
        return;
      }
      paint();
      frame = requestAnimationFrame(tick);
    }

    rest();
    paint();
    if (still) return;

    wake.current = () => {
      if (frame) return;
      calm = 0;
      spare = 0;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    // A gentle push, so visitors see that it can move.
    points[FOOT].px = -8;
    points[CLIP].px = -3;
    wake.current();

    const size = new ResizeObserver(() => {
      if (element.offsetTop === length && element.offsetHeight === height) return;
      rest();
      paint();
    });
    size.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      wake.current = () => {};
      hold.current = null;
    };
  }, [still]);

  // Pointer position measured from where the strap is fixed.
  function locate(event: PointerEvent) {
    const origin = strap.current!.getBoundingClientRect();
    return { x: event.clientX - origin.left, y: event.clientY - origin.top };
  }

  function grab(event: PointerEvent<HTMLButtonElement>) {
    // Keeps the widget underneath from being dragged instead.
    event.stopPropagation();
    dragged.current = false;
    if (still || event.button !== 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    const along = Math.min(Math.max((event.clientY - box.top) / box.height, 0.05), 1);
    const at = locate(event);
    hold.current = { id: event.pointerId, ...at, along, startX: event.clientX, startY: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pull(event: PointerEvent<HTMLButtonElement>) {
    const held = hold.current;
    if (!held || held.id !== event.pointerId) return;
    if (!held.moved && Math.hypot(event.clientX - held.startX, event.clientY - held.startY) < CLICK_DISTANCE) return;
    held.moved = true;
    dragged.current = true;
    event.currentTarget.dataset.dragging = "";
    Object.assign(held, locate(event));
    wake.current();
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    if (hold.current?.id !== event.pointerId) return;
    hold.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  function flip() {
    // The click that ends a drag should not turn the card.
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (turn.current) turn.current.dataset.turning = "";
    setFlipped(!flipped);
  }

  return (
    <div className={className ? `${styles.root} ${className}` : styles.root}>
      <svg ref={strap} aria-hidden="true" className={styles.strap}>
        {straps.map((offset, index) => (
          <g key={offset}>
            <path data-offset={offset} className={index ? styles.front : styles.back} />
            <path data-offset={offset} className={styles.stitch} />
          </g>
        ))}
      </svg>
      <button
        ref={card}
        type="button"
        aria-label={label}
        aria-pressed={flipped}
        className={styles.card}
        onPointerDown={grab}
        onPointerMove={pull}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onDragStart={(event) => event.preventDefault()}
        onClick={flip}
      >
        <span aria-hidden="true" className={styles.clip} />
        <span
          ref={turn}
          data-flipped={flipped}
          className={styles.turn}
          onTransitionEnd={(event) => {
            if (event.target === turn.current) delete turn.current.dataset.turning;
          }}
        >
          <span className={styles.face}>{front}</span>
          <span className={`${styles.face} ${styles.reverse}`}>{back}</span>
        </span>
      </button>
    </div>
  );
}
