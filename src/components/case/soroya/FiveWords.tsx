import type { ReactNode } from "react";
import { Reveal, RevealGroup, RevealItem } from "../../motion";
import { SectionLabel } from "../../SectionLabel";

type Word = { word: string; description: ReactNode; became: ReactNode };

/**
 * The five words behind the name (Voice, Visibility, Vibrance, Legacy, Sisterhood): one row of
 * five from 1194, two across from 834, stacked below. Each: a 1px top line, the word, its
 * description and a green "→ what it became". They reveal one after another.
 */
export function FiveWords({ words, label }: { words: Word[]; label?: string }) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <Reveal>
          <SectionLabel>{label}</SectionLabel>
        </Reveal>
      )}
      <RevealGroup as="ul" className="grid gap-x-3 gap-y-4 tablet:grid-cols-2 desktop:grid-cols-5">
        {words.map((w) => (
          <RevealItem as="li" key={w.word} className="flex flex-col gap-1 border-t border-line pt-2">
            <h3 className="font-display text-card-title font-normal text-text">{w.word}</h3>
            <p className="font-sans text-small text-copy">{w.description}</p>
            <p className="font-mono text-meta text-accent">→ {w.became}</p>
          </RevealItem>
        ))}
      </RevealGroup>
    </div>
  );
}
