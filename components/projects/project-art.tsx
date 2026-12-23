import type { ReactNode } from "react";

// Paper-cut cover illustrations, one per project. They stand in for a cover until a real
// photo or screenshot exists, and are drawn so they can't be mistaken for one.
const art: Record<string, { ground: string; shapes: ReactNode }> = {
  // Learning spaces, students, and volunteers meeting around one place.
  educonnect: {
    ground: "var(--art-forest)",
    shapes: (
      <>
        <path d="M0 132c60-26 104-22 160-4s104 16 160-8v60H0z" fill="var(--art-pine)" />
        <path d="M92 140V84l68-38 68 38v56z" fill="var(--art-bone)" />
        <path d="M80 86l80-46 80 46-8 9-72-41-72 41z" fill="var(--art-ochre)" />
        <path d="M146 140v-26a14 14 0 0 1 28 0v26z" fill="var(--art-forest)" />
        <path d="M108 98h20v20h-20zM192 98h20v20h-20z" fill="var(--art-moss)" />
        <circle cx="58" cy="118" r="10" fill="var(--art-clay)" />
        <path d="M42 152a16 18 0 0 1 32 0z" fill="var(--art-clay)" />
        <circle cx="262" cy="116" r="10" fill="var(--art-moss)" />
        <path d="M246 152a16 20 0 0 1 32 0z" fill="var(--art-moss)" />
      </>
    ),
  },
  // Parking bays seen from above, with a code block as the ticket.
  "smart-parking": {
    ground: "var(--art-ochre)",
    shapes: (
      <>
        <path d="M0 0h320v78H0z" fill="var(--art-stone)" />
        <path d="M38 0h4v62h-4zM98 0h4v62h-4zM158 0h4v62h-4zM218 0h4v62h-4zM278 0h4v62h-4z" fill="var(--art-bone)" />
        <rect x="52" y="8" width="36" height="58" rx="9" fill="var(--art-moss)" />
        <rect x="57" y="22" width="26" height="13" rx="3" fill="var(--art-ink)" />
        <rect x="232" y="8" width="36" height="58" rx="9" fill="var(--art-clay)" />
        <rect x="237" y="22" width="26" height="13" rx="3" fill="var(--art-ink)" />
        <path d="M122 92h76v88h-76z" fill="var(--art-bone)" />
        <path d="M132 102h22v22h-22zM166 102h22v22h-22zM132 136h22v22h-22zM166 136h9v9h-9zM179 149h9v9h-9zM166 154h7v7h-7zM181 136h7v7h-7z" fill="var(--art-ink)" />
        <path d="M139 109h8v8h-8zM173 109h8v8h-8zM139 143h8v8h-8z" fill="var(--art-ochre)" />
      </>
    ),
  },
  // A door, a card, and the reader between them.
  "automatic-door-lock": {
    ground: "var(--art-bone)",
    shapes: (
      <>
        <path d="M0 0h124v180H0z" fill="var(--art-lake)" />
        <path d="M22 26h80v154H22z" fill="var(--art-ink)" />
        <circle cx="86" cy="104" r="6" fill="var(--art-ochre)" />
        <rect x="150" y="66" width="34" height="54" rx="5" fill="var(--art-ink)" />
        <circle cx="167" cy="82" r="4" fill="var(--art-moss)" />
        <g fill="none" stroke="var(--art-clay)" strokeWidth="5">
          <path d="M196 78a24 24 0 0 1 0 30M208 68a40 40 0 0 1 0 50M220 58a56 56 0 0 1 0 70" />
        </g>
        <path d="M246 66l58 15-14 54-58-15z" fill="var(--art-clay)" />
        <path d="M250 80l44 11-2 8-44-11z" fill="var(--art-bone)" />
      </>
    ),
  },
  // Layered terrain. Deliberately not a chart, so it can't be read as data.
  "jambi-workforce-dashboard": {
    ground: "var(--art-moss)",
    shapes: (
      <>
        <circle cx="244" cy="50" r="24" fill="var(--art-bone)" />
        <path d="M0 92c44-34 84-30 130-6s112 22 190-18v112H0z" fill="var(--art-forest)" />
        <path d="M0 122c54-24 98-10 150 4s110 6 170-18v72H0z" fill="var(--art-ochre)" />
        <path d="M0 146c60-14 106 2 162 8s106-2 158-16v42H0z" fill="var(--art-clay)" />
        <path d="M0 166c70-8 150 8 320-6v20H0z" fill="var(--art-ink)" />
      </>
    ),
  },
  // A stack of forms, with one framed for reading.
  "ocr-kpu-jambi": {
    ground: "var(--art-clay)",
    shapes: (
      <>
        <path d="M94 34l98-14 18 128-98 14z" fill="var(--art-ochre)" />
        <path d="M110 26h100v132H110z" fill="var(--art-bone)" />
        <path d="M122 40h44v7h-44zM122 58h76v4h-76zM122 68h76v4h-76zM122 78h52v4h-52zM122 132h76v4h-76zM122 142h40v4h-40z" fill="var(--art-ink)" />
        <path d="M122 94h76v26h-76z" fill="var(--art-moss)" />
        <path d="M130 103h34v8h-34z" fill="var(--art-ink)" />
        <g fill="none" stroke="var(--art-ink)" strokeWidth="6">
          <path d="M86 104V84h20M214 84h20v20M234 110v20h-20M106 130H86v-20" />
        </g>
      </>
    ),
  },
};

export function ProjectArt({ slug, className }: { slug: string; className?: string }) {
  const piece = art[slug];
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <path d="M0 0h320v180H0z" fill={piece?.ground ?? "var(--art-stone)"} />
      {piece?.shapes}
    </svg>
  );
}
