"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useText } from "@/components/providers/language-provider";

type Status = "idle" | "copied" | "failed";

export function EmailActions({ email }: { email: string }) {
  const { contact: text } = useText();
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      // Throws where the Clipboard API is unavailable or permission is denied.
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    timer.current = setTimeout(() => setStatus("idle"), 4000);
  }

  const Icon = status === "copied" ? Check : Copy;

  return (
    <div className="no-print mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <button type="button" onClick={copy} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-background hover:bg-accent-hover motion-safe:transition-colors">
        <Icon size={16} aria-hidden="true" />
        {text.copy}
      </button>
      <a href={`mailto:${email}`} className="row-link inline-flex min-h-11 items-center gap-2 border border-border px-4 text-sm font-medium">
        <Mail size={16} aria-hidden="true" />
        {text.send}
      </a>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {status === "copied" && <span className="font-medium text-accent">{text.copied}</span>}
        {status === "failed" && text.copyFailed}
      </p>
    </div>
  );
}
