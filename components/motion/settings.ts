import { useSyncExternalStore } from "react";

export const duration = { fast: 150, normal: 250, medium: 400, slow: 600, reveal: 700 };
export const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
export const spring = { stiffness: 280, damping: 34, mass: 0.8 };

function mediaPreference(query: string) {
  const listeners = new Set<() => void>();
  const media = typeof window !== "undefined" ? window.matchMedia(query) : null;
  const notify = () => listeners.forEach((listener) => listener());

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1) media?.addEventListener("change", notify);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) media?.removeEventListener("change", notify);
    };
  }

  return function usePreference() {
    return useSyncExternalStore(subscribe, () => !!media?.matches, () => false);
  };
}

export const useMotionAllowed = mediaPreference("(prefers-reduced-motion: no-preference)");
const useFinePointer = mediaPreference("(hover: hover) and (pointer: fine) and (not (any-pointer: coarse))");

export function usePointerMotion() {
  const allowed = useMotionAllowed();
  const fine = useFinePointer();
  return allowed && fine && navigator.maxTouchPoints === 0;
}
