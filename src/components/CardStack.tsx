"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

export type CardStackItem = {
  /** The card's media, rendered on the server (<ContentImage> reads the file system). It fills
      the card: the caller sets the fit (cover / contain) on it. */
  node: ReactNode;
  /** Shown under the stack while this card is in the centre. */
  caption: string;
};

type Props = {
  /** The carousel's accessible name, e.g. "About photos". */
  label: string;
  items: CardStackItem[];
  /** "contain": media shown whole on a surface card (posters, logos). "cover": photos fill it. */
  fit?: "cover" | "contain";
  /** The captions repeat the media's own alt text: keep them from screen readers. */
  captionsAreAlt?: boolean;
  className?: string;
};

/* Transforms of the inner card along its view timeline: the same keyframes as `card-stack-tilt`
   in globals.css (used where the browser has no scroll-driven animations). p 0 = the card two
   steps to the right, 0.5 = centred, 1 = two steps to the left. */
const KEYS = [
  { p: 0, x: -80, r: 10, s: 0.8 },
  { p: 0.25, x: -90, r: 5, s: 0.9 },
  { p: 0.5, x: 0, r: 0, s: 1 },
  { p: 0.75, x: 90, r: -5, s: 0.9 },
  { p: 1, x: 80, r: -10, s: 0.8 },
];

function tilt(p: number) {
  const q = Math.min(1, Math.max(0, p));
  let i = 0;
  while (i < KEYS.length - 2 && q > KEYS[i + 1].p) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = (q - a.p) / (b.p - a.p);
  const mix = (u: number, v: number) => u + (v - u) * t;
  return `translateX(${mix(a.x, b.x)}%) rotate(${mix(a.r, b.r)}deg) scale(${mix(a.s, b.s)})`;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Phones (< 834): a swipeable stack of 3/4 cards (About photos, H2OPE brand canvas).
 * The scroller is three cards wide with one card of padding each side (so the first and last cards
 * can reach the centre), centred in a full-width frame that clips it: the page never scrolls
 * sideways. One swipe = one card (mandatory snap, snap-stop always). Each card's tilt, scale and
 * stacking follow its scroll position: CSS view() timelines where supported, else a
 * requestAnimationFrame fallback that sets the same transforms. Reduced motion: a plain snapping
 * row, no tilt or scale. Styles: "Card stack" in globals.css.
 */
export function CardStack({ label, items, fit = "cover", captionsAreAlt = false, className = "" }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const n = items.length;

  /** Distance between two snapped positions: one card plus the column gap. */
  const step = useCallback(() => {
    const el = scroller.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return 0;
    return card.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const native = typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()");
    let frame = 0;

    const update = () => {
      frame = 0;
      const s = step();
      if (!s) return; // hidden (≥ 834)
      setActive(Math.min(n - 1, Math.max(0, Math.round(el.scrollLeft / s))));

      const cards = Array.from(el.children) as HTMLElement[];
      if (native) return;
      if (reduced.matches) {
        cards.forEach((c) => {
          c.style.zIndex = "";
          (c.firstElementChild as HTMLElement | null)?.style.removeProperty("transform");
        });
        return;
      }
      // Fallback: each card's distance from the centre, in cards (positive = to the right).
      const box = el.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = (r.left + r.width / 2 - mid) / r.width;
        // Nearest the centre on top. Cards piled at an edge tie on distance: as in the CSS
        // keyframes, lower indexes win on the right, higher ones on the left.
        const tie = d > 0 ? 99 - (i % 100) : i % 100;
        c.style.zIndex = String((1000 - Math.round(Math.abs(d) * 100)) * 100 + tie);
        (c.firstElementChild as HTMLElement | null)?.style.setProperty("transform", tilt(0.5 - d / 4));
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", schedule, { passive: true });
    reduced.addEventListener("change", schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", schedule);
      ro.disconnect();
    };
  }, [n, step]);

  const go = (i: number) => {
    const el = scroller.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: Math.min(n - 1, Math.max(0, i)) * step(), behavior: smooth ? "smooth" : "auto" });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next =
      e.key === "ArrowRight" ? active + 1 : e.key === "ArrowLeft" ? active - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    go(next);
  };

  return (
    <div className={className}>
      <div data-card-stack-frame className="-mx-2.5 overflow-x-clip">
        <div
          ref={scroller}
          data-card-stack
          role="region"
          aria-roledescription="carousel"
          aria-label={label}
          tabIndex={0}
          onKeyDown={onKeyDown}
        >
          {items.map((item, i) => (
            <div
              key={i}
              data-card
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}${captionsAreAlt ? "" : `: ${item.caption}`}`}
              style={{ "--i": i } as CSSProperties}
            >
              <div data-card-inner className={`relative size-full overflow-hidden rounded-[16px] ${fit === "contain" ? "bg-surface" : ""}`}>
                {item.node}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Caption of the centre card and the counter. Every caption sits in one grid cell, so the
          row is as tall as the longest one and nothing below moves when the card changes. */}
      <div aria-hidden="true" className="mt-2 flex items-start justify-between gap-2 font-mono text-[calc(11px*var(--text-scale))] leading-[1.4] text-muted">
        <div className="grid min-w-0">
          {items.map((item, i) => (
            <p key={i} className={`[grid-area:1/1] ${i === active ? "" : "invisible"}`}>
              {item.caption}
            </p>
          ))}
        </div>
        <p className="shrink-0 tabular-nums">
          {pad(active + 1)} / {pad(n)}
        </p>
      </div>
      <p className="sr-only" aria-live="polite">
        {`${active + 1} of ${n}${captionsAreAlt ? "" : `: ${items[active]?.caption ?? ""}`}`}
      </p>

      {/* Dots: 8px each; the buttons are 44 tall and as wide as the row allows (12 fit at 390). */}
      <div className="mt-1 flex justify-center">
        {items.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show ${i + 1} of ${n}`}
            aria-current={i === active ? "true" : undefined}
            className="flex h-[44px] w-[28px] items-center justify-center"
          >
            <span
              className={`block h-1 rounded-full transition-[width,background-color] ${
                i === active ? "w-2 bg-accent" : "w-1 bg-muted/70"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
