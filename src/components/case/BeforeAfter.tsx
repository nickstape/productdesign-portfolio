import type { CSSProperties, ReactNode } from "react";
import { Figure } from "./Figure";
import { revealDelay } from "@/lib/motion";
import { FIGURE_DELAY, mediaRatio, SIZES_HALF } from "./Media";

type Props = {
  /** Manifest keys (image or video). */
  before: string;
  after: string;
  /** Placeholder size while a key isn't in images.ts. */
  w: number;
  h: number;
  /** Notes under each media (default "Before" / "After"). */
  beforeLabel?: ReactNode;
  afterLabel?: ReactNode;
  /** Captions under each media ("Fig. 0n — …"). */
  beforeCaption?: ReactNode;
  afterCaption?: ReactNode;
  /** Figure numbers, set by the template (figureNumbers()). */
  beforeFig?: number;
  afterFig?: number;
};

/**
 * Before/after (explorations 2 and 3): two figures side by side from 834, 24px apart, stacked
 * below (Before first). Each figure's flex-grow is its media's ratio (width / height), so both
 * share one height, neither is cropped, and they line up top and bottom. No panels.
 * After fades in 0.08s after Before.
 */
export function BeforeAfter({
  before,
  after,
  w,
  h,
  beforeLabel = "Before",
  afterLabel = "After",
  beforeCaption,
  afterCaption,
  beforeFig,
  afterFig,
}: Props) {
  return (
    <div className="flex flex-col gap-4 tablet:flex-row tablet:items-start tablet:gap-3">
      <PairItem ratio={mediaRatio(before, w, h)}>
        <Figure img={before} w={w} h={h} sizes={SIZES_HALF} label={beforeLabel} caption={beforeCaption} fig={beforeFig} delay={FIGURE_DELAY} />
      </PairItem>
      <PairItem ratio={mediaRatio(after, w, h)}>
        <Figure img={after} w={w} h={h} sizes={SIZES_HALF} label={afterLabel} caption={afterCaption} fig={afterFig} delay={FIGURE_DELAY + revealDelay(1)} />
      </PairItem>
    </div>
  );
}

/** One item of a two-up row: from 834, flex-grow = the media's width / height (basis 0). */
export function PairItem({ ratio, className = "", children }: { ratio: number; className?: string; children: ReactNode }) {
  return (
    <div style={{ "--ratio": ratio } as CSSProperties} className={`min-w-0 tablet:shrink tablet:grow-(--ratio) tablet:basis-0 ${className}`}>
      {children}
    </div>
  );
}
