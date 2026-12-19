"use client";

import Image from "next/image";
import { useId } from "react";
import { images } from "@/content/images";

/**
 * Slow-navigation loader: the logo centred, its halo glowing accent green and spinning on its own
 * axis (1.2s a turn), with ".loading side quests" under it. No progress bar, no percentage.
 *
 * The halo is part of the logo file, so it is redrawn here as an SVG ring in the logo's own
 * pixel space (viewBox 584 × 836; the yellow ring spans x 120–460, y 117–177) and laid exactly
 * over it. The spin is a highlight travelling round the ring: it moves on a circle that is then
 * squashed to the halo's perspective, so it speeds up across the front and back like a real ring
 * turning. Reduced motion: the ring still glows, the highlight stays still ([data-halo-spin] in
 * globals.css only animates under prefers-reduced-motion: no-preference).
 *
 * Visual only. When it shows, and the fades, are <NavLoader>'s job (src/components/NavLoader.tsx).
 */
export function HaloLoader() {
  const logo = images.siteLogo;
  // Two can be on the page at once (the loading.tsx fallback under the overlay): unique ids.
  const id = useId();
  const ring = `${id}-ring`;
  const glint = `${id}-glint`;
  return (
    <div role="status" className="flex flex-col items-center">
      <div className="relative w-12">
        {/* Decorative: the status text below says what's happening. */}
        <Image
          src={logo.src}
          alt=""
          width={logo.width}
          height={logo.height}
          sizes="96px"
          loading="eager"
          className="block h-auto w-full"
        />
        <svg
          aria-hidden
          viewBox={`0 0 ${logo.width} ${logo.height}`}
          className="absolute inset-0 h-full w-full overflow-visible"
          data-halo
        >
          <defs>
            <clipPath id={ring}>
              <path d={RING} clipRule="evenodd" />
            </clipPath>
            <radialGradient id={glint}>
              <stop offset="0" stopColor="var(--color-text)" stopOpacity="0.95" />
              <stop offset="1" stopColor="var(--color-text)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={RING} fillRule="evenodd" fill="var(--color-accent)" />
          <g clipPath={`url(#${ring})`}>
            {/* Circle space: the ring's centre, squashed to its 30 / 170 perspective. */}
            <g transform={`translate(${CX} ${CY}) scale(1 ${RY / RX})`}>
              <g data-halo-spin>
                {/* Invisible and larger than the glint's reach (156 + 64): makes the group's box
                    symmetric about the centre, so it turns on it. */}
                <circle r={240} fill="none" />
                <circle cx={RX - 14} r={64} fill={`url(#${glint})`} />
              </g>
            </g>
          </g>
        </svg>
      </div>
      {/* No top margin: the logo file already has ~40px of empty space below the portrait. */}
      <p className="font-mono text-meta text-muted">.loading side quests</p>
    </div>
  );
}

/* The logo's halo, measured from the file: centre (290, 147), outer 170 × 30, inner 142 × 13.
   Shared with <HaloLogo> (the phone header logo). */
export const CX = 290;
export const CY = 147;
export const RX = 170;
export const RY = 30;
const ellipse = (rx: number, ry: number) =>
  `M${CX - rx} ${CY}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
// 1px wider all round, so no yellow shows at the antialiased edges.
export const RING = `${ellipse(RX + 1, RY + 1)}${ellipse(141, 12)}`;
