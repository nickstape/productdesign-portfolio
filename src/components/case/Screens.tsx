import type { ReactNode } from "react";
import { Reveal } from "../motion";
import { BODY_DELAY, Media, SIZES_HALF } from "./Media";

/**
 * Figma 1 Dec "ui flow" (3810:2369): numbered screens, two columns from 834 (24px apart, 48
 * between rows); a last screen on its own stays in the left column (one left edge). Stacked below 834.
 * A plain list, not a <RevealGroup>, so no screen slides in: each screen's title and text fade
 * up, and its image only fades in (<Media>).
 */
export function Screens({ children }: { children: ReactNode }) {
  return (
    <ol className="grid gap-5 tablet:grid-cols-2 tablet:gap-x-3 tablet:gap-y-6 tablet:[&>li:last-child:nth-child(odd)]:col-span-1">
      {children}
    </ol>
  );
}

type Props = {
  n: number;
  title: string;
  /** Manifest key; a placeholder shows until it's in images.ts. */
  img: string;
  /** Placeholder size (Figma 537 × 347). */
  w?: number;
  h?: number;
  /** What the screen does (Instrument Sans 15 #A7A7A3). */
  children: ReactNode;
};

/** One screen: green mono number + Instrument Sans 18 title, the screen, then its description. */
export function Screen({ n, title, img, w = 537, h = 347, children }: Props) {
  return (
    <li className="flex min-w-0 flex-col gap-2">
      <Reveal as="h3" className="flex items-baseline gap-1 font-sans text-screen-title font-medium text-text">
        <span className="font-mono text-label text-accent">{String(n).padStart(2, "0")}</span>
        {title}
      </Reveal>
      <Media img={img} w={w} h={h} sizes={SIZES_HALF} />
      <Reveal as="p" delay={BODY_DELAY} className="font-sans text-small text-copy">
        {children}
      </Reveal>
    </li>
  );
}
