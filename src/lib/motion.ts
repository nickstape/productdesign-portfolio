// Constants only, no React: server pages read MOTION and REVEAL. The hook is in useMotionTiming.ts.

/**
 * Motion constants (Figma "Website Elements", 1 Dec). The CSS side is the --duration-* and
 * --ease-* variables in globals.css (:root); keep the two in step.
 * Durations in ms; `toMotion()` turns one into a motion/react transition (seconds).
 *
 * - hover: 150ms, every hover and colour change.
 * - press: 90ms, the touch pressed state (scale 0.97, 8% darker).
 * - expand: open / close. 450ms ease-in-out with a mouse; 320ms ease-out on touch.
 * - sheet: 250ms, a bottom sheet sliding up (the mobile jump menu).
 * - prefers-reduced-motion: everything instant, no fades (useMotionTiming in ./useMotionTiming returns 0).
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
export type Timing = { ms: number; ease: CssEase };

/** CSS ease keyword → motion/react cubic-bezier. */
const BEZIER: Record<CssEase, [number, number, number, number]> = {
  "ease-out": [0, 0, 0.58, 1],
  "ease-in-out": [0.42, 0, 0.58, 1],
};

/** A timing as a motion/react `transition` prop. */
export function toMotion({ ms, ease }: Timing) {
  return { duration: ms / 1000, ease: BEZIER[ease] };
}

/**
 * Scroll motion (Pack 3, src/components/motion). The CSS side is the @theme static block in
 * globals.css (--ease-editorial, --duration-reveal-*, --reveal-*); keep the two in step.
 * Seconds and px.
 *
 * - Reveals fire once, when 20% of the element is visible, with the bottom 10% of the viewport
 *   ignored. Scrolling back up never hides anything again.
 * - Siblings stagger 0.08s apart, capped at the 6th (the 7th onwards uses the 6th's delay).
 * - Above the fold on first load: no scroll reveals. Use the load sequence instead
 *   (label → h1 lines → lede → hero, 0.08s apart, 0.1s after first paint; the h1 lines after
 *   document.fonts.ready, since they need measuring).
 * - Never inside the sticky sidebar or header.
 * - prefers-reduced-motion: no movement; things fade in over 0.2s and CountUp shows its value.
 */
export const REVEAL = {
  ease: [0.2, 0.7, 0.2, 1] as const,
  easeCss: "cubic-bezier(0.2, 0.7, 0.2, 1)",
  duration: { text: 0.6, image: 0.6, rise: 0.9, count: 1.2 },
  distance: { text: 24, rise: 40 },
  stagger: 0.08,
  staggerCap: 6,
  lineStagger: 0.06,
  viewport: { once: true, amount: 0.2, margin: "0px 0px -10% 0px" },
  load: { start: 0.1, step: 0.08 },
} as const;

/** Delay (s) of the i-th sibling (0-based) in a staggered group: 0, 0.08 … capped at the 6th. */
export function revealDelay(i: number) {
  return Math.min(i, REVEAL.staggerCap - 1) * REVEAL.stagger;
}

/** Delay (s) of step n of the first-screen load sequence (CSS animation-delay from first paint). */
export function loadDelay(step: number) {
  return REVEAL.load.start + step * REVEAL.load.step;
}

/** easeEditorial as a function of progress (0–1), for JS-driven values such as <CountUp>. */
export const easeEditorial = cubicBezier(...REVEAL.ease);

function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const bez = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    // Find t for x by bisection (monotonic in x for 0 ≤ x1, x2 ≤ 1), then return y(t).
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (bez(mid, x1, x2) < x) lo = mid;
      else hi = mid;
    }
    return bez((lo + hi) / 2, y1, y2);
  };
}

/**
 * Home's load sequence (≥ 834): kicker, headline lines, portrait, intro line, the four tags one
 * by one (steps 4–7), Currently reading, then the footer wordmark rises last. Below 834
 * <MobileHome> runs its own first steps; the wordmark is still last. The first-visit intro
 * (<HomeIntro>) replaces all of it (globals.css, "Home intro").
 */
export const HOME_LOAD = { kicker: 0, headline: 1, portrait: 2, intro: 3, tags: 4, reading: 8, wordmark: 9 } as const;
