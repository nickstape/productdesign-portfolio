"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useId, useState, type MouseEvent } from "react";
import { REVEAL } from "@/lib/motion";
import type { TocItem } from "@/lib/case-toc";
import { footerFadeClass, useFooterInView } from "../useFooterInView";
import { useCaseNav } from "./CaseNav";

/**
 * Figma "Case study nav / Item" (3825:2178): 36px rows, Instrument Sans 15. Idle #A7A7A3; hover
 * #E8E8E5 on #1C1C1C (150ms); current section #42F57E; keyboard focus: the 2px accent ring.
 * Touch (iPad landscape): the hit area is capped at the 36px row so neighbours don't overlap.
 */
const ROW =
  "relative flex h-[36px] w-full items-center rounded-[8px] px-[10px] text-left touch-target [--hit:36px] transition-colors focus-visible:bg-surface-raised focus-visible:outline-offset-0";
const IDLE = "text-copy hover:bg-surface-raised hover:text-text";

/**
 * The 2px green marker at the left edge of the current row. One shared layoutId, so when the
 * scroll-spy moves on it slides to the new row (0.3s, easeEditorial); instant with reduced
 * motion. Decorative: aria-current already names the current row.
 */
function Marker() {
  const reduce = useReducedMotion();
  return (
    <motion.span
      layoutId="case-nav-marker"
      aria-hidden="true"
      transition={{ duration: reduce ? 0 : 0.3, ease: REVEAL.ease }}
      className="pointer-events-none absolute top-[8px] bottom-[8px] left-0 w-[2px] rounded-full bg-accent"
    />
  );
}

/**
 * Desktop (≥ 1194) case study sidebar, Figma "Sidebar · case study" (3826:2361): fixed at x 38,
 * y 114, 200 wide. The summary items, then ONE expandable parent (<Detail nav>, e.g. "The
 * solution", Figma "Case study nav / Parent (expandable)") whose children are the detail sections,
 * indented 16px in Instrument Sans 14. The parent opens by itself when one of its sections is in
 * view. Choosing a detail section while the detail is collapsed opens it first, then scrolls.
 * Two-page case studies (toc.story, Sóróya): no parent; the story's sections follow a mono label
 * "In the full case study ↓", and items on the other page are plain links.
 * It never moves; it fades out (200ms, inert) while the footer wordmark is in view.
 * The current row carries the sliding <Marker> (the collapsed parent does, while the current
 * section is hidden inside it).
 */
export function CaseSidebar() {
  const { toc, active, goTo } = useCaseNav();
  const hidden = useFooterInView(true);
  const listId = useId();
  const inDetail = toc.detail.some((i) => i.id === active);
  const [open, setOpen] = useState(false);
  // Opens by itself when a nested section comes into view (the reader can still close it).
  const [wasInDetail, setWasInDetail] = useState(inDetail);
  if (inDetail !== wasInDetail) {
    setWasInDetail(inDetail);
    if (inDetail) setOpen(true);
  }

  const item = (it: TocItem, nested = false) => {
    const cls = (current: boolean) =>
      `${ROW} font-sans ${nested ? "text-toc-sub" : "text-toc"} ${current ? "text-accent" : IDLE}`;
    // On the other page of a two-page case study (Sóróya): a plain link, never "current".
    if (it.href) {
      return (
        <li key={it.id} className={it.only === "mobile" ? "hidden" : undefined}>
          <Link href={it.href} className={cls(false)}>
            {it.label}
          </Link>
        </li>
      );
    }
    const current = it.id === active;
    const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      goTo(it.id);
    };
    return (
      <li key={it.id} className={it.only === "mobile" ? "hidden" : undefined}>
        <a
          href={`#${it.id}`}
          onClick={onClick}
          aria-current={current ? "location" : undefined}
          className={cls(current)}
        >
          {current && <Marker />}
          {it.label}
        </a>
      </li>
    );
  };

  return (
    <motion.nav
      layoutRoot
      layoutScroll
      aria-label="On this page"
      inert={hidden}
      className={`fixed top-[114px] left-[38px] z-20 hidden max-h-[calc(100dvh-140px)] w-[200px] overflow-y-auto [scrollbar-width:none] desktop:block ${footerFadeClass(hidden)}`}
    >
      <ul className="flex flex-col gap-[2px]">
        {toc.summary.map((it) => item(it))}
        {toc.story ? (
          // Two-page case study: the story's sections, flat under a mono label (no parent).
          <li>
            <p id={listId} className="mt-2 mb-[2px] px-[10px] font-mono text-meta text-accent">
              {toc.detailNav}
            </p>
            <ul aria-labelledby={listId} className="flex flex-col gap-[2px]">
              {toc.detail.map((it) => item(it))}
            </ul>
          </li>
        ) : (
        <li>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((o) => !o)}
            className={`${ROW} justify-between font-sans text-toc ${inDetail && !open ? "text-accent" : IDLE}`}
          >
            {inDetail && !open && <Marker />}
            {toc.detailNav}
            <Chevron open={open} />
          </button>
          <ul id={listId} hidden={!open} className="mt-[2px] ml-2 flex flex-col gap-0">
            {toc.detail.map((it) => item(it, true))}
          </ul>
        </li>
        )}
      </ul>
    </motion.nav>
  );
}

/** › closed, ⌄ open (Figma: 12px stroke chevron). */
function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      className={`shrink-0 transition-transform duration-(--duration-hover) ${open ? "rotate-90" : ""}`}
    >
      <path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
