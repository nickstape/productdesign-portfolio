import type { ReactNode } from "react";
import { LineReveal, Reveal } from "../motion";
import { SectionLabel } from "../SectionLabel";
import { BODY_DELAY } from "./Media";

type Props = {
  /** Anchor for the sidebar and jump sheet. */
  id: string;
  /** Sidebar / jump sheet text (read from the MDX source by getToc()). */
  nav: string;
  /** Lowercase, no dot: "the kit" renders ".the kit". */
  label?: string;
  /** Space Grotesk 28 headline, 20px under the label; lines reveal one by one. */
  title?: string;
  /** One body paragraph under the headline (Instrument Sans 17, measure 68ch). */
  body?: string;
  children?: ReactNode;
};

/**
 * A summary block (outside <Detail>) that the sidebar lists: label, headline and blocks set like
 * a <Section>, without a section's top margin (the overview's own 40 / 48 / 64 rhythm applies).
 * Its children reveal themselves (lists, figures, tiles).
 */
export function NavBlock({ id, label, title, body, children }: Props) {
  return (
    <section id={id} tabIndex={-1} className="flex scroll-mt-(--case-scroll-offset) flex-col focus:outline-none">
      {label && (
        <Reveal>
          <SectionLabel as={title ? "p" : "h2"}>{label}</SectionLabel>
        </Reveal>
      )}
      {title && (
        <LineReveal
          as="h2"
          text={title}
          className="mt-[20px] max-w-measure-heading font-display text-case-headline font-normal text-text"
        />
      )}
      {body && (
        <Reveal as="p" delay={BODY_DELAY} className="mt-2 max-w-measure-body font-sans text-case-body text-copy">
          {body}
        </Reveal>
      )}
      {children && <div className={`flex flex-col gap-3 ${label || title || body ? "mt-4" : ""}`}>{children}</div>}
    </section>
  );
}
