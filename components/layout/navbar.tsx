"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Container } from "./container";
import { ThemeToggle } from "./theme-toggle";
import { Wordmark } from "./wordmark";

const destinations: { label: string; href?: string }[] = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Contact" },
];

function Navigation({ onSelect }: { onSelect?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary">
      <ul className="divide-y divide-border font-display text-3xl font-medium md:flex md:gap-8 md:divide-none md:font-sans md:text-sm">
        {destinations.map(({ label, href }) => {
          // Native fragment navigation moves keyboard focus to the section.
          const Destination = href?.includes("#") ? "a" : Link;
          return (
            <li key={label} className="flex min-h-16 items-center md:min-h-11">
              {href ? (
                <Destination
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={onSelect}
                  className="site-link nav-link inline-flex min-h-11 items-center"
                >
                  {label}
                </Destination>
              ) : (
                <span role="link" aria-disabled="true" className="text-muted-foreground">
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function MobileNavigation() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) dialog.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function close() {
    dialog.current?.close();
  }

  return (
    <div className="md:hidden">
      <button
        type="button"
        className="site-link min-h-11 min-w-11 cursor-pointer text-sm font-medium"
        aria-controls="mobile-menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        Menu
      </button>
      <dialog
        id="mobile-menu"
        ref={dialog}
        aria-label="Site navigation"
        onClose={() => setOpen(false)}
        className="mobile-menu fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-background text-foreground"
      >
        <Container className="pb-8">
          <div className="mb-8 flex h-20 items-center justify-between border-b border-border">
            <span className="text-meta text-accent">Navigation</span>
            <button
              type="button"
              className="site-link min-h-11 cursor-pointer text-sm font-medium"
              onClick={close}
            >
              Close
            </button>
          </div>
          <Navigation onSelect={close} />
        </Container>
      </dialog>
    </div>
  );
}

export function Navbar() {
  return (
    <header id="top" tabIndex={-1}>
      <Container>
        <div className="flex h-20 items-center justify-between border-b border-border md:h-24">
          <Wordmark />
          <div className="hidden md:block">
            <Navigation />
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <MobileNavigation />
          </div>
        </div>
      </Container>
    </header>
  );
}
