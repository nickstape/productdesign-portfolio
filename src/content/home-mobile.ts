import { caseHref } from "./case-status";
import { images, type Img } from "./images";

/** Copy for the mobile home page (< 834px), Figma "Mobile — Home" (3294:633). */

export const highlights2026: string[] = [
  "Graduated MA, Design Management",
  "Founder member, LCC Accelerate 2026",
  "Reached 10,000+ Instagram views in 30 days with Sóróya.",
];

export type SelectedWork = {
  /** Sentence = before + link + after. */
  before: string;
  link: {
    label: string;
    /** Internal route or full URL. Leave empty until known: the name then renders as plain text and the row isn't tappable. */
    href: string;
    external?: boolean;
  };
  after: string;
  meta: string;
  /** Peek thumbnail shown on mouse hover and keyboard focus, never on touch (84 × 57, cropped to fill). */
  peek: Img;
};

/** Numbered 01–04 in this order. */
export const selectedWork: SelectedWork[] = [
  {
    before: "Led the redesign of ",
    link: { label: "NIBSS Direct Debit", href: "/work/ndd" },
    after: ", the console behind Nigeria’s national direct debit scheme.",
    meta: "Case study · Fintech · B2B · 2023",
    peek: images.tagB2B,
  },
  {
    before: "Designed ",
    // Not tappable until TNS is live (src/content/case-status.ts).
    link: { label: "TNS", href: caseHref("tns") ?? "" },
    after: ", real-time status for payments that are pending, delayed or failed.",
    meta: "Case study · Fintech · Mobile · 2024",
    peek: images.tagPayments,
  },
  {
    before: "Founded ",
    link: { label: "Sóróya", href: "/work/soroya" },
    after: ", a research-led cultural platform for African women creatives.",
    meta: "Founder project · 0 → 1 · 2026",
    peek: images.soroyaProposalCover,
  },
  {
    before: "Shaped the research and strategy to get ",
    link: { label: "H2OPE", href: "/work/h2ope" },
    after: "’s River Whale noticed by investors and the public again.",
    meta: "Research project · Strategy & research · 2025",
    // Stand-in until images.h2opeHero is in images.ts (Figma 1 Dec asks for the H2OPE hero).
    peek: images.tagBranding,
  },
];
