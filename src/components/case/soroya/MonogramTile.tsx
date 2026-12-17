import type { ReactNode } from "react";
import { images, type Img } from "@/content/images";
import { ContentImage } from "../../ContentImage";
import { ImageReveal } from "../../motion";
import { FigCaption } from "../Figure";
import { FIGURE_DELAY } from "../Media";
import { KIT_TILE_H } from "./KitRow";
import { GRID_ON_BLACK, TILE_RADIUS } from "./shared";

type Props = {
  /** images.ts key: the white monogram, shown 184px wide (120 below 834). */
  img: string;
  /** Top-left of the tile, mono ("The S"). */
  label?: string;
  caption?: ReactNode;
  fig?: number;
};

const manifest: Record<string, Img> = images;

/**
 * The S tile: #0E0E0E with the green 32px grid, a centre cross and a rounded-rect outline
 * (decorative, aria-hidden), the white monogram in the middle. Wipes in just after the wordmark.
 */
export function MonogramTile({ img, label, caption, fig }: Props) {
  const entry = manifest[img];
  const line = "absolute bg-accent/70";
  return (
    <figure className="flex min-w-0 flex-col gap-1">
      <ImageReveal delay={FIGURE_DELAY}>
        <div className={`relative overflow-hidden bg-soroya-ink ${GRID_ON_BLACK} ${KIT_TILE_H} ${TILE_RADIUS}`}>
          <div aria-hidden="true" className="soroya-grid absolute inset-0" />
          <div aria-hidden="true" className="absolute inset-0">
            <span className={`${line} inset-y-0 left-1/2 w-px`} />
            <span className={`${line} inset-x-0 top-1/2 h-px`} />
            <span className="absolute top-1/2 left-1/2 size-[170px] -translate-1/2 rounded-[32px] border border-accent/70 tablet:size-[240px] tablet:rounded-[44px]" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-[120px] tablet:w-[184px]">
              {entry && <ContentImage img={entry} frame={false} sizes="184px" className="block h-auto w-full" />}
            </div>
          </div>
          {label && <p className="absolute top-2 left-2 font-mono text-meta text-copy">{label}</p>}
        </div>
      </ImageReveal>
      <FigCaption fig={fig}>{caption}</FigCaption>
    </figure>
  );
}
