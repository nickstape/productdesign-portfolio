import { isValidElement, type ReactNode } from "react";
import { LineReveal, Reveal } from "../motion";
import { SectionLabel } from "../SectionLabel";
import { ArrowList } from "./ArrowList";
import { BeforeAfter } from "./BeforeAfter";
import { BrandCanvas } from "./BrandCanvas";
import { Bullets } from "./Bullets";
import { Contributions } from "./Contributions";
import { CountScope } from "./CountScope";
import { Decisions } from "./Decisions";
import { Exploration } from "./Exploration";
import { Figure } from "./Figure";
import { InfoCards, KeyList, StatCards } from "./InfoCards";
import { BODY_DELAY, Media } from "./Media";
import { LogoGrid, MediaRow } from "./MediaRow";
import { Notes } from "./Notes";
import { Outcome } from "./Outcome";
import { ProcessSteps } from "./ProcessSteps";
import { QuoteBlock } from "./QuoteBlock";
import { RoleFlow } from "./RoleFlow";
import { Screens } from "./Screens";
import { Swatches } from "./Swatches";
import { Testimonials } from "./Testimonials";
import { blockType, spaceMedia } from "./blocks";
import {
  BigNumbers,
  Chips,
  ColourFiles,
  FindingRows,
  FiveWords,
  KitRow,
  Lessons,
  NameEntry,
  ResearchBars,
  RuleRow,
  UseRow,
} from "./soroya";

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
 * Blocks that reveal themselves, so <Section> leaves them alone: lists and card grids
 * (<RevealGroup>, one item after another), figures and diagrams (<ImageReveal>, FIGURE_DELAY
 * after they enter) and explorations (their own heading, notes and figure). Markdown lists in
 * <ArrowList> / <Bullets> are groups too (mdx-components). Everything else is body text.
 */
const SELF_REVEALING = new Set<unknown>([
  ArrowList,
  BeforeAfter,
  BrandCanvas,
  Bullets,
  Contributions,
  Decisions,
  Exploration,
  Figure,
  InfoCards,
  KeyList,
  LogoGrid,
  Media,
  MediaRow,
  Notes,
  Outcome,
  ProcessSteps,
  QuoteBlock,
  RoleFlow,
  Screens,
  StatCards,
  Swatches,
  Testimonials,
  // Sóróya
  BigNumbers,
  Chips,
  ColourFiles,
  FindingRows,
  FiveWords,
  KitRow,
  Lessons,
  NameEntry,
  ResearchBars,
  RuleRow,
  UseRow,
]);

/**
 * A detail section (inside <Detail>), Figma 1 Dec "04 design process" etc.: mono label, the
 * Space Grotesk 28 headline 20px below it (40 inside <Detail headlines="lg">), then the body, 16px
 * under it (body → figure 32). Below 834: label → headline 12, headline → body 20. Between sections: 72 below 834, 96 from 834, 120 from 1194 (none
 * above the first). A nav target: tabIndex -1 so goTo() can move focus here; lands --case-scroll-offset
 * below the top. The headline is the h2; without one, the label is.
 *
 * Motion, as each part scrolls in: the label and the h2 (<LineReveal>, line by line) together,
 * then each body block (paragraphs, callouts, single cards) BODY_DELAY after, then figures
 * (FIGURE_DELAY). Lists and card grids stagger their items. In the outcome section, stat
 * numbers count up (<CountScope>). Collapsed inside <Detail>, sections below the teaser are
 * clipped, so they only reveal once the detail is open and they scroll in.
 */
export function Section({ id, label, title, lead = false, children }: Props) {
  // Below 834: label → headline 12, headline → body 20. From 834: 20 and 16 (Figma).
  const h2Class = `mt-1.5 tablet:mt-[20px] font-display font-normal text-text ${
    lead
      ? "text-case-lead tracking-[-0.01em]"
      : "text-case-headline in-data-[headlines=lg]:text-case-headline-lg in-data-[headlines=lg]:tracking-[-0.01em]"
  }`;

  const body = spaceMedia(children, (child) =>
    // flex-col: the block stays a stretched flex item, as it was directly in the body column
    // (an inline one, such as <Todo>, would otherwise sit on a taller line box).
    isValidElement(child) && !SELF_REVEALING.has(blockType(child)) ? (
      <Reveal key={child.key} delay={BODY_DELAY} className="flex flex-col">
        {child}
      </Reveal>
    ) : (
      child
    ),
  );

  return (
    <section
      id={id}
      tabIndex={-1}
      className="mt-9 scroll-mt-(--case-scroll-offset) first:mt-0 focus:outline-none tablet:mt-12 desktop:mt-15"
    >
      <Reveal>
        <SectionLabel as={title ? "p" : "h2"}>{label}</SectionLabel>
      </Reveal>
      {title &&
        (typeof title === "string" ? (
          <LineReveal as="h2" text={title} className={h2Class} />
        ) : (
          <Reveal as="h2" className={h2Class}>
            {title}
          </Reveal>
        ))}
      {children && (
        <div className={`flex flex-col gap-2 ${title ? "mt-[20px] tablet:mt-2" : "mt-[20px]"}`}>
          {id === "outcome" ? <CountScope>{body}</CountScope> : body}
        </div>
      )}
    </section>
  );
}
