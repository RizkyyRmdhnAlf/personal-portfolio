import { createStore } from "./store";

export type View = "grid" | "list";

export const viewStore = createStore<View>("grid", {
  key: "rizky-os-explorer",
  parse: (value) => (value === "list" ? "list" : "grid"),
});
