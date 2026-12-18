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

/* Fallback copies of the keyframes in globals.css ("Card stack"): change both together. */
const ROTATE = [
  { at: 0, x: -80, r: 10, s: 0.8 },
  { at: 0.25, x: -90, r: 5, s: 0.9 },
  { at: 0.5, x: 0, r: 0, s: 1 },
  { at: 0.6, x: -20, r: -15, s: 0.6 },
  { at: 0.75, x: 90, r: -5, s: 0.9 },
  { at: 1, x: 80, r: -10, s: 0.8 },
];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function rotateAt(p: number) {
  const q = clamp01(p);
  let k = 0;
  while (k < ROTATE.length - 2 && q > ROTATE[k + 1].at) k++;
  const a = ROTATE[k];
  const b = ROTATE[k + 1];
  const t = (q - a.at) / (b.at - a.at);
  return `translateX(${lerp(a.x, b.x, t)}%) rotate(${lerp(a.r, b.r, t)}deg) scale(${lerp(a.s, b.s, t)})`;
}

/** stack-cards: 0% 100 − i, 40% 1000, 100% i. */
function zAt(p: number, i: number) {
  const q = clamp01(p);
  return Math.round(q <= 0.4 ? lerp(100 - i, 1000, q / 0.4) : lerp(1000, i, (q - 0.4) / 0.6));
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Phones (< 834): a swipeable card stack, after Blossom's "cards" example (see "Card stack" in
 * globals.css). One swipe = one card. Scroll-driven: CSS view() timelines where supported, else a
 * requestAnimationFrame fallback that applies the same keyframes from each slide's offset from the
 * centre. Under it, centred: the centre card's caption, a counter and dots (buttons). Arrow keys
 * move one card when the stack is focused. Reduced motion: a flat snapping row.
 */
export function CardStack({ label, items, fit = "cover", captionsAreAlt = false, className = "" }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const n = items.length;

  /** Distance between two snapped positions: one column plus the gap (reduced motion only). */
  const step = useCallback(() => {
    const el = scroller.current;
    const slide = el?.firstElementChild as HTMLElement | null;
    if (!el || !slide) return 0;
    return slide.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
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
      if (native) return;

      const slides = Array.from(el.children) as HTMLElement[];
      if (reduced.matches) {
        slides.forEach((slide) => {
          slide.style.zIndex = "";
          (slide.firstElementChild as HTMLElement | null)?.style.removeProperty("transform");
        });
        return;
      }
      // Each slide's offset from the scroller's centre, as progress along the same ranges the CSS
      // uses: the card's tilt over `contain -50% → contain 150%`, the slide's z-index over `cover`.
      const port = el.getBoundingClientRect();
      const mid = port.left + el.clientLeft + el.clientWidth / 2;
      const S = el.clientWidth;
      slides.forEach((slide, i) => {
        const r = slide.getBoundingClientRect();
        const d = r.left + r.width / 2 - mid; // > 0: right of centre
        slide.style.zIndex = String(zAt(0.5 - d / (S + r.width), i));
        (slide.firstElementChild as HTMLElement | null)?.style.setProperty("transform", rotateAt(0.5 - d / (2 * (S - r.width))));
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
    // Snapping is off for the jump (data-jumping, globals.css): with the sticky slides, Chromium
    // would stop a scripted scroll short of the card.
    el.dataset.jumping = "";
    let timer = 0;
    const done = () => {
      window.clearTimeout(timer);
      el.removeEventListener("scrollend", done);
      delete el.dataset.jumping;
    };
    el.addEventListener("scrollend", done);
    timer = window.setTimeout(done, 1500); // no scrollend (older Safari), or no scroll at all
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
      {/* Full width (out of the 20px page padding), clipping the three-card-wide scroller. */}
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
              <div data-card-inner className={`relative ${fit === "contain" ? "bg-surface" : ""}`}>
                {item.node}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Centred: caption of the centre card, counter, dots. Every caption sits in one grid cell,
          so the row is as tall as the longest and nothing below moves when the card changes. */}
      <div aria-hidden="true" className="mt-2 flex flex-col items-center gap-0.5 font-mono text-[calc(11px*var(--text-scale))] leading-[1.4] text-muted">
        <div className="grid max-w-[300px] text-center">
          {items.map((item, i) => (
            <p key={i} className={`[grid-area:1/1] ${i === active ? "" : "invisible"}`}>
              {item.caption}
            </p>
          ))}
        </div>
        <p className="tabular-nums">
          {pad(active + 1)} / {pad(n)}
        </p>
      </div>
      <p className="sr-only" aria-live="polite">
        {`${active + 1} of ${n}${captionsAreAlt ? "" : `: ${items[active]?.caption ?? ""}`}`}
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
