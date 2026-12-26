import { NOTES_KEY } from "./preference-options";
import { createStore } from "./store";

// The visitor's own notes.
export const notes = createStore("", {
  key: NOTES_KEY,
  parse: (value) => (typeof value === "string" ? value.slice(0, 2000) : ""),
});
