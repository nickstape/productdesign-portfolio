import type { MDXComponents } from "mdx/types";
import {
  ArrowList,
  AudienceCard,
  AudienceCards,
  BeforeAfter,
  BrandCanvas,
  Bullets,
  Callout,
  Constraints,
  Contribution,
  Contributions,
  Decision,
  Decisions,
  Desktop,
  Detail,
  Exploration,
  Figure,
  HMW,
  HowMightWe,
  InfoCard,
  InfoCards,
  KeyDecision,
  KeyItem,
  KeyList,
  LogoGrid,
  Media,
  MediaRow,
  Metric,
  Mobile,
  Note,
  Notes,
  Outcome,
  OutcomeStat,
  Popup,
  ProcessSteps,
  QuoteBlock,
  ResultCard,
  RoleFlow,
  Screen,
  Screens,
  Section,
  Stakes,
  Stat,
  StatCard,
  StatCards,
  StatRow,
  Step,
  SubLabel,
  SummaryCard,
  SummaryCards,
  Swatch,
  Swatches,
  Testimonial,
  Testimonials,
  Todo,
} from "@/components/case";

/**
 * Global MDX element styles, plus the case study content components (src/components/case).
 * The page chrome (CaseHeader, Hero, CasePager, sidebar, jump bar) is rendered by the template,
 * not from MDX.
 * Listed one by one (not `...import * as`) so every tag MDX can use is explicit here.
 */
const components: MDXComponents = {
  ArrowList,
  AudienceCard,
  AudienceCards,
  BeforeAfter,
  BrandCanvas,
  Bullets,
  Callout,
  Constraints,
  Contribution,
  Contributions,
  Decision,
  Decisions,
  Desktop,
  Detail,
  Exploration,
  Figure,
  HMW,
  HowMightWe,
  InfoCard,
  InfoCards,
  KeyDecision,
  KeyItem,
  KeyList,
  LogoGrid,
  Media,
  MediaRow,
  Metric,
  Mobile,
  Note,
  Notes,
  Outcome,
  OutcomeStat,
  Popup,
  ProcessSteps,
  QuoteBlock,
  ResultCard,
  RoleFlow,
  Screen,
  Screens,
  Section,
  Stakes,
  Stat,
  StatCard,
  StatCards,
  StatRow,
  Step,
  SubLabel,
  SummaryCard,
  SummaryCards,
  Swatch,
  Swatches,
  Testimonial,
  Testimonials,
  Todo,
  p: (props) => <p className="font-sans text-case-body text-copy" {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  a: ({ href = "", children, ...props }) => {
    const external = /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        className="text-accent underline underline-offset-4 hover:no-underline"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  },
};

export function useMDXComponents(): MDXComponents {
  return components;
}
