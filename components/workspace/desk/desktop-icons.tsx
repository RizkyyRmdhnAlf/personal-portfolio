"use client";

import type { ReactNode } from "react";
import { useLanguage, useText } from "@/components/providers/language-provider";
import { getApp } from "@/data/apps";
import { AppIcon } from "../app-icon";
import { FolderIcon } from "./folder-icon";

const icons = (["projects", "resume", "about", "contact"] as const).map(getApp);

// Ordinary links: LinkRouter opens their windows with one click, like the dock does.
// `covers` are the pictures of three projects.
export function DesktopIcons({ covers }: { covers: ReactNode[] }) {
  const language = useLanguage();
  const { desk: text } = useText();
  return (
    <nav aria-label={text.icons} className="absolute top-6 right-0 hidden w-30 desk:block">
      <ul className="flex flex-col items-center gap-2">
        {icons.map(({ id, label, href }) => (
          <li key={id}>
            <a href={href} draggable={false} data-icon={id} className="desk-icon on-scene">
              {id === "projects" ? <FolderIcon covers={covers} /> : <AppIcon id={id} className="size-13" />}
              <span>{id === "about" ? text.aboutMe : label[language]}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
