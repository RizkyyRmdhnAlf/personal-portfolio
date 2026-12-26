// The logo of the site: a letter R in the color of the text around it, with a gold sun inside.
// app/icon.svg has the same shapes. Decorative: what it links to gives it a name.
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path fill="currentColor" d="M9 8H35.5a16.5 16.5 0 0 1 0 33H20.5V56H9Z" />
      <path fill="none" stroke="currentColor" strokeWidth="11.5" d="M27 35.25C42 35.25 39 50.25 57 50.25" />
      <circle cx="34.5" cy="24.5" r="8.5" fill="#dba548" />
    </svg>
  );
}
