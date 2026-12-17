import type { ReactNode } from "react";
import { CountUpText, RevealGroup, RevealItem } from "../motion";

/**
 * Figma 1 Dec "Outcome stats" (3894:2211): three stats in a row from 834, stacked below. Large
 * numbers (Space Grotesk 48), no cards. The stats reveal one after another, and their numbers
 * count up (<CountUpText>; words such as "Shipped" stay as they are).
 */
export function Outcome({ children }: { children: ReactNode }) {
  return (
    <RevealGroup as="ul" className="grid grid-cols-1 gap-4 tablet:grid-cols-3 tablet:gap-x-3">
      {children}
    </RevealGroup>
  );
}

type Props = {
  value: ReactNode;
  /** Accent green for numbers (default); false for words, e.g. "Shipped" (#E8E8E5). */
  accent?: boolean;
  /** The "my part · …" line (JetBrains Mono 12 #A0A09C), written in full. */
  part?: ReactNode;
  children: ReactNode;
};

/** One stat: the number, what it measures (Instrument Sans 15 #A7A7A3), then "my part". */
export function OutcomeStat({ value, accent = true, part, children }: Props) {
  return (
    <RevealItem as="li" className="flex flex-col gap-1">
      <p className={`font-display text-outcome ${accent ? "text-accent" : "text-text"}`}>
        {typeof value === "string" ? <CountUpText text={value} /> : value}
      </p>
      <div className="font-sans text-small text-copy">{children}</div>
      {part && <p className="font-mono text-meta text-muted">{part}</p>}
    </RevealItem>
  );
}
