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
    /** Internal route or full URL. Empty for a case study in progress: the row is then plain
        text (no link styling, arrow or peek) and isn't tappable. */
    href: string;
    external?: boolean;
  };
  after: string;
  /** Mono meta line. For a case study in progress it follows a muted "Case study in progress · ". */
  meta: string;
  /** Peek thumbnail shown on mouse hover and keyboard focus, never on touch (84 × 57, cropped to fill). */
  peek: Img;
};

/** In this order, numbered 01, 02, 03, 04. */
export const selectedWork: SelectedWork[] = [
  {
    before: "Led the redesign of ",
    link: { label: "NIBSS Direct Debit", href: "/work/ndd" },
    after: ", the console behind Nigeria’s national direct debit scheme.",
    meta: "Case study · Fintech · B2B · 2023",
    peek: images.tagB2B,
  },
  {
    before: "Shaped the research and strategy to get ",
    link: { label: "H20pe", href: "/work/h2ope" },
    after: "’s River Whale noticed by investors and the public again.",
    meta: "Research project · Strategy & research · 2025",
    // Stand-in until images.h2opeHero is in images.ts (Figma 1 Dec asks for the H20pe hero).
    peek: images.tagBranding,
  },
  {
    before: "Founded ",
    link: { label: "Sóróya", href: "/work/soroya" },
    after: ", a research-led cultural platform for African women creatives.",
    meta: "Founder project · 0 → 1 · 2026",
    peek: images.soroyaProposalCover,
  },
  {
    // TNS: in progress until it's published (src/content/case-status.ts); then it links.
    before: "",
    link: { label: "Designed real-time status for bank transfers", href: caseHref("tns") ?? "" },
    after: ", so people know when money is pending, delayed or failed.",
    meta: "Fintech · Mobile + APIs · 2024",
    peek: images.tagPayments,
  },
];

export const IN_PROGRESS = "Case study in progress";
