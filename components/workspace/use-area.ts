"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Area } from "./window-geometry";

function subscribe(listener: () => void) {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
}

// The browser window, and the space the dock takes: the same as --dock-space in globals.css,
// taller where its labels are always shown. All zero on the server.
const read = () => `${innerWidth}x${innerHeight}x${matchMedia("(hover: none)").matches ? 108 : 88}`;

export function parseArea(size: string): Area {
  const [width, height, bottom] = size.split("x").map(Number);
  return { width, height, bottom };
}

export const getArea = () => parseArea(read());

export function useArea() {
  const size = useSyncExternalStore(subscribe, read, () => "0x0x0");
  return useMemo(() => parseArea(size), [size]);
}
