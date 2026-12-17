import { Reveal } from "../../motion";

type Props = {
  /** Anchor (not in the sidebar). */
  id?: string;
  /** Lowercase, no dot: "a voice from the community". */
  label: string;
  /** The quote, with its quote marks as written in the copy. */
  children: string;
  /** Who said it, then their role: "Ima Tchitanga · multidisciplinary visual artist, Tanzania". */
  name: string;
  role?: string;
};

/**
 * A pull quote between sections, set like the rest of the page: no background, border or radius,
 * on the content column's left edge, with a section's spacing (72 / 96 / 120 above). Mono 12 label
 * in accent green, the quote in Space Grotesk 34 / 1.3 (26 / 1.25 below 834) in the text colour,
 * the attribution in body grey.
 */
export function PullQuote({ id, label, name, role, children }: Props) {
  return (
    <figure id={id} className="mt-9 scroll-mt-(--case-scroll-offset) tablet:mt-12 desktop:mt-15">
      <Reveal className="flex flex-col gap-2">
        <p className="font-mono text-meta text-accent">.{label}</p>
        <blockquote className="max-w-measure-heading font-display text-pull-quote leading-[1.25] font-normal text-text tablet:leading-[1.3]">
          <p>{children}</p>
        </blockquote>
        <figcaption className="font-sans text-case-body text-copy">
          {name}
          {role && <> · {role}</>}
        </figcaption>
      </Reveal>
    </figure>
  );
}
