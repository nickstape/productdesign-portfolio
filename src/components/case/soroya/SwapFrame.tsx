"use client";

import { useRef, useState, type ReactNode } from "react";

/**
 * The <WordmarkSwap> frame: layer `a`, with `b` crossfading over it on the CSS loop
 * ([data-soroya-swap], paused on hover and keyboard focus via [data-soroya-pause]).
 * The whole frame is one real button. The first click stops the loop for good, switching to the
 * other ground from whichever is showing; after that each click switches. Under reduced motion
 * there is no loop: the button just switches, and its pill is always shown.
 */
export function SwapFrame({ a, b, className = "" }: { a: ReactNode; b: ReactNode; className?: string }) {
  const [showB, setShowB] = useState(false);
  const [stopped, setStopped] = useState(false);
  const swap = useRef<HTMLDivElement>(null);

  const onClick = () => {
    if (!stopped) {
      // Mid-loop: switch away from whichever ground is mostly showing now.
      const shown = swap.current ? parseFloat(getComputedStyle(swap.current).opacity) > 0.5 : showB;
      setStopped(true);
      setShowB(!shown);
      return;
    }
    setShowB((v) => !v);
  };

  return (
    <div data-soroya-pause data-soroya-stopped={stopped || undefined} className={`relative ${className}`}>
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
        {a}
        <div ref={swap} data-soroya-swap style={{ opacity: showB ? 1 : 0 }} className="absolute inset-0">
          {b}
        </div>
      </div>
      <button
        type="button"
        aria-label={`The Sóróya wordmark, reversed on black and positive on white. ${stopped ? "Show" : "Stop the animation and show"} it on ${showB ? "black" : "white"}.`}
        onClick={onClick}
        className="absolute inset-0 cursor-pointer rounded-[inherit]"
      >
        <span
          aria-hidden="true"
          className={`absolute right-2 bottom-2 min-h-[44px] items-center rounded-full bg-surface-raised px-2 font-sans text-note text-text motion-reduce:inline-flex ${
            stopped ? "inline-flex" : "hidden"
          }`}
        >
          {showB ? "Show on black" : "Show on white"}
        </span>
      </button>
    </div>
  );
}
