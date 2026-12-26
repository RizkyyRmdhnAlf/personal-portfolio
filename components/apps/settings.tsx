"use client";

import { Clock, LayoutPanelTop, Monitor, Moon, RotateCcw, Sun, SunMoon } from "lucide-react";
import { useId, type ReactNode } from "react";
import { PageHeader, type Level } from "@/components/layout/page-header";
import { setLanguage, useLanguage, useText } from "@/components/providers/language-provider";
import { useThemeSwitch } from "@/components/workspace/use-theme-switch";
import { layoutStore } from "@/components/workspace/desk/widget-grid";
import { resetLayout } from "@/components/workspace/window-store";
import { getApp } from "@/data/apps";
import { profile } from "@/data/profile";
import { languages } from "@/lib/language";
import { notify } from "@/lib/notice";
import { accents, defaultPreferences, dockSizes, themes, timesOfDay, wallpapers } from "@/lib/preference-options";
import { setPreferences, usePreferences } from "@/lib/preferences";
import { useHydrated } from "@/lib/store";

const themeIcons = { time: SunMoon, light: Sun, dark: Moon, system: Monitor };

function Group({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id} className="grid gap-3 border-t border-border py-5 @lg:grid-cols-[9rem_1fr] @lg:items-center @lg:gap-6">
      <div>
        <p id={id} className="font-medium">{label}</p>
        {note && <p className="text-sm text-muted-foreground">{note}</p>}
      </div>
      <div className="flex min-w-0 flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Choice({ name, value, checked, onSelect, label, children }: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 text-sm has-checked:border-accent has-checked:bg-surface has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
      <input type="radio" name={name} value={value} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
      {label}
    </label>
  );
}

function Toggle({ label, note, checked, onChange }: { label: string; note: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-6 border-t border-border py-4">
      <span>
        <span className="block font-medium">{label}</span>
        <span className="block text-sm text-muted-foreground">{note}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-6 w-10 shrink-0 rounded-full border border-border bg-surface peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-[3px] after:left-[3px] after:size-4 after:rounded-full after:bg-muted-foreground peer-checked:after:translate-x-4 peer-checked:after:bg-background motion-safe:after:transition-transform"
      />
    </label>
  );
}

// Saved in this browser only.
export function SettingsApp({ level = 1 }: { level?: Level }) {
  const language = useLanguage();
  const text = useText();
  const hydrated = useHydrated();
  const { accent, wallpaper, timeOfDay, dockSize, cursor, screensaver, motion } = usePreferences();
  const { theme, change } = useThemeSwitch();
  // Two copies could share a document (page and window), and radio groups are matched by name.
  const scope = `settings-${level}`;

  return (
    <div className="px-5 py-8 @2xl:px-10">
      <PageHeader id="settings-title" title={getApp("settings").label[language]} level={level}>
        {text.settings.intro}
      </PageHeader>
      <div className="mt-8">
        <Group label={text.settings.language}>
          {languages.map(({ value, label }) => (
            <Choice key={value} name={`${scope}-language`} value={value} label={label} checked={language === value} onSelect={() => setLanguage(value)}>
              <span aria-hidden="true" className="text-xs font-bold text-muted-foreground">{value.toUpperCase()}</span>
            </Choice>
          ))}
        </Group>
        <Group label={text.settings.theme} note={text.settings.themeNote}>
          {themes.map((value) => {
            const Icon = themeIcons[value];
            return (
              <Choice key={value} name={`${scope}-theme`} value={value} label={text.themes[value]} checked={hydrated && theme === value} onSelect={() => change(value)}>
                <Icon size={16} aria-hidden="true" />
              </Choice>
            );
          })}
        </Group>
        <Group label={text.settings.accent}>
          {accents.map(({ value, label }) => (
            <Choice key={value} name={`${scope}-accent`} value={value} label={label[language]} checked={accent === value} onSelect={() => setPreferences({ accent: value })}>
              <span aria-hidden="true" className="size-4 rounded-full" style={{ background: `var(--art-${value})` }} />
            </Choice>
          ))}
        </Group>
        <Group label={text.settings.background}>
          {wallpapers.map(({ value, label }) => (
            <Choice key={value} name={`${scope}-wallpaper`} value={value} label={label[language]} checked={wallpaper === value} onSelect={() => setPreferences({ wallpaper: value })}>
              <WallpaperSample value={value} />
            </Choice>
          ))}
        </Group>
        <Group label={text.settings.timeOfDay} note={text.settings.timeOfDayNote(profile.location?.split(",")[0] ?? "", profile.timeZoneLabel)}>
          {timesOfDay.map(({ value, label }) => (
            <Choice key={value} name={`${scope}-time`} value={value} label={label[language]} checked={timeOfDay === value} onSelect={() => setPreferences({ timeOfDay: value })}>
              {value === "auto" ? <Clock size={16} aria-hidden="true" /> : <SceneSample value={value} />}
            </Choice>
          ))}
        </Group>
        {/* Phones have a fixed tab bar instead of the dock. */}
        <div className="hidden md:block">
          <Group label={text.settings.dockSize}>
            {dockSizes.map(({ value, label }, index) => (
              <Choice key={value} name={`${scope}-dock`} value={value} label={label[language]} checked={dockSize === value} onSelect={() => setPreferences({ dockSize: value })}>
                <span aria-hidden="true" className="rounded-[23%] bg-muted-foreground" style={{ width: 10 + index * 4, height: 10 + index * 4 }} />
              </Choice>
            ))}
          </Group>
        </div>
        <Toggle
          label={text.settings.cursor}
          note={text.settings.cursorNote}
          checked={cursor === "on"}
          onChange={(on) => setPreferences({ cursor: on ? "on" : "off" })}
        />
        {/* It only comes over the desktop. */}
        <div className="hidden desk:block">
          <Toggle
            label={text.settings.screensaver}
            note={text.settings.screensaverNote}
            checked={screensaver === "on"}
            onChange={(on) => setPreferences({ screensaver: on ? "on" : "off" })}
          />
        </div>
        <Toggle
          label={text.settings.motion}
          note={text.settings.motionNote}
          checked={motion === "reduce"}
          onChange={(on) => setPreferences({ motion: on ? "reduce" : "system" })}
        />
        <div className="flex flex-wrap gap-x-8 border-t border-border pt-3">
          <button
            type="button"
            onClick={() => { resetLayout(); layoutStore.set(null); notify(text.settings.wasReset); }}
            className="site-link hidden min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-accent desk:inline-flex"
          >
            <LayoutPanelTop size={15} aria-hidden="true" />
            {text.settings.reset}
          </button>
          <button
            type="button"
            onClick={() => { setPreferences(defaultPreferences); change("time"); }}
            className="site-link inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-accent"
          >
            <RotateCcw size={15} aria-hidden="true" />
            {text.settings.defaults}
          </button>
        </div>
      </div>
    </div>
  );
}

// The data attribute gives it the colors of that time of day.
function SceneSample({ value }: { value: (typeof timesOfDay)[number]["value"] }) {
  return (
    <span data-scene={value} aria-hidden="true" className="relative h-[1.125rem] w-7 overflow-hidden rounded-sm border border-border bg-background">
      {value !== "off" && (
        <span className="absolute inset-0 bg-linear-to-b from-(--scene-top) to-(--scene-bottom)">
          <span className="absolute top-[calc(62%-48%*var(--scene-orb-rise))] right-1 size-1.5 rounded-full bg-(--scene-orb)" />
        </span>
      )}
    </span>
  );
}

function WallpaperSample({ value }: { value: (typeof wallpapers)[number]["value"] }) {
  return (
    <svg viewBox="0 0 28 18" aria-hidden="true" className="h-[1.125rem] w-7 rounded-sm bg-background text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="1">
      {value === "flow" && <path className="text-accent" stroke="currentColor" strokeWidth="1.5" d="M9 7.6c4-.6 6 .9 9 .4" />}
      {(value === "river" || value === "flow") && <path d="M0 5c7-6 11 4 18 1s7-3 10-2M0 9c7-6 11 5 18 2s7-3 10-2M0 13c7-6 11 5 18 2s7-3 10-2" />}
      {value === "grid" && <path d="M7 0v18M14 0v18M21 0v18M0 6h28M0 12h28" />}
    </svg>
  );
}
