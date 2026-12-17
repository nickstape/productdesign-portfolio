import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "../../motion";

type Row = { gap: ReactNode; response: ReactNode };

/**
 * Findings as gap → response rows: plain text, no cards. From 834 the gap and the response sit
 * side by side with a green arrow between (short paired items); below, stacked, the response
 * after a green "→".
 */
export function FindingRows({ rows }: { rows: Row[] }) {
  return (
    <RevealGroup as="ul" className="flex flex-col gap-4">
      {rows.map((r, i) => (
        <RevealItem
          as="li"
          key={i}
          className="flex flex-col gap-1 tablet:grid tablet:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] tablet:items-baseline tablet:gap-3"
        >
          <p className="font-sans text-case-body text-text">{r.gap}</p>
          <span aria-hidden="true" className="font-mono text-label text-accent">
            →
          </span>
          <p className="font-sans text-case-body text-copy">
            <span className="sr-only">Response: </span>
            {r.response}
          </p>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
