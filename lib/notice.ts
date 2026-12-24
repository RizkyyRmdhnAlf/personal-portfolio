import { createStore } from "./store";
import { currentText } from "./text/desktop";

// A short confirmation shown in the menu bar, for example after copying a link.
export const notice = createStore("");
let timer: ReturnType<typeof setTimeout> | undefined;

export function notify(message: string) {
  clearTimeout(timer);
  notice.set(message);
  timer = setTimeout(() => notice.set(""), 2500);
}

export async function copyText(text: string, message: string) {
  try {
    await navigator.clipboard.writeText(text);
    notify(message);
  } catch {
    notify(currentText().copyBlocked);
  }
}
