import { RevealGroup, RevealItem } from "../../motion";

/** Pills on #1C1C1C (no border), Instrument Sans 14, wrapping. They reveal one after another. */
export function Chips({ items, label }: { items: string[]; label?: string }) {
  return (
    <RevealGroup as="ul" aria-label={label} className="flex flex-wrap gap-1">
      {items.map((c) => (
        <RevealItem as="li" key={c} className="rounded-full bg-surface-raised px-2 py-1 font-sans text-fine text-text">
          {c}
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
