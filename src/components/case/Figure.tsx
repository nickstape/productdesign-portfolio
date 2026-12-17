import type { ReactNode } from "react";
import { ImageReveal } from "../motion";
import { FIGURE_DELAY, Media, SIZES_FULL, type MediaProps } from "./Media";

type Props = MediaProps & {
  /** Small label inside the panel, under the media (Instrument Sans 13 #A0A09C). */
  label?: ReactNode;
  /** Caption under the panel (JetBrains Mono 12 #A0A09C). */
  caption?: ReactNode;
  /** Cap the media's display width (px), centred in the panel. */
  maxWidth?: number;
  /** EXCEPTION: fixed w × h frame, image cover-filled (the IA before/after). */
  cover?: boolean;
  sizes?: string;
  /** "light": a #F3F3FF panel (diagrams drawn on white), with the caption inside it in dark mono. */
  tone?: "light";
  /** Seconds after it enters the viewport (default FIGURE_DELAY). */
  delay?: number;
};

/**
 * Figma 1 Dec "Figure": the media inset 16px in a #141414 panel (16px corners), an optional small
 * label inside the panel, then an optional mono caption under it. Image or video (<Media>).
 * The whole panel wipes in (<ImageReveal>, 16px corners); the media inside doesn't reveal again.
 */
export function Figure({ img, w, h, label, caption, maxWidth, cover, sizes, tone, delay = FIGURE_DELAY }: Props) {
  const light = tone === "light";
  const cap = caption && (
    <figcaption className={`font-mono text-meta ${light ? "self-start text-on-pill/70" : "text-muted"}`}>{caption}</figcaption>
  );
  return (
    <figure className="flex min-w-0 flex-col gap-1.5">
      <ImageReveal radius="var(--radius-card)" delay={delay}>
        <div className={`flex flex-col items-center gap-1.5 rounded-card ${light ? "bg-paper p-2 tablet:p-[28px]" : "bg-surface p-2"}`}>
          <div className="w-full" style={maxWidth ? { maxWidth } : undefined}>
            <Media img={img} w={w} h={h} cover={cover} sizes={sizes ?? (maxWidth ? `${maxWidth}px` : SIZES_FULL)} reveal={false} />
          </div>
          {label && <p className={`self-start font-sans text-note ${light ? "text-on-pill/70" : "text-muted"}`}>{label}</p>}
          {light && cap}
        </div>
      </ImageReveal>
      {!light && cap}
    </figure>
  );
}
