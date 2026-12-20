import type { CSSProperties, ReactNode } from "react";
import { images, type Img } from "@/content/images";
import { revealDelay } from "@/lib/motion";
import { ContentImage } from "../ContentImage";
import { ImageReveal, Reveal } from "../motion";
import { ImagePlaceholder } from "../ImagePlaceholder";
import { FIGCAPTION_CLASS, FigCaptionText } from "./Figure";
import { SectionLabel } from "../SectionLabel";
import { AutoplayVideo } from "./AutoplayVideo";
import { BODY_DELAY } from "./Media";
import { CardStack } from "../CardStack";

/** Every tile is 269 wide in Figma; `h` is its Figma height, so the masonry keeps its rhythm. */
type Tile =
  /** An image or video: key in src/content/images.ts, shown cover-filled. */
  | { img: string; h: number }
  /** A solid tile with a line of text (Space Grotesk 24, accent). */
  | { tagline: string; colour: string; h: number }
  /** Vertical colour stripes. */
  | { palette: string[]; h: number };

type Props = {
  /** Section anchor + sidebar / sheet item (read by getToc). */
  id?: string;
  nav?: string;
  /** Lowercase, no dot. */
  label?: string;
  /** Four columns, top to bottom, as in Figma. Below 1194 the tiles run in this order, column by column. */
  columns: Tile[][];
  caption?: ReactNode;
  /** Figure number, set by the template (figureNumbers()). */
  fig?: number;
};

const TILE_W = 269;
const manifest: Record<string, Img> = images;
const VIDEO = /\.(mp4|webm|mov)$/i;

/**
 * Figma 1 Dec H20pe ".brand canvas" (3957:2379). From 1194: a masonry of four columns (269 wide
 * at 1440, 8px gaps), each tile at its Figma height, 6px corners. 834–1193: one horizontal
 * scroller instead, running to the screen's right edge, tiles 78% wide so the next one's edge shows, 12px apart, snapping one tile at
 * a time; the scroll doesn't chain to the page. Same DOM at every size: the column wrappers are
 * `display: contents` in the scroller. Below 834: <CardStack> instead (same tiles, same order).
 * Motion: the label reveals, then each tile only fades in (<ImageReveal>, 0.08s apart in Figma
 * order, column by column) when it enters, so tiles scrolled in sideways below 1194 fade in then.
 * The row is a plain div, not a <RevealGroup>: no tile moves.
 */
export function BrandCanvas({ id, label = "brand canvas", columns, caption, fig }: Props) {
  return (
    <section id={id} tabIndex={id ? -1 : undefined} aria-label="Brand canvas" className="flex scroll-mt-(--case-scroll-offset) flex-col gap-3 focus:outline-none">
      <Reveal>
        <SectionLabel>{label}</SectionLabel>
      </Reveal>
      <figure className="flex flex-col gap-1">
        <div
          // Below 1194 it scrolls sideways: keyboard users can focus and arrow through it.
          tabIndex={0}
          role="group"
          aria-label="Brand canvas tiles (scrolls sideways on smaller screens)"
          className="-mr-(--page-right) flex items-start max-tablet:hidden snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pr-(--page-right) [scrollbar-width:none] focus-visible:outline-offset-2 desktop:mr-0 desktop:grid desktop:grid-cols-4 desktop:items-start desktop:gap-1 desktop:overflow-visible desktop:pr-0"
        >
          {columns.map((col, c) => (
            <div key={c} className="contents desktop:flex desktop:flex-col desktop:gap-1">
              {col.map((tile, t) => (
                <TileView key={t} tile={tile} index={columns.slice(0, c).reduce((n, cc) => n + cc.length, 0) + t} />
              ))}
            </div>
          ))}
        </div>
        {/* < 834: the same tiles, in the same order, as a swipeable card stack: 16px under the
            label (the section's 24px gap less 8), 24px above the figure caption (16 + the 8px gap). */}
        <ImageReveal className="-mt-1 mb-2 tablet:hidden">
          <CardStack label="H20pe brand canvas" fit="contain" items={columns.flat().map(cardItem)} />
        </ImageReveal>
        {caption && (
          <Reveal as="figcaption" delay={BODY_DELAY} className={FIGCAPTION_CLASS}>
            <FigCaptionText fig={fig}>{caption}</FigCaptionText>
          </Reveal>
        )}
      </figure>
    </section>
  );
}

const PALETTE_LABEL = "Brand palette: pearl white, navy blue, light blue and hope lime";

/** One tile as a <CardStack> card (< 834): media shown whole (contain) on its manifest `bg` (the
    colour of its own edges, so no bars show). Caption: the manifest's short `label`; the alt
    text stays on the image for screen readers. */
function cardItem(tile: Tile) {
  if ("palette" in tile) {
    return {
      caption: "palette",
      node: (
        <div role="img" aria-label={PALETTE_LABEL} className="absolute inset-0 flex">
          {tile.palette.map((c) => (
            <span key={c} style={{ background: c }} className="h-full flex-1" />
          ))}
        </div>
      ),
    };
  }
  if ("tagline" in tile) {
    return {
      caption: "tagline",
      node: (
        <div style={{ background: tile.colour }} className="absolute inset-0 flex items-center p-3">
          <p className="font-display text-pager-title text-accent">{tile.tagline}</p>
        </div>
      ),
    };
  }
  const key = tile.img.replace(/^images\./, "");
  const entry = manifest[key];
  const fill = "absolute inset-0 size-full object-contain";
  if (!entry) {
    return {
      caption: key,
      node: <ImagePlaceholder name={`${key} · not in images.ts`} width={TILE_W} height={tile.h} className={`${fill} rounded-none!`} />,
    };
  }
  return {
    caption: entry.label ?? key,
    bg: entry.bg,
    node: VIDEO.test(entry.src) ? (
      <AutoplayVideo>
        <ContentImage img={entry} frame={false} autoPlay className={fill} />
      </AutoplayVideo>
    ) : (
      <ContentImage img={entry} frame={false} sizes="240px" className={fill} />
    ),
  };
}

/** `index`: the tile's place in Figma order, for its stagger (capped at the 6th, as in a group). */
function TileView({ tile, index }: { tile: Tile; index: number }) {
  // Scroller: every tile at its own ratio (never cropped), one shared height (440),
  // narrower than the screen so the next tile's edge shows; a wide tile is capped at 78vw and
  // shortens instead. Masonry (≥ 1194): full column width at the Figma ratio.
  const style = { "--tile-ratio": `${TILE_W} / ${tile.h}`, "--tile-r": TILE_W / tile.h } as CSSProperties;
  const delay = revealDelay(index);
  const box =
    "relative shrink-0 snap-start overflow-hidden rounded-[6px] aspect-(--tile-ratio) w-[min(calc(440px*var(--tile-r)),78vw)] desktop:h-auto desktop:w-full";

  if ("palette" in tile) {
    return (
      <div style={style} className={box} role="img" aria-label={PALETTE_LABEL}>
        <ImageReveal delay={delay} className="absolute inset-0" innerClassName="flex size-full">
          {tile.palette.map((c) => (
            <span key={c} style={{ background: c }} className="h-full flex-1" />
          ))}
        </ImageReveal>
      </div>
    );
  }

  if ("tagline" in tile) {
    return (
      <div style={style} className={box}>
        <ImageReveal delay={delay} className="absolute inset-0" innerClassName="size-full">
          <div style={{ background: tile.colour }} className="flex size-full items-center p-3">
            <p className="font-display text-pager-title text-accent">{tile.tagline}</p>
          </div>
        </ImageReveal>
      </div>
    );
  }

  const key = tile.img.replace(/^images\./, "");
  const entry = manifest[key];
  const fill = "absolute inset-0 size-full object-cover object-center";
  let media: ReactNode;
  if (!entry) {
    media = <ImagePlaceholder name={`${key} · not in images.ts`} width={TILE_W} height={tile.h} className={`${fill} rounded-none!`} />;
  } else if (VIDEO.test(entry.src)) {
    media = (
      <AutoplayVideo>
        <ContentImage img={entry} frame={false} autoPlay className={fill} />
      </AutoplayVideo>
    );
  } else {
    media = (
      <ContentImage
        img={entry}
        frame={false}
        sizes="(min-width: 1194px) 310px, 78vw"
        className={fill}
      />
    );
  }
  return (
    <div style={style} className={box}>
      <ImageReveal delay={delay} className="absolute inset-0" innerClassName="relative size-full">
        {media}
      </ImageReveal>
    </div>
  );
}
