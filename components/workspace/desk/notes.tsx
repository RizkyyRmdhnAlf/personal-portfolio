"use client";

import { useId } from "react";
import { useText } from "@/components/providers/language-provider";
import { notes } from "@/lib/notes";
import { cn } from "@/lib/utils";

// The visitor's own scratchpad. Nothing is sent anywhere.
export function Notes({ className }: { className?: string }) {
  const { notes: text } = useText();
  const value = notes.useValue();
  const id = useId();

  return (
    <section aria-labelledby={id} className={cn("slip flex min-h-44 grow flex-col px-5 pt-3 pb-4", className)}>
      <h2 id={id} className="text-sm tracking-[-0.01em]">{text.title}</h2>
      <textarea
        aria-labelledby={id}
        aria-describedby={`${id}-hint`}
        value={value}
        maxLength={2000}
        onChange={(event) => notes.set(event.target.value)}
        placeholder={text.placeholder}
        spellCheck={false}
        className="mt-1 min-h-21 w-full grow resize-none font-mono text-[0.8125rem] outline-offset-4 placeholder:text-[#17201b]/65 pointer-coarse:text-base"
      />
      <p id={`${id}-hint`} className="mt-2 text-xs text-[#17201b]/75">{text.hint}</p>
    </section>
  );
}
