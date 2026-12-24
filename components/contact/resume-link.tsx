import { Download, FileText } from "lucide-react";
import Link from "next/link";
import { profile } from "@/data/profile";
import { publicAssetExists } from "@/lib/assets";
import { getText } from "@/lib/text/server";

const style = "site-link inline-flex min-h-11 items-center gap-2 text-sm font-medium";

// Opens or saves the PDF. Shown only when the file named in profile.resume exists in public/.
export async function ResumePdf() {
  if (!publicAssetExists(profile.resume)) return null;
  const { text, ui } = await getText();

  return (
    <>
      <a href={profile.resume} target="_blank" rel="noopener noreferrer" className={style}>
        <FileText size={16} aria-hidden="true" />
        {text.contact.openPdf}
        <span className="sr-only">{ui.newTab}</span>
      </a>
      <a href={profile.resume} download={`CV ${profile.name}.pdf`} className={style}>
        <Download size={16} aria-hidden="true" />
        {text.contact.downloadPdf}
      </a>
    </>
  );
}

// The CV on this site, and the PDF next to it.
export async function ResumeLinks() {
  const { text } = await getText();
  return (
    <div className="flex flex-wrap gap-x-6 text-accent">
      <Link href="/resume" className={style}>
        <FileText size={16} aria-hidden="true" /> {text.contact.viewCV}
      </Link>
      <ResumePdf />
    </div>
  );
}
