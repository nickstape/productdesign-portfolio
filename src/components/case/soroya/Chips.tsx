import { useId } from "react";
import { RevealGroup, RevealItem } from "../../motion";

/**
 * Pills on #1C1C1C (no border), Instrument Sans 14, wrapping, after an optional mono label
 * ("Six themes") on the same line. They reveal one after another.
 */
export function Chips({ items, label }: { items: string[]; label?: string }) {
  const labelId = useId();
  return (
    <div className="flex flex-wrap items-center gap-1">
      {label && (
        <p id={labelId} className="mr-1 font-mono text-meta text-muted">
          {label}
        </p>
      )}
      <RevealGroup as="ul" aria-labelledby={label ? labelId : undefined} className="flex flex-wrap gap-1">
        {items.map((c) => (
          <RevealItem as="li" key={c} className="rounded-full bg-surface-raised px-2 py-1 font-sans text-fine text-text">
            {c}
          </RevealItem>
        ))}
      </RevealGroup>
    </div>
  );
}
