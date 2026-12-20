"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** One loop (one photo set) in ms: 36s below 834px, 40s from 834 (the old faster row). */
const LOOP_MS = { mobile: 36000, wide: 40000 };
/** The drift waits this long after the last scroll, drag or swipe before it moves again. */
const RESUME_MS = 2000;
/** A mouse drag shorter than this is still a click (it opens About). */
const DRAG_PX = 5;

const WIDE = "(min-width: 52.125rem)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * The photo band's one row (<PhotoBand>): a native horizontal scroller, so trackpad swipes,
 * shift + wheel and touch swipes all scroll it, and a vertical wheel or swipe still moves the
 * page (it never scrolls vertically itself; only shift + wheel is taken). With a mouse, click-drag scrolls
 * it; a drag never counts as a click on the About link around it.
 * The drift moves scrollLeft (not a transform), so drift and hand scrolling share one position.
 * The track holds the set three times; the position is kept within the middle copy (wrapping by
 * exactly one set width), so the loop is seamless in both directions.
 * It pauses while the band is off screen (<PhotoBandFrame>'s [data-playing]), while the tab is
 * hidden, under a mouse (hover) and while someone scrolls, drags or swipes, then resumes 2s
 * after they stop. Reduced motion: no drift and no wrapping; the copies are hidden
 * (globals.css), so it is a plain sideways scroller.
 */
export function PhotoBandScroller({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const track = el?.firstElementChild as HTMLElement | null;
    const band = el?.closest("[data-photo-band]");
    if (!el || !track || !band) return;
    const reduced = window.matchMedia(REDUCED);
    const wide = window.matchMedia(WIDE);

    let setW = 0;
    let pos = 0;
    /** The scrollLeft this code wrote last: any other value means a person scrolled. */
    let written = -1;
    let lastUser = -Infinity;
    let hovered = false;
    let touching = false;
    let drag: { x: number; start: number; moved: boolean } | null = null;
    let frame = 0;
    let last = 0;

    const looping = () => !reduced.matches && setW > 0;
    /** Keep the position within the middle copy: [0.5, 1.5) set widths. */
    const wrap = (p: number) => {
      if (!looping()) return p;
      while (p < setW * 0.5) p += setW;
      while (p >= setW * 1.5) p -= setW;
      return p;
    };
    const write = (p: number) => {
      el.scrollLeft = p;
      written = el.scrollLeft;
    };

    const measure = () => {
      const first = track.firstElementChild as HTMLElement | null;
      const prev = setW;
      setW = first?.offsetWidth ?? 0;
      if (!looping()) return;
      // Keep the same photo in view when the set width changes (first run: start of copy 2).
      pos = prev ? wrap(pos + (setW - prev) * Math.floor(pos / prev)) : setW;
      pos = wrap(pos);
      write(pos);
    };

    const tick = (now: number) => {
      const dt = Math.min(now - (last || now), 50);
      last = now;
      const drifting =
        looping() &&
        band.hasAttribute("data-playing") &&
        document.visibilityState === "visible" &&
        !hovered &&
        !touching &&
        !drag &&
        now - lastUser > RESUME_MS;
      if (drifting) {
        pos = wrap(pos + (setW / (wide.matches ? LOOP_MS.wide : LOOP_MS.mobile)) * dt);
        write(pos);
      }
      frame = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (Math.abs(el.scrollLeft - written) <= 1) return;
      // A person scrolled (wheel, trackpad, swipe, keyboard): follow them, and wrap.
      lastUser = performance.now();
      const p = wrap(el.scrollLeft);
      pos = p;
      if (Math.abs(p - el.scrollLeft) > 1) {
        if (drag) drag.start += p - el.scrollLeft;
        write(p);
      } else {
        written = el.scrollLeft;
      }
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = false;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        touching = true;
        return;
      }
      if (e.button !== 0) return;
      drag = { x: e.clientX, start: el.scrollLeft, moved: false };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerType !== "mouse") return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < DRAG_PX) return;
      if (!drag.moved) {
        drag.moved = true;
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "";
      }
      lastUser = performance.now();
      el.scrollLeft = drag.start - dx;
      // onScroll follows and wraps (moving drag.start with it).
    };
    const onUp = (e: PointerEvent) => {
      lastUser = performance.now();
      if (e.pointerType !== "mouse") {
        touching = false;
        return;
      }
      if (drag?.moved) {
        delete el.dataset.dragging;
        // The click that ends a drag must not open About.
        const block = (c: MouseEvent) => {
          c.preventDefault();
          c.stopPropagation();
        };
        el.addEventListener("click", block, { capture: true, once: true });
        setTimeout(() => el.removeEventListener("click", block, { capture: true }), 0);
      }
      drag = null;
    };
    const noDragImage = (e: DragEvent) => e.preventDefault();
    // Shift + wheel scrolls sideways. macOS already sends it as a horizontal scroll; other
    // systems may not, so turn a vertical shift-scroll into a horizontal one here. Without
    // Shift a vertical wheel is left alone and moves the page.
    const onWheel = (e: WheelEvent) => {
      if (!e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    };

    const ro = new ResizeObserver(measure);
    ro.observe(track);
    reduced.addEventListener("change", measure);
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("dragstart", noDragImage);
    el.addEventListener("wheel", onWheel, { passive: false });
    measure();
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      reduced.removeEventListener("change", measure);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("dragstart", noDragImage);
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <div ref={ref} data-band-row className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {children}
    </div>
  );
}
