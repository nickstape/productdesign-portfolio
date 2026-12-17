import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "../motion";

export type MetaCell = {
  /** Lowercase, no dot: "role" renders ".role". */
  label: string;
  value: ReactNode;
  /** Value in accent green (e.g. NDD's .outcome). */
  accent?: boolean;
};

/**
 * Figma 1 Dec "Summary card" (3951:1249): four facts (.role / .timeline / .platform / .outcome on
 * NDD; .role / .team / .timeline / .client on H2OPE) in one #141414 panel, 12px radius, 1px line
 * border. ≥ 834: equal cells with 1px dividers, label above value. Below: stacked rows, label
 * left. Labels JetBrains Mono 12 #A7A7A3; values Instrument Sans 16, #E8E8E5 or accent.
 * The cells reveal one after another (<RevealGroup>): load step `load` on the first screen.
 */
export function MetaRow({ cells, load }: { cells: MetaCell[]; load?: number }) {
  return (
    <RevealGroup
      as="dl"
      load={load}
      style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}
      className="flex flex-col divide-y divide-line rounded-panel border border-line bg-surface tablet:grid tablet:divide-x tablet:divide-y-0"
    >
      {cells.map((c) => (
        <RevealItem key={c.label} className="grid grid-cols-[96px_1fr] items-baseline px-2 py-[14px] tablet:flex tablet:flex-col tablet:gap-1 tablet:p-[20px]">
          <dt className="font-mono text-meta text-copy">.{c.label}</dt>
          <dd className={`font-sans text-ui ${c.accent ? "text-accent" : "text-text"}`}>{c.value}</dd>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
