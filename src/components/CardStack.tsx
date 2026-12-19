"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

export type CardStackItem = {
  /** The card's media, rendered on the server (<ContentImage> reads the file system). It fills
      the card: the caller sets the fit (cover / contain) on it. */
  node: ReactNode;
  /** Shown under the stack while this card is the active one (a short label, not alt text). */
  caption: string;
  /** CSS background behind contained media (letterbox colour); default: surface. */
  bg?: string;
};

type Props = {
  /** The carousel's accessible name, e.g. "About photos". */
  label: string;
  items: CardStackItem[];
  /** "contain": media shown whole on its `bg` (posters, logos). "cover": photos fill the card. */
  fit?: "cover" | "contain";
  className?: string;
};

/** Gap between cards in the reduced-motion row. */
const ROW_GAP = 16;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * The look of a card `d` places from the active one (decimal; > 0 = to the right): a held deck.
 * Upright, full size and on top at 0; the next cards fan out behind it to the right, the previous
 * ones to the left, tilted and smaller, fading out past 2 places.
 */
function cardStyle(d: number, reduced: boolean, cardWidth: number) {
  const a = Math.abs(d);
  const zIndex = 100 - Math.round(a * 10);
  if (reduced) {
    // No rotation or scale: the cards just slide, side by side.
    return { transform: `translateX(${d * (cardWidth + ROW_GAP)}px)`, zIndex, opacity: 1 };
  }
  const x = clamp(d * 62, -75, 75);
  const r = clamp(d * 9, -18, 18);
  const s = 1 - Math.min(a, 3) * 0.08;
  const opacity = a <= 2 ? 1 : clamp(3 - a, 0, 1);
  return { transform: `translateX(${x}%) rotate(${r}deg) scale(${s})`, zIndex, opacity };
}

/**
 * Phones (< 834): a swipeable card stack (About photos, H2OPE brand canvas), driven by JavaScript
 * so it works on every phone (no CSS scroll timelines).
 * A stage holds every card, absolutely positioned and centred on top of each other. Over it sits
 * a transparent scroller of the same size with one empty snap block per card (mandatory snap,
 * snap-stop always): it catches the swipe, one swipe = one card, and vertical swipes still scroll
 * the page (a fast flick is capped at one card from where the touch began). On scroll (rAF), active = scrollLeft / scroller width, and each card's transform,
 * z-index and opacity are written straight to its style (no React state per frame).
 * Under it: the active card's caption (switching at the halfway point, 150ms crossfade), then
 * dots (buttons). The position ("1 of 10") is announced, not shown. Arrow keys move one card.
 * Reduced motion: no rotation or scale, the cards slide as a row, and jumps are instant.
 */
export function CardStack({ label, items, fit = "cover", className = "" }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  /** Card index when the current touch began (null: no swipe in progress). */
  const swipeFrom = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const n = items.length;

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const w = el.clientWidth;
      if (!w) return; // hidden (≥ 834)
      let pos = el.scrollLeft / w;
      // One swipe = one card: a fast flick can carry past the next snap block (Chromium ignores
      // snap-stop: always then), so cap it at one card from where the touch began.
      const from = swipeFrom.current;
      if (from !== null && Math.abs(pos - from) > 1) {
        pos = from + Math.sign(pos - from);
        el.scrollLeft = pos * w;
      }
      cards.current.forEach((card, i) => {
        if (!card) return;
        const st = cardStyle(i - pos, reduced.matches, card.offsetWidth);
        card.style.transform = st.transform;
        card.style.zIndex = String(st.zIndex);
        card.style.opacity = String(st.opacity);
      });
      setActive(clamp(Math.round(pos), 0, n - 1)); // re-renders only when the index changes
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onTouchStart = () => {
      swipeFrom.current = Math.round(el.scrollLeft / (el.clientWidth || 1));
    };
    const onWheel = () => {
      swipeFrom.current = null;
    };
    update();
    el.addEventListener("scroll", schedule, { passive: true });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: true });
    reduced.addEventListener("change", schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", schedule);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("wheel", onWheel);
      reduced.removeEventListener("change", schedule);
      ro.disconnect();
    };
  }, [n]);

  const go = useCallback(
    (i: number) => {
      const el = scroller.current;
      if (!el) return;
      swipeFrom.current = null; // dots and keys may move further than one card
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ left: clamp(i, 0, n - 1) * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
    },
    [n],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next =
      e.key === "ArrowRight" ? active + 1 : e.key === "ArrowLeft" ? active - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    go(next);
  };

  return (
    <div className={className}>
      {/* Full width (out of the 20px page padding). It clips the fanned cards at the screen's
          edges, so the page never scrolls sideways; the stage itself is overflow: visible. */}
      <div className="-mx-2.5 overflow-x-clip">
        {/* Stage: card height + 48. Card width min(15rem, 62vw), 3/4. */}
        <div className="relative h-[calc(var(--card-w)*4/3+48px)] [--card-w:min(15rem,62vw)]">
          {items.map((item, i) => (
            <div
              key={i}
              ref={(node) => {
                cards.current[i] = node;
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${item.caption}, ${i + 1} of ${n}`}
              aria-hidden={i === active ? undefined : true}
              // Server render: the stack at card 1, the same values the script then writes.
              style={{ ...cardStyle(i, false, 240), ...(fit === "contain" ? { background: item.bg ?? "var(--color-surface)" } : {}) } as CSSProperties}
              className="absolute top-3 left-1/2 -ml-[calc(var(--card-w)/2)] aspect-[3/4] w-(--card-w) origin-[center_70%] overflow-hidden rounded-[12px] shadow-[0_8px_24px_rgb(0_0_0/0.45)] will-change-transform"
            >
              {item.node}
            </div>
          ))}

          {/* The swipe surface: transparent, over the cards, one snap block per card. */}
          <div
            ref={scroller}
            role="region"
            aria-roledescription="carousel"
            aria-label={label}
            tabIndex={0}
            onKeyDown={onKeyDown}
            className="absolute inset-0 z-[200] flex snap-x snap-mandatory touch-pan-x touch-pan-y overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] focus-visible:outline-offset-[-2px] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((_, i) => (
              <div key={i} aria-hidden="true" className="h-full w-full shrink-0 snap-center snap-always" />
            ))}
          </div>
        </div>
      </div>

      {/* The active card's caption, centred under the stack. Every caption sits in one grid
          cell (the row is as tall as the longest); they crossfade over 150ms (--duration-hover). */}
      <div aria-hidden="true" className="mx-auto mt-1 grid max-w-[300px] text-center font-mono text-[calc(11px*var(--text-scale))] leading-[1.4] text-muted">
        {items.map((item, i) => (
          <p key={i} className={`[grid-area:1/1] transition-opacity duration-(--duration-hover) ${i === active ? "opacity-100" : "opacity-0"}`}>
            {item.caption}
          </p>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {`${items[active]?.caption ?? ""}, ${active + 1} of ${n}`}
      </p>

      {/* Dots: 8px; each button is 28 × 44 (twelve fit across 360). */}
      <div className="flex justify-center">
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
