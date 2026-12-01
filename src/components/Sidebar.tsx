"use client";

import { usePathname } from "next/navigation";
import { caseNav, isCasePage, primaryNav } from "@/content/site";
import { NavLinks } from "./NavLinks";
import { footerFadeClass, useFooterInView } from "./useFooterInView";

/**
 * Desktop (≥ 1194px) nav.
 * Home, About, 404: the sidebar, fixed at x=38, vertically centred, 24px gaps. On About it fades
 * out while the footer wordmark is in view, like the case study TOC. Not on Home or the 404:
 * they are one screen with the wordmark always visible.
 * Case study pages (Figma 1 Dec, 3804:2173): no sidebar (the table of contents takes its place);
 * Work / About / CV top right instead, Instrument Sans 15, 28px apart, 38px from the viewport's
 * right edge at y 36. It scrolls away with the page. Work is green; CV opens the PDF in a new tab.
 */
export function Sidebar() {
  const pathname = usePathname();
  const onCase = isCasePage(pathname);
  const hidden = useFooterInView(pathname === "/about");

  if (onCase) {
    return (
      <nav aria-label="Primary" className="absolute top-[36px] right-[38px] z-20 hidden desktop:block">
        <ul className="flex items-center gap-[28px]">
          <NavLinks
            items={caseNav}
            linkClassName="font-sans text-header"
            idleClassName="text-text hover:underline hover:underline-offset-4"
            arrowClassName="hidden"
          />
        </ul>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Primary"
      data-site-nav
      inert={hidden}
      className={`fixed top-1/2 left-[38px] z-20 hidden -translate-y-1/2 desktop:block ${footerFadeClass(hidden)}`}
    >
      <ul className="flex flex-col gap-3">
        <NavLinks items={primaryNav} linkClassName="font-sans text-ui" />
      </ul>
    </nav>
  );
}
