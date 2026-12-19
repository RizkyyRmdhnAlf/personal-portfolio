import Link from "next/link";

export function Wordmark() {
  return (
    <Link
      href="/"
      aria-label="rizky. Home"
      className="site-link inline-flex min-h-11 items-center font-display text-2xl font-extrabold tracking-[-0.06em]"
    >
      rizky<span className="text-accent">.</span>
    </Link>
  );
}
