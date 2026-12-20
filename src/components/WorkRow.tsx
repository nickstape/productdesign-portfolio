"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { IN_PROGRESS, type SelectedWork } from "@/content/home-mobile";

type Props = {
  work: SelectedWork;
  n: number;
  /** The rendered peek media (<ContentImage frame={false}>), built on the server. */
  peek: ReactNode;
};

/** Matches the mobile CurrentlyReading row (Figma 17/25). */
const ROW_TEXT = "font-sans text-[17px] leading-[25px]";

/** Real hover only: a mouse or trackpad, never a touch screen (no hover-as-first-tap on iOS). */
const FINE_HOVER = "(hover: hover) and (pointer: fine)";

/**
 * Figma "Mobile / Project row — …" (Default / Pressed). One selected-work row on the mobile home.
 * The whole row is one link (min 44px tall), so a tap anywhere on it opens the case study; only
 * the name is styled as a link. A row without an href (a case study in progress) is plain text:
 * no link styling, arrow or peek, not tappable, and its meta line starts "Case study in progress".
 *
 * Peek shows on hover (mouse / trackpad only) and keyboard focus, never on touch, so one tap
 * opens the case study straight away. On touch the row has a pressed state instead
 * ([data-press] in globals.css).
 */
export function WorkRow({ work, n, peek }: Props) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const shown = hovered || focused;

  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && window.matchMedia(FINE_HOVER).matches) setHovered(true);
  };
  // Keyboard focus only: a tap can also focus the link, which would leave the peek stuck open.
  const onFocus = (e: FocusEvent) => setFocused(e.target.matches(":focus-visible"));

  const { link } = work;
  const rowClass = "relative flex min-h-11 items-baseline gap-2 py-1.5";

  const number = (
    <span aria-hidden="true" className="shrink-0 font-mono text-meta text-muted">
      {String(n).padStart(2, "0")}
    </span>
  );

  if (!link.href) {
    return (
      <li>
        <div aria-disabled="true" className={rowClass}>
          {number}
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className={`block ${ROW_TEXT} text-text`}>
              {work.before}
              {link.label}
              {work.after}
            </span>
            <span className="block font-mono text-[11px] leading-[15px] text-muted">
              <span className="text-muted">{IN_PROGRESS}</span> · {work.meta}
            </span>
          </span>
        </div>
      </li>
    );
  }

  const content = (
    <>
      {number}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={`block ${ROW_TEXT} text-text`}>
          {work.before}
          <span className="text-accent underline">{link.label}</span>
          {work.after}
        </span>
        <span className="block font-mono text-[11px] leading-[15px] text-muted">{work.meta}</span>
      </span>
      <span aria-hidden="true" className="shrink-0 font-sans text-[18px] leading-[25px] text-accent">
        →
      </span>
      <Peek shown={shown}>{peek}</Peek>
    </>
  );

  const linkProps = {
    onPointerEnter,
    onPointerLeave: () => setHovered(false),
    onFocus,
    onBlur: () => setFocused(false),
    "data-press": "row",
    className: rowClass,
  };

  return (
    <li>
      {link.external ? (
        <a href={link.href} target="_blank" rel="noopener noreferrer" {...linkProps}>
          {content}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : (
        <Link href={link.href} {...linkProps}>
          {content}
        </Link>
      )}
    </li>
  );
}

/**
 * 92 × 65 card floating over the row's top-right corner (Figma: x 254 in a 350 row, y −51).
 * Absolutely positioned, so it never moves the layout. Reduced motion: fade only.
 *
 * Media sits in a fixed 84 × 57 mat, so an image or a video fits without layout changes.
 * - Image: a next/image still.
 * - Video WITHOUT a poster (today's tag previews): a still of its first frame, never played.
 * - Video WITH a poster (a real peek video, later: give the manifest entry src + poster):
 *   plays only while the peek is visible; reduced motion keeps the poster.
 */
function Peek({ shown, children }: { shown: boolean; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  // Stills: nudge a poster-less video onto its first frame (Safari leaves it blank otherwise).
  useEffect(() => {
    const video = ref.current?.querySelector("video");
    if (!video || video.poster) return;
    const showFirstFrame = () => {
      if (video.currentTime === 0) video.currentTime = 0.001;
    };
    if (video.readyState >= 1) showFirstFrame();
    else video.addEventListener("loadedmetadata", showFirstFrame, { once: true });
    return () => video.removeEventListener("loadedmetadata", showFirstFrame);
  }, []);

  // Videos with a poster play only while the peek is visible.
  useEffect(() => {
    const video = ref.current?.querySelector("video");
    if (!video?.poster) return;
    if (shown && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shown]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute top-[-51px] block right-0.5 z-10 h-[65px] w-[92px] rounded-[8px] border border-[#333] bg-surface p-[3px] shadow-[0_10px_20px_rgb(0_0_0/0.55)] transition-[opacity,translate,rotate] duration-200 ease-out motion-reduce:transition-opacity ${shown ? "opacity-100 motion-safe:-translate-y-3 motion-safe:rotate-4" : "opacity-0"}`}
    >
      <span className="block h-[57px] w-[84px] overflow-hidden rounded-[5px] bg-[#e8edeb]">{children}</span>
    </span>
  );
}
