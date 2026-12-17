import { Children, isValidElement, type ReactNode } from "react";
import { BeforeAfter } from "./BeforeAfter";
import { BrandCanvas } from "./BrandCanvas";
import { Figure } from "./Figure";
import { Media } from "./Media";
import { LogoGrid, MediaRow } from "./MediaRow";
import { QuoteBlock } from "./QuoteBlock";
import { RoleFlow } from "./RoleFlow";
import { Screens } from "./Screens";
import { KitRow } from "./soroya/KitRow";
import { RuleRow } from "./soroya/RuleRow";
import { UseRow } from "./soroya/UseRow";

/** Media blocks: 32px under the body text above them (16 between other blocks). */
const MEDIA = new Set<unknown>([BeforeAfter, BrandCanvas, Figure, KitRow, LogoGrid, Media, MediaRow, QuoteBlock, RoleFlow, RuleRow, Screens, UseRow]);

/**
 * Marks a template wrapper (e.g. the one that adds a figure number) as standing in for `inner`,
 * so <Section> and <Exploration> still treat it as that block.
 */
export function wraps<T extends object>(inner: unknown, wrapper: T): T {
  return Object.assign(wrapper, { wraps: inner });
}

export function blockType(child: ReactNode): unknown {
  if (!isValidElement(child)) return null;
  const t = child.type as { wraps?: unknown };
  return t.wraps ?? child.type;
}

/**
 * Adds the 32px body → figure step: a media block that follows another block gets 16 more on
 * top of its column's 16px gap. Used by <Section> and <Exploration>.
 */
export function spaceMedia(children: ReactNode, wrap?: (child: ReactNode) => ReactNode): ReactNode[] {
  let i = 0;
  return Children.toArray(children).map((child) => {
    const first = i++ === 0;
    const out = wrap ? wrap(child) : child;
    return !first && MEDIA.has(blockType(child)) ? (
      <div key={isValidElement(child) ? child.key : undefined} className="mt-2 flex flex-col">
        {out}
      </div>
    ) : (
      out
    );
  });
}

