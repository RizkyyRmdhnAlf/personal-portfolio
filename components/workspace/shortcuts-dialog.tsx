"use client";

import { useEffect, useRef } from "react";
import { useText } from "@/components/providers/language-provider";
import { createStore } from "@/lib/store";

const visible = createStore(false);
export const openShortcuts = () => visible.set(true);

export function ShortcutsDialog() {
  const text = useText();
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
          <h2 id="shortcuts-title" className="text-lg">{text.keyboardShortcuts}</h2>
          <button type="button" onClick={() => visible.set(false)} className="site-link min-h-11 cursor-pointer px-2 text-sm font-medium text-accent">{text.close}</button>
        </div>
        <dl className="mt-2 text-sm">
          {text.shortcuts.map(({ keys, action }) => (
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
