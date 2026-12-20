"use client";

import { usePathname } from "next/navigation";
import { CurrentlyReading } from "./CurrentlyReading";

/**
 * Home only, ≥ 834px: Currently reading as one line in the footer row, between ".say hello" and
 * the links (it gave its place in Home's column to ".selected work"). Below 834 <MobileHome> keeps
 * its own Currently reading section.
 */
export function FooterReading() {
  if (usePathname() !== "/") return null;
  return (
    <div className="hidden min-w-0 tablet:block">
      <CurrentlyReading variant="line" />
    </div>
  );
}
