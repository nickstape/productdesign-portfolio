"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { isCasePage, isCurrent, type NavItem } from "@/content/site";

type Props = {
  items: NavItem[];
  linkClassName: string;
  /** Colour of the links that aren't the current page. */
  idleClassName?: string;
  /** Case study pages: replace linkClassName / idleClassName. */
  caseLinkClassName?: string;
  caseIdleClassName?: string;
  /** Classes on the ↗ after external links (e.g. "tablet:hidden"). */
  arrowClassName?: string;
};

/**
 * Nav list with the current route in accent green.
 * usePathname sits in a Suspense boundary so a future dynamic route can't block
 * prerendering of the shell; the fallback is the same list with nothing active.
 */
export function NavLinks(props: Props) {
  return (
    <Suspense fallback={<List {...props} pathname={null} />}>
      <ActiveList {...props} />
    </Suspense>
  );
}

function ActiveList(props: Props) {
  return <List {...props} pathname={usePathname()} />;
}

function List({
  items,
  linkClassName,
  idleClassName = "text-muted hover:text-text",
  caseLinkClassName,
  caseIdleClassName,
  arrowClassName = "",
  pathname,
}: Props & { pathname: string | null }) {
  const onCase = isCasePage(pathname);
  const link = (onCase && caseLinkClassName) || linkClassName;
  const idle = (onCase && caseIdleClassName) || idleClassName;
  return (
    <>
      {items.map((item) => {
        const current = isCurrent(item, pathname);
        // Hit area: touch-target pads it to 44 × 44 on touch; the text keeps its size.
        const cls = `${link} relative touch-target transition-colors duration-(--duration-hover) ${
          current ? "text-accent" : idle
        }`;
        return (
          <li
            key={item.label}
            className={onCase && item.caseClassName !== undefined ? item.caseClassName : item.className}
          >
            {item.external ? (
              <a href={item.href} target="_blank" rel="noopener noreferrer" className={cls}>
                {item.label}
                <span aria-hidden="true" className={arrowClassName}> ↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <Link href={item.href} aria-current={current ? "page" : undefined} className={cls}>
                {item.label}
              </Link>
            )}
          </li>
        );
      })}
    </>
  );
}
