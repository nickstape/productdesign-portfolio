import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "../motion";
import { StatNumber } from "./CountScope";

/**
 * Figma 1 Dec H2OPE cards ("Insight", "Card", "Survey stat", "Stat"…): #141414, 16px corners,
 * 24px padding. Grids of 2, 3 or 4 from 834 (4 → 2 at 834, 4 from 1194), stacked below.
 * Card grids and <KeyList> reveal one item after another (<RevealGroup>); a single card or a
 * callout reveals with the section's body text (<Section>).
 */
const COLS = {
  2: "tablet:grid-cols-2",
  3: "tablet:grid-cols-3",
  4: "tablet:grid-cols-2 desktop:grid-cols-4",
} as const;

const CARD = "flex flex-col rounded-card p-3";

export function InfoCards({ cols = 2, children }: { cols?: 2 | 3 | 4; children: ReactNode }) {
  return (
    <RevealGroup as="ul" className={`grid gap-2 tablet:gap-3 ${COLS[cols]}`}>
      {children}
    </RevealGroup>
  );
}

type InfoCardProps = {
  /** Mono label, written as it shows (e.g. "What we saw", "week 1"). */
  label?: string;
  /** Green label. */
  accent?: boolean;
  /** Green-tinted card and green label ("What we decided", "What the client said"). */
  tint?: boolean;
  /** Instrument Sans 18 #E8E8E5. */
  title?: ReactNode;
  /** A green mono line at the bottom, e.g. the channels on an audience card. */
  footer?: ReactNode;
  /** Instrument Sans 16 #A7A7A3. */
  children?: ReactNode;
  /** Render as a <div> instead of an <li> (a card on its own, outside <InfoCards>). */
  single?: boolean;
};

/** One card: optional mono label, title, text and a green footer line. */
export function InfoCard({ label, accent, tint, title, footer, children, single }: InfoCardProps) {
  const className = `${CARD} gap-1 ${tint ? "bg-surface-green" : "bg-surface"}`;
  const body = (
    <>
      {label && <p className={`font-mono text-meta ${accent || tint ? "text-accent" : "text-muted"}`}>{label}</p>}
      {title && <h3 className="font-sans text-screen-title font-medium text-text">{title}</h3>}
      {children && <div className="font-sans text-ui text-copy">{children}</div>}
      {footer && <p className="mt-0.5 font-mono text-meta text-accent">{footer}</p>}
    </>
  );
  return single ? (
    <div className={className}>{body}</div>
  ) : (
    <RevealItem as="li" className={className}>
      {body}
    </RevealItem>
  );
}

/**
 * Big green numbers in cards: Space Grotesk 48 ("lg") or 36 ("md"), then the caption. In the
 * outcome section the numbers count up (<StatNumber>); elsewhere they're plain.
 */
export function StatCards({ cols = 3, children }: { cols?: 3 | 4; children: ReactNode }) {
  return (
    <RevealGroup as="ul" className={`grid gap-2 tablet:gap-3 ${cols === 4 ? "tablet:grid-cols-2 desktop:grid-cols-4" : "tablet:grid-cols-3"}`}>
      {children}
    </RevealGroup>
  );
}

export function StatCard({ value, size = "lg", children }: { value: string; size?: "lg" | "md"; children: ReactNode }) {
  return (
    <RevealItem as="li" className={`${CARD} gap-1 bg-surface`}>
      <p className={`font-display text-accent ${size === "lg" ? "text-outcome" : "text-stat-md"}`}>
        <StatNumber value={value} />
      </p>
      <p className="font-sans text-fine text-copy">{children}</p>
    </RevealItem>
  );
}

/**
 * A green-tinted callout. Default: label beside the text from 834 ("The gap"), Instrument Sans 16
 * #E8E8E5. size "lg": label above, Space Grotesk 22 (".the brief"); "xl": Space Grotesk 26
 * (".reframed how might we").
 */
export function Callout({ label, size, children }: { label: string; size?: "lg" | "xl"; children: ReactNode }) {
  if (!size) {
    return (
      <div className="flex flex-col gap-1 rounded-card bg-surface-green p-3 tablet:flex-row tablet:items-center tablet:gap-3">
        <p className="shrink-0 font-mono text-meta text-accent">{label}</p>
        <div className="font-sans text-ui text-text">{children}</div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1.5 rounded-card bg-surface-green p-3 tablet:px-4">
      <p className="font-mono text-meta text-accent">{label}</p>
      <div className={`font-display text-text ${size === "xl" ? "text-result-title" : "text-callout"}`}>{children}</div>
    </div>
  );
}

/**
 * The how-might-we reframe (Figma 1 Dec H2OPE "HMW reframe"): the initial question struck
 * through (Instrument Sans 18 #A0A09C), then the reframed one in a green <Callout size="xl">.
 */
export function HowMightWe({ initial, reframed }: { initial: ReactNode; reframed: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <p className="font-mono text-meta text-muted">.initial how might we</p>
        <p className="font-sans text-screen-title text-muted">
          <s>{initial}</s>
        </p>
      </div>
      <Callout label=".reframed how might we" size="xl">
        {reframed}
      </Callout>
    </div>
  );
}

/** A mono sub-label inside a section, written as it shows ("64 responses, in four numbers"). */
export function SubLabel({ children }: { children: ReactNode }) {
  return <p className="mt-1 font-mono text-label text-muted">{children}</p>;
}

/** Two-column list: title left (300px from 834), text right. Stacked below 834. */
export function KeyList({ children }: { children: ReactNode }) {
  return (
    <RevealGroup as="dl" className="flex flex-col">
      {children}
    </RevealGroup>
  );
}

export function KeyItem({ title, children }: { title: string; children: ReactNode }) {
  return (
    <RevealItem className="grid gap-0.5 py-2 tablet:case-grid tablet:py-2">
      <dt className="font-sans text-ui font-medium text-text tablet:col-span-3 desktop:col-span-4">{title}</dt>
      <dd className="font-sans text-ui text-copy tablet:col-span-5 desktop:col-span-8">{children}</dd>
    </RevealItem>
  );
}
