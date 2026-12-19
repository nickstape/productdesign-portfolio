"use client";

import { createContext, useEffect, useState, type CSSProperties, type RefObject } from "react";
import { loadDelay, REVEAL } from "@/lib/motion";

/**
 * True inside a <Reveal> or <RevealGroup>. A text reveal nested in another then renders as a
 * plain element, so nothing fades up twice (e.g. a markdown list inside a card that is itself a
 * group item). <ImageReveal> and <Rise> ignore it: an image fade inside a fading card is intended.
 */
export const InsideReveal = createContext(false);

type Options = {
  /** Step in the first-screen load sequence (0 = label, 1 = h1, 2 = lede, 3 = hero). Set it
   *  for content above the fold on first load; leave it out for scroll reveals. */
  load?: number;
  /** Wait before observing (e.g. until <LineReveal> has split its lines). Default true. */
  enabled?: boolean;
};

/**
 * True once the element has been revealed; never goes back to false, so scrolling up never
 * hides anything again.
 * - Scroll: when 20% of it is visible, ignoring the bottom 10% of the viewport (REVEAL.viewport).
 * - Load (`load` set): as soon as document.fonts.ready resolves. Fade and image load items
 *   don't wait for it: they run as a CSS animation from first paint ([data-reveal-load] in
 *   globals.css), so the first screen never waits for JS. Only <LineReveal> needs this state.
 */
export function useReveal(ref: RefObject<Element | null>, { load, enabled = true }: Options = {}) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || revealed) return;

    if (load !== undefined) {
      let live = true;
      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      // Two frames after fonts are ready, so the hidden start state has been painted and the
      // transition runs (fonts.ready may already be resolved on a client-side navigation).
      fontsReady.then(() =>
        requestAnimationFrame(() => requestAnimationFrame(() => live && setRevealed(true))),
      );
      return () => {
        live = false;
      };
    }

    return observeOnce(el, () => setRevealed(true));
  }, [ref, load, enabled, revealed]);

  return revealed;
}

/** Calls `onReveal` once, the first time 20% of `el` is visible (or, for an element taller
 *  than the viewport, once it fills a fifth of it). Returns a cleanup. */
export function observeOnce(el: Element, onReveal: () => void) {
  const { amount, margin } = REVEAL.viewport;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      const rootHeight = entry.rootBounds?.height ?? window.innerHeight;
      if (entry.intersectionRatio >= amount || entry.intersectionRect.height >= rootHeight * amount) {
        observer.disconnect();
        onReveal();
      }
    },
    { rootMargin: margin, threshold: [0, 0.05, 0.1, 0.15, amount] },
  );
  observer.observe(el);
  return () => observer.disconnect();
}

/** The inline --reveal-delay: the load step's delay (if any) plus an extra delay, in seconds. */
export function revealStyle(delay = 0, load?: number): CSSProperties {
  const total = (load === undefined ? 0 : loadDelay(load)) + delay;
  return { "--reveal-delay": `${Math.round(total * 1000)}ms` } as CSSProperties;
}
