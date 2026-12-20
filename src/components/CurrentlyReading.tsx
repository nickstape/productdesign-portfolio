"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import { HOME_LOAD, loadDelay, REVEAL } from "@/lib/motion";
import { reading } from "@/lib/reading";

/*
 * Figma "Hover / Currently reading" (3372:845) and the mobile row in "Mobile — Home" (3417:1025).
 * Colours below that have no token are the exact values from the spec/Figma.
 */
const CREAM = "bg-[#ede5d6]"; // book shape
const SPINE = "bg-[rgb(13_13_13/0.14)]";
const TRACK = "bg-[#333]";
const MOTION = "transition-[opacity,translate,rotate,visibility] duration-[280ms] ease-out motion-reduce:transition-none";
const NORMAL = "leading-[normal]"; // Figma "auto" line height

/** Real hover only: a mouse or trackpad, never a touch screen. */
const FINE_HOVER = "(hover: hover) and (pointer: fine)";
/** sessionStorage: the bookmark ribbon has slid into place once this visit. */
const RIBBON_FLAG = "ribbonSeen";

/**
 * Bookmark ribbon: a 6px accent strip hanging from the cover's top edge, notched at the end. Its
 * length is the share of the book read (pages read / total pages × the cover's height). The
 * cover clips it (overflow hidden), so translating it up by its own height hides it.
 */
function Ribbon({ share, className = "", hidden = false }: { share: number; className?: string; hidden?: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-reading-ribbon={hidden ? "up" : "down"}
      className={`absolute top-0 block w-[6px] bg-accent [clip-path:polygon(0_0,100%_0,100%_100%,50%_calc(100%-3px),0_100%)] ${className}`}
      style={{ height: `${share * 100}%` }}
    />
  );
}

/**
 * ≥ 834px: a strip (button) that opens a floating card above it on hover or keyboard focus.
 * Below that: the mobile row; tapping it expands the row in place with the why-line (no card).
 * `line`: Home's poster (≥ 834 only), under the intro: one button, a small tilted cover with the
 * bookmark ribbon (<Ribbon>, its length the share read) and "Reading <title> by <author>". Click,
 * tap, Enter or Space opens the card above it (and keeps it open); hover and keyboard focus
 * preview it. Esc or a click outside closes it. Once per visit, after the Home intro, the ribbon
 * slides down into place (300ms ease-out); with reduced motion it is simply there.
 * No links to bookstores or other sites anywhere. Data in src/lib/reading.ts.
 */
export function CurrentlyReading({ variant = "strip" }: { variant?: "strip" | "line" }) {
  const line = variant === "line";
  const { title, author, translator, page, pages, note, cover } = reading.current;
  const previously = `${reading.previous.title} by ${reading.previous.author}`;
  const [open, setOpen] = useState(false);
  const [filled, setFilled] = useState(false);
  const cardId = useId();
  const detailsId = useId();
  const share = Math.min(1, Math.max(0, page / pages));
  const progress = `${share * 100}%`;
  const percent = Math.round(share * 100);
  const progressLabel = `${page} / ${pages} · Reading`;
  // Line variant: open because of hover / focus, or pinned by a click (stays until closed).
  const [pinned, setPinned] = useState(false);
  const [ribbonUp, setRibbonUp] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // Progress bar: one frame at 0 after mount, then it fills (CSS in globals.css, [data-reading-bar]).
  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setFilled(true)));
    return () => cancelAnimationFrame(raf);
  }, []);

  const show = () => setOpen(true);
  const hide = () => setOpen(false);
  const onEsc = (e: KeyboardEvent) => {
    if (e.key === "Escape") hide();
  };

  // The card can open on hover with nothing focused; Esc still closes it (WCAG 1.4.13).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointer = (e: globalThis.PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setOpen(false);
        setPinned(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  // Line: once per visit, the ribbon slides down after the Home intro (or, with no intro, once
  // the line has faded in with Home's load sequence). Reduced motion: it stays in place.
  useEffect(() => {
    if (!line || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem(RIBBON_FLAG)) return;
    } catch {
      return;
    }
    const html = document.documentElement;
    let timer = 0;
    let raf = 0;
    const playing = () => html.dataset.intro === "pending" || html.dataset.intro === "play";
    raf = requestAnimationFrame(() => setRibbonUp(true));
    const drop = (delay: number) => {
      timer = window.setTimeout(() => {
        try {
          sessionStorage.setItem(RIBBON_FLAG, "1");
        } catch {}
        setRibbonUp(false);
      }, delay);
    };
    const start = () => {
      // After the intro the line is already there; otherwise wait for its load reveal.
      drop(html.dataset.intro === "done" ? 100 : (loadDelay(HOME_LOAD.reading) + REVEAL.duration.text) * 1000);
    };
    let mo: MutationObserver | undefined;
    if (playing()) {
      mo = new MutationObserver(() => {
        if (playing()) return;
        mo?.disconnect();
        start();
      });
      mo.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
    } else {
      start();
    }
    return () => {
      mo?.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [line]);

  const bar = (width: string, fill = "bg-text") => (
    <span aria-hidden="true" className={`relative block h-[2px] shrink-0 ${width} ${TRACK}`}>
      <span
        data-reading-bar=""
        data-filled={filled ? "" : undefined}
        className={`absolute inset-y-0 left-0 origin-left ${fill}`}
        style={{ width: progress }}
      />
    </span>
  );

  return (
    <div ref={root} data-reading className={`relative w-full tablet:w-auto ${open ? "z-40" : ""}`}>
      {/* Poster line (≥ 834, Home): one button, cover + "Reading <title> by <author>". */}
      {line && (
        <button
          type="button"
          aria-label={`Currently reading ${title} by ${author}, page ${page} of ${pages}, ${percent}%. Open details.`}
          aria-expanded={open}
          aria-controls={cardId}
          onPointerEnter={(e: PointerEvent) => {
            if (e.pointerType === "mouse" && matchMedia(FINE_HOVER).matches) show();
          }}
          onPointerLeave={(e: PointerEvent) => {
            if (e.pointerType === "mouse" && !pinned) hide();
          }}
          onFocus={(e: FocusEvent) => {
            if (e.currentTarget.matches(":focus-visible")) show();
          }}
          onBlur={() => {
            hide();
            setPinned(false);
          }}
          onClick={() => {
            if (pinned) {
              hide();
              setPinned(false);
            } else {
              show();
              setPinned(true);
            }
          }}
          onKeyDown={onEsc}
          className="relative touch-target hidden items-center gap-1.5 text-left font-sans text-small whitespace-nowrap text-muted tablet:flex"
        >
          {/* 30 × 42 cover, tilted; the ribbon hangs from its top edge. */}
          <span aria-hidden="true" className="relative block h-[46px] w-[34px] shrink-0">
            <span className="absolute top-[2px] left-[2px] block h-[42px] w-[30px] rotate-8 overflow-hidden rounded-[2px] shadow-[0_4px_8px_rgb(0_0_0/0.5)]">
              <Image src={cover.src} alt="" width={cover.width} height={cover.height} sizes="30px" className="size-full object-cover" />
              <Ribbon share={share} hidden={ribbonUp} className="right-[4px]" />
            </span>
          </span>
          <span>
            Reading <span className="text-text">{title}</span> by {author}
          </span>
        </button>
      )}

      {/* Strip (≥ 834) */}
      {!line && (
      <button
        type="button"
        aria-expanded={open}
        aria-controls={cardId}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={show}
        onKeyDown={onEsc}
        className="hidden items-center gap-2 text-left tablet:flex"
      >
        <span aria-hidden="true" className="relative block h-[46px] w-[36px] shrink-0">
          <span
            className={`absolute top-[6px] left-[-1px] block h-[42px] w-[30px] overflow-hidden rounded-[2px] shadow-[0_4px_8px_rgb(0_0_0/0.5)] ${CREAM} ${MOTION} ${
              open
                ? "rotate-8 motion-safe:translate-x-px motion-safe:-translate-y-[2px] motion-safe:rotate-0"
                : "rotate-8"
            }`}
          >
            <span className={`absolute inset-y-0 left-0 w-[3px] ${SPINE}`} />
          </span>
        </span>
        <span className="flex flex-col gap-0.5">
          <span className={`font-mono text-[11px] ${NORMAL} text-accent`}>Currently reading</span>
          <span className={`font-sans text-[15px] ${NORMAL} whitespace-nowrap text-text`}>
            {title} — {author}
          </span>
          <span className="flex items-center gap-1">
            {bar("w-[120px]")}
            <span className={`font-mono text-[10px] ${NORMAL} text-muted`}>
              {progressLabel}
            </span>
          </span>
        </span>
      </button>
      )}

      {/* Mobile row — Figma "Mobile / Currently reading" (Default / Open). Expands in place:
          72px closed, grows to fit the why-line; content below moves down with it. */}
      {!line && (
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onEsc}
        className="flex w-full items-start gap-2 py-1.5 text-left tablet:hidden"
      >
        <span aria-hidden="true" className="relative block h-[40px] w-[28px] shrink-0">
          <span
            className={`absolute top-[5px] left-[-2px] block h-[38px] w-[26px] overflow-hidden rounded-[2px] shadow-[0_4px_8px_rgb(0_0_0/0.5)] ${CREAM} ${MOTION} ${
              open ? "rotate-0 motion-safe:-translate-y-[2px]" : "rotate-8"
            }`}
          >
            <span className={`absolute inset-y-0 left-0 w-[3px] ${SPINE}`} />
          </span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-sans text-[17px] leading-[25px] text-text">
            Reading <span className="text-accent underline">{title}</span> by {author}
          </span>
          <span className="mt-1 flex items-center gap-1">
            {bar("w-[110px]")}
            <span className="font-mono text-[11px] leading-[15px] text-muted">
              {progressLabel}
            </span>
          </span>
          {/* 0fr → 1fr animates the height without measuring. */}
          <span
            id={detailsId}
            data-reading-details
            aria-hidden={!open}
            className={`grid transition-[grid-template-rows,opacity] duration-[280ms] ease-out motion-reduce:transition-none ${
              open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <span className="min-h-0 overflow-hidden">
              <span className="flex flex-col gap-1 pt-1">
                {translator && (
                  <span className="font-mono text-[12px] leading-[16px] text-muted">
                    translated by {translator}
                  </span>
                )}
                <span className="font-sans text-[15px] leading-[1.4] text-subtle">{note}</span>
                <span className="font-mono text-[11px] leading-[15px] text-muted">
                  Previously: {previously}
                </span>
              </span>
            </span>
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`flex h-[16px] w-[24px] shrink-0 items-center justify-center font-sans text-[18px] leading-[24px] text-accent ${MOTION} ${
            open ? "-rotate-90" : "rotate-90"
          }`}
        >
          →
        </span>
      </button>
      )}

      {/* Card: ≥ 834 only, floating above the strip or the line. Below 834 the row expands instead. */}
      <div
        id={cardId}
        data-reading-card
        className={`hidden items-center gap-3 rounded-[14px] border border-[#333] bg-surface p-3 text-left shadow-[0_24px_48px_rgb(0_0_0/0.6)] tablet:pointer-events-none tablet:absolute tablet:bottom-[calc(100%+20px)] ${line ? "tablet:left-[calc(50%-173px)]" : "tablet:left-[-36px]"} tablet:flex tablet:min-h-[202px] tablet:w-[346px] ${MOTION} ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible opacity-0 motion-safe:translate-y-[14px]"
        }`}
      >
        {/* 104 × 160: the cover's own ratio (325 × 500), so it isn't cropped. */}
        <div className="relative h-[160px] w-[104px] shrink-0 overflow-hidden rounded-[2px]">
          <Image
            src={cover.src}
            alt={cover.alt}
            width={cover.width}
            height={cover.height}
            sizes="104px"
            className="size-full object-cover"
          />
          <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-[6px] ${SPINE}`} />
          {line && <Ribbon share={share} className="right-[12px]" />}
        </div>
        {line ? (
          <div className="flex min-w-0 flex-col gap-1 tablet:w-[170px] tablet:shrink-0">
            <p className={`font-mono text-[11px] ${NORMAL} text-muted`}>Currently reading</p>
            <p
              className="font-wordmark text-[24px] leading-[26px] text-text italic"
              style={{ fontVariationSettings: '"SOFT" 0, "WONK" 1' }}
            >
              {title}
            </p>
            <p className={`font-sans text-[13px] ${NORMAL} text-subtle`}>
              by {author}
              {translator && (
                <span className={`block font-mono text-[12px] ${NORMAL} text-muted`}>
                  translated by {translator}
                </span>
              )}
            </p>
            <span className="mt-0.5 flex flex-col gap-0.5">
              {bar("w-full", "bg-accent")}
              <span className={`font-mono text-[10px] ${NORMAL} text-muted`}>
                page {page} of {pages} · {percent}%
              </span>
            </span>
            <p className={`font-mono text-[10px] ${NORMAL} text-muted`}>Previously: {reading.previous.title}</p>
          </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-1 tablet:w-[170px] tablet:shrink-0">
            <p
              className="font-wordmark text-[24px] leading-[26px] text-text italic"
              style={{ fontVariationSettings: '"SOFT" 0, "WONK" 1' }}
            >
              {title}
            </p>
            <p className={`font-sans text-[13px] ${NORMAL} text-subtle`}>
              by {author}
              {translator && (
                <span className={`block font-mono text-[12px] ${NORMAL} text-muted`}>
                  translated by {translator}
                </span>
              )}
            </p>
            <p className="font-sans text-[13px] leading-[19px] text-text">{note}</p>
            <p className={`font-mono text-[10px] ${NORMAL} text-muted`}>Previously: {previously}</p>
          </div>
        )}
      </div>
    </div>
  );
}
