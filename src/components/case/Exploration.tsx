import type { ReactNode } from "react";
import { Reveal } from "../motion";
import { spaceMedia } from "./blocks";

type Props = {
  /** Shown as the sub-heading, e.g. "Exploration 1 · The design system came first". */
  title: string;
  /** Optional anchor id. */
  id?: string;
  children: ReactNode;
};

/**
 * Figma 1 Dec "Exploration n" (3858:2239 …): an Instrument Sans 20 #E8E8E5 sub-heading, then its
 * children 16px apart (32 above a figure): usually <Notes> and a <Figure> or <BeforeAfter>. 64px between explorations
 * (40 below 834).
 * Motion, like a section: the sub-heading reveals first, <Notes> BODY_DELAY after, the figure
 * FIGURE_DELAY after.
 */
export function Exploration({ title, id, children }: Props) {
  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      className="mt-3 flex scroll-mt-(--case-scroll-offset) flex-col gap-2 first:mt-0 focus:outline-none tablet:mt-6"
    >
      <Reveal as="h3" className="font-sans text-case-subhead font-medium text-text">
        {title}
      </Reveal>
      {spaceMedia(children)}
    </section>
  );
}
