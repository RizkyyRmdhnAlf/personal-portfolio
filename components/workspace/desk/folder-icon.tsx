import type { ReactNode } from "react";

// The Projects icon of the desktop: the same folder as in app-icon.tsx, in parts that can move, with
// the covers of three projects inside.
export function FolderIcon({ covers }: { covers: ReactNode[] }) {
  // The one in the middle lies in front of the other two.
  const [left, middle, right] = covers;
  return (
    <div aria-hidden="true" className="folder">
      <svg viewBox="0 0 48 48" style={{ borderRadius: "23%" }}>
        <path d="M0 0h48v48H0z" fill="var(--art-ochre)" />
        <path d="M9 14h11l4 4h15v18H9z" fill="var(--art-ink)" />
        <rect x="0.5" y="0.5" width="47" height="47" rx="10.5" fill="none" stroke="var(--foreground)" strokeOpacity="0.14" />
      </svg>
      <div className="folder-cover" data-side="left">{left}</div>
      <div className="folder-cover" data-side="right">{right}</div>
      <div className="folder-cover">{middle}</div>
      <div className="folder-flap" />
    </div>
  );
}
