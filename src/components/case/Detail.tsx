"use client";

import { useEffect, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { tap } from "@/lib/haptics";
import { OVERVIEW_ID } from "@/lib/case-toc";
import { DETAIL_ID, useCaseNav } from "./CaseNav";

type Props = {
  /** The sidebar's expandable parent label, e.g. "The solution" (read by getToc). */
  nav: string;
  /** Caption under "Read the full case study ↓": what's inside, e.g. "Process, key decisions, …". */
  inside: string;
  /** "lg": every section headline in Space Grotesk 40 instead of 28 (Figma 1 Dec H2OPE). */
  headlines?: "lg";
  children: ReactNode;
};

/** Pill: #E8E8E5 fill, black text, Instrument Sans 15, 12 × 22 padding (Figma "Read full"). */
const PILL =
  "relative touch-target inline-flex items-center rounded-full bg-pill px-[22px] py-[12px] font-sans text-header font-medium text-on-pill transition-[background-color] hover:bg-text/85";

/**
 * Figma 1 Dec "Detail": every section after the summary, collapsed by default.
 *
 * Collapsed: the first section shows as a teaser (480px from 1194, 520px below), its last 300px
 * under a fade to black, with the "Read the full case study ↓" pill and the `inside` caption
 * over the fade. Opening animates the height (450ms ease-in-out; 320ms ease-out on touch;
 * instant with reduced motion) and fades the overlay out. The reader's scroll position stays put:
 * the region only grows downwards.
 * Expanded: "Show less ↑" and "↑ Back to top" after the last section.
 * Without JavaScript the detail is simply open (the collapse rules need `scripting: enabled`).
 * Fully open (height auto), it stops clipping, so a section's last block, which sits 24px low
 * until it reveals, isn't held under the clip edge where it could never reach its 20% trigger.
 * Each section reveals as it scrolls in, not the whole region at once.
 */
export function Detail({ nav, inside, headlines, children }: Props) {
  const { expanded, instant, setExpanded } = useCaseNav();
  const region = useRef<HTMLElement>(null);
  const pill = useRef<HTMLButtonElement>(null);
  const first = useRef(true);

  // Height animation between the teaser height (--teaser-h) and the content height.
  useLayoutEffect(() => {
    const el = region.current;
    if (!el) return;
    if (first.current) {
      first.current = false;
      if (expanded) {
        // opened before hydration finished (hash link)
        el.style.height = "auto";
        el.style.overflow = "visible";
      }
      return;
    }
    el.style.overflow = ""; // clip again while the height animates (back to the class)
    const teaser = parseFloat(getComputedStyle(el).getPropertyValue("--teaser-h")) || 480;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = el.getBoundingClientRect().height;
    const to = expanded ? el.scrollHeight : teaser;
    const done = () => {
      el.style.height = expanded ? "auto" : ""; // collapsed: back to the --teaser-h class
      el.style.overflow = expanded ? "visible" : "";
    };
    if (instant || reduce || from === to) {
      el.style.transition = "none";
      done();
      void el.offsetHeight;
      el.style.transition = "";
      return;
    }
    el.style.height = `${from}px`;
    void el.offsetHeight; // commit the start height before transitioning
    el.style.height = `${to}px`;
    const onEnd = (e: TransitionEvent) => {
      if (e.target === el && e.propertyName === "height") finish();
    };
    // Fallback in case transitionend never fires (tab hidden, zero duration).
    const timer = window.setTimeout(() => finish(), 1000);
    function finish() {
      el!.removeEventListener("transitionend", onEnd);
      window.clearTimeout(timer);
      done();
    }
    el.addEventListener("transitionend", onEnd);
    return () => {
      el.removeEventListener("transitionend", onEnd);
      window.clearTimeout(timer);
    };
  }, [expanded, instant]);

  // Opened from the pill: move focus into the region (the pill is gone).
  const focusAfterOpen = useRef(false);
  useEffect(() => {
    if (expanded && focusAfterOpen.current) {
      focusAfterOpen.current = false;
      region.current?.focus({ preventScroll: true });
    }
  }, [expanded]);

  const open = () => {
    tap();
    focusAfterOpen.current = true;
    setExpanded(true);
  };

  const close = () => {
    tap();
    const el = region.current;
    if (el) {
      // Scroll so the pill (at the bottom of the teaser) lands mid-screen, while the height animates.
      const teaser = parseFloat(getComputedStyle(el).getPropertyValue("--teaser-h")) || 480;
      const top = el.getBoundingClientRect().top + window.scrollY + teaser - window.innerHeight / 2;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
    }
    setExpanded(false);
    requestAnimationFrame(() => pill.current?.focus({ preventScroll: true }));
  };

  const toTop = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", location.pathname);
    document.getElementById(OVERVIEW_ID)?.focus({ preventScroll: true });
  };

  return (
    <div className="relative">
      <section
        ref={region}
        id={DETAIL_ID}
        aria-label={`Full case study: ${nav.toLowerCase()}`}
        tabIndex={-1}
        data-headlines={headlines}
        // Collapsed, the clipped sections aren't reachable by keyboard or screen reader.
        inert={!expanded || undefined}
        // The class holds the collapsed height; open, an inline height (px while animating, then
        // auto) overrides it. Measured before anything changes, so the animation starts from the
        // real current height.
        className="relative flex flex-col overflow-hidden transition-[height] duration-(--duration-expand) ease-(--ease-expand) [--teaser-h:520px] focus:outline-none desktop:[--teaser-h:480px] [@media(scripting:enabled)]:h-(--teaser-h)"
      >
        {children}
      </section>

      {/* Fade + pill + caption over the teaser's last 300px. Gone once open. */}
      <div
        aria-hidden={expanded || undefined}
        className={`pointer-events-none absolute inset-x-0 bottom-0 flex h-[300px] flex-col items-center justify-end gap-1 bg-linear-to-b from-transparent to-bg pb-1 transition-opacity duration-(--duration-expand) ease-(--ease-expand) [@media(scripting:none)]:hidden ${
          expanded ? "invisible opacity-0" : "opacity-100"
        }`}
      >
        <button
          ref={pill}
          type="button"
          aria-expanded={expanded}
          aria-controls={DETAIL_ID}
          tabIndex={expanded ? -1 : undefined}
          onClick={open}
          className={`pointer-events-auto ${PILL}`}
        >
          Read the full case study<span aria-hidden="true">&nbsp;↓</span>
        </button>
        {inside && <p className="max-w-[340px] text-center font-sans text-note text-copy">{inside}</p>}
      </div>

      {/* End controls: only while open. */}
      {expanded && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 [@media(scripting:none)]:hidden">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={DETAIL_ID}
            onClick={close}
            className="relative touch-target inline-flex items-center rounded-full border border-line px-[22px] py-[11px] font-sans text-header text-text transition-colors hover:bg-surface-raised"
          >
            Show less<span aria-hidden="true">&nbsp;↑</span>
          </button>
          <a
            href={`#${OVERVIEW_ID}`}
            onClick={toTop}
            className="relative touch-target font-sans text-header text-copy transition-colors hover:text-text"
          >
            <span aria-hidden="true">↑ </span>Back to top
          </a>
        </div>
      )}
    </div>
  );
}
