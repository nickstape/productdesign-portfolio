"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Reveal } from "../../motion";
import { TILE_RADIUS } from "./shared";

export type ColourFile = {
  name: string;
  /** "#E60B0B". The fill, and shown with its RGB. */
  hex: string;
  /** Layout share in % (Black 32 … Sage 4). */
  share: number;
  /** Where the colour is used. */
  use: ReactNode;
};

type Props = {
  colours: ColourFile[];
  /** Left of the title row: "The palette · a folder of colour files". */
  title: string;
  /** Right of the title row: "Click any file to pull it out ↓". */
  hint: string;
  /** Under the row (mono, muted). */
  note?: string;
};

const REDUCED = "(prefers-reduced-motion: reduce)";
const ADVANCE_MS = 2600;

function rgb(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** WCAG relative luminance of an [r, g, b] colour. */
function luminance([r, g, b]: number[]) {
  const [lr, lg, lb] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function contrast(a: number[], b: number[]) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Text on a file: the site's off-white or black, whichever reads better, or pure white when
 *  neither reaches 4.5:1 (Pure red). Secondary lines fade to 80% only if they still pass. */
const INKS = [
  { rgb: [0xe8, 0xe8, 0xe5], cls: "text-text" },
  { rgb: [0, 0, 0], cls: "text-on-pill" },
  { rgb: [255, 255, 255], cls: "text-soroya-white" },
];

function inkFor(hex: string) {
  const fill = rgb(hex);
  const [light, dark, white] = INKS;
  const best = contrast(light.rgb, fill) >= contrast(dark.rgb, fill) ? light : dark;
  const ink = contrast(best.rgb, fill) >= 4.5 || contrast(white.rgb, fill) < 4.5 ? best : white;
  const soft = ink.rgb.map((v, i) => v * 0.8 + fill[i] * 0.2);
  return { ink: ink.cls, soft: contrast(soft, fill) >= 4.5 ? "opacity-80" : "" };
}

/**
 * The palette as a folder of colour files (Pack 3 Prompt 4): a 320px row of 8 files on #141414.
 * Closed files show the name and hex, set vertically; the open one grows (flex 46 vs 7) to show
 * its share, name (Space Grotesk 40), hex and RGB, and its use. Below 834 the files stack as
 * rows instead (no vertical text at that width).
 * It opens the next file every 2.6s while in view. Hover or keyboard focus pauses it (it carries
 * on when the pointer or focus leaves); a click or an arrow key stops it for good. Never under
 * reduced motion. Real buttons with aria-pressed; arrow keys
 * (and Home / End) move between files. Hover lifts a file 6px.
 */
export function ColourFiles({ colours, title, hint, note }: Props) {
  const [open, setOpen] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const row = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const count = colours.length;

  useEffect(() => {
    const el = row.current;
    if (!auto || paused || !el || matchMedia(REDUCED).matches) return;
    let timer = 0;
    const io = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(() => setOpen((o) => (o + 1) % count), ADVANCE_MS);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [auto, paused, count]);

  const stop = () => setAuto(false);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (i + 1) % count
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (i - 1 + count) % count
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? count - 1
              : null;
    if (to === null) return;
    e.preventDefault();
    stop();
    setOpen(to);
    buttons.current[to]?.focus();
  };

  return (
    <Reveal className="flex flex-col gap-1">
      <div className="flex flex-col gap-0.5 font-mono text-meta text-muted tablet:flex-row tablet:justify-between tablet:gap-3">
        <p>{title}</p>
        <p>{hint}</p>
      </div>
      <div
        ref={row}
        role="group"
        aria-label="Colour palette"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
        }}
        className={`flex flex-col gap-[6px] bg-surface p-1 tablet:h-[320px] tablet:flex-row ${TILE_RADIUS}`}
      >
        {colours.map((c, i) => {
          const isOpen = i === open;
          const { ink, soft } = inkFor(c.hex);
          const [r, g, b] = rgb(c.hex);
          return (
            <button
              key={c.name}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              aria-pressed={isOpen}
              onClick={() => {
                stop();
                setOpen(i);
              }}
              onKeyDown={(e) => onKeyDown(e, i)}
              style={{ backgroundColor: c.hex, flexGrow: isOpen ? 46 : 7 }}
              className={`relative min-h-[44px] min-w-0 basis-auto overflow-hidden tablet:basis-0 rounded-[8px] text-left transition-[flex-grow,translate] duration-(--duration-expand) ease-(--ease-expand) hover:-translate-y-[6px] focus-visible:outline-offset-2 ${ink}`}
            >
              {isOpen ? (
                <span className="flex h-full w-full min-w-[220px] flex-col justify-end gap-1 p-2 tablet:p-3">
                  <span className={`font-mono text-meta ${soft}`}>{c.share}% of a layout</span>
                  <span className="font-display text-case-headline-lg leading-none">{c.name}</span>
                  <span className={`font-mono text-meta ${soft}`}>
                    {c.hex.toUpperCase()} · RGB {r} {g} {b}
                  </span>
                  <span className="max-w-[44ch] font-sans text-small">{c.use}</span>
                </span>
              ) : (
                <span className="flex items-center justify-between gap-2 px-1.5 py-1 font-mono text-meta tablet:absolute tablet:bottom-1.5 tablet:left-1/2 tablet:-translate-x-1/2 tablet:rotate-180 tablet:justify-start tablet:p-0 tablet:whitespace-nowrap tablet:[writing-mode:vertical-rl]">
                  <span>{c.name}</span>
                  <span className={soft}>{c.hex.toUpperCase()}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      {note && <p className="font-mono text-meta text-muted">{note}</p>}
    </Reveal>
  );
}
