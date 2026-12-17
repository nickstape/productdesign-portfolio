"use client";

import { useState, type ReactNode } from "react";

/**
 * The <WordmarkSwap> frame: layer `a`, with `b` crossfading over it on the CSS loop
 * ([data-soroya-swap], paused on hover / focus via [data-soroya-pause]). Under reduced motion
 * there is no loop: b's opacity follows the button (aria-pressed), shown only then.
 * Focusable, so keyboard users can pause the loop.
 */
export function SwapFrame({ a, b, className = "" }: { a: ReactNode; b: ReactNode; className?: string }) {
  const [showB, setShowB] = useState(false);
  return (
    <div
      data-soroya-pause
      tabIndex={0}
      role="group"
      aria-label="The Sóróya wordmark, reversed on black and positive on white"
      className={`relative overflow-hidden ${className}`}
    >
      {a}
      <div data-soroya-swap style={{ opacity: showB ? 1 : 0 }} className="absolute inset-0">
        {b}
      </div>
      <button
        type="button"
        aria-pressed={showB}
        onClick={() => setShowB((v) => !v)}
        className="absolute right-2 bottom-2 hidden min-h-[44px] items-center rounded-full bg-surface-raised px-2 font-sans text-note text-text motion-reduce:inline-flex"
      >
        {showB ? "Show on black" : "Show on white"}
      </button>
    </div>
  );
}
