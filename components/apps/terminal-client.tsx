"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useLanguage, useText } from "@/components/providers/language-provider";
import { useThemeSwitch } from "@/components/workspace/use-theme-switch";
import { useLaunch } from "@/components/workspace/launch";
import { usePlaySong } from "@/components/workspace/use-play-song";
import { complete, run, type Folder, type Line, type Summary } from "@/lib/terminal";
import { cn } from "@/lib/utils";

type Entry = { id: number; folder: Folder; input: string; lines: Line[] };

const prompt = (folder: Folder) => `visitor@rizky-os ${folder} %`;
const shortcuts = ["help", "ls", "projects", "skills", "neofetch"];

function OutputLine({ line: { text, label, href, tone, art } }: { line: Line }) {
  const { newTab } = useText();
  if (art) return <pre aria-hidden="true" className="mb-2 leading-tight text-accent">{text}</pre>;
  const linkStyle = "site-link inline-flex min-h-6 items-center text-accent underline underline-offset-4";
  const content = !href ? text : href.startsWith("/")
    ? <Link href={href} className={linkStyle}>{text}</Link>
    : href.startsWith("http")
      ? <a href={href} target="_blank" rel="noopener" className={linkStyle}>{text}<span className="sr-only"> {newTab}</span></a>
      : <a href={href} className={linkStyle}>{text}</a>;

  return (
    <p className={cn(
      "max-w-[84ch]",
      tone === "muted" && "text-muted-foreground",
      tone === "strong" && "text-accent",
      tone === "error" && "text-(--danger)",
      label && "grid gap-x-4 @lg:grid-cols-[14rem_1fr]",
    )}>
      {label && <span className="text-muted-foreground">{label}</span>}
      <span>{content}</span>
    </p>
  );
}

export function TerminalClient({ github, focus }: { github: Summary; focus: boolean }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [folder, setFolder] = useState<Folder>("~");
  const [value, setValue] = useState("");
  // How far back in the history the input is; 0 is the line being typed.
  const [recall, setRecall] = useState(0);
  const history = useRef<string[]>([]);
  const count = useRef(0);
  const field = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const { theme = "time", change } = useThemeSwitch();
  const launch = useLaunch();
  const playSong = usePlaySong();
  const language = useLanguage();
  const { terminal: text } = useText();

  useEffect(() => {
    if (focus) field.current?.focus({ preventScroll: true });
  }, [focus]);

  // Keep the prompt in view after output, without moving the page on first load.
  useEffect(() => {
    if (entries.length) field.current?.scrollIntoView({ block: "nearest" });
  }, [entries]);

  function submit(input: string) {
    const output = run(input, { language, github, folder, theme, screen: `${innerWidth} x ${innerHeight}` });
    if (input.trim()) history.current.push(input.trim());
    if (output.theme) change(output.theme);
    setEntries(output.clear ? [] : [...entries, { id: ++count.current, folder, input, lines: output.lines }]);
    if (output.folder) setFolder(output.folder);
    setValue("");
    setRecall(0);
    if (output.open) launch(output.open);
    if (output.song !== undefined) playSong(output.song);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const past = history.current;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = Math.min(Math.max(recall + (event.key === "ArrowUp" ? 1 : -1), 0), past.length);
      setRecall(next);
      setValue(next ? past[past.length - next] : "");
    } else if (event.key === "Tab" && !event.shiftKey) {
      // Tab still leaves the field when there is nothing to complete.
      const completed = complete(value, folder);
      if (completed) {
        event.preventDefault();
        setValue(completed);
      }
    } else if (event.key === "l" && event.ctrlKey) {
      event.preventDefault();
      setEntries([]);
    } else if (event.key === "Escape" && value) {
      event.preventDefault();
      setValue("");
    }
  }

  return (
    <div
      className={cn(
        "cursor-text p-5 font-mono text-[0.8125rem] leading-relaxed",
        // On its own page the terminal fills the screen.
        focus ? "min-h-full" : "min-h-[max(20rem,calc(100dvh-14.5rem))]",
      )}
      onClick={(event) => {
        if (!(event.target as Element).closest("a, button") && !window.getSelection()?.toString()) field.current?.focus();
      }}
    >
      <p>{text.welcome}</p>
      <p className="text-muted-foreground">{text.start}</p>
      <ul className="mt-1 mb-4 flex flex-wrap gap-x-5">
        {shortcuts.map((command) => (
          <li key={command}>
            <button type="button" onClick={() => { submit(command); field.current?.focus(); }} className="site-link min-h-11 min-w-11 cursor-pointer text-left text-accent underline underline-offset-4">
              {command}
            </button>
          </li>
        ))}
      </ul>
      <div role="log" aria-label={text.output} className="space-y-4">
        {entries.map(({ id, folder: at, input, lines }) => (
          <div key={id}>
            <p><span aria-hidden="true" className="text-muted-foreground">{prompt(at)} </span>{input}</p>
            {lines.map((line, index) => <OutputLine key={index} line={line} />)}
          </div>
        ))}
      </div>
      <form
        className="mt-4 flex items-center gap-2"
        onSubmit={(event) => { event.preventDefault(); submit(value); }}
      >
        <label htmlFor={inputId} className="shrink-0 text-muted-foreground">
          <span aria-hidden="true">{prompt(folder)}</span>
          <span className="sr-only">{text.input}</span>
        </label>
        {/* 16px on touch screens, so iOS doesn't zoom in on focus. */}
        <input
          id={inputId}
          ref={field}
          value={value}
          onChange={(event) => { setValue(event.target.value); setRecall(0); }}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="min-h-11 min-w-0 grow bg-transparent caret-accent outline-none pointer-coarse:text-base"
        />
      </form>
    </div>
  );
}
