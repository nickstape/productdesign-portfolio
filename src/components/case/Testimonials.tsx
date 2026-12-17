import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "../motion";

/** 1–2 <Testimonial> cards: side by side in equal columns from 834 (16px apart), stacked below. Revealed one after another. */
export function Testimonials({ children }: { children: ReactNode }) {
  return (
    <RevealGroup className="mt-2 grid grid-cols-1 gap-2 tablet:auto-cols-fr tablet:grid-flow-col tablet:gap-3">
      {children}
    </RevealGroup>
  );
}

type Props = {
  /** The quote, without quote marks: curly quotes are added (straight or curly ones at the ends are dropped). */
  quote: string;
  /** Attribution, e.g. "Bank operations lead". */
  by: ReactNode;
};

/** Figma 1 Dec: a #141414 card, Space Grotesk 22 quote in the text colour, mono 12 attribution (#A0A09C). */
export function Testimonial({ quote, by }: Props) {
  const text = quote.trim().replace(/^["“”]+|["“”]+$/g, "");
  return (
    <RevealItem as="figure" className="flex flex-col gap-1.5 rounded-card bg-surface p-3">
      <blockquote className="font-display text-testimonial text-text">
        <p>“{text}”</p>
      </blockquote>
      <figcaption className="font-mono text-meta text-muted">{by}</figcaption>
    </RevealItem>
  );
}
