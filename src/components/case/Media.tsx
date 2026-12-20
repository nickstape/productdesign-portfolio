import type { ReactNode } from "react";
import { images, type Box, type Img } from "@/content/images";
import { ContentImage } from "../ContentImage";
import { ImagePlaceholder } from "../ImagePlaceholder";
import { ImageReveal } from "../motion";
import { AutoplayVideo } from "./AutoplayVideo";

export type MediaProps = {
  /** Key in src/content/images.ts, e.g. "nddHero" (or "images.nddHero"). src, poster and alt come from there. */
  img: string;
  /** Placeholder size while the key isn't in images.ts. With `cover`, also the fixed frame ratio. */
  w?: number;
  h?: number;
};

type Props = MediaProps & {
  caption?: ReactNode;
  /** Cap the frame's display width (px) for tall images, e.g. 471 for the IA sidebar. */
  maxWidth?: number;
  sizes?: string;
  priority?: boolean;
  /** The case study hero: 20px corners from 834 (other media 16). Below 834 all media are 12. */
  hero?: boolean;
  /**
   * Default true: <ImageReveal> (fade in, no movement) when it scrolls into view, `delay` seconds
   * after the section's body text. Off where something around it reveals instead (a <Figure>
   * panel, the logo cards, a lightbox).
   */
  reveal?: boolean;
  /** Seconds after it enters the viewport. Default FIGURE_DELAY: after the label, h2 and body. */
  delay?: number;
  /** Load-sequence step instead of a scroll reveal (the hero: 4). */
  load?: number;
  /**
   * EXCEPTION, only for <BeforeAfter cover> (exploration 03): hold a fixed w × h frame and fill
   * it with object-fit: cover, centred. Every other media frame takes the file's own ratio.
   */
  cover?: boolean;
  /** Replaces the caption's type classes (default: JetBrains Mono 12, Figma 1 Dec). */
  captionClassName?: string;
  /** Overlays positioned over the frame in % (e.g. <BeforeAfter> annotations). They fade in with it. */
  children?: ReactNode;
};

const manifest: Record<string, Img> = images;
const VIDEO = /\.(mp4|webm|mov)$/i;

/**
 * One case study media frame: an image (next/image) or a video in the same rounded, borderless frame,
 * with an optional caption under it. <Hero>, <Figure>, <BeforeAfter>, <QuoteBlock> and <Popup>
 * all render through it.
 *
 * Videos autoplay muted and looped, and pause while off screen (<AutoplayVideo>). With reduced
 * motion, CSS swaps the video for its poster before any script runs, and the video is paused.
 * Files not yet in /public show <ImagePlaceholder> (via <ContentImage>).
 */
export function Media({
  img,
  w = 16,
  h = 9,
  caption,
  maxWidth,
  sizes,
  priority,
  hero = false,
  reveal = true,
  delay = FIGURE_DELAY,
  load,
  cover = false,
  captionClassName = "font-mono text-meta",
  children,
}: Props) {
  const key = img.replace(/^images\./, "");
  const entry = manifest[key];
  const radius = mediaRadius(hero);

  let frame: ReactNode;
  if (!entry) {
    frame = <ImagePlaceholder name={`${key} · not in images.ts`} width={w} height={h} />;
  } else {
    // Never cropped: the frame is the file's own ratio (manifest width × height), full width of
    // its column, so the whole image or video always shows. object-contain only guards against
    // a manifest size a pixel off the file. `cover` is the one exception (see the prop).
    const ratio = cover ? `${w} / ${h}` : `${entry.width} / ${entry.height}`;
    const fill = `absolute inset-0 size-full ${cover ? "object-cover object-center" : "object-contain"}`;
    const poster = VIDEO.test(entry.src) && entry.poster ? { ...entry, src: entry.poster } : null;
    // holdPoster: the still stands in for the video (see Img.holdPoster).
    const isVideo = VIDEO.test(entry.src) && !(entry.holdPoster && poster);

    const box = (
      <div style={{ aspectRatio: ratio }} className={`relative w-full overflow-hidden ${radius}`}>
        {isVideo ? (
          <>
            <ContentImage
              img={entry}
              frame={false}
              autoPlay
              className={`${fill} ${poster ? "motion-reduce:hidden" : ""}`}
            />
            {poster && (
              <ContentImage
                img={poster}
                frame={false}
                sizes={sizes}
                className={`${fill} hidden motion-reduce:block`}
              />
            )}
          </>
        ) : (
          <ContentImage img={poster ?? entry} frame={false} sizes={sizes} priority={priority} className={fill} />
        )}
        {entry.redact && !cover && <Redactions boxes={entry.redact} />}
      </div>
    );
    frame = isVideo ? <AutoplayVideo>{box}</AutoplayVideo> : box;
  }

  // Overlays sit on the frame, so they share its box (and its reveal).
  const body = (
    <div style={maxWidth ? { maxWidth } : undefined} className="relative w-full">
      {reveal ? (
        <ImageReveal delay={delay} load={load}>
          {frame}
          {children}
        </ImageReveal>
      ) : (
        <>
          {frame}
          {children}
        </>
      )}
    </div>
  );

  if (!caption) return body;
  return (
    <figure className="flex flex-col gap-1">
      {body}
      <figcaption className={`text-muted ${captionClassName}`}>{caption}</figcaption>
    </figure>
  );
}

/**
 * A media's width / height from the manifest (w / h while the key isn't there yet). Two media in
 * a row use it as their flex-grow, so they share one height and neither is cropped.
 */
export function mediaRatio(img: string, w = 16, h = 9) {
  const entry = manifest[img.replace(/^images\./, "")];
  return entry ? entry.width / entry.height : w / h;
}

/** Case study media corners (no border on any media): 12px below 834, then 16px (hero 20px). */
export function mediaRadius(hero = false) {
  return hero ? "rounded-media-sm tablet:rounded-media-hero" : "rounded-media-sm tablet:rounded-media";
}

/**
 * Case study reveal order inside a section: label + h2 together, body text BODY_DELAY after,
 * figures FIGURE_DELAY after (seconds, added to when each enters the viewport).
 */
export const BODY_DELAY = 0.1;
export const FIGURE_DELAY = 0.2;

/** Display widths of the case study column, for next/image `sizes`. */
export const SIZES_FULL = "(min-width: 1194px) 1240px, 100vw";
export const SIZES_HALF = "(min-width: 1194px) 556px, (min-width: 834px) 50vw, 100vw";

/**
 * Hides personal data in a screen (names, emails, amounts, mandate codes) and leaves the UI
 * around it readable: one box per cell group, a 6px backdrop blur under a 40% #0A0A0A tint,
 * placed in % of the frame (which is always the file's own ratio, so they track it at every
 * width). Over the video and its reduced-motion poster alike. Cosmetic only: the file is
 * unchanged, so re-export it with fake data. Boxes: `redact` in src/content/images.ts.
 */
function Redactions({ boxes }: { boxes: Box[] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {boxes.map(([x, y, w, h], i) => (
        <span
          key={i}
          className="absolute rounded-[2px] bg-[rgb(10_10_10/0.4)] backdrop-blur-[6px]"
          style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }}
        />
      ))}
    </div>
  );
}
