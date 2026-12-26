import { rmSync } from "node:fs";

// The site keeps the images it has made smaller. Without this, `npm start` would show the empty
// thumbnails of the tests for a few hours.
export default function teardown() {
  rmSync(".next/cache/images", { recursive: true, force: true });
}
