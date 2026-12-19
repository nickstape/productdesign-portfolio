import type { ReactNode } from "react";
import { OVERVIEW_ID } from "@/lib/case-toc";
import { LineReveal, Reveal } from "../motion";
import { MetaRow, type MetaCell } from "./MetaRow";

type Props = {
  kicker: string;
  title: string;
  /** A phrase inside the title to set in accent green. */
  titleAccent?: string;
  intro: string;
  /** { "phrase in the intro": "https://source" }: each phrase becomes an accent source link. */
  introLinks?: Record<string, string>;
  /** The meta row's cells (see <MetaRow>). */
  meta: MetaCell[];
};

/**
 * Figma 1 Dec "Title row" (3951:1244): the "Overview" anchor. Kicker (JetBrains Mono 13,
 * #A0A09C), H1 (Space Grotesk 48, #E8E8E5, optional green phrase) 24px below, intro (Instrument
 * Sans 17–19, #A7A7A3, optional green links) 16px below, then the <MetaRow> 24px below.
 * Below 834: kicker → H1 12, H1 → intro 20.
 * Starts 24px under the header band (y 114 at 1440); below 1194, 24px under the jump bar.
 * Load sequence: kicker (step 0), H1 lines (1), intro (2), the meta row's cells (3, staggered);
 * the hero is step 4 (<Hero>).
 */
export function CaseHeader({ kicker, title, titleAccent, intro, introLinks = {}, meta }: Props) {
  return (
    <header
      id={OVERVIEW_ID}
      tabIndex={-1}
      className="flex scroll-mt-(--case-scroll-offset) flex-col pt-3 focus:outline-none desktop:pt-[114px]"
    >
      <Reveal as="p" load={0} className="font-mono text-label text-muted">
        {kicker}
      </Reveal>
      <LineReveal
        as="h1"
        load={1}
        text={title}
        accent={titleAccent}
        className="mt-1.5 tablet:mt-3 font-display text-case-title font-normal tracking-[-0.01em] text-text"
      />
      <Reveal as="p" load={2} className="mt-[20px] font-sans text-case-intro text-copy tablet:mt-2">
        {linkify(intro, introLinks)}
      </Reveal>

      <div className="mt-3">
        <MetaRow cells={meta} load={3} />
      </div>
    </header>
  );
}

/** Wraps the first occurrence of each phrase in an external source link (accent, new tab). */
function linkify(text: string, links: Record<string, string>): ReactNode[] {
  let parts: ReactNode[] = [text];
  for (const [phrase, href] of Object.entries(links)) {
    parts = parts.flatMap<ReactNode>((part) => {
      if (typeof part !== "string") return [part];
      const i = part.indexOf(phrase);
      if (i < 0) return [part];
      return [
        part.slice(0, i),
        <a
          key={phrase}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline underline-offset-4 hover:no-underline"
        >
          {phrase}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>,
        part.slice(i + phrase.length),
      ];
    });
  }
  return parts;
}
