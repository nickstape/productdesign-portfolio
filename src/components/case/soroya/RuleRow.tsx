import { revealDelay } from "@/lib/motion";
import { PairItem } from "../BeforeAfter";
import { FIGURE_DELAY, Media, mediaRatio } from "../Media";

type Rule = { img: string; rule: string; title: string; text?: string };

/**
 * The system's rules as three images in a row from 834 (24px apart), each flex-grow its own
 * ratio so all three share one height, uncropped; stacked below. Under each: "Rule 01" in mono,
 * then the rule (Space Grotesk 20).
 */
export function RuleRow({ rules }: { rules: Rule[] }) {
  return (
    <div className="flex flex-col gap-4 tablet:flex-row tablet:items-start tablet:gap-3">
      {rules.map((r, i) => (
        <PairItem key={r.img} ratio={mediaRatio(r.img)}>
          <figure className="flex flex-col gap-1">
            <Media
              img={r.img}
              sizes="(min-width: 1194px) 400px, (min-width: 834px) 33vw, 100vw"
              delay={FIGURE_DELAY + revealDelay(i)}
            />
            <figcaption className="flex flex-col gap-0.5">
              <span className="font-mono text-meta text-muted">{r.rule}</span>
              <span className="font-display text-case-subhead text-text">{r.title}</span>
              {r.text && <span className="mt-0.5 font-sans text-small text-copy">{r.text}</span>}
            </figcaption>
          </figure>
        </PairItem>
      ))}
    </div>
  );
}
