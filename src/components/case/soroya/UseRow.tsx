import type { CSSProperties } from "react";
import { images, type Img } from "@/content/images";
import { revealDelay } from "@/lib/motion";
import { ContentImage } from "../../ContentImage";
import { ImageReveal } from "../../motion";
import { PairItem } from "../BeforeAfter";
import { FigCaption } from "../Figure";
import { FIGURE_DELAY, Media, mediaRatio, SIZES_HALF } from "../Media";

const manifest: Record<string, Img> = images;
/** Phone-screen corners, in % of the frame so they scale with it. */
const PHONE_RADIUS = "9% / 4.2%";

type Props = {
  /** Two phone screenshots (images.ts keys, 750 × 1624 each); the second sits on white. */
  phones: [string, string];
  /** The image beside them (the manifesto, 1190 × 1684). */
  poster: string;
  /** Captions under the phone pair and the poster, with the source on the right. Numbered by
   *  the template (figureNumbers() reads `caption` and `posterCaption`). */
  caption?: string;
  source?: string;
  posterCaption?: string;
  posterSource?: string;
  fig?: number;
  posterFig?: number;
};

/**
 * In use, row 1: two Instagram phones 12px apart, then the manifesto, stacked below 834. The
 * phone pair is `flex: 0.9236 1 12px` (the two phones' summed ratio, plus their 12px gap as the
 * basis) and the manifesto's flex-grow is its ratio, so all three share one height exactly,
 * uncropped. Each fades in, 0.08s after the one before.
 */
export function UseRow({ phones, poster, caption, source, posterCaption, posterSource, fig, posterFig }: Props) {
  const pairRatio = phones.reduce((sum, k) => sum + mediaRatio(k), 0);
  return (
    <div className="flex flex-col gap-2 tablet:flex-row tablet:items-start tablet:gap-3">
      <figure
        style={{ "--pair": pairRatio } as CSSProperties}
        className="flex min-w-0 flex-col gap-1 tablet:shrink tablet:grow-(--pair) tablet:basis-[12px]"
      >
        <div className="flex gap-[12px]">
          {phones.map((key, i) => (
            <Phone key={key} img={key} white={i === 1} delay={FIGURE_DELAY + revealDelay(i)} />
          ))}
        </div>
        <FigCaption fig={fig} source={source}>
          {caption}
        </FigCaption>
      </figure>
      <PairItem ratio={mediaRatio(poster)}>
        <figure className="flex flex-col gap-1">
          <Media img={poster} sizes={SIZES_HALF} delay={FIGURE_DELAY + revealDelay(2)} />
          <FigCaption fig={posterFig} source={posterSource}>
            {posterCaption}
          </FigCaption>
        </figure>
      </PairItem>
    </div>
  );
}

function Phone({ img, white, delay }: { img: string; white: boolean; delay: number }) {
  const entry = manifest[img];
  return (
    <div className="min-w-0 flex-1">
      <ImageReveal delay={delay}>
        <div
          style={{
            aspectRatio: `${entry.width} / ${entry.height}`,
            borderRadius: PHONE_RADIUS,
          }}
          className={`relative w-full overflow-hidden ${white ? "bg-soroya-white" : ""}`}
        >
          <ContentImage
            img={entry}
            frame={false}
            sizes="(min-width: 1194px) 280px, (min-width: 834px) 25vw, 50vw"
            className="absolute inset-0 size-full object-contain"
          />
        </div>
      </ImageReveal>
    </div>
  );
}
