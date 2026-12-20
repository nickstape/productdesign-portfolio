import { Media, SIZES_FULL, type MediaProps } from "./Media";

/**
 * Figma 1 Dec "Hero image" (3951:1262): content-width image or video at its own ratio (never
 * cropped), 20px corners from 834, 40px below the meta row. Not lazy. Step 4 of the load sequence
 * (<ImageReveal>, after the meta row).
 */
export function Hero({ img, w = 1098, h = 711, note }: MediaProps & { note?: string }) {
  return (
    <div className="mt-5">
      <Media img={img} w={w} h={h} sizes={SIZES_FULL} priority load={4} delay={0} hero />
      {/* Optional mono line 8px under the hero (figure → caption), e.g. NDD's data note. */}
      {note && <p className="mt-1 font-mono text-meta text-muted">{note}</p>}
    </div>
  );
}
