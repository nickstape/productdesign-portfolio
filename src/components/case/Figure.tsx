import type { ReactNode } from "react";
import { ImageReveal } from "../motion";
import { FIGURE_DELAY, Media, SIZES_FULL, type MediaProps } from "./Media";

type Props = MediaProps & {
  /** Small note under the media (Instrument Sans 13 #A0A09C), above the caption. */
  label?: ReactNode;
  /** Caption under the media: "Fig. 01 — {caption}" (JetBrains Mono 12, #A0A09C). */
  caption?: ReactNode;
  /** Where the image comes from, right of the caption (second line below 834). */
  source?: ReactNode;
  /** Figure number in the case study, set by the template from the MDX source (figureNumbers()). */
  fig?: number;
  /** Cap the media's display width (px). The media stays on the column's left edge. */
  maxWidth?: number;
  /** EXCEPTION: fixed w × h frame, image cover-filled. */
  cover?: boolean;
  sizes?: string;
  /** "light": a #F3F3FF panel, only for diagrams drawn on white that can't sit on black. */
  tone?: "light";
  /** Seconds after it enters the viewport (default FIGURE_DELAY). */
  delay?: number;
};

/**
 * A case study figure: the media at its own ratio, no panel, no border, only its radius. Then an
 * optional note and the numbered caption, 8px under it. Image or video (<Media>), wiping in
 * (<ImageReveal>). `tone="light"` keeps a paper panel for diagrams drawn on white; its note and
 * caption still sit under the panel, on the page.
 */
export function Figure({ img, w, h, label, caption, source, fig, maxWidth, cover, sizes, tone, delay = FIGURE_DELAY }: Props) {
  const media = (
    <div className="w-full" style={maxWidth ? { maxWidth } : undefined}>
      <Media
        img={img}
        w={w}
        h={h}
        cover={cover}
        sizes={sizes ?? (maxWidth ? `${maxWidth}px` : SIZES_FULL)}
        reveal={tone === "light" ? false : undefined}
        delay={delay}
      />
    </div>
  );
  return (
    <figure className="flex min-w-0 flex-col gap-1">
      {tone === "light" ? (
        <ImageReveal radius="var(--radius-card)" delay={delay}>
          <div className="rounded-card bg-paper p-2 tablet:p-4">{media}</div>
        </ImageReveal>
      ) : (
        media
      )}
      {label && <p className="font-sans text-note text-muted">{label}</p>}
      <FigCaption fig={fig} source={source}>
        {caption}
      </FigCaption>
    </figure>
  );
}

/** The one caption style for case study media: JetBrains Mono 12 (11 below 834), #A0A09C. */
export const FIGCAPTION_CLASS =
  "flex flex-col gap-0.5 font-mono text-meta text-muted tablet:flex-row tablet:items-baseline tablet:justify-between tablet:gap-3";

/**
 * A case study caption (Figma 1 Dec + layout brief): "Fig. 01 — caption" on the left, the source
 * on the right; below 834 the source drops to a second line. Renders nothing without a caption.
 * Use as the first or last child of a <figure>; where a reveal must be the figcaption itself,
 * use <Reveal as="figcaption" className={FIGCAPTION_CLASS}> around <FigCaptionText>.
 */
export function FigCaption({ fig, source, children }: { fig?: number; source?: ReactNode; children?: ReactNode }) {
  if (!children) return null;
  return (
    <figcaption className={FIGCAPTION_CLASS}>
      <FigCaptionText fig={fig} source={source}>
        {children}
      </FigCaptionText>
    </figcaption>
  );
}

export function FigCaptionText({ fig, source, children }: { fig?: number; source?: ReactNode; children: ReactNode }) {
  return (
    <>
      <span>
        {fig !== undefined && <>Fig. {String(fig).padStart(2, "0")} — </>}
        {children}
      </span>
      {source && <span className="tablet:shrink-0 tablet:text-right">{source}</span>}
    </>
  );
}
