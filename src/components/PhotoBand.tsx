import Link from "next/link";
import { gallery } from "@/content/about";
import { ContentImage } from "./ContentImage";
import { PhotoBandFrame } from "./PhotoBandFrame";
import { PhotoBandScroller } from "./PhotoBandScroller";
import { SectionLabel } from "./SectionLabel";

/**
 * Home only, below the footer (rendered by <PageShell>, after the one-screen box): one row of the
 * About side-quest photos with their "• caption" labels (same files, alt text and captions as
 * About, content/about.ts). ".outside the work" sits on the footer's left edge.
 * Photos 140 tall below 834, 200 from 834. The row drifts left on its own (a loop takes 36s
 * below 834, 40s from 834) and can be scrolled by hand both ways: trackpad, shift + wheel,
 * click-drag, swipe (<PhotoBandScroller>). The track holds the set three times, the copies
 * aria-hidden, so the loop is seamless either way. The row is one link: a click or tap opens
 * About (a drag doesn't). The row rises and fades in once (<PhotoBandFrame>, globals.css).
 * Reduced motion: no drift, one set, a plain sideways scroller.
 */
export function PhotoBand() {
  return (
    <PhotoBandFrame>
      <SectionLabel className="px-2.5 text-meta! tablet:pl-5 desktop:pl-(--content-left)">outside the work</SectionLabel>
      <Link href="/about" aria-label="About" draggable={false} data-band-rows className="mt-2 block tablet:mt-3">
        <PhotoBandScroller>
          <div data-band-track className="flex w-max">
            <PhotoSet />
            <PhotoSet copy />
            <PhotoSet copy />
          </div>
        </PhotoBandScroller>
      </Link>
    </PhotoBandFrame>
  );
}

/** One full set. The trailing 16px (pr-2) keeps the gap at the seam, so a wrap lands exactly. */
function PhotoSet({ copy = false }: { copy?: boolean }) {
  const Tag = copy ? "div" : "ul";
  const Item = copy ? "div" : "li";
  return (
    <Tag data-band-copy={copy || undefined} aria-hidden={copy || undefined} className="flex shrink-0 gap-2 pr-2">
      {gallery.map(({ img, caption }) => (
        <Item key={img.src} className="flex shrink-0 flex-col gap-1">
          {/* As on About: "• caption" above the photo. */}
          <p className="font-sans text-label whitespace-nowrap text-text">
            <span aria-hidden="true">• </span>
            {caption}
          </p>
          {/* Widest photo is 3:2: 300 wide at 200, 210 at 140. Lazy (next/image default). */}
          <ContentImage
            img={img}
            frame={false}
            sizes="(min-width: 52.125rem) 300px, 210px"
            className="pointer-events-none block h-[140px] w-auto rounded-media-sm select-none tablet:h-[200px]"
          />
        </Item>
      ))}
    </Tag>
  );
}
