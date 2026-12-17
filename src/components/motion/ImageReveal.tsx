"use client";

import { useRef, type ReactNode } from "react";
import { revealStyle, useReveal } from "./useReveal";

type Props = {
  children: ReactNode;
  delay?: number;
  /** Load-sequence step (the hero image is step 4). */
  load?: number;
  className?: string;
  /** Classes for the inner wrapper, e.g. sizing rules that target the image itself. */
  innerClassName?: string;
};

/**
 * Wraps an image: it fades in (opacity 0 → 1, 0.6s), once, when it scrolls into view. Images
 * never move, scale or clip: no x, no y, no transform. Adds no box, padding or tint. Visible
 * without JS; under reduced motion the fade is 0.2s.
 */
export function ImageReveal({ children, delay = 0, load, className = "", innerClassName }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const revealed = useReveal(ref, { load });
  return (
    <div ref={ref} data-reveal="image" data-reveal-load={load === undefined ? undefined : ""} data-revealed={revealed || undefined} className={className} style={revealStyle(delay, load)}>
      <div data-reveal-inner className={innerClassName}>
        {children}
      </div>
    </div>
  );
}
