"use client";

import { useSyncExternalStore } from "react";

/**
 * Motion constants (Figma "Website Elements", 1 Dec). The CSS side is the --duration-* and
 * --ease-* variables in globals.css (:root); keep the two in step.
 * Durations in ms; `toMotion()` turns one into a motion/react transition (seconds).
 *
 * - hover: 150ms, every hover and colour change.
 * - press: 90ms, the touch pressed state (scale 0.97, 8% darker).
 * - expand: open / close. 450ms ease-in-out with a mouse; 320ms ease-out on touch.
 * - sheet: 250ms, a bottom sheet sliding up (the mobile jump menu).
 * - prefers-reduced-motion: everything instant, no fades (useMotionTiming returns 0).
 * - No scroll-linked or parallax effects on touch devices.
 */
export const MOTION = {
  hover: { ms: 150, ease: "ease-out" },
  press: { ms: 90, ease: "ease-out" },
  expand: {
    desktop: { ms: 450, ease: "ease-in-out" },
    touch: { ms: 320, ease: "ease-out" },
  },
  sheet: { ms: 250, ease: "ease-out" },
} as const;

type CssEase = "ease-out" | "ease-in-out";
type Timing = { ms: number; ease: CssEase };

/** CSS ease keyword → motion/react cubic-bezier. */
const BEZIER: Record<CssEase, [number, number, number, number]> = {
  "ease-out": [0, 0, 0.58, 1],
  "ease-in-out": [0.42, 0, 0.58, 1],
};

/** A timing as a motion/react `transition` prop. */
export function toMotion({ ms, ease }: Timing) {
  return { duration: ms / 1000, ease: BEZIER[ease] };
}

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
