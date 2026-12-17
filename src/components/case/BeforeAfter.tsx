import type { ReactNode } from "react";
import { Figure } from "./Figure";
import { revealDelay } from "@/lib/motion";
import { FIGURE_DELAY, SIZES_HALF } from "./Media";

type Props = {
  /** Manifest keys (image or video). */
  before: string;
  after: string;
  /** Media frame size in px: the max display width in each panel, and the placeholder ratio. */
  w: number;
  h: number;
  /** Labels inside the panels (default "Before" / "After"). */
  beforeLabel?: ReactNode;
  afterLabel?: ReactNode;
  /** Mono captions under the panels. */
  beforeCaption?: ReactNode;
  afterCaption?: ReactNode;
  /**
   * EXCEPTION, the IA before/after only: two EQUAL w × h frames with the images cover-filled and
   * centred. Every other before/after shows each file whole at its own ratio.
   */
  cover?: boolean;
};

/**
 * Figma 1 Dec before/after (explorations 2 and 3): two <Figure> panels side by side from 834
 * (16px apart), stacked below (Before first). Each panel centres its media at up to w px.
 * Both panels wipe in, After 0.08s after Before.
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
  cover = false,
}: Props) {
  return (
    <div className="grid items-start gap-2 tablet:grid-cols-2">
      <Figure img={before} w={w} h={h} maxWidth={w} cover={cover} sizes={SIZES_HALF} label={beforeLabel} caption={beforeCaption} delay={FIGURE_DELAY} />
      <Figure img={after} w={w} h={h} maxWidth={w} cover={cover} sizes={SIZES_HALF} label={afterLabel} caption={afterCaption} delay={FIGURE_DELAY + revealDelay(1)} />
    </div>
  );
}
