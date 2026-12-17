import { Reveal, RevealGroup, RevealItem } from "../../motion";
import { TILE_RADIUS } from "./shared";

type Pillar = { name: string; description: string; active?: boolean };

type Props = {
  /** Mono label, written in full with its dot (".four pillars · from the pitch deck"). */
  label: string;
  title: string;
  pillars: Pillar[];
};

/**
 * Sóróya pillars card (from the pitch deck): a white card, 36 / 40 padding, label and headline
 * (Space Grotesk 40) at the top, the pillars at the bottom. Each pillar: a 1px black bar on the
 * left, name in Space Grotesk 32 caps, an "Active" pill (#FFD6D6 / #E60B0B, 11px) where live.
 * 2 × 2 from 834; stacked below. Load step 5, right after the campaign tile.
 */
export function PillarsCard({ label, title, pillars }: Props) {
  return (
    <Reveal
      load={5}
      className={`flex flex-col justify-between gap-5 bg-soroya-white px-3 py-3 text-on-pill tablet:px-5 tablet:py-[36px] ${TILE_RADIUS}`}
    >
      <div className="flex flex-col gap-2">
        <p className="font-mono text-label text-on-pill/70">{label}</p>
        <h2 className="max-w-measure-heading font-display text-case-headline-lg font-normal tracking-[-0.01em]">{title}</h2>
      </div>
      <RevealGroup as="ul" className="grid gap-x-3 gap-y-4 tablet:grid-cols-2">
        {pillars.map((p) => (
          <RevealItem as="li" key={p.name} className="flex flex-col gap-1 border-l border-on-pill pl-2">
            <div className="flex flex-wrap items-center gap-1">
              <h3 className="font-display text-pillar font-normal">{p.name}</h3>
              {p.active && (
                <span className="rounded-full bg-soroya-blush px-1 py-[2px] font-mono text-[11px] text-soroya-red">Active</span>
              )}
            </div>
            <p className="font-sans text-small text-on-pill/75">{p.description}</p>
          </RevealItem>
        ))}
      </RevealGroup>
    </Reveal>
  );
}
