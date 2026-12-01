/** Case study navigation types, shared by the server loader (case-studies.ts) and client components. No Node imports here. */

export type TocItem = {
  id: string;
  label: string;
  /** Inside <Desktop> (≥ 834 only) or <Mobile> (< 834 only) in the MDX. */
  only?: "desktop" | "mobile";
};

/**
 * The case study's navigation, read from its MDX:
 * - summary: "Overview" (the header) and every element outside <Detail> with an `id` and a `nav`
 *   prop (e.g. <SummaryCards id="the-challenge" nav="The challenge">). Always visible.
 * - detail: every <Section> inside <Detail>, in order. Collapsed until "Read the full case study".
 * - detailNav: the expandable parent's label in the sidebar (<Detail nav="The solution">).
 * - inside: the caption under the "Read the full case study" button (<Detail inside="…">).
 */
export type CaseToc = {
  summary: TocItem[];
  detail: TocItem[];
  detailNav: string;
  inside: string;
};

/** The header's anchor: the first summary item. */
export const OVERVIEW_ID = "overview";
