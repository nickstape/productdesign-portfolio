import type { ReactNode } from "react";

/**
 * Sóróya hero row (Pack 3 Prompt 4): <CampaignTile> | <PillarsCard>, 340px | 1fr, 16px apart
 * (280px | 1fr at 834; stacked below 834). Stands in for the template's <Hero>: its tiles are load
 * steps 4 and 5.
 */
export function HeroRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 tablet:grid tablet:grid-cols-[280px_minmax(0,1fr)] tablet:items-stretch desktop:grid-cols-[340px_minmax(0,1fr)]">
      {children}
    </div>
  );
}
