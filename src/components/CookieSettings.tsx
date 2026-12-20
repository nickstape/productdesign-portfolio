"use client";

import { useId, useRef, useSyncExternalStore } from "react";
import { setConsent, storedChoice, subscribeConsent, type Choice } from "@/lib/analytics";

/** Same look for both: neither choice is the default or the "nice" one. 44px tap height. */
const CHOICE =
  "flex h-[44px] min-w-11 items-center justify-center font-mono text-meta underline underline-offset-2 transition-colors hover:text-accent active:text-accent focus-visible:text-accent aria-pressed:text-accent";

/**
 * "Cookie settings" under the footer row. Styled like "Reading preferences" (JetBrains Mono 12
 * in the muted label colour: a quiet secondary control). It opens an overlay, so nothing in the
 * footer moves: a bottom sheet below 834px (slides up in 250ms, like the case study jump menu),
 * a small centred dialog from 834. A native modal <dialog>: dimmed backdrop, focus moves in and
 * stays inside, Esc, the close button or a tap outside close it, and focus returns to the link.
 * The reader's current choice is marked (aria-pressed); choosing saves it and closes.
 * The first-visit consent line (<ConsentBar>) is unchanged.
 */
export function CookieSettings() {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const choice = useSyncExternalStore(subscribeConsent, storedChoice, () => null);

  const close = () => ref.current?.close();
  const choose = (c: Choice) => {
    setConsent(c);
    close();
  };

  return (
    <>
      <button
        ref={opener}
        type="button"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
        className="relative touch-target font-mono text-meta text-muted transition-colors hover:text-accent"
      >
        Cookie settings
      </button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        // Focus back on "Cookie settings" however it closed (Esc, close, a choice, the backdrop).
        onClose={() => opener.current?.focus()}
        // A click on the backdrop lands on the <dialog> itself (the panel fills the box).
        onClick={(e) => e.target === e.currentTarget && close()}
        className="fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none translate-y-0 rounded-t-[16px] bg-surface p-0 text-left text-text transition-[translate,opacity,overlay,display] transition-discrete duration-(--duration-sheet) ease-(--ease-sheet) not-open:translate-y-full starting:open:translate-y-full backdrop:bg-bg/0 backdrop:transition-[background-color] backdrop:duration-(--duration-sheet) open:backdrop:bg-bg/70 starting:open:backdrop:bg-bg/0 tablet:inset-0 tablet:m-auto tablet:h-fit tablet:w-[360px] tablet:rounded-card tablet:border tablet:border-line tablet:not-open:translate-y-0 tablet:not-open:opacity-0 tablet:starting:open:translate-y-0 tablet:starting:open:opacity-0"
      >
        <div className="flex flex-col px-3 pt-3 pb-[calc(32px+env(safe-area-inset-bottom))] tablet:pb-3">
          <div className="flex items-center justify-between">
            <h2 id={titleId} className="font-mono text-label text-muted">
              Cookie settings
            </h2>
            <button
              type="button"
              onClick={close}
              className="relative touch-target inline-flex items-center gap-1 font-sans text-header text-text transition-colors hover:text-accent active:text-accent focus-visible:text-accent"
            >
              Close
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
                <path d="m1.5 1.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <p className="mt-2 font-mono text-meta text-muted">This site uses analytics cookies to see which work people read.</p>
          <div className="mt-1 flex gap-3">
            <button type="button" aria-pressed={choice === "granted"} onClick={() => choose("granted")} className={`${CHOICE} text-text`}>
              Accept
            </button>
            <button type="button" aria-pressed={choice === "denied"} onClick={() => choose("denied")} className={`${CHOICE} text-text`}>
              Decline
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
