import type { ReactNode } from "react";
import { CountUpText, Reveal, RevealGroup, RevealItem } from "../motion";
import { SectionLabel } from "../SectionLabel";

/**
 * Summary blocks (always visible, above <Detail>). Figma 1 Dec "Challenge · Solution · Result"
 * (3951:1263) and "Key decision" (3951:1279).
 * An `id` + `nav` on <SummaryCards> or <KeyDecision> makes it a summary item in the sidebar and the
 * jump sheet (read by getToc).
 * Motion: the cards reveal one after another (<RevealGroup>), the key decision as one block, and
 * <Metric> numbers count up.
 */

type Anchor = { id?: string; nav?: string };

/** Three cards in a row from 834 (20px apart), stacked below. */
export function SummaryCards({ id, children }: Anchor & { children: ReactNode }) {
  return (
    <RevealGroup id={id} tabIndex={id ? -1 : undefined} className="grid scroll-mt-(--case-scroll-offset) gap-2 focus:outline-none tablet:grid-cols-3 tablet:gap-3">
      {children}
    </RevealGroup>
  );
}

/** ".the challenge" / ".the solution": label, then the paragraph. */
export function SummaryCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <RevealItem className="flex flex-col gap-1.5 rounded-card bg-surface p-3">
      <SectionLabel className="text-meta!">{label}</SectionLabel>
      <div className="font-sans text-case-body text-copy">{children}</div>
    </RevealItem>
  );
}

/** ".headline result" on the green-tinted surface: Space Grotesk 26 accent headline, then <Metric>s. */
export function ResultCard({ label = "headline result", title, children }: { label?: string; title: ReactNode; children?: ReactNode }) {
  return (
    <RevealItem className="flex flex-col gap-1.5 rounded-card bg-surface-green p-3">
      <SectionLabel className="text-meta!">{label}</SectionLabel>
      <p className="font-display text-result-title text-accent">{title}</p>
      {children && <dl className="mt-0.5 flex flex-col gap-1.5">{children}</dl>}
    </RevealItem>
  );
}

/** "7 → 1  role workspaces on one design system": Space Grotesk 20 #E8E8E5, then 14 #A7A7A3. The value's numbers count up. */
export function Metric({ value, children }: { value: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 tablet:flex-row tablet:items-baseline tablet:gap-1.5">
      <dt className="shrink-0 font-display text-case-subhead text-text">
        <CountUpText text={value} />
      </dt>
      <dd className="font-sans text-fine text-copy">{children}</dd>
    </div>
  );
}

/** One surface strip: ".key decision" in accent mono, then the decision. Stacked below 834. */
export function KeyDecision({ id, label = "key decision", children }: Anchor & { label?: string; children: ReactNode }) {
  return (
    <Reveal
      id={id}
      tabIndex={id ? -1 : undefined}
      className="flex scroll-mt-(--case-scroll-offset) flex-col gap-1 rounded-card bg-surface px-3 py-2 focus:outline-none tablet:flex-row tablet:items-baseline tablet:gap-2"
    >
      <SectionLabel className="shrink-0 text-meta! text-accent!">{label}</SectionLabel>
      <div className="font-sans text-case-body text-text">{children}</div>
    </Reveal>
  );
}
