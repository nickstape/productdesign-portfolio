import Link from "next/link";
import { revealDelay } from "@/lib/motion";
import { Reveal } from "../motion";

export type PagerCard = {
  /** Mono label without the arrow, e.g. "previous · case study 01", "all work". */
  label: string;
  /** Which side the arrow sits on: "left" → "← label", "right" → "label →". */
  arrow: "left" | "right";
  title: string;
  /** Leave out while the page isn't live: the card stays, not clickable, "· coming soon". */
  href?: string;
  /** Below 834, show this card first (NDD: "next" before "all work"). */
  mobileFirst?: boolean;
};

const CARD = "flex min-h-[171px] flex-col gap-1 rounded-card bg-surface p-4";
const LABEL = "font-mono text-label text-accent";
const TITLE = "font-display text-pager-title text-text";

/**
 * Figma 1 Dec "Case study pager" (3951:1586, H2OPE 3957:2620): two surface cards side by side
 * from 834 (16px apart), stacked below. Green mono label, Space Grotesk 24 title; the whole card is
 * the link. The cards come from the case study's frontmatter (`pager`, or built from `next`).
 * (Figma sets the right-hand card's text flush right; the site keeps text left-aligned.)
 * Motion: each card is one <Reveal> as it scrolls in, the second 0.08s after the first. The card
 * fills its wrapper (h-full), so the pair stays equal height.
 */
export function CasePager({ cards }: { cards: PagerCard[] }) {
  return (
    <nav aria-label="More case studies" className="grid gap-2 tablet:grid-cols-2 tablet:gap-3">
      {cards.map((c, i) => {
        const order = c.mobileFirst ? "order-first tablet:order-none" : "";
        const body = (
          <>
            <span className={LABEL}>
              {c.arrow === "left" && <span aria-hidden="true">← </span>}
              {c.label}
              {!c.href && " · coming soon"}
              {c.arrow === "right" && c.href && <span aria-hidden="true"> →</span>}
            </span>
            <span className={TITLE}>{c.title}</span>
          </>
        );
        return (
          <Reveal key={c.label} delay={revealDelay(i)} className={order}>
            {c.href ? (
              <Link href={c.href} className={`h-full ${CARD} transition-colors hover:bg-surface-raised`}>
                {body}
              </Link>
            ) : (
              <div aria-disabled="true" className={`h-full cursor-default ${CARD}`}>
                {body}
              </div>
            )}
          </Reveal>
        );
      })}
    </nav>
  );
}
