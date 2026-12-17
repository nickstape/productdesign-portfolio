"use client";

import Link from "next/link";
import { useRef, type MouseEvent } from "react";
import { tap } from "@/lib/haptics";
import { OVERVIEW_ID, type TocItem } from "@/lib/case-toc";
import { useCaseNav } from "./CaseNav";

/** Breakpoint visibility for a section that exists at one size only. */
const only = (it: TocItem) => (it.only === "desktop" ? "hidden tablet:block" : it.only === "mobile" ? "tablet:hidden" : "");

/**
 * Below 1194px. Figma "Case study nav / Jump to section (mobile)" (3826:2501, Closed) and the
 * jump bars in the 834 / 390 frames: a 56px bar, sticky under the 60px top bar. Left, the pill
 * "Jump to section ▾" (the current section's name once you scroll); right, "↑ Top". 44px targets.
 *
 * The pill opens a bottom sheet (Figma "section menu · short / full"): slides up in 250ms over a
 * dimmed backdrop, "On this page" + "Close ✕", the summary items, then "In the full case study ↓"
 * and the detail items, indented (no divider once the detail is open). Current section in green.
 * Native modal <dialog>: focus stays inside, Esc / backdrop / Close close it, and focus returns
 * to the pill. Choosing an item: haptic, close, open the detail if needed, scroll (156px offset).
 */
export function JumpBar() {
  const { toc, active, expanded, goTo } = useCaseNav();
  const sheet = useRef<HTMLDialogElement>(null);
  const all = [...toc.summary, ...toc.detail].filter((i) => !i.href);
  const current = active === OVERVIEW_ID ? null : all.find((i) => i.id === active);

  const choose = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    tap();
    sheet.current?.close();
    goTo(id);
  };

  const toTop = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    goTo(OVERVIEW_ID);
  };

  const row = (it: TocItem, nested: boolean) =>
    it.href ? (
      // On the other page of a two-page case study (Sóróya): a plain link.
      <li key={it.id} className={only(it)}>
        <Link
          href={it.href}
          onClick={() => tap()}
          className={`flex min-h-[46px] items-center rounded-[8px] font-sans text-ui transition-colors focus-visible:outline-offset-0 ${
            nested ? "pl-[12px] text-copy hover:text-text" : "text-text"
          }`}
        >
          {it.label}
        </Link>
      </li>
    ) : (
    <li key={it.id} className={only(it)}>
      <a
        href={`#${it.id}`}
        onClick={(e) => choose(e, it.id)}
        aria-current={it.id === active ? "location" : undefined}
        className={`flex min-h-[46px] items-center rounded-[8px] font-sans text-ui transition-colors focus-visible:outline-offset-0 ${
          nested ? "pl-[12px]" : ""
        } ${it.id === active ? "text-accent" : nested ? "text-copy hover:text-text" : "text-text"}`}
      >
        {it.label}
      </a>
    </li>
  );

  return (
    <div className="sticky top-[60px] z-20 -mr-(--page-right) -ml-(--page-left) flex h-[56px] items-center justify-between bg-bg pr-(--page-right) pl-(--page-left) desktop:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => sheet.current?.showModal()}
        className="relative inline-flex h-[45px] max-w-[70%] items-center gap-1 rounded-full bg-surface-raised px-2 font-sans text-header text-text"
      >
        <span className="truncate">{current ? current.label : "Jump to section"}</span>
        <span aria-hidden="true" className="text-[10px]">▾</span>
      </button>
      <a
        href={`#${OVERVIEW_ID}`}
        onClick={toTop}
        className="relative touch-target inline-flex h-[44px] items-center px-1.5 font-sans text-header text-copy transition-colors hover:text-text"
      >
        <span aria-hidden="true">↑&nbsp;</span>Top
      </a>

      <dialog
        ref={sheet}
        aria-labelledby="jump-sheet-title"
        // A click on the backdrop lands on the <dialog> itself (the panel fills the box).
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none translate-y-0 overflow-y-auto rounded-t-[16px] bg-surface p-0 text-text transition-[translate,overlay,display] transition-discrete duration-(--duration-sheet) ease-(--ease-sheet) not-open:translate-y-full starting:open:translate-y-full backdrop:bg-bg/0 backdrop:transition-[background-color] backdrop:duration-(--duration-sheet) open:backdrop:bg-bg/70 starting:open:backdrop:bg-bg/0 tablet:left-(--page-left) tablet:w-[360px]"
      >
        <div className="flex flex-col px-3 pt-3 pb-4">
          <div className="flex items-center justify-between">
            <h2 id="jump-sheet-title" className="font-mono text-label text-muted">
              On this page
            </h2>
            <button
              type="button"
              onClick={() => sheet.current?.close()}
              className="relative touch-target inline-flex items-center gap-1 font-sans text-header text-text"
            >
              Close
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
                <path d="m1.5 1.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <ul className="mt-2 flex flex-col">
            {toc.summary.map((it) => row(it, false))}
            {(!expanded || toc.story) && (
              <li aria-hidden="true" className="mt-1 mb-[2px] font-mono text-meta text-accent">
                In the full case study ↓
              </li>
            )}
            {toc.detail.map((it) => row(it, true))}
          </ul>
        </div>
      </dialog>
    </div>
  );
}
