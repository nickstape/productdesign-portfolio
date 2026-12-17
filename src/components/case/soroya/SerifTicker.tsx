import { Fragment } from "react";

/**
 * The Sóróya ticker before the footer: the phrases in Instrument Serif (brand artwork), red
 * slashes between, edge to edge, scrolling one copy's width every 38s (globals.css, "Sóróya").
 * Pauses on hover. Reduced motion: still. Screen readers get the phrases once.
 */
export function SerifTicker({ items }: { items: string[] }) {
  const copy = (key: number) => (
    <span key={key} className="flex shrink-0 items-center">
      {items.map((it) => (
        <Fragment key={it}>
          <span className="px-3">{it}</span>
          <span className="text-soroya-red">/</span>
        </Fragment>
      ))}
    </span>
  );
  return (
    <div data-soroya-pause className="mt-9 -mr-(--page-right) -ml-(--page-left) overflow-hidden py-3 tablet:mt-12 desktop:mt-15">
      <p className="sr-only">{items.join(" / ")}</p>
      <div aria-hidden="true" data-soroya-ticker className="flex w-max font-brand-serif text-ticker whitespace-nowrap text-text">
        {copy(0)}
        {copy(1)}
      </div>
    </div>
  );
}
