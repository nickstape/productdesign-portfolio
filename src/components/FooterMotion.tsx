"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { HOME_LOAD } from "@/lib/motion";
import { Reveal, Rise } from "./motion";

const isCaseStudy = (path: string) => path.startsWith("/work/");

/**
 * The footer is shared by every page, so its motion depends on the route. Keyed by path, so it
 * runs again on each page visited.
 * - Home: the wordmark rises last in the load sequence (HOME_LOAD.wordmark).
 * - Case studies: it rises 40px and fades in over 0.9s as it scrolls into view (<Rise>).
 * - Elsewhere (About): the CSS rise from the clip edge on page load, as before.
 */
export function FooterWordmarkText({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (path === "/") {
    return (
      <Rise key={path} load={HOME_LOAD.wordmark} className="inline-block">
        {children}
      </Rise>
    );
  }
  if (isCaseStudy(path)) {
    return (
      <Rise key={path} className="inline-block">
        {children}
      </Rise>
    );
  }
  return <span className="inline-block motion-safe:animate-wordmark-rise">{children}</span>;
}

/** Case studies: the footer row (consent line, ".say hello", links) is one <Reveal>. Elsewhere a plain div. */
export function FooterRowReveal({ className, children }: { className?: string; children: ReactNode }) {
  const path = usePathname();
  return isCaseStudy(path) ? (
    <Reveal key={path} className={className}>
      {children}
    </Reveal>
  ) : (
    <div className={className}>{children}</div>
  );
}
