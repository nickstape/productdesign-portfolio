import type { ComponentProps } from "react";
import { BeforeAfter } from "./BeforeAfter";
import { BrandCanvas } from "./BrandCanvas";
import { wraps } from "./blocks";
import { Figure } from "./Figure";
import { MediaRow } from "./MediaRow";
import { UseRow } from "./soroya/UseRow";
import { RoleFlow } from "./RoleFlow";
import { MonogramTile } from "./soroya/MonogramTile";
import { WordmarkSwap } from "./soroya/WordmarkSwap";

/**
 * MDX overrides that hand each captioned media block its figure number ("Fig. 01 — …"), looked
 * up by caption text from figureNumbers(), so the numbers are fixed in the server HTML.
 * Used by the case study template and the story page (/work/[slug]/story).
 */
export function figureProps(numbers: Map<string, number>) {
  const no = (caption: unknown) => (typeof caption === "string" ? numbers.get(caption) : undefined);
  return {
    Figure: wraps(Figure, (p: ComponentProps<typeof Figure>) => <Figure fig={no(p.caption)} {...p} />),
    BeforeAfter: wraps(BeforeAfter, (p: ComponentProps<typeof BeforeAfter>) => (
      <BeforeAfter beforeFig={no(p.beforeCaption)} afterFig={no(p.afterCaption)} {...p} />
    )),
    RoleFlow: wraps(RoleFlow, (p: ComponentProps<typeof RoleFlow>) => <RoleFlow fig={no(p.caption)} {...p} />),
    BrandCanvas: wraps(BrandCanvas, (p: ComponentProps<typeof BrandCanvas>) => <BrandCanvas fig={no(p.caption)} {...p} />),
    WordmarkSwap: wraps(WordmarkSwap, (p: ComponentProps<typeof WordmarkSwap>) => <WordmarkSwap fig={no(p.caption)} {...p} />),
    MediaRow: wraps(MediaRow, (p: ComponentProps<typeof MediaRow>) => (
      <MediaRow beforeFig={no(p.beforeCaption)} afterFig={no(p.afterCaption)} {...p} />
    )),
    UseRow: wraps(UseRow, (p: ComponentProps<typeof UseRow>) => (
      <UseRow fig={no(p.caption)} posterFig={no(p.posterCaption)} {...p} />
    )),
    MonogramTile: wraps(MonogramTile, (p: ComponentProps<typeof MonogramTile>) => <MonogramTile fig={no(p.caption)} {...p} />),
  };
}

/** The case study content column (x 294 at 1440, 1098 wide; see the template's notes). */
export const CASE_COLUMN =
  "mx-[4px] tablet:-mx-1 desktop:mr-1 desktop:ml-[calc(var(--case-left)-var(--page-left))] desktop:max-w-[1240px]";
