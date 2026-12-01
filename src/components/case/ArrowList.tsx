import type { ReactNode } from "react";

/**
 * Wraps a markdown list: each item gets a "→" (hidden from screen readers) and Instrument Sans 16
 * #A7A7A3 text, one column (Figma 1 Dec reflection and constraints).
 */
export function ArrowList({ children }: { children: ReactNode }) {
  return (
    <div className="font-sans text-ui text-copy [&_li]:flex [&_li]:gap-1 [&_li]:before:shrink-0 [&_li]:before:content-['→'_/_''] [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
      {children}
    </div>
  );
}
