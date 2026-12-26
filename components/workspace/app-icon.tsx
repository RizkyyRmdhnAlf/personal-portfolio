import type { ReactNode } from "react";
import type { AppId } from "@/data/apps";

// Paper-cut icon set: flat shapes on a 48px tile, using the --art-* colors.
const icons: Record<AppId, { tile: string; shapes: ReactNode }> = {
  home: {
    tile: "var(--art-forest)",
    shapes: (
      <>
        <circle cx="31" cy="17" r="6.5" fill="var(--art-ochre)" />
        <path d="M0 33 14 20l13 13v15H0z" fill="var(--art-moss)" />
        <path d="M0 36c10-5 16-5 25-1s15 3 23-1v14H0z" fill="var(--art-bone)" />
      </>
    ),
  },
  projects: {
    tile: "var(--art-ochre)",
    shapes: (
      <>
        <path d="M9 14h11l4 4h15v18H9z" fill="var(--art-ink)" />
        <path d="M13 21h22v12H13z" fill="var(--art-bone)" />
        <path d="M9 26h30v11H9z" fill="var(--art-forest)" />
      </>
    ),
  },
  about: {
    tile: "var(--art-bone)",
    shapes: (
      <>
        <path d="M8 48c0-11 7-17 16-17s16 6 16 17z" fill="var(--art-forest)" />
        <path d="M24 31l5 6-5 6-5-6z" fill="var(--art-bone)" />
        <circle cx="24" cy="20" r="8.5" fill="var(--art-clay)" />
        <path d="M15.5 20a8.5 8.5 0 0 1 17 0z" fill="var(--art-ink)" />
      </>
    ),
  },
  experience: {
    tile: "var(--art-moss)",
    shapes: (
      <>
        <path d="M0 39h12v-7h12v-7h12v-7h12v30H0z" fill="var(--art-forest)" />
        <path d="M29 25V9h2v16z" fill="var(--art-bone)" />
        <path d="M31 9l10 4-10 4z" fill="var(--art-clay)" />
      </>
    ),
  },
  terminal: {
    tile: "var(--art-ink)",
    shapes: (
      <>
        <path d="M12 15h5l8 9-8 9h-5l8-9z" fill="var(--art-moss)" />
        <path d="M26 30h11v3.5H26z" fill="var(--art-ochre)" />
      </>
    ),
  },
  music: {
    tile: "var(--art-lake)",
    shapes: (
      <>
        <circle cx="24" cy="24" r="16.5" fill="var(--art-ink)" />
        <path d="M24 24 12.330 12.330a16.500 16.500 0 0 1 11.670-4.830zM24 24 35.670 35.670a16.500 16.500 0 0 1-11.670 4.830z" fill="var(--art-stone)" />
        <circle cx="24" cy="24" r="7.500" fill="var(--art-ochre)" />
        <path d="M21.800 19.900v8.200l6.700-4.100z" fill="var(--art-ink)" />
      </>
    ),
  },
  resume: {
    tile: "var(--art-clay)",
    shapes: (
      <>
        <path d="M13 9h16l7 7v24H13z" fill="var(--art-bone)" />
        <path d="M29 9l7 7h-7z" fill="var(--art-ochre)" />
        <path d="M17 17h8v3h-8zM17 24h15v2H17zM17 29h15v2H17zM17 34h10v2H17z" fill="var(--art-ink)" />
      </>
    ),
  },
  contact: {
    tile: "var(--art-lake)",
    shapes: (
      <>
        <path d="M9 15h30v20H9z" fill="var(--art-bone)" />
        <path d="M9 35l11-10h8l11 10z" fill="var(--art-moss)" />
        <path d="M9 15h30L24 28z" fill="var(--art-clay)" />
      </>
    ),
  },
  settings: {
    tile: "var(--art-stone)",
    shapes: (
      <>
        <path d="M10 17h28v3H10zM10 28h28v3H10z" fill="var(--art-bone)" />
        <circle cx="30" cy="18.500" r="5.500" fill="var(--art-ochre)" />
        <circle cx="18" cy="29.500" r="5.500" fill="var(--art-moss)" />
      </>
    ),
  },
  github: {
    tile: "var(--art-pine)",
    shapes: (
      <>
        <path d="M9 9h8v8H9zM20 9h8v8h-8zM9 20h8v8H9zM31 31h8v8h-8z" fill="var(--art-stone)" />
        <path d="M31 9h8v8h-8zM20 20h8v8h-8zM9 31h8v8H9z" fill="var(--art-moss)" />
        <path d="M31 20h8v8h-8z" fill="var(--art-ochre)" />
        <path d="M20 31h8v8h-8z" fill="var(--art-bone)" />
      </>
    ),
  },
};

// Decorative: always shown next to, or labelled by, the app name.
export function AppIcon({ id, className }: { id: AppId; className?: string }) {
  const { tile, shapes } = icons[id];
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className} style={{ borderRadius: "23%" }}>
      <path d="M0 0h48v48H0z" fill={tile} />
      {shapes}
      {/* A hairline edge, so dark tiles still read on a dark dock. */}
      <rect x="0.5" y="0.5" width="47" height="47" rx="10.500" fill="none" stroke="var(--foreground)" strokeOpacity="0.14" />
    </svg>
  );
}

// The system mark: an R cut from three pieces of paper.
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d="M4 3h5v18H4z" fill="currentColor" />
      <path d="M10 3h3.500a5 5 0 0 1 0 10H10z" fill="var(--accent)" />
      <path d="M10 14h4l6 7h-6z" fill="var(--art-ochre)" />
    </svg>
  );
}
