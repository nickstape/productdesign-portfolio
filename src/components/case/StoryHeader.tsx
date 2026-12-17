import { LineReveal, Reveal } from "../motion";

type Props = { kicker: string; title: string; titleAccent?: string; intro?: string };

/**
 * The header of a story page (/work/[slug]/story): kicker, H1 and optional intro, set like
 * <CaseHeader> (same sizes, gaps and load sequence: kicker 0, H1 lines 1, intro 2), without the
 * facts row. Not the "Overview" anchor: on the story page Overview links back to the short page.
 */
export function StoryHeader({ kicker, title, titleAccent, intro }: Props) {
  return (
    <header className="flex flex-col pt-3 desktop:pt-[114px]">
      <Reveal as="p" load={0} className="font-mono text-label text-muted">
        {kicker}
      </Reveal>
      <LineReveal
        as="h1"
        load={1}
        text={title}
        accent={titleAccent}
        className="mt-3 max-w-measure-heading font-display text-case-title font-normal tracking-[-0.01em] text-text"
      />
      {intro && (
        <Reveal as="p" load={2} className="mt-2 max-w-measure-lede font-sans text-case-intro text-copy">
          {intro}
        </Reveal>
      )}
    </header>
  );
}
