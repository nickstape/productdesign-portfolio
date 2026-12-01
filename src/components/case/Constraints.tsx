import type { ReactNode } from "react";
import { SectionLabel } from "../SectionLabel";
import { ArrowList } from "./ArrowList";

/** Figma 1 Dec "Constraints" (3810:2219): a #141414 card, ".constraints", then a → list (markdown). */
export function Constraints({ label = "constraints", children }: { label?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-card bg-surface px-[20px] py-2.5">
      <SectionLabel className="text-meta!">{label}</SectionLabel>
      <ArrowList>{children}</ArrowList>
    </div>
  );
}
