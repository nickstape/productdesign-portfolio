/**
 * Which case studies are published. An unpublished one keeps its files, but nothing links to it:
 * the Home Payments tag and the mobile Home row show it as "case study in progress" (no link,
 * aria-disabled), and the 404 note, the case study ".next" panel and the sitemap leave it out or
 * render it as not clickable. Its page only opens in development (`next dev`); in production it
 * 404s and has no metadata. To launch TNS, set `tns: { published: true }`.
 */
const CASES: Record<string, { published: boolean }> = {
  ndd: { published: true },
  h2ope: { published: true },
  soroya: { published: true },
  tns: { published: false },
};

/** "/work/<slug>" when that case study is published, otherwise undefined (render it not clickable). */
export function caseHref(slug: string): string | undefined {
  return isCaseLive(slug) ? `/work/${slug}` : undefined;
}

export function isCaseLive(slug: string): boolean {
  return CASES[slug]?.published === true;
}
