import type { CSSProperties } from "react";
import { images, type Img } from "@/content/images";
import { ContentImage } from "../../ContentImage";
import { ImageReveal } from "../../motion";
import { TILE_RADIUS, TILE_REVEAL_RADIUS } from "./shared";

type Props = {
  /** Key in images.ts (the proposal cover, 1190 × 1684). */
  img: string;
  /** The campaign line, one entry per line. */
  lines: string[];
  /** Index of the line set in italic ("Women"). */
  italic?: number;
};

const manifest: Record<string, Img> = images;

/**
 * Sóróya campaign tile: the proposal cover at its own ratio, a red gradient rising from the
 * bottom, and "Celebrate / Women / Everyday." in Instrument Serif 60/0.92 (brand artwork, the
 * one place outside the ticker that uses it). The lines loop: each fades up 32px, holds and fades
 * out, 7s, 0.35s apart (globals.css, "Sóróya"). Reduced motion: the lines simply stay.
 * Screen readers get the line once. Load step 4 (in place of the hero).
 */
export function CampaignTile({ img, lines, italic }: Props) {
  const entry = manifest[img];
  return (
    <ImageReveal load={4} radius="var(--media-r)" className={TILE_REVEAL_RADIUS}>
      <div
        style={{ aspectRatio: entry ? `${entry.width} / ${entry.height}` : "1190 / 1684" }}
        className={`relative w-full overflow-hidden ${TILE_RADIUS}`}
      >
        {entry && (
          <ContentImage
            img={entry}
            frame={false}
            priority
            sizes="(min-width: 1194px) 340px, (min-width: 834px) 280px, 100vw"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-soroya-red via-soroya-red/35 via-45% to-transparent" />
        <p className="absolute inset-x-3 bottom-3 font-brand-serif text-campaign text-soroya-white">
          <span className="sr-only">{lines.join(" ")}</span>
          {lines.map((line, i) => (
            <span
              key={line}
              aria-hidden="true"
              data-soroya-line
              style={{ "--line-i": i } as CSSProperties}
              className={`block ${i === italic ? "italic" : ""}`}
            >
              {line}
            </span>
          ))}
        </p>
      </div>
    </ImageReveal>
  );
}
