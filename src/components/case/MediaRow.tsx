import { ImageReveal } from "../motion";
import { revealDelay } from "@/lib/motion";
import { PairItem } from "./BeforeAfter";
import { FigCaption } from "./Figure";
import { FIGURE_DELAY, Media, mediaRatio, SIZES_HALF } from "./Media";

type Item = { img: string; w?: number; h?: number };

/**
 * Images side by side from 834 (24px apart), stacked below (Figma 1 Dec H2OPE "Logo row"). Each
 * one's flex-grow is its ratio, so they share one height uncropped. Each fades in
 * (<ImageReveal>), the next 0.08s after.
 */
type Captions = {
  /** Optional captions for the first and second item ("Fig. 03 — …"), the source on the right.
   *  Numbered by the template: figureNumbers() reads `beforeCaption` and `afterCaption`. */
  beforeCaption?: string;
  beforeSource?: string;
  afterCaption?: string;
  afterSource?: string;
  beforeFig?: number;
  afterFig?: number;
};

export function MediaRow({
  items,
  beforeCaption,
  beforeSource,
  afterCaption,
  afterSource,
  beforeFig,
  afterFig,
}: { items: Item[] } & Captions) {
  const captions = [
    { caption: beforeCaption, source: beforeSource, fig: beforeFig },
    { caption: afterCaption, source: afterSource, fig: afterFig },
  ];
  return (
    <div className="flex flex-col gap-2 tablet:flex-row tablet:items-start tablet:gap-3">
      {items.map((it, i) => {
        const media = <Media img={it.img} w={it.w} h={it.h} sizes={SIZES_HALF} delay={FIGURE_DELAY + revealDelay(i)} />;
        const c = captions[i];
        return (
          <PairItem key={it.img} ratio={mediaRatio(it.img, it.w, it.h)}>
            {c?.caption ? (
              <figure className="flex flex-col gap-1">
                {media}
                <FigCaption fig={c.fig} source={c.source}>
                  {c.caption}
                </FigCaption>
              </figure>
            ) : (
              media
            )}
          </PairItem>
        );
      })}
    </div>
  );
}

/**
 * Logos on light cards (Figma 1 Dec H2OPE "Competitor logos"): 120px #F3F3FF cards, each logo
 * centred at up to `w` px. `label` names the list (e.g. "Six other organisations called H2OPE"). 2 columns below 834, 3 from 834.
 * A plain list, not a <RevealGroup>: each card only fades in (<ImageReveal>), 0.08s after the one
 * before, and never moves.
 */
export function LogoGrid({ logos, label, w = 240, h = 64 }: { logos: string[]; label?: string; w?: number; h?: number }) {
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-2 tablet:grid-cols-3 tablet:gap-3">
      {logos.map((img, i) => (
        <li key={img}>
          <ImageReveal
            delay={revealDelay(i)}
            innerClassName="flex h-[88px] items-center justify-center rounded-card bg-paper px-2 tablet:h-[120px]"
          >
            <div className="w-full" style={{ maxWidth: w }}>
              <Media img={img} w={w} h={h} sizes={`${w}px`} reveal={false} />
            </div>
          </ImageReveal>
        </li>
      ))}
    </ul>
  );
}
