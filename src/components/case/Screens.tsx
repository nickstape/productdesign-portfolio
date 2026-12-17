import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "../motion";
import { Media, SIZES_HALF } from "./Media";

/**
 * Figma 1 Dec "ui flow" (3810:2369): numbered screens, two columns from 834 (24px apart, 48
 * between rows); a last screen on its own is centred at one column's width. Stacked below 834.
 * The screens reveal one after another; each screen's image also wipes in (<Media>).
 */
export function Screens({ children }: { children: ReactNode }) {
  return (
    <RevealGroup as="ol" className="grid gap-5 tablet:grid-cols-2 tablet:gap-x-3 tablet:gap-y-6 tablet:[&>li:last-child:nth-child(odd)]:col-span-2 tablet:[&>li:last-child:nth-child(odd)]:mx-auto tablet:[&>li:last-child:nth-child(odd)]:w-[calc(50%-12px)]">
      {children}
    </RevealGroup>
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
    <RevealItem as="li" className="flex min-w-0 flex-col gap-2">
      <h3 className="flex items-baseline gap-1 font-sans text-screen-title font-medium text-text">
        <span className="font-mono text-label text-accent">{String(n).padStart(2, "0")}</span>
        {title}
      </h3>
      <Media img={img} w={w} h={h} sizes={SIZES_HALF} />
      <p className="font-sans text-small text-copy">{children}</p>
    </RevealItem>
  );
}
