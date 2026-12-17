/** Case study media corners for a Sóróya tile (12 below 834, 16 from 834), and the same for the
 *  <ImageReveal> clip (--media-r). */
export const TILE_RADIUS = "rounded-media-sm tablet:rounded-media";
export const TILE_REVEAL_RADIUS = "[--media-r:var(--radius-media-sm)] tablet:[--media-r:var(--radius-media)]";

/** Grid line colours (22%): green on black, red on white. Decorative. */
export const GRID_ON_BLACK = "[--grid-c:color-mix(in_srgb,var(--color-accent)_22%,transparent)]";
export const GRID_ON_WHITE = "[--grid-c:color-mix(in_srgb,var(--color-soroya-red)_22%,transparent)]";

/** The light pill (as "Read the full case study"). */
export const PILL =
  "relative touch-target inline-flex items-center rounded-full bg-pill px-3 py-1.5 font-sans text-header font-medium text-on-pill transition-[background-color] hover:bg-text/85";
