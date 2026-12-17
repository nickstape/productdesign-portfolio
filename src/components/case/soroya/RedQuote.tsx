import type { ReactNode } from "react";
import { Reveal } from "../../motion";

type Props = { id?: string; cite?: ReactNode; children: ReactNode };

/**
 * A full-bleed Sóróya red block with the quote in Space Grotesk 30, white. The red runs to both
 * edges of the window (a spread box-shadow clipped to the block's own height, so it adds no
 * horizontal scroll); the text keeps the content column's left edge. Sits between story
 * sections, 120 / 96 / 72 from them.
 */
export function RedQuote({ id, cite, children }: Props) {
  return (
    <figure
      id={id}
      className="mt-9 scroll-mt-(--case-scroll-offset) bg-soroya-red py-8 text-soroya-white [box-shadow:0_0_0_100vmax_var(--color-soroya-red)] [clip-path:inset(0_-100vmax)] tablet:mt-12 tablet:py-10 desktop:mt-15 desktop:py-12"
    >
      <Reveal className="flex flex-col gap-3">
        <blockquote className="max-w-measure-heading font-display text-soroya-quote">{children}</blockquote>
        {cite && <figcaption className="font-mono text-meta">{cite}</figcaption>}
      </Reveal>
    </figure>
  );
}
