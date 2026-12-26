"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { useText } from "@/components/providers/language-provider";
import type { NoteLine } from "@/data/profile";
import { notes } from "@/lib/notes";
import { cn } from "@/lib/utils";
import { openPalette } from "../command-palette";

function Line({ text, word, href, where }: NoteLine) {
  const [before, after] = word ? text.split(word) : [text];
  return (
    <p className={cn(where === "mouse" && "pointer-coarse:hidden", where === "desk" && "hidden desk:block")}>
      {before}
      {word && (href
        ? <Link href={href} className="note-link">{word}</Link>
        : <button type="button" aria-haspopup="dialog" onClick={openPalette} className="note-link">{word}</button>)}
      {after}
    </p>
  );
}

// The visitor's own scratchpad. Nothing is sent anywhere.
function Scratchpad({ labelledBy, onUse }: { labelledBy: string; onUse?: () => void }) {
  const { notes: text } = useText();
  const hint = useId();
  return (
    <>
      <textarea
        aria-labelledby={labelledBy}
        aria-describedby={hint}
        value={notes.useValue()}
        maxLength={2000}
        onFocus={onUse}
        onChange={(event) => notes.set(event.target.value)}
        placeholder={text.placeholder}
        spellCheck={false}
        className="mt-1 min-h-21 w-full grow resize-none font-mono text-[0.8125rem] outline-offset-4 placeholder:text-[#17201b]/65 pointer-coarse:text-base"
      />
      <p id={hint} className="mt-2 text-xs text-[#17201b]/75">{text.hint}</p>
    </>
  );
}

const tabs = ["welcome", "yours"] as const;

// With `welcome`, the paper has two tabs: a signed note from the owner, and the visitor's own notes.
export function Notes({ welcome, signature, className }: { welcome?: readonly NoteLine[]; signature?: string; className?: string }) {
  const { notes: text } = useText();
  const saved = notes.useValue().trim() !== "";
  const [chosen, choose] = useState<(typeof tabs)[number]>();
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  // Visitors with saved notes see those first. See preferencesScript.
  const active = chosen ?? (saved ? "yours" : "welcome");
  useLayoutEffect(() => { delete document.documentElement.dataset.notes; }, []);

  function onKeyDown(event: KeyboardEvent) {
    const other = tabs.indexOf(active) === 0 ? 1 : 0;
    const next = { ArrowLeft: other, ArrowRight: other, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(tabs[next]);
    list.current?.querySelectorAll<HTMLElement>("[role=tab]")[next].focus();
  }

  const panel = (tab: (typeof tabs)[number]) => ({
    role: "tabpanel", id: `${id}-${tab}`, "aria-labelledby": `${id}-${tab}-tab`, hidden: active !== tab,
  });

  return (
    <section aria-labelledby={id} className={cn("slip flex min-h-44 grow flex-col px-5 pt-3 pb-4", className)}>
      <h2 id={id} className={welcome ? "sr-only" : "text-sm tracking-[-0.01em]"}>{text.title}</h2>
      {welcome ? (
        <>
          <div ref={list} role="tablist" aria-labelledby={id} onKeyDown={onKeyDown} className="-mt-1 flex gap-5 pr-4 font-display text-sm font-semibold tracking-[-0.01em]">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                id={`${id}-${tab}-tab`}
                aria-selected={active === tab}
                aria-controls={`${id}-${tab}`}
                tabIndex={active === tab ? 0 : -1}
                onClick={() => choose(tab)}
                className="note-tab"
              >
                {text[tab]}
              </button>
            ))}
          </div>
          <div className="note-panels flex min-h-0 grow flex-col">
            <div {...panel("welcome")} className={cn("note-lines mt-1 flex-col font-mono", active === "welcome" && "flex")}>
              {welcome.map((line) => <Line key={line.text} {...line} />)}
              <p className="mt-auto self-end">{signature}</p>
            </div>
            <div {...panel("yours")} className={cn("min-h-0 grow flex-col", active === "yours" && "flex")}>
              {/* Once in use, clearing the text does not switch tabs. */}
              <Scratchpad labelledBy={`${id}-yours-tab`} onUse={() => choose("yours")} />
            </div>
          </div>
        </>
      ) : <Scratchpad labelledBy={id} />}
    </section>
  );
}
