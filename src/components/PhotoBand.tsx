import Link from "next/link";
import { images, type Img } from "@/content/images";
import { ContentImage } from "./ContentImage";
import { PhotoBandFrame } from "./PhotoBandFrame";
import { SectionLabel } from "./SectionLabel";

/** The About gallery photos, same files and alt text. */
const PHOTOS: Img[] = [
  images.gallery01,
  images.gallery02,
  images.gallery03,
  images.gallery04,
  images.gallery05,
  images.gallery06,
  images.gallery07,
  images.gallery08,
  images.gallery09,
  images.gallery10,
];
/** Row 2 (≥ 834px) starts halfway through the set, so the two rows don't mirror each other. */
const ROW_2 = [...PHOTOS.slice(5), ...PHOTOS.slice(0, 5)];

/**
 * Home only, below the footer (rendered by <PageShell>, after the one-screen box): a strip of
 * side-quest photos that drifts sideways. ".outside the work" sits on the footer's left edge.
 * < 834: one row, 140 tall, left over 36s. ≥ 834: two rows, 200 tall, left over 40s and right
 * over 48s. Each row holds the set twice (the copy aria-hidden) and moves 0 → -50%, so it loops
 * seamlessly. CSS only (globals.css, "Photo band"); <PhotoBandFrame> pauses it off-screen, while a
 * finger is on it, and reveals the rows once. The rows are one link: a tap opens About.
 * Reduced motion: one still row that scrolls sideways.
 */
export function PhotoBand() {
  return (
    <PhotoBandFrame>
      <SectionLabel className="px-2.5 text-meta! tablet:pl-5 desktop:pl-(--content-left)">outside the work</SectionLabel>
      <Link href="/about" aria-label="About" data-band-rows className="mt-2 flex flex-col gap-2 tablet:mt-3">
        <Row photos={PHOTOS} dir="left" />
        <Row photos={ROW_2} dir="right" className="max-tablet:hidden" />
      </Link>
    </PhotoBandFrame>
  );
}

function Row({ photos, dir, className = "" }: { photos: Img[]; dir: "left" | "right"; className?: string }) {
  return (
    <div data-band-row className={`overflow-hidden ${className}`}>
      <div data-band-track={dir} className="flex w-max">
        <PhotoSet photos={photos} />
        <PhotoSet photos={photos} copy />
      </div>
    </div>
  );
}

/** One full set. The trailing 16px (pr-2) keeps the gap at the seam, so -50% lands exactly. */
function PhotoSet({ photos, copy = false }: { photos: Img[]; copy?: boolean }) {
  const Tag = copy ? "div" : "ul";
  const Item = copy ? "div" : "li";
  return (
    <Tag data-band-copy={copy || undefined} aria-hidden={copy || undefined} className="flex shrink-0 gap-2 pr-2">
      {photos.map((photo) => (
        <Item key={photo.src} className="shrink-0">
          {/* Widest photo is 3:2: 300 wide at 200, 210 at 140. Lazy (next/image default). */}
          <ContentImage
            img={photo}
            frame={false}
            sizes="(min-width: 52.125rem) 300px, 210px"
            className="block h-[140px] w-auto rounded-media-sm tablet:h-[200px]"
          />
        </Item>
      ))}
    </Tag>
  );
}
