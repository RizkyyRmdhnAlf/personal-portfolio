"use client";

import { useMemo, useSyncExternalStore, type ReactNode } from "react";
import { useLanguage, useText } from "@/components/providers/language-provider";
import { dateFormat, timeFormat } from "@/lib/format";
import { cn } from "@/lib/utils";

function subscribe(update: () => void) {
  const timer = setInterval(update, 1000);
  return () => clearInterval(timer);
}

// The owner's local time, wherever the visitor is. Empty on the server, so nothing goes stale.
export function Clock({ timeZone, label, place, compact, className, children }: {
  timeZone: string;
  label: string;
  place: string;
  // The desktop widget: hours and minutes with the date and place below.
  compact?: boolean;
  className?: string;
  // To the right of the time in the desktop widget.
  children?: ReactNode;
}) {
  const language = useLanguage();
  const { clock: text } = useText();
  const format = useMemo(() => {
    const time = timeFormat({ timeZone, second: "2-digit" });
    const date = dateFormat(language, { timeZone, weekday: "long", day: "numeric", month: "long" });
    return () => `${time.format(Date.now())}|${date.format(Date.now())}`;
  }, [language, timeZone]);
  const now = useSyncExternalStore(subscribe, format, () => "--:--:--|");
  const [time, date] = now.split("|");

  if (compact) {
    const [city] = place.split(",");
    return (
      <section aria-label={text.label(city)} className={cn("panel tile flex justify-between gap-3", className)}>
        <div className="flex flex-col justify-between">
          <time dateTime={date ? time.slice(0, 5) : undefined} className="block font-display text-[calc(var(--cell)*0.378)] leading-[0.9] font-medium tracking-[-0.05em]">
            {time.slice(0, 5)}
          </time>
          <p className="mt-3 min-h-10 text-(length:--tile-text) leading-[1.43] desk:mt-0">
            {date && <>{date} <span className="block text-muted-foreground">{city} ({label})</span></>}
          </p>
        </div>
        {children}
      </section>
    );
  }

  return (
    <section aria-label={text.label(place)} className={cn("text-[clamp(4rem,6.6vw,6.75rem)]", className)}>
      <p className="flex items-start font-display leading-[0.85] font-medium tracking-[-0.05em]">
        <time dateTime={date ? time : undefined} className="flex items-start">
          {time.slice(0, 5)}
          <span aria-hidden="true" className="mt-[0.1em] ml-2 text-[0.24em] leading-none font-semibold tracking-normal text-accent tabular-nums">
            {time.slice(6)}
          </span>
        </time>
      </p>
      <p className="mt-4 min-h-6 text-sm">
        {date && <>{date} <span className="text-muted-foreground">{text.place(place, label)}</span></>}
      </p>
    </section>
  );
}
