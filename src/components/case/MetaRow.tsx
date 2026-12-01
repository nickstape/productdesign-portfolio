import type { ReactNode } from "react";

type Props = {
  role: ReactNode;
  timeline: ReactNode;
  platform: ReactNode;
  outcome: ReactNode;
  /** Outcome value in accent green (default). false: the text colour like the others. */
  outcomeAccent?: boolean;
};

/**
 * Figma 1 Dec "Summary card" (3951:1249): .role / .timeline / .platform / .outcome in one
 * #141414 panel, 12px radius, 1px line border. ≥ 834: four equal cells with 1px dividers, label
 * above value. Below: stacked rows, label left. Labels JetBrains Mono 12 #A7A7A3; values
 * Instrument Sans 16, #E8E8E5 or accent.
 */
export function MetaRow({ role, timeline, platform, outcome, outcomeAccent = true }: Props) {
  const cells = [
    { label: "role", value: role },
    { label: "timeline", value: timeline },
    { label: "platform", value: platform },
    { label: "outcome", value: outcome, accent: outcomeAccent },
  ];

  return (
    <dl className="flex flex-col divide-y divide-line rounded-panel border border-line bg-surface tablet:grid tablet:grid-cols-4 tablet:divide-x tablet:divide-y-0">
      {cells.map((c) => (
        <div key={c.label} className="grid grid-cols-[96px_1fr] items-baseline px-2 py-[14px] tablet:flex tablet:flex-col tablet:gap-1 tablet:p-[20px]">
          <dt className="font-mono text-meta text-copy">.{c.label}</dt>
          <dd className={`font-sans text-ui ${c.accent ? "text-accent" : "text-text"}`}>{c.value}</dd>
        </div>
      ))}
    </dl>
  );
}
