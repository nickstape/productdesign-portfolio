"use client";

import { useRef, type ElementType, type HTMLAttributes } from "react";
import { revealStyle, useReveal } from "./useReveal";

type Props = HTMLAttributes<HTMLElement> & {
  /** Element to render. Default "span" (give it inline-block or block so it can move). */
  as?: ElementType;
  delay?: number;
  /** Load-sequence step, for the first screen (Home's wordmark rises last). */
  load?: number;
};

/**
 * The footer wordmark's entrance: rises 40px and fades in over 0.9s (easeEditorial), once, on
 * scroll or as a load step. Same tokens as the image reveal (--reveal-distance-image,
 * --duration-reveal-image). Visible without JS; under reduced motion it only fades (0.2s).
 */
export function Rise({ as: Tag = "span", delay = 0, load, style, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const revealed = useReveal(ref, { load });
  return (
    <Tag
      ref={ref}
      data-reveal="rise"
      data-revealed={revealed || undefined}
      style={{ ...revealStyle(delay, load), ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
