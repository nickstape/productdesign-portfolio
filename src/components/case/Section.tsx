import type { ReactNode } from "react";
import { SectionLabel } from "../SectionLabel";

type Props = {
  id: string;
  /** Lowercase, no dot: "design process" renders ".design process". */
  label: string;
  title?: ReactNode;
  /** Sidebar / jump sheet text (read from the MDX source); defaults to the label. */
  nav?: string;
  /** The larger .tldr headline (47px). */
  lead?: boolean;
  children?: ReactNode;
};

/**
 * A detail section (inside <Detail>), Figma 1 Dec "04 design process" etc.: mono label, the
 * Space Grotesk 28 headline 20px below it (40 inside <Detail headlines="lg">), then the body. 96px between sections (none above the
 * first). A nav target: tabIndex -1 so goTo() can move focus here; lands --case-scroll-offset
 * below the top. The headline is the h2; without one, the label is.
 */
export function Section({ id, label, title, lead = false, children }: Props) {
  return (
    <section
      id={id}
      tabIndex={-1}
      className="mt-10 scroll-mt-(--case-scroll-offset) first:mt-0 focus:outline-none tablet:mt-12"
    >
      <SectionLabel as={title ? "p" : "h2"}>{label}</SectionLabel>
      {title && (
        <h2
          className={`mt-[20px] font-display font-normal text-text ${
            lead
              ? "text-case-lead tracking-[-0.01em]"
              : "text-case-headline in-data-[headlines=lg]:text-case-headline-lg in-data-[headlines=lg]:tracking-[-0.01em]"
          }`}
        >
          {title}
        </h2>
      )}
      {children && <div className={`flex flex-col gap-2 ${title ? "mt-2" : "mt-[20px]"}`}>{children}</div>}
    </section>
  );
}
