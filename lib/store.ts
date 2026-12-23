import { useSyncExternalStore } from "react";

// A small external store. With a storage key the value is saved in this browser and
// shared between tabs, or with `session` kept for this tab only. Without a key it lasts until reload.
export function createStore<T>(initial: T, persist?: { key: string; session?: boolean; parse: (value: unknown) => T }) {
  const listeners = new Set<() => void>();
  let value = initial;
  let loaded = !persist;

  // Reading these properties can throw when storage is blocked, so it happens inside try blocks.
  const storage = () => (persist?.session ? sessionStorage : localStorage);

  function load() {
    loaded = true;
    try {
      const raw = persist && storage().getItem(persist.key);
      value = persist && raw ? persist.parse(JSON.parse(raw)) : initial;
    } catch {
      value = initial;
    }
  }

  function get() {
    if (!loaded) load();
    return value;
  }

  function onStorage(event: StorageEvent) {
    if (persist?.session || event.key !== persist?.key) return;
    load();
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (persist && listeners.size === 1) window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) window.removeEventListener("storage", onStorage);
    };
  }

  function set(next: T) {
    value = next;
    loaded = true;
    try {
      if (persist) storage().setItem(persist.key, JSON.stringify(next));
    } catch {
      // Storage can be blocked or full. The value still applies until reload.
    }
    listeners.forEach((listener) => listener());
  }

  // The server and the hydration pass always see the initial value.
  const useValue = () => useSyncExternalStore(subscribe, get, () => initial);

  return { get, set, subscribe, useValue };
}

const never = () => () => {};

// False on the server and during hydration, then true.
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);
