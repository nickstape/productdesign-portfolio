"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { revealDelay } from "@/lib/motion";
import { useReveal } from "../../motion/useReveal";

/** `need`: what they need most (accent). `now`: how they work today (grey). */
type Bar = { value: number; label: ReactNode; tone?: "need" | "now" };

/**
 * Four research bars: label and value, then a 6px accent bar `value`% long. When the list enters,
 * each bar grows from 0 (scaleX, so nothing reflows; 1.2s, easeEditorial, 0.08s apart). Full
 * length without JS and under reduced motion (globals.css, "Sóróya").
 */
export function ResearchBars({ bars, note }: { bars: Bar[]; note?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const revealed = useReveal(ref);
  return (
    <div className="flex flex-col gap-3">
      <ul ref={ref} data-bars data-revealed={revealed || undefined} className="flex flex-col gap-3">
        {bars.map((b, i) => (
          <li key={i} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-sans text-small text-copy">{b.label}</span>
              <span className="font-mono text-meta text-text tabular-nums">{b.value}%</span>
            </div>
            <div aria-hidden="true" className="h-[6px] overflow-hidden rounded-full bg-surface">
              <div
                data-bar
                style={
                  {
                    width: `${b.value}%`,
                    "--bar-delay": `${revealDelay(i)}s`,
                  } as CSSProperties
                }
                className={`h-full origin-left rounded-full ${b.tone === "now" ? "bg-copy" : "bg-accent"}`}
              />
            </div>
          </li>
        ))}
      </ul>
      {note && <p className="font-mono text-meta text-muted">{note}</p>}
    </div>
  );
}
