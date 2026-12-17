import { RevealGroup, RevealItem } from "../../motion";

type Lesson = {
  /** Lowercase, no dot: "what I'd do differently". */
  label: string;
  text: string;
  /** The label in accent green (the second, "what I'd do again"). */
  accent?: boolean;
};

/**
 * The reflection's two lessons, side by side from 834 (two columns, 48px apart), stacked below:
 * a mono label, then the lesson in Space Grotesk 22. They reveal one after another.
 */
export function Lessons({ items }: { items: Lesson[] }) {
  return (
    <RevealGroup as="ul" className="grid gap-4 tablet:grid-cols-2 tablet:gap-6">
      {items.map((l) => (
        <RevealItem as="li" key={l.label} className="flex flex-col gap-1">
          <p className={`font-mono text-meta ${l.accent ? "text-accent" : "text-muted"}`}>.{l.label}</p>
          <p className="font-display text-callout text-text">{l.text}</p>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
