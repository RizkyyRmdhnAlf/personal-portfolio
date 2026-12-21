import { existsSync } from "node:fs";
import { join } from "node:path";

// Server-only check that a file exists in public/, so missing assets are never requested.
export function publicAssetExists(src: string | undefined): src is string {
  return !!src && existsSync(join(process.cwd(), "public", src));
}
