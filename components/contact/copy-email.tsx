"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Status = "idle" | "copied" | "failed";

export function CopyEmail({ email }: { email: string }) {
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
    <div className="no-print flex flex-wrap items-center gap-x-4">
      <button
        type="button"
        onClick={copy}
        className="site-link inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium"
      >
        <Icon size={16} aria-hidden="true" />
        Copy email address
      </button>
      <p role="status" className="text-sm text-muted-foreground">
        {status === "copied" && "Copied to clipboard."}
        {status === "failed" && `Couldn't copy. The address is ${email}.`}
      </p>
    </div>
  );
}
