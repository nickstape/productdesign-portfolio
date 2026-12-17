"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { revealStyle, useReveal } from "./useReveal";

type Props = {
  children: ReactNode;
  /** The wrapped image's corner radius, so the wipe keeps the same corners. Default the media
   *  radius (16px); pass "var(--radius-media-sm)" (12px) below 834 or the hero's 20px. */
  radius?: string;
  delay?: number;
  /** Load-sequence step (the hero image is step 3). */
  load?: number;
  className?: string;
  /** Classes for the inner (scaling) wrapper, e.g. sizing rules that target the image itself. */
  innerClassName?: string;
};

/**
 * Wraps an image: a clip-path wipe from inset(12% 0 0 0) to inset(0) while the image settles
 * from scale 1.06 to 1, over 0.9s. Same radius as the image. The image keeps its real aspect
 * ratio; this adds no box, padding or tint. Under reduced motion it only fades (0.2s).
 */
export function ImageReveal({ children, radius = "var(--radius-media)", delay = 0, load, className = "", innerClassName }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const revealed = useReveal(ref, { load });
  return (
    <div
      ref={ref}
      data-reveal="image"
      data-revealed={revealed || undefined}
      className={className}
      style={{ ...revealStyle(delay, load), "--reveal-radius": radius } as CSSProperties}
    >
      <div data-reveal-inner className={innerClassName}>
        {children}
      </div>
    </div>
  );
}
