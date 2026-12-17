"use client";

import { useSyncExternalStore } from "react";
import { MOTION, type Timing } from "./motion";

const TOUCH = "(hover: none)";
const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const queries = [TOUCH, REDUCED].map((q) => window.matchMedia(q));
  queries.forEach((m) => m.addEventListener("change", onChange));
  return () => queries.forEach((m) => m.removeEventListener("change", onChange));
}

const snapshot = () =>
  `${window.matchMedia(TOUCH).matches ? "touch" : "desktop"}|${window.matchMedia(REDUCED).matches}`;

/**
 * The timing to use right now for a JS-driven animation: picks the touch or desktop expand
 * timing and returns 0ms under reduced motion. On the server (and first render) it assumes
 * desktop with motion; the client corrects it after hydration.
 */
export function useMotionTiming(kind: "hover" | "press" | "expand" | "sheet"): Timing {
  const [device, reduced] = useSyncExternalStore(subscribe, snapshot, () => "desktop|false").split("|");
  const timing: Timing = kind === "expand" ? MOTION.expand[device as "touch" | "desktop"] : MOTION[kind];
  return reduced === "true" ? { ...timing, ms: 0 } : timing;
}
