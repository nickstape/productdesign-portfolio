"use client";

import { use, useRef, type ElementType, type HTMLAttributes } from "react";
import { InsideReveal, revealStyle, useReveal } from "./useReveal";

type Props = HTMLAttributes<HTMLElement> & {
  /** Element to render. Default "div". */
  as?: ElementType;
  /** Extra delay in seconds. */
  delay?: number;
  /** Load-sequence step for content above the fold on first load (see useReveal). */
  load?: number;
};

/**
 * Fades up into place: opacity 0 → 1 and 24px → 0 over 0.6s (easeEditorial), once, when it
 * scrolls into view. Visible without JS; under reduced motion it only fades (0.2s).
 * Inside another <Reveal> or <RevealGroup> it renders as a plain element (InsideReveal).
 * Never inside the sticky sidebar or header.
 */
export function Reveal({ as: Tag = "div", delay = 0, load, style, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const nested = use(InsideReveal);
  const revealed = useReveal(ref, { load, enabled: !nested });
  if (nested) {
    return (
      <Tag style={style} {...rest}>
        {children}
      </Tag>
    );
  }
  return (
    <Tag
      ref={ref}
      data-reveal="fade"
      data-reveal-load={load === undefined ? undefined : ""}
      data-revealed={revealed || undefined}
      style={{ ...revealStyle(delay, load), ...style }}
      {...rest}
    >
      <InsideReveal value>{children}</InsideReveal>
    </Tag>
  );
}
