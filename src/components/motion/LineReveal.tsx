"use client";

import { Fragment, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { loadDelay } from "@/lib/motion";
import { revealStyle, useReveal } from "./useReveal";

type Props = {
  /** h1 and h2 only. */
  as?: "h1" | "h2";
  /** The heading text: plain text, no markup. */
  text: string;
  /** A phrase inside `text` (first occurrence, whole words) to set in accent green. */
  accent?: string;
  className?: string;
  id?: string;
  delay?: number;
  /** Load-sequence step (the h1 is step 1). */
  load?: number;
};

const noop = () => () => {};

/** Each word of `text`, and whether it falls inside the accent phrase. */
function splitWords(text: string, accent?: string) {
  const at = accent ? text.indexOf(accent) : -1;
  const end = at + (accent?.length ?? 0);
  return Array.from(text.matchAll(/\S+/g), (m) => ({
    word: m[0],
    accent: at >= 0 && m.index >= at && m.index + m[0].length <= end,
  }));
}

/**
 * A heading whose rendered lines slide up out of a mask, 0.06s apart. Lines are the ones the
 * browser actually wraps, not words: a hidden copy of the words, one span each, is measured
 * (grouped by offsetTop) and re-measured by a ResizeObserver whenever its width or wrapping
 * changes (resize, fonts loading, reading text size).
 * Server HTML is the plain text (with the accent phrase, if any). Screen readers get the text
 * once: aria-label on the heading, aria-hidden on the line spans and the measuring copy.
 * Load sequence (`load` set): until the lines are split, the plain text fades up as one block,
 * a CSS animation from first paint like <Reveal load>, so the first screen (often the LCP
 * element) never waits for JS. If the split lands after that fade has begun (a slow phone), the
 * lines are placed already shown ([data-late]) and the fade simply finishes.
 */
export function LineReveal({ as: Tag = "h2", text, accent, className = "", id, delay = 0, load }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  /** Each line as [first word index, last word index + 1]. */
  const [lines, setLines] = useState<[number, number][] | null>(null);
  /** The split came after the load fade had started: don't slide the lines in again. */
  const [late, setLate] = useState(false);
  const revealed = useReveal(ref, { load, enabled: lines !== null });
  const words = splitWords(text, accent);

  useLayoutEffect(() => {
    const measure = measureRef.current;
    if (!measure) return;
    const split = () => {
      const next: [number, number][] = [];
      let top: number | null = null;
      let start = 0;
      Array.from(measure.children as HTMLCollectionOf<HTMLElement>).forEach((span, i) => {
        if (top !== null && Math.abs(span.offsetTop - top) > 1) {
          next.push([start, i]);
          start = i;
        }
        top = span.offsetTop;
      });
      if (measure.children.length) next.push([start, measure.children.length]);
      setLines((prev) => {
        if (!prev && load !== undefined) {
          const fade = ref.current
            ?.getAnimations()
            .find((a) => (a as CSSAnimation).animationName === "reveal-load-up");
          const startMs = (loadDelay(load) + delay) * 1000;
          if (fade && Number(fade.currentTime ?? 0) > startMs) setLate(true);
        }
        return prev && prev.join("|") === next.join("|") ? prev : next;
      });
    };
    const observer = new ResizeObserver(split);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [hydrated, text, load, delay]);

  /** Words from..to, space-separated, accent words in green. */
  const render = (from: number, to: number): ReactNode =>
    words.slice(from, to).map((w, i) => (
      <Fragment key={i}>
        {i > 0 && " "}
        {w.accent ? <span className="text-accent">{w.word}</span> : w.word}
      </Fragment>
    ));

  return (
    <Tag
      ref={ref}
      id={id}
      data-reveal="line"
      data-split={lines ? "" : undefined}
      data-reveal-load={load !== undefined ? "" : undefined}
      data-late={late || undefined}
      data-revealed={revealed || undefined}
      aria-label={lines ? text : undefined}
      className={`relative ${className}`}
      style={revealStyle(delay, load)}
    >
      {lines
        ? lines.map(([from, to], i) => (
            <span key={`${i}-${from}-${to}`} aria-hidden className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
              <span data-line className="block" style={{ "--line-i": i } as CSSProperties}>
                {render(from, to)}
              </span>
            </span>
          ))
        : accent
          ? render(0, words.length)
          : text}
      {hydrated && (
        <span ref={measureRef} aria-hidden className="pointer-events-none invisible absolute inset-x-0 top-0">
          {/* The space sits between the spans, outside the nowrap: it's the line's only break
              point. Inside the span, the copy never wraps and runs off the right edge. */}
          {words.map((w, i) => (
            <Fragment key={i}>
              <span className="whitespace-nowrap">{w.word}</span>{" "}
            </Fragment>
          ))}
        </span>
      )}
    </Tag>
  );
}
