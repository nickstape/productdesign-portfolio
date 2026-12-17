import { RevealGroup, RevealItem } from "../motion";
import { revealDelay } from "@/lib/motion";
import { FIGURE_DELAY, Media, SIZES_HALF } from "./Media";

type Item = { img: string; w?: number; h?: number };

/** Two images side by side from 834 (16px apart), stacked below (Figma 1 Dec H2OPE "Logo row"). Each wipes in (<ImageReveal>), the second 0.08s after the first. */
export function MediaRow({ items }: { items: Item[] }) {
  return (
    <div className="grid gap-2 tablet:grid-cols-2">
      {items.map((it, i) => (
        <Media key={it.img} img={it.img} w={it.w} h={it.h} sizes={SIZES_HALF} delay={FIGURE_DELAY + revealDelay(i)} />
      ))}
    </div>
  );
}

/**
 * Logos on light cards (Figma 1 Dec H2OPE "Competitor logos"): 120px #F3F3FF cards, each logo
 * centred at up to `w` px. `label` names the list (e.g. "Six other organisations called H2OPE"). 2 columns below 834, 3 from 834.
 * A card grid: the cards reveal one after another (<RevealGroup>).
 */
export function LogoGrid({ logos, label, w = 240, h = 64 }: { logos: string[]; label?: string; w?: number; h?: number }) {
  return (
    <RevealGroup as="ul" aria-label={label} className="grid grid-cols-2 gap-1.5 tablet:grid-cols-3">
      {logos.map((img) => (
        <RevealItem as="li" key={img} className="flex h-[88px] items-center justify-center rounded-card bg-paper px-2 tablet:h-[120px]">
          <div className="w-full" style={{ maxWidth: w }}>
            <Media img={img} w={w} h={h} sizes={`${w}px`} reveal={false} />
          </div>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
