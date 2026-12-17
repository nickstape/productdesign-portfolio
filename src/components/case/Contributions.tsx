import type { ReactNode } from "react";
import { Reveal, RevealGroup, RevealItem } from "../motion";
import { SectionLabel } from "../SectionLabel";
import { BODY_DELAY } from "./Media";

type Person = {
  /** One avatar ("MF") or a row of small overlapping ones (["A", "L", "N", "T", "U"]). */
  initials: string | string[];
  name: string;
  role: string;
  /** The author: a green avatar. */
  me?: boolean;
};

type Props = {
  team: Person[];
  /** Method pills under ".methods". */
  methods: string[];
  /** <Contribution>s, the left column. */
  children: ReactNode;
};

/**
 * Figma 1 Dec H2OPE "Overview of my contributions" (3957:2327): ".my contributions" on the left
 * (697 of 1098), ".team" and ".methods" on the right (337), 64px apart. Stacked below 834.
 * Motion: each label reveals, then its list one item after another (<RevealGroup>).
 */
export function Contributions({ team, methods, children }: Props) {
  return (
    <div className="case-grid gap-y-5">
      <section aria-label="My contributions" className="col-span-full flex flex-col gap-3 tablet:col-span-5 desktop:col-span-8">
        <Reveal>
          {/* h2: the contribution titles under it are h3s (heading order). */}
          <SectionLabel as="h2">my contributions</SectionLabel>
        </Reveal>
        <RevealGroup as="ul" delay={BODY_DELAY} className="flex flex-col gap-3">
          {children}
        </RevealGroup>
      </section>

      <div className="col-span-full flex flex-col gap-3 tablet:col-span-3 desktop:col-span-4">
        <section aria-label="Team" className="flex flex-col gap-1.5">
          <Reveal>
            <SectionLabel>team</SectionLabel>
          </Reveal>
          <RevealGroup as="ul" delay={BODY_DELAY} className="flex flex-col gap-1.5">
            {team.map((p) => (
              <RevealItem as="li" key={p.name} className="flex items-center gap-1.5">
                <Avatars initials={p.initials} me={p.me} />
                <div className="flex flex-col">
                  <span className="font-sans text-fine text-text">{p.name}</span>
                  <span className="font-sans text-note text-copy">{p.role}</span>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </section>

        <section aria-label="Methods" className="flex flex-col gap-1">
          <Reveal>
            <SectionLabel>methods</SectionLabel>
          </Reveal>
          <RevealGroup as="ul" delay={BODY_DELAY} className="flex flex-wrap gap-1">
            {methods.map((m) => (
              <RevealItem as="li" key={m} className="rounded-full border border-line bg-surface px-2 py-1 font-sans text-fine text-text">
                {m}
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      </div>
    </div>
  );
}

/** One contribution: Instrument Sans 18 #E8E8E5 title, then Instrument Sans 16 #A7A7A3. */
export function Contribution({ title, children }: { title: string; children: ReactNode }) {
  return (
    <RevealItem as="li" className="flex flex-col gap-0.5">
      <h3 className="font-sans text-screen-title font-medium text-text">{title}</h3>
      <p className="font-sans text-ui text-copy">{children}</p>
    </RevealItem>
  );
}

/** 28px initial avatars: green for the author; a row overlaps by 8px. Decorative (the name follows). */
function Avatars({ initials, me }: { initials: string | string[]; me?: boolean }) {
  const list = Array.isArray(initials) ? initials : [initials];
  return (
    <span aria-hidden="true" className="flex shrink-0">
      {list.map((i, n) => (
        <span
          key={i + n}
          className={`flex size-[28px] items-center justify-center rounded-full font-mono text-[10px] font-medium ring-2 ring-bg ${
            n > 0 ? "-ml-1" : ""
          } ${me ? "bg-accent text-bg" : "bg-surface-raised text-text"}`}
        >
          {i}
        </span>
      ))}
    </span>
  );
}
