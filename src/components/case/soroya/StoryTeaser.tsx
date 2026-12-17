import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "../../motion";
import { SectionLabel } from "../../SectionLabel";
import { PILL } from "./shared";

type Props = {
  /** The story's first section label, lowercase, no dot ("context"). */
  label: string;
  /** Its headline ("Where the idea came from"). */
  title: string;
  /** "/work/soroya/story". */
  href: string;
  /** "Read the story behind it ↓". */
  cta: string;
  /** Beside the button, mono muted ("Context, research, … and the outcome"). */
  note?: string;
  /** The section's opening paragraph(s). */
  children: ReactNode;
};

/**
 * The short page's last block: the start of the story's first section at 50% opacity, fading to
 * black, then the pill to /story. The preview is aria-hidden (the story page has the real text);
 * the link carries the meaning.
 */
export function StoryTeaser({ label, title, href, cta, note, children }: Props) {
  return (
    <div className="flex flex-col">
      <div
        aria-hidden="true"
        className="flex max-h-[260px] flex-col overflow-hidden opacity-50 [mask-image:linear-gradient(to_bottom,black_25%,transparent)]"
      >
        <SectionLabel>{label}</SectionLabel>
        <p className="mt-[20px] max-w-measure-heading font-display text-case-headline text-text">{title}</p>
        <div className="mt-2 flex max-w-measure-body flex-col gap-2 font-sans text-case-body text-copy">{children}</div>
      </div>
      <Reveal className="relative -mt-3 flex flex-col items-start gap-2 tablet:flex-row tablet:items-center tablet:gap-3">
        <Link href={href} className={PILL}>
          {cta}
        </Link>
        {note && <p className="font-mono text-meta text-muted">{note}</p>}
      </Reveal>
    </div>
  );
}
