import type { ReactNode } from "react";

/** The kit: <WordmarkSwap> | <MonogramTile>, 7fr | 5fr from 834 (24px gutter), stacked below. */
export function KitRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3 tablet:grid tablet:grid-cols-[7fr_5fr] tablet:gap-3">{children}</div>;
}

/** Tile height: 440 at 1194+, 360 from 834, 280 below. */
export const KIT_TILE_H = "h-[280px] tablet:h-[360px] desktop:h-[440px]";
