import type { ReactNode } from "react";
import type { ProjectFilterCategory } from "@/types/project";

export type ExplorerItem = {
  slug: string;
  href: string;
  title: string;
  category: string;
  group: ProjectFilterCategory;
  description: string;
  details: { label: string; value: string }[];
  links: { label: string; href: string }[];
  stack: string;
  technologies: readonly string[];
  live: boolean;
  source: boolean;
  // Server-rendered, because it depends on which files exist.
  cover: ReactNode;
};

type Group = ProjectFilterCategory | "live" | "source";
export type ExplorerGroup = { value: Group; label: string; count: number };
export type Selection = Group | "all";

export function inGroup(item: ExplorerItem, selection: Selection) {
  if (selection === "live" || selection === "source") return item[selection];
  return selection === "all" || item.group === selection;
}
