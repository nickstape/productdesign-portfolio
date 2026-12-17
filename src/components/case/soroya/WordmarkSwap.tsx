import type { ReactNode } from "react";
import { images, type Img } from "@/content/images";
import { ContentImage } from "../../ContentImage";
import { ImageReveal } from "../../motion";
import { FigCaption } from "../Figure";
import { Guides } from "./Guides";
import { KIT_TILE_H } from "./KitRow";
import { GRID_ON_BLACK, GRID_ON_WHITE, TILE_RADIUS } from "./shared";
import { SwapFrame } from "./SwapFrame";

type Props = {
  /** images.ts key: the reversed wordmark (white, shown 500px wide on #0E0E0E). */
  reversed: string;
  /** images.ts key: the positive wordmark (black, shown 505px wide on white). */
  positive: string;
  caption?: ReactNode;
  /** Right of the caption ("Guides: cap height, baseline, clear space"). */
  source?: ReactNode;
  /** Figure number, set by the template (figureNumbers()). */
  fig?: number;
};

const manifest: Record<string, Img> = images;

/**
 * The Sóróya wordmark on its two grounds, crossfading on a 7s loop (globals.css, "Sóróya"):
 * A, reversed on #0E0E0E with a green 32px grid; B, positive on white with a red grid. Cap height,
 * baseline and clear-space guides on both (decorative). The loop pauses on hover and keyboard
 * focus. Reduced motion: A only, with a button that switches to B and back (<SwapFrame>).
 */
export function WordmarkSwap({ reversed, positive, caption, source, fig }: Props) {
  return (
    <figure className="flex min-w-0 flex-col gap-1">
      <ImageReveal>
        <SwapFrame
          className={`${KIT_TILE_H} ${TILE_RADIUS}`}
          a={<Layer img={reversed} width={500} onWhite={false} />}
          b={<Layer img={positive} width={505} onWhite />}
        />
      </ImageReveal>
      <FigCaption fig={fig} source={source}>
        {caption}
      </FigCaption>
    </figure>
  );
}

function Layer({ img, width, onWhite }: { img: string; width: number; onWhite: boolean }) {
  const entry = manifest[img];
  return (
    <div className={`absolute inset-0 ${onWhite ? `bg-soroya-white ${GRID_ON_WHITE}` : `bg-soroya-ink ${GRID_ON_BLACK}`}`}>
      <div aria-hidden="true" className="soroya-grid absolute inset-0" />
      <div className="absolute inset-0 flex items-center justify-center px-6 tablet:px-8">
        <div className="relative w-full" style={{ maxWidth: width }}>
          {entry && <ContentImage img={entry} frame={false} sizes={`${width}px`} className="block h-auto w-full" />}
          <Guides tone={onWhite ? "red" : "accent"} />
        </div>
      </div>
      <p className={`absolute top-2 left-2 font-mono text-meta ${onWhite ? "text-on-pill/70" : "text-copy"}`}>
        {onWhite ? "Positive · on white" : "Reversed · on black"}
      </p>
    </div>
  );
}
