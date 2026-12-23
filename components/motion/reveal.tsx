"use client";

import { inView } from "motion";
import { Children, useEffect, useRef, type ReactNode } from "react";
import { duration, easing, useMotionAllowed } from "./settings";

type RevealProps = {
  children: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
  distance?: number;
};

// Timings are in milliseconds. Server markup stays visible until entry.
function useReveal<T extends HTMLElement>(
  { duration: time = duration.medium, delay = 0, distance = 0 }: Omit<RevealProps, "children">,
  stagger?: number,
) {
  const ref = useRef<T>(null);
  const played = useRef(false);
  const allowed = useMotionAllowed();

  useEffect(() => {
    const element = ref.current;
    if (!allowed || !element || played.current) return;
    const animations: Animation[] = [];
    const stop = inView(element, () => {
      played.current = true;
      const items = stagger === undefined ? [element] : Array.from(element.children);
      items.forEach((item, index) => {
        animations.push(item.animate(
          [{ opacity: 0, transform: `translateY(${distance}px)` },
           { opacity: 1, transform: "none" }],
          { duration: time, easing, fill: "backwards",
            delay: delay + Math.min(index * (stagger ?? 0), 480) },
        ));
      });
    });
    const finish = () => animations.forEach((animation) => animation.cancel());
    element.addEventListener("focusin", finish);
    return () => {
      stop();
      finish();
      element.removeEventListener("focusin", finish);
    };
  }, [allowed, delay, distance, stagger, time]);

  return ref;
}

export function FadeIn({ children, className, ...options }: RevealProps) {
  const ref = useReveal<HTMLDivElement>(options);
  return <div ref={ref} className={className}>{children}</div>;
}

export function TextReveal({ children, className, ...options }: RevealProps) {
  const ref = useReveal<HTMLSpanElement>(
    { duration: duration.reveal, distance: 24, ...options }, 80,
  );
  return (
    <span ref={ref} className={className} style={{ display: "block" }}>
      {Children.map(children, (line) => <span className="block">{line}</span>)}
    </span>
  );
}

// Animates each direct child. Use `as="dl"` for metadata made of <div> groups,
// and `as="div"` for a stack of sections such as desk widgets.
export function StaggerReveal({
  children, className, stagger = 80, as: Tag = "ul", ...options
}: RevealProps & { stagger?: number; as?: "ul" | "ol" | "dl" | "div" }) {
  const ref = useReveal<HTMLUListElement & HTMLOListElement & HTMLDListElement & HTMLDivElement>(
    { distance: 12, ...options }, stagger,
  );
  return <Tag ref={ref} className={className}>{children}</Tag>;
}
