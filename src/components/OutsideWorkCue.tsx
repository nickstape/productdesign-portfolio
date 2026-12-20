"use client";

import { usePathname } from "next/navigation";
import { Suspense, type MouseEvent } from "react";

/** The photo band's id (<PhotoBandFrame>). */
export const OUTSIDE_WORK_ID = "outside-the-work";

/**
 * Home ≥ 834 only: a green "↓" in the footer row, between ".say hello" and the links (named
 * "Outside the work, photos below" for screen readers, and as a tooltip).
 * The first screen is a one-screen poster, so this is the sign that there is more below. A link
 * to the photo band (works without JS); with JS it scrolls there smoothly (instantly with reduced
 * motion). The arrow bobs gently (globals.css, motion-safe). It is in the pinned first screen, so
 * the band covers it as the visitor scrolls down to it.
 */
export function OutsideWorkCue() {
  return (
    <Suspense fallback={null}>
      <HomeOnly />
    </Suspense>
  );
}

function HomeOnly() {
  if (usePathname() !== "/") return null;

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const band = document.getElementById(OUTSIDE_WORK_ID);
    if (!band) return;
    e.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <a
      href={`#${OUTSIDE_WORK_ID}`}
      onClick={onClick}
      aria-label="Outside the work, photos below"
      title="Outside the work"
      className="relative touch-target hidden shrink-0 px-1 font-mono text-[16px] leading-none text-accent tablet:inline-block"
    >
      <span aria-hidden="true" data-cue-arrow className="inline-block">
        ↓
      </span>
    </a>
  );
}
