import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "../motion";

/**
 * Figma 1 Dec "Steps" (3951:1289): one row of equal #141414 cards ≥ 1194, three per row
 * 834–1193, stacked below. 16px apart. The steps reveal one after another (<RevealGroup>).
 */
export function ProcessSteps({ children }: { children: ReactNode }) {
  return (
    <RevealGroup as="ol" className="grid gap-2 tablet:grid-cols-3 tablet:gap-3 desktop:grid-cols-5">
      {children}
    </RevealGroup>
  );
}

type StepProps = {
  n: number;
  title: string;
  children: ReactNode;
};

/** One step: green mono number, Instrument Sans 15 title (#E8E8E5), 13 description (#A7A7A3). */
export function Step({ n, title, children }: StepProps) {
  return (
    <RevealItem as="li" className="flex flex-col gap-0.5 rounded-card bg-surface p-3">
      <span className="font-mono text-meta text-accent">{String(n).padStart(2, "0")}</span>
      <p className="mt-0.5 font-sans text-header font-semibold text-text">{title}</p>
      <p className="font-sans text-note text-copy">{children}</p>
    </RevealItem>
  );
}
