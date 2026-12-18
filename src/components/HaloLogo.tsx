"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { tap } from "@/lib/haptics";
import { Avatar } from "./Avatar";
import { CX, CY, RING, RX, RY } from "./HaloLoader";

/** Three taps on the logo inside this window send the halo off. */
const TRIPLE_TAP_MS = 1500;
/** The flight (halo-fly in globals.css). */
const FLY_MS = 900;
/** How long the toast stays. */
const TOAST_MS = 2500;
const TOAST_KEY = "halo-side-quest";
const PHONE = "(width < 52.125rem)";

/* Hides the file's halo: a solid rounded block, not a ring. The yellow has a white sticker edge
   and a dark rim, its front arc dips lower at the sides than the ellipse <HaloLoader> draws, and
   everything under the block is near-black hair or transparent, so nothing visible is lost.
   File pixels: yellow spans x 120–460, y 117–178; with its edges, x 108–472, y 105–186. */
const COVER = { x: 108, y: 105, w: 364, h: 81, r: 30 };

/* Both layers share one box, centred on the ring (so the spin turns on its centre). */
const BOX = { x: CX - RX - 14, y: CY - RY - 14, w: (RX + 14) * 2, h: (RY + 14) * 2 };
const LOGO = { w: 584, h: 836 };
const boxStyle = {
  left: `${(BOX.x / LOGO.w) * 100}%`,
  top: `${(BOX.y / LOGO.h) * 100}%`,
  width: `${(BOX.w / LOGO.w) * 100}%`,
  height: `${(BOX.h / LOGO.h) * 100}%`,
};
const viewBox = `${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`;

/* Tap times live outside the component, so they never reset mid-sequence. */
let taps: number[] = [];

/**
 * The phone header logo (< 834). A single tap goes Home, as always. On phones only, the halo is
 * redrawn as an accent ring (same measurements as <HaloLoader>) over a ring in the page colour
 * that hides the file's yellow one. It glows and bobs 1px on a 4s loop ([data-halo-idle]).
 *
 * Side quest: three taps within 1.5s send it flying up, spinning once and bouncing back onto the
 * portrait (900ms, [data-halo-fly]), with a 10ms buzz where the Vibration API exists (not iOS).
 * The first time in a session, a toast reads ".you found a side quest" for 2.5s.
 *
 * Reduced motion: the glow stays, nothing bobs or flies; the toast still shows.
 * 834 and up: both rings are hidden, so the logo looks as it always has.
 */
export function HaloLogo() {
  const [flying, setFlying] = useState(false);
  const [toast, setToast] = useState(false);
  const flyTimer = useRef<number | undefined>(undefined);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(flyTimer.current);
      window.clearTimeout(toastTimer.current);
    },
    [],
  );

  function onClick() {
    if (!window.matchMedia(PHONE).matches) return;
    const now = performance.now();
    taps = [...taps.filter((t) => now - t < TRIPLE_TAP_MS), now];
    if (taps.length < 3) return;
    taps = [];
    if (flying) return;

    tap(10);
    setFlying(true);
    // A timer, not animationend: under reduced motion no animation runs at all.
    flyTimer.current = window.setTimeout(() => setFlying(false), FLY_MS);

    try {
      if (sessionStorage.getItem(TOAST_KEY)) return;
      sessionStorage.setItem(TOAST_KEY, "1");
    } catch {
      // Storage blocked: still show it, it just may show again.
    }
    setToast(true);
    toastTimer.current = window.setTimeout(() => setToast(false), TOAST_MS);
  }

  return (
    <>
      <Link href="/" onClick={onClick} className="relative touch-target flex touch-manipulation items-center">
        <span className="relative block">
          <Avatar />
          {/* Hides the yellow halo in the file (in the page colour; it never moves). */}
          <svg
            aria-hidden
            viewBox={viewBox}
            className="pointer-events-none absolute overflow-visible tablet:hidden"
            style={boxStyle}
          >
            <rect x={COVER.x} y={COVER.y} width={COVER.w} height={COVER.h} rx={COVER.r} fill="var(--color-bg)" />
          </svg>
          {/* The accent halo: glows, bobs, flies. */}
          <svg
            aria-hidden
            viewBox={viewBox}
            className="pointer-events-none absolute overflow-visible tablet:hidden"
            style={boxStyle}
            data-halo-idle
            data-halo-fly={flying ? "" : undefined}
          >
            <path d={RING} fillRule="evenodd" fill="var(--color-accent)" />
          </svg>
        </span>
      </Link>
      {/* Live region always in the page, so the message is announced when it appears. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(16px+env(safe-area-inset-bottom))] z-40 flex justify-center tablet:hidden"
      >
        {toast && (
          <p data-halo-toast className="rounded-image bg-surface px-2 py-1 font-mono text-meta text-text">
            .you found a side quest
          </p>
        )}
      </div>
    </>
  );
}
