import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "../motion";
import { BODY_DELAY } from "./Media";
import { SectionLabel } from "../SectionLabel";

/** A row of note cards (Figma 1 Dec explorations): 2 or 3 equal columns from 834, stacked below. Revealed one after another, after the exploration's sub-heading. */
export function Notes({ children }: { children: ReactNode }) {
  return (
    <RevealGroup as="dl" delay={BODY_DELAY} className="grid gap-2 tablet:auto-cols-fr tablet:grid-flow-col tablet:gap-3">
      {children}
    </RevealGroup>
  );
}

type NoteProps = {
  /** Lowercase, no dot: "what I did" renders ".what I did". */
  label: string;
  /** Green label (".result", ".trade-off"). */
  accent?: boolean;
  /** Green-tinted card as well (".trade-off"). */
  tint?: boolean;
  children: ReactNode;
};

/** One note: mono label, then the text (Instrument Sans 16 #E8E8E5). */
export function Note({ label, accent = false, tint = false, children }: NoteProps) {
  return (
    <RevealItem className={`flex flex-col gap-1 rounded-card p-3 ${tint ? "bg-surface-green" : "bg-surface"}`}>
      <dt>
        <SectionLabel as="span" className={`text-meta! ${accent || tint ? "text-accent!" : ""}`}>
          {label}
        </SectionLabel>
      </dt>
      <dd className="font-sans text-ui text-text">{children}</dd>
    </RevealItem>
  );
}
