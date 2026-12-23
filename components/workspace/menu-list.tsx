"use client";

import { Check } from "lucide-react";
import type { CSSProperties, KeyboardEvent, Ref } from "react";
import type { MenuItem } from "./use-menus";

export const menuItems = (menu: Element | null | undefined) => Array.from(menu?.querySelectorAll<HTMLElement>(".menu-item") ?? []);

// Up, Down, Home, End, and the first letter of an item move the focus inside an open menu.
export function moveInMenu(event: KeyboardEvent) {
  const list = menuItems((event.target as Element).closest(".menu"));
  const at = list.indexOf(document.activeElement as HTMLElement);
  const next = {
    ArrowDown: (at + 1) % list.length,
    ArrowUp: at <= 0 ? list.length - 1 : at - 1,
    Home: 0,
    End: list.length - 1,
  }[event.key];
  if (next !== undefined) {
    event.preventDefault();
    list[next].focus();
  } else if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey) {
    [...list.slice(at + 1), ...list.slice(0, at + 1)]
      .find((item) => item.dataset.label?.toLowerCase().startsWith(event.key.toLowerCase()))?.focus();
  }
}

export function MenuList({ label, groups, onChoose, style, ref }: {
  label: string;
  groups: MenuItem[][];
  onChoose: (item: MenuItem) => void;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div ref={ref} role="menu" aria-label={label} tabIndex={-1} className="menu outline-none" style={style}>
      {groups.map((group, order) => (
        <div key={group[0].label} role="group" className={order ? "mt-1 border-t border-border pt-1" : undefined}>
          {group.map((item) => (
            <button
              key={item.label}
              type="button"
              role={item.checked === undefined ? "menuitem" : "menuitemradio"}
              aria-checked={item.checked}
              tabIndex={-1}
              data-label={item.label}
              className="menu-item"
              onClick={() => onChoose(item)}
            >
              <span className="w-4 shrink-0">{item.checked && <Check size={14} aria-hidden="true" />}</span>
              {item.label}
              {item.hint && <span className="ml-auto pl-6 text-xs opacity-75">{item.hint}</span>}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
