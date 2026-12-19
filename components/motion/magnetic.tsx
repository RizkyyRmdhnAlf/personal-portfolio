"use client";

import { motion, useSpring } from "motion/react";
import type { ReactNode } from "react";
import { spring, usePointerMotion } from "./settings";

// Place inside a link or button so the hit area and focus outline stay fixed.
export function Magnetic({ children }: { children: ReactNode }) {
  const enabled = usePointerMotion();
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <span
      className="inline-flex min-h-11 items-center"
      onPointerMove={(event) => {
        if (!enabled || event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        const dx = event.clientX - rect.left - rect.width / 2;
        const dy = event.clientY - rect.top - rect.height / 2;
        const scale = 8 / Math.max(40, Math.hypot(dx, dy));
        x.set(dx * scale);
        y.set(dy * scale);
      }}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <motion.span className="pointer-events-none inline-flex items-center gap-2" style={enabled ? { x, y } : { transform: "none" }}>
        {children}
      </motion.span>
    </span>
  );
}
