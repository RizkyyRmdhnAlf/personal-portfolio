"use client";

import { useRef, useState, type MouseEvent } from "react";
import { useLanguage, useText } from "@/components/providers/language-provider";
import { getApp, type AppId } from "@/data/apps";
import { AppIcon } from "../app-icon";
import { useLaunch } from "../launch";

const icons = (["projects", "resume", "about", "contact"] as const).map(getApp);

// One click selects and two open, like files on a desktop. Enter, a tap, and assistive
// technology open right away. They are ordinary links, so opening in a new tab works too.
export function DesktopIcons() {
  const language = useLanguage();
  const { desk: text } = useText();
  const launch = useLaunch();
  const [selected, setSelected] = useState<AppId | null>(null);
  const pointer = useRef("");

  function onClick(event: MouseEvent, id: AppId, href: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // A click without a pointer (detail 0) comes from the keyboard or a screen reader.
    if (event.detail === 0 || pointer.current === "touch" || event.detail === 2) launch(href);
    setSelected(id);
  }

  return (
    <nav aria-label={text.icons} className="absolute top-6 right-0 hidden w-30 desk:block">
      <ul className="flex flex-col items-center gap-2">
        {icons.map(({ id, label, href }) => (
          <li key={id}>
            <a
              href={href}
              data-page
              draggable={false}
              data-icon={id}
              data-selected={selected === id}
              onPointerDown={(event) => { pointer.current = event.pointerType; }}
              onClick={(event) => onClick(event, id, href)}
              onBlur={() => setSelected(null)}
              className="desk-icon on-scene"
            >
              <AppIcon id={id} className="size-13" />
              <span>{id === "about" ? text.aboutMe : label[language]}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
