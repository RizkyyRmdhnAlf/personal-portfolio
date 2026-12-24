"use client";

import { useEffect } from "react";
import { refreshScene, usePreferences } from "@/lib/preferences";

const MINUTE = 60_000;

// Keeps the background in step with the time of day. preferencesScript has already set it for the
// first paint. It looks again at the start of every minute, and when the tab is opened again,
// because timers in hidden tabs run late or not at all.
export function SceneClock() {
  const { timeOfDay } = usePreferences();

  useEffect(() => {
    let timer = 0;
    function check() {
      refreshScene();
      clearTimeout(timer);
      timer = window.setTimeout(check, MINUTE - (Date.now() % MINUTE));
    }
    function onVisible() {
      if (!document.hidden) check();
    }
    check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [timeOfDay]);

  return null;
}
