import type { ReactNode } from "react";
import { CountUp, RevealGroup, RevealItem } from "../../motion";

type Num = {
  /** A number that counts up (60 → "60%" with suffix). */
  count?: number;
  /** Or the value as text, not counted ("<10%"). */
  text?: string;
  prefix?: string;
  suffix?: string;
  accent?: boolean;
  /** Under the caption, mono muted ("Source: BCG"). */
  source?: string;
  children: ReactNode;
};

/**
 * Two big numbers side by side (both short, so they stay side by side on mobile too, except
 * below 390, where the captions would get narrower than 160px and they stack), Space
 * Grotesk 48, each with its caption. Plain, no cards. `count` counts up; `text` stays as written.
 */
export function BigNumbers({ items }: { items: Num[] }) {
  return (
    <RevealGroup as="ul" className="grid grid-cols-2 gap-3 max-[24.375rem]:grid-cols-1">
      {items.map((n, i) => (
        <RevealItem as="li" key={i} className="flex flex-col gap-1">
          <p className={`font-display text-outcome tabular-nums ${n.accent ? "text-accent" : "text-text"}`}>
            {n.count !== undefined ? <CountUp value={n.count} prefix={n.prefix} suffix={n.suffix} /> : n.text}
          </p>
          <p className="font-sans text-small text-copy">{n.children}</p>
          {n.source && <p className="font-mono text-meta text-muted">{n.source}</p>}
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
