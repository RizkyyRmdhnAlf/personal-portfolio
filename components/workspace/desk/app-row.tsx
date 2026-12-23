import Link from "next/link";
import { apps } from "@/data/apps";
import { AppIcon } from "../app-icon";

// Phones only: the apps that don't fit in the dock, as a home-screen row. GitHub opens from its widget.
export function AppRow() {
  return (
    <nav aria-label="More apps" className="self-center md:hidden">
      <ul className="grid grid-cols-4 gap-2">
        {apps.filter((app) => !app.mobileDock && !("dock" in app)).map(({ id, href, label }) => (
          <li key={id}>
            <Link href={href} className="site-link flex flex-col items-center gap-2 py-1 text-xs font-medium">
              <AppIcon id={id} className="size-14" />
              <span className="rounded bg-background px-1">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
