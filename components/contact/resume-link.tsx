import { FileText } from "lucide-react";
import { profile } from "@/data/profile";
import { publicAssetExists } from "@/lib/assets";
import { cn } from "@/lib/utils";

// Shown only when profile.resume is set (owner approval) and the file exists in public/.
export function ResumeLink({ className }: { className?: string }) {
  if (!publicAssetExists(profile.resume)) return null;

  return (
    <a
      href={profile.resume}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("site-link inline-flex min-h-11 items-center gap-2 text-sm font-medium", className)}
    >
      <FileText size={16} aria-hidden="true" />
      View resume
      <span className="sr-only">(PDF, opens in a new tab)</span>
    </a>
  );
}
