"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { revealStyle, useReveal } from "./useReveal";

type Props = {
  /** h1 and h2 only. */
  as?: "h1" | "h2";
  /** The heading text: plain text, no markup. */
  text: string;
  className?: string;
  id?: string;
  delay?: number;
  /** Load-sequence step (the h1 is step 1). */
  load?: number;
};

const noop = () => () => {};

/**
 * A heading whose rendered lines slide up out of a mask, 0.06s apart. Lines are the ones the
 * browser actually wraps, not words: a hidden copy of the words, one span each, is measured
 * (grouped by offsetTop) and re-measured by a ResizeObserver whenever its width or wrapping
 * changes (resize, fonts loading, reading text size).
 * Server HTML is the plain text. Screen readers get the text once: aria-label on the heading,
 * aria-hidden on the line spans and the measuring copy.
 */
export function LineReveal({ as: Tag = "h2", text, className = "", id, delay = 0, load }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [lines, setLines] = useState<string[] | null>(null);
  const revealed = useReveal(ref, { load, enabled: lines !== null });
  const words = text.split(/\s+/).filter(Boolean);

  useLayoutEffect(() => {
    const measure = measureRef.current;
    if (!measure) return;
    const split = () => {
      const next: string[] = [];
      let top: number | null = null;
      let current: string[] = [];
      for (const span of Array.from(measure.children) as HTMLElement[]) {
        if (top !== null && Math.abs(span.offsetTop - top) > 1) {
          next.push(current.join(" "));
          current = [];
        }
        top = span.offsetTop;
        current.push(span.dataset.word ?? "");
      }
      if (current.length) next.push(current.join(" "));
      setLines((prev) => (prev && prev.join("\n") === next.join("\n") ? prev : next));
    };
    const observer = new ResizeObserver(split);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [hydrated, text]);

  return (
    <Tag
      ref={ref}
      id={id}
      data-reveal="line"
      data-split={lines ? "" : undefined}
      data-revealed={revealed || undefined}
      aria-label={lines ? text : undefined}
      className={`relative ${className}`}
      style={revealStyle(delay, load)}
    >
      {lines
        ? lines.map((line, i) => (
            <span
              key={`${i}-${line}`}
              aria-hidden
              className="-mb-[0.12em] block overflow-hidden pb-[0.12em]"
            >
              <span data-line className="block" style={{ "--line-i": i } as CSSProperties}>
                {line}
              </span>
            </span>
          ))
        : text}
      {hydrated && (
        <span ref={measureRef} aria-hidden className="pointer-events-none invisible absolute inset-x-0 top-0">
          {words.map((word, i) => (
            <span key={i} data-word={word} className="whitespace-nowrap">
              {word}{" "}
            </span>
          ))}
        </span>
      )}
    </Tag>
  );
}
