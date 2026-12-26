"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { profile } from "@/data/profile";
import { dateFormat, timeFormat } from "@/lib/format";

const MINUTE = 60_000;
// A change counts as the turn of a minute for this long. The clocks look once a second.
const TURN = 2000;

function subscribe(update: () => void) {
  const timer = setInterval(update, 1000);
  // Timers in hidden tabs run late.
  document.addEventListener("visibilitychange", update);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", update);
  };
}

// The time and date where the owner lives, wherever the visitor is. Dashes on the server, so nothing
// goes stale. `turning` is true right after a new minute starts in a visible tab, so a clock can tell
// that from catching up.
export function useLocalTime({ timeZone = profile.timeZone, seconds = false } = {}) {
  const language = useLanguage();
  const read = useMemo(() => {
    const time = timeFormat({ timeZone, second: seconds ? "2-digit" : undefined });
    const date = dateFormat(language, { timeZone, weekday: "long", day: "numeric", month: "long" });
    return () => {
      const now = Date.now();
      return `${time.format(now)}|${date.format(now)}|${!document.hidden && now % MINUTE < TURN ? "turning" : ""}`;
    };
  }, [language, timeZone, seconds]);
  const [time, date, turning] = useSyncExternalStore(subscribe, read, () => `--:--${seconds ? ":--" : ""}||`).split("|");
  return { time, date, turning: !!turning };
}
