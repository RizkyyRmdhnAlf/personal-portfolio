import { createStore } from "./store";

// The visitor's own notes. The key must not change, or saved notes would be lost.
export const notes = createStore("", {
  key: "rizky-os-notes",
  parse: (value) => (typeof value === "string" ? value.slice(0, 2000) : ""),
});
