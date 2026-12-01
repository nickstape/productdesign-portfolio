import Link from "next/link";
import { cvLink, primaryNav, type NavItem } from "@/content/site";
import { Avatar } from "./Avatar";
import { NavLinks } from "./NavLinks";

/** CV below 834px everywhere, and at 834–1193 on case study pages (Figma 1 Dec header). */
const items: NavItem[] = [...primaryNav, { ...cvLink, className: "tablet:hidden", caseClassName: "" }];

/**
 * Sticky 60px top bar below 1194px. The same component on every page (Home, About, case studies).
 * < 834: avatar only, Work / About / CV ↗ in mono 13, 1px line under it.
 * 834–1193: Figma "Home — 834" header (3408:965): the sidebar moved to the top. Avatar only,
 *   Work / About in the sidebar's sans 16, 28px apart, 38px from each edge, no line.
 *   Case study pages (Figma 1 Dec, 3984:4379): Work / About / CV in Instrument Sans 15, the
 *   idle links in the text colour, CV without the ↗.
 */
export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-line bg-bg px-2 tablet:border-transparent tablet:px-[38px] desktop:hidden">
      <Link
        href="/"
        aria-label="Mary Fisher — home"
        className="relative touch-target flex items-center"
      >
        <Avatar />
      </Link>
      <nav aria-label="Primary">
        <ul className="flex items-center gap-2 tablet:gap-[28px]">
          <NavLinks
            items={items}
            linkClassName="font-mono text-label tablet:font-sans tablet:text-ui"
            idleClassName="text-subtle hover:text-text tablet:text-muted"
            caseLinkClassName="font-mono text-label tablet:font-sans tablet:text-header"
            caseIdleClassName="text-subtle hover:text-text tablet:text-text"
            arrowClassName="tablet:hidden"
          />
        </ul>
      </nav>
    </header>
  );
}
