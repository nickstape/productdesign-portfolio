/** Site-wide links used by the shell (nav, header, footer). */

import { files } from "./images";

export type NavItem = {
  label: string;
  href: string;
  /** Extra path prefixes that also mark this item as current. */
  match?: string[];
  external?: boolean;
  /** Extra classes on the <li>, e.g. breakpoint visibility. */
  className?: string;
  /** Classes on the <li> on case study pages (/work/…), in place of `className`. */
  caseClassName?: string;
};

/** Case study pages: /work/<slug>. They get the top-right header nav instead of the sidebar. */
export function isCasePage(pathname: string | null): boolean {
  return !!pathname?.startsWith("/work/");
}

/** Desktop sidebar and tablet top bar. AskMary is reached through the Chatbase bubble only. */
export const primaryNav: NavItem[] = [
  { label: "Work", href: "/", match: ["/work"] },
  { label: "About", href: "/about" },
];

/** Mobile top bar (< 834px) and the case study header. Opens the CV (files.cvPdf) in a new tab. */
export const cvLink: NavItem = { label: "CV", href: files.cvPdf, external: true };

/** Case study header (Figma 1 Dec): Work, About, CV. No Contact link; the footer covers it. */
export const caseNav: NavItem[] = [...primaryNav, cvLink];

/** Outbound links in page copy. */
export const links = {
  nibss: "http://nibss-plc.com.ng/",
};

export const contact = {
  linkedin: "https://www.linkedin.com/in/fisheranike/",
  email: "anike.fisher@gmail.com",
};

export function isCurrent(item: NavItem, pathname: string | null): boolean {
  if (!pathname || item.external) return false;
  const prefixes = [item.href, ...(item.match ?? [])];
  return prefixes.some((p) =>
    p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(`${p}/`),
  );
}
