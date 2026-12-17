"use client";

import { useState, type ReactNode } from "react";

/** Remounts its children on "replay", so their reveal runs again from the start. */
export function Replay({ children }: { children: ReactNode }) {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="relative touch-target self-start rounded-full bg-surface px-2 py-1 font-mono text-meta text-text transition-colors hover:text-accent"
      >
        replay ↻
      </button>
      <div key={run}>{children}</div>
    </div>
  );
}
