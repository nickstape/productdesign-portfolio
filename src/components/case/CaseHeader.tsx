import type { ReactNode } from "react";
import { OVERVIEW_ID } from "@/lib/case-toc";
import { Desktop, Mobile } from "./Breakpoint";
import { MetaRow } from "./MetaRow";
import { Todo } from "./Todo";

type Props = {
  kicker: string;
  title: string;
  /** A phrase inside the title to set in accent green. */
  titleAccent?: string;
  intro: string;
  /** { "phrase in the intro": "https://source" }: each phrase becomes an accent source link. */
  introLinks?: Record<string, string>;
  role: string;
  /** Missing → a visible TODO. */
  timeline?: string;
  platform: string;
  /** Platform text below 834, if it differs. */
  platformMobile?: string;
  outcome: string;
  /** Outcome value in accent green (default). */
  outcomeAccent?: boolean;
};

/**
 * Figma 1 Dec "Title row" (3951:1244): the "Overview" anchor. Kicker (JetBrains Mono 13,
 * #A0A09C), H1 (Space Grotesk 48, #E8E8E5, optional green phrase) 24px below, intro (Instrument
 * Sans 17–19, #A7A7A3, optional green links) 16px below, then the <MetaRow> 24px below.
 * Starts 24px under the header band (y 114 at 1440); below 1194, 24px under the jump bar.
 */
export function CaseHeader({
  kicker,
  title,
  titleAccent,
  intro,
  introLinks = {},
  role,
  timeline,
  platform,
  platformMobile,
  outcome,
  outcomeAccent = true,
}: Props) {
  return (
    <header
      id={OVERVIEW_ID}
      tabIndex={-1}
      className="flex scroll-mt-(--case-scroll-offset) flex-col pt-3 focus:outline-none desktop:pt-[114px]"
    >
      <p className="font-mono text-label text-muted">{kicker}</p>
      <h1 className="mt-3 max-w-[1100px] font-display text-case-title font-normal tracking-[-0.01em] text-text">
        {accent(title, titleAccent)}
      </h1>
      <p className="mt-2 max-w-[1100px] font-sans text-case-intro text-copy">{linkify(intro, introLinks)}</p>

      <div className="mt-3">
        <MetaRow
          role={role}
          timeline={timeline ?? <Todo>timeline</Todo>}
          platform={
            platformMobile ? (
              <>
                <Desktop as="span">{platform}</Desktop>
                <Mobile as="span">{platformMobile}</Mobile>
              </>
            ) : (
              platform
            )
          }
          outcome={outcome}
          outcomeAccent={outcomeAccent}
        />
      </div>
    </header>
  );
}

/** The title with `phrase` (first occurrence) in accent green. */
function accent(title: string, phrase?: string): ReactNode {
  const i = phrase ? title.indexOf(phrase) : -1;
  if (!phrase || i < 0) return title;
  return (
    <>
      {title.slice(0, i)}
      <span className="text-accent">{phrase}</span>
      {title.slice(i + phrase.length)}
    </>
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
