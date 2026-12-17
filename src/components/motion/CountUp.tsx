"use client";

import { useEffect, useRef, useState } from "react";
import { easeEditorial, loadDelay, REVEAL } from "@/lib/motion";
import { observeOnce } from "./useReveal";

type Props = {
  value: number;
  prefix?: string;
  suffix?: string;
  /** Decimal places. Default: as many as `value` has. */
  decimals?: number;
  className?: string;
  /** Load-sequence step, for a number above the fold on first load. */
  load?: number;
};

const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * A number that counts up from 0 over 1.2s (easeEditorial) when it scrolls into view.
 * The server renders the final value, so it never reads 0 without JS. On the client it drops
 * to 0 only when the count starts (or while still below the fold, unseen).
 * Reduced motion: the final value, no counting. The box is the final value's own width (an
 * invisible copy), with the counting number laid over it, so nothing around it moves while it
 * counts and the last frame is exactly the text as set. Screen readers hear only the final value.
 */
export function CountUp({ value, prefix = "", suffix = "", decimals, className = "", load }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const places = decimals ?? (String(value).split(".")[1]?.length ?? 0);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia(REDUCED).matches) return;

    let frame = 0;
    let timer = 0;
    const count = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / (REVEAL.duration.count * 1000), 1);
        setShown(value * easeEditorial(t));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    let stop = () => {};
    if (load !== undefined) {
      let live = true;
      (document.fonts?.ready ?? Promise.resolve()).then(() => {
        if (!live) return;
        setShown(0);
        timer = window.setTimeout(count, loadDelay(load) * 1000);
      });
      stop = () => {
        live = false;
      };
    } else {
      const { top, bottom } = el.getBoundingClientRect();
      if (top > window.innerHeight) {
        // Below the fold: nobody sees it drop to 0. Count once it's in view.
        frame = requestAnimationFrame(() => setShown(0));
        stop = observeOnce(el, count);
      } else if (bottom > 0) {
        // Already in view on mount (a client-side navigation or a replay): count now.
        count();
      }
      // Above the viewport (page restored mid-scroll): keep the final value.
    }

    return () => {
      stop();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [value, load]);

  const format = (n: number) =>
    `${prefix}${n.toLocaleString("en-GB", { minimumFractionDigits: places, maximumFractionDigits: places })}${suffix}`;

  return (
    <span ref={ref} data-count className={`relative inline-block ${className}`}>
      <span aria-hidden className="invisible">
        {format(value)}
      </span>
      <span aria-hidden data-count-shown className="absolute top-0 left-0 whitespace-nowrap">
        {format(shown)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
