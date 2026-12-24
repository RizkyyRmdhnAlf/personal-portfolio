"use client";

import { Printer } from "lucide-react";
import { useText } from "@/components/providers/language-provider";
import { printPage } from "@/lib/print";

// `href` is the page to print from a window. On that page itself, leave it out.
export function PrintButton({ href }: { href?: string }) {
  const text = useText();
  return (
    <button
      type="button"
      onClick={() => (href ? printPage(href) : window.print())}
      className="site-link inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-accent"
    >
      <Printer size={16} aria-hidden="true" />
      {text.printPdf}
    </button>
  );
}
