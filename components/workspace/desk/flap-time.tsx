"use client";

import { useEffect, useState } from "react";
import { useMotionAllowed } from "@/components/motion/settings";
import { useSaver } from "../screensaver";

// A little longer than the two halves of the turn in globals.css.
const TURN = 500;

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const isNext = (from: string, to: string) => (minutes(from) + 1) % (24 * 60) === minutes(to);

// Hours and minutes of which only the digits that change turn over. They do so at the start of a new
// minute, never when the clock catches up or nobody can see it.
export function FlapTime({ time, turning }: { time: string; turning: boolean }) {
  const allowed = useMotionAllowed();
  const covered = useSaver() !== "off";
  const [shown, setShown] = useState({ time, from: time });
  if (time !== shown.time) {
    setShown({ time, from: allowed && turning && !covered && isNext(shown.time, time) ? shown.time : time });
  }

  useEffect(() => {
    if (shown.from === shown.time) return;
    const timer = setTimeout(() => setShown({ time: shown.time, from: shown.time }), TURN);
    return () => clearTimeout(timer);
  }, [shown]);

  return [...time].map((digit, index) => {
    const old = shown.from[index];
    return digit === ":" ? digit : (
      <span key={index} className="flap">
        {digit}
        {shown.time === time && old !== digit && (
          // Without text of their own, so the time is read and copied once.
          <span aria-hidden="true">
            <span className="flap-half" data-half="top" data-digit={digit} />
            <span className="flap-half" data-half="bottom" data-digit={old} />
            <span className="flap-half" data-half="top" data-digit={old} data-falls />
            <span className="flap-half" data-half="bottom" data-digit={digit} data-falls />
          </span>
        )}
      </span>
    );
  });
}
