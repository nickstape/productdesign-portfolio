import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "../motion";

/** Figma 1 Dec "Decisions" (3810:2230): three cards in a row from 834 (16px apart), stacked below. Revealed one after another. */
export function Decisions({ children }: { children: ReactNode }) {
  return (
    <RevealGroup as="ul" className="grid gap-2 tablet:grid-cols-3 tablet:gap-3">
      {children}
    </RevealGroup>
  );
}

/**
 * One decision: title (Instrument Sans 17 #E8E8E5), what it did (15 #A7A7A3), and its cost
 * (JetBrains Mono 12 #A0A09C). `cost` is the full line, e.g. "Cost: …".
 */
export function Decision({ title, cost, children }: { title: string; cost: string; children: ReactNode }) {
  return (
    <RevealItem as="li" className="flex flex-col gap-1 rounded-card bg-surface p-3">
      <h3 className="font-sans text-case-body font-medium text-text">{title}</h3>
      <p className="font-sans text-small text-copy">{children}</p>
      <p className="mt-0.5 font-mono text-meta text-muted">{cost}</p>
    </RevealItem>
  );
}
