import Link from "next/link";
import { apps } from "@/data/apps";
import { getText } from "@/lib/text/server";
import { AppIcon } from "../app-icon";

// Phones only: the apps that don't fit in the dock, as a home-screen row. GitHub opens from its widget.
export async function AppRow() {
  const { language, text } = await getText();
  return (
    <nav aria-label={text.moreApps} className="on-scene self-center md:hidden">
      <ul className="grid grid-cols-4 gap-2">
        {apps.filter((app) => !app.mobileDock && !("dock" in app)).map(({ id, href, label }) => (
          <li key={id}>
            <Link href={href} className="site-link flex flex-col items-center gap-2 py-1 text-xs font-medium">
              <AppIcon id={id} className="size-14" />
              <span className="rounded bg-background px-1">{label[language]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
