"use client";

import { useRef, type ElementType, type HTMLAttributes } from "react";
import { revealStyle, useReveal } from "./useReveal";

type Props = HTMLAttributes<HTMLElement> & {
  /** Element to render. Default "div" (use "ul" / "ol" with RevealItem as="li"). */
  as?: ElementType;
  /** Extra delay in seconds before the first item. */
  delay?: number;
  /** Load-sequence step for content above the fold on first load (see useReveal). */
  load?: number;
};

/**
 * Reveals its direct <RevealItem>s one after another, 0.08s apart, when the group scrolls into
 * view. The 7th item onwards uses the 6th's delay (globals.css, "Scroll reveals"). For lists,
 * card grids and the case study facts row. Never inside the sticky sidebar or header.
 */
export function RevealGroup({ as: Tag = "div", delay = 0, load, style, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const revealed = useReveal(ref, { load });
  return (
    <Tag
      ref={ref}
      data-reveal="group"
      data-revealed={revealed || undefined}
      style={{ ...revealStyle(delay, load), ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** One staggered item. Must be a direct child of <RevealGroup>. */
export function RevealItem({ as: Tag = "div", children, ...rest }: HTMLAttributes<HTMLElement> & { as?: ElementType }) {
  return (
    <Tag data-reveal-item {...rest}>
      {children}
    </Tag>
  );
}
