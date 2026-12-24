"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { getApp } from "@/data/apps";
import { AppIcon } from "./app-icon";
import type { Rect, WindowState } from "./window-store";
import { focusWindow, overview } from "./window-store";

// A button over each window while all of them are shown side by side. The windows themselves
// shrink in window.tsx; here they only get their names, the clicks, and the keyboard.
export function MissionControl({ windows, spots, front }: {
  windows: readonly WindowState[];
  spots: Record<string, Rect>;
  front: string | undefined;
}) {
  const language = useLanguage();
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    list.current?.querySelector<HTMLElement>("[data-front]")?.focus();
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    const buttons = Array.from(list.current?.querySelectorAll("button") ?? []);
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "Escape") overview.set(false);
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") buttons[(at + 1) % buttons.length].focus();
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") buttons.at(at - 1)?.focus();
    // The desktop behind is out of reach until a window is chosen or this is closed.
    else if (event.key === "Tab") buttons.at((at + (event.shiftKey ? -1 : 1)) % buttons.length)?.focus();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mission Control"
      className="pointer-events-auto absolute inset-0 z-900"
      onKeyDown={onKeyDown}
      onClick={(event) => { if (!(event.target as Element).closest("button")) overview.set(false); }}
    >
      <ul ref={list}>
        {windows.map(({ id, detail }) => {
          const { x, y, width, height } = spots[id];
          return (
            <li key={id}>
              <button
                type="button"
                data-spot={id}
                data-front={id === front ? "" : undefined}
                className="mission-spot"
                style={{ left: x, top: y, width, height }}
                onClick={() => { focusWindow(id); overview.set(false); }}
              >
                <span className="mission-label">
                  <AppIcon id={id} className="size-4.5" />
                  {getApp(id).label[language]}
                  {detail && <span className="text-meta font-normal text-muted-foreground">/ {detail}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
