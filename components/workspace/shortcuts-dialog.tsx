"use client";

import { useEffect, useRef } from "react";
import { createStore } from "@/lib/store";

const visible = createStore(false);
export const openShortcuts = () => visible.set(true);

const shortcuts = [
  { keys: "Ctrl K or ⌘ K", action: "Search apps, projects, and actions" },
  { keys: "F3", action: "Show all open windows in Mission Control" },
  { keys: "Enter", action: "Open the selected desktop icon" },
  { keys: "Esc", action: "Close the window in front, a menu, or search" },
  { keys: "Arrow keys", action: "Move a window while its title is focused, or move through a menu" },
  { keys: "Shift + arrow keys", action: "Resize a window while its title is focused" },
  { keys: "Enter on a title", action: "Maximize or restore the window" },
];

export function ShortcutsDialog() {
  const open = visible.useValue();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="shortcuts-title"
      className="palette"
      onClose={() => visible.set(false)}
      onClick={(event) => { if (event.target === event.currentTarget) visible.set(false); }}
    >
      <div className="max-h-[inherit] overflow-y-auto p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 id="shortcuts-title" className="text-lg">Keyboard shortcuts</h2>
          <button type="button" onClick={() => visible.set(false)} className="site-link min-h-11 cursor-pointer px-2 text-sm font-medium text-accent">Close</button>
        </div>
        <dl className="mt-2 text-sm">
          {shortcuts.map(({ keys, action }) => (
            <div key={keys} className="grid gap-x-4 border-t border-border py-2.5 sm:grid-cols-[10rem_1fr]">
              <dt className="font-medium">{keys}</dt>
              <dd className="text-muted-foreground">{action}</dd>
            </div>
          ))}
        </dl>
      </div>
    </dialog>
  );
}
