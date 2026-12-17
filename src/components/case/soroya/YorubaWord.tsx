import type { CSSProperties } from "react";

/**
 * "sọ̀rọ̀" in Fraunces 400 (opsz 144), 220px (128 below 834). The tone marks are drawn, not
 * typed: Google Fonts puts the combining marks in another subset file and they land in the wrong
 * place. Each "o" carries a 0 × 0 inline-block anchor that sits on the baseline at the o's right
 * edge; the marks hang off it in em:
 * - grave: a 0.07 × 0.2em bar, rotated -40°, above the o
 * - dot: a 0.1em circle, centred 0.17em below the baseline
 * --o-w centres the marks on the o (tuned by eye on screenshots at 220px). "s" and "r" get no marks.
 * Screen readers read the word once, in Yoruba (lang="yo"); the drawn letters are aria-hidden.
 */
export function YorubaWord({ className = "" }: { className?: string }) {
  return (
    <p
      lang="yo"
      style={
        {
          "--o-w": "0.8em",
          fontVariationSettings: '"opsz" 144',
        } as CSSProperties
      }
      className={`pb-[0.24em] font-wordmark text-yoruba font-normal text-text ${className}`}
    >
      <span className="sr-only">sọ̀rọ̀</span>
      <span aria-hidden="true">
        s<MarkedO />r<MarkedO />
      </span>
    </p>
  );
}

function MarkedO() {
  return (
    <span className="relative inline-block">
      o
      <span className="relative inline-block h-0 w-0 align-baseline">
        {/* grave: bottom 0.6em above the baseline, centred on the o */}
        <span className="absolute top-[-0.76em] left-[calc(var(--o-w)/-2_-_0.035em)] h-[0.2em] w-[0.07em] -rotate-40 rounded-[0.02em] bg-current" />
        {/* dot below: centre 0.17em under the baseline */}
        <span className="absolute top-[0.12em] left-[calc(var(--o-w)/-2_-_0.05em)] size-[0.1em] rounded-full bg-current" />
      </span>
    </span>
  );
}
