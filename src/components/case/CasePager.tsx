import Link from "next/link";

type Props = {
  /** The next case study. Leave out `href` while it isn't live: the card stays, not clickable. */
  next: { href?: string; title: string; kind: string };
};

const CARD = "flex min-h-[171px] flex-col gap-1 rounded-card bg-surface p-[28px]";
const LABEL = "font-mono text-label text-accent";
const TITLE = "font-display text-pager-title text-text";

/**
 * Figma 1 Dec "Case study pager" (3951:1586): two surface cards side by side from 834 (16px
 * apart), stacked below with "next" first. Green mono label, Space Grotesk 24 title; the whole
 * card is the link. Left: back to all work (Home). Right: the next case study.
 * (Figma sets the "next" card's text flush right; the site keeps text left-aligned.)
 */
export function CasePager({ next }: Props) {
  const nextBody = (
    <>
      <span className={LABEL}>
        next · {next.kind}
        {next.href ? <span aria-hidden="true"> →</span> : " · coming soon"}
      </span>
      <span className={TITLE}>{next.title}</span>
    </>
  );

  return (
    <nav aria-label="More case studies" className="grid gap-2 tablet:grid-cols-2">
      <Link href="/" className={`group ${CARD} transition-colors hover:bg-surface-raised`}>
        <span className={LABEL}>
          <span aria-hidden="true">← </span>all work
        </span>
        <span className={TITLE}>Back to all case studies</span>
      </Link>
      {next.href ? (
        <Link href={next.href} className={`order-first tablet:order-none ${CARD} transition-colors hover:bg-surface-raised`}>
          {nextBody}
        </Link>
      ) : (
        <div aria-disabled="true" className={`order-first cursor-default tablet:order-none ${CARD}`}>
          {nextBody}
        </div>
      )}
    </nav>
  );
}
