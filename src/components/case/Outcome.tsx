import type { ReactNode } from "react";
import { CountUpText, RevealGroup, RevealItem } from "../motion";

/**
 * Figma 1 Dec "Outcome stats" (3894:2211): the stats in one row from 834 (equal columns, however
 * many there are, so two stats leave no empty third column), stacked below. Large numbers (Space
 * Grotesk 48), no cards. The stats reveal one after another, and their numbers count up
 * (<CountUpText>; words such as "Shipped" stay as they are).
 */
export function Outcome({ children }: { children: ReactNode }) {
  return (
    <RevealGroup as="ul" className="grid grid-cols-1 gap-4 tablet:auto-cols-fr tablet:grid-flow-col tablet:gap-x-3">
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
  /** Where the figure comes from: one mono ".source …" line, each source an accent link (new tab). */
  sources?: { label: string; href: string }[];
  children: ReactNode;
};

/** One stat: the number, what it measures (Instrument Sans 15 #A7A7A3), "my part", then its source. */
export function OutcomeStat({ value, accent = true, part, sources, children }: Props) {
  return (
    <RevealItem as="li" className="flex flex-col gap-1">
      <p className={`font-display text-outcome ${accent ? "text-accent" : "text-text"}`}>
        {typeof value === "string" ? <CountUpText text={value} /> : value}
      </p>
      <div className="font-sans text-small text-copy">{children}</div>
      {part && <p className="font-mono text-meta text-muted">{part}</p>}
      {sources && sources.length > 0 && (
        <p className="font-mono text-meta text-muted">
          .source{" "}
          {sources.map((s, i) => (
            <span key={s.href}>
              {i > 0 && " · "}
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline underline-offset-4 hover:no-underline"
              >
                {s.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </span>
          ))}
        </p>
      )}
    </RevealItem>
  );
}
