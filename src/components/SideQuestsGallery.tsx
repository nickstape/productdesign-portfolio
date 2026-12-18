"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ImageReveal } from "./motion";

type Props = {
  /** Captions, same order as `slides`. */
  captions: string[];
  /** One rendered <ContentImage> per item. Built on the server (ContentImage reads the file system). */
  slides: ReactNode[];
  /** Desktop display heights in px, same order. */
  heights: number[];
  /** Intrinsic width / height of each photo, same order: reserves its width before it loads. */
  ratios: number[];
};

/** Fade width at each edge (desktop), shown only when there's more content that way. */
const FADE_LEFT = "110px";
const FADE_RIGHT = "160px";
/** Pointer travel before a mouse press counts as a drag. */
const DRAG_THRESHOLD = 4;

/**
 * ".side quests gallery" on /about, ≥ 834px only (phones get <CardStack>).
 * Figma "About — 1194" (3407:1788): a filmstrip from the content column to the right
 *   edge of the viewport. Mixed heights on one baseline, no snap. Trackpad, shift+wheel (native),
 *   mouse drag and arrow keys. Edge fades only where more content is hidden.
 * Motion: each slide fades in (<ImageReveal>) when it enters, including slides
 * scrolled in sideways. The sizing rules sit on its inner wrapper, so they still reach the image.
 */
export function SideQuestsGallery({ captions, slides, heights, ratios }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const drag = useRef<{ id: number; x: number; scroll: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);

  /** Scroll position of each item's start, allowing for the scroller's scroll-padding. */
  const targets = useCallback(() => {
    const el = scroller.current;
    if (!el) return [];
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const track = el.firstElementChild;
    if (!track) return [];
    return Array.from(track.children, (item) => (item as HTMLElement).offsetLeft - pad);
  }, []);

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const x = el.scrollLeft;
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ left: x > 1, right: x < max - 1 });
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    update();
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    // Shift + vertical wheel → horizontal. macOS already sends these as deltaX (left alone here);
    // other platforms and some mice don't. Lets the page scroll once the strip hits an end.
    const onWheel = (e: WheelEvent) => {
      if (!e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = el.scrollWidth - el.clientWidth;
      if ((e.deltaY < 0 && el.scrollLeft <= 0) || (e.deltaY > 0 && el.scrollLeft >= max - 1)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
      ro.disconnect();
    };
  }, [update]);

  const scrollToX = (left: number) => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.current?.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const el = scroller.current;
    if (!el) return;
    const x = el.scrollLeft;
    const t = targets();
    let next: number | undefined;
    if (e.key === "ArrowRight") next = t.find((pos) => pos > x + 2);
    else if (e.key === "ArrowLeft") next = [...t].reverse().find((pos) => pos < x - 2);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = el.scrollWidth;
    else return;
    e.preventDefault();
    if (next !== undefined) scrollToX(Math.max(0, next));
  };

  // Mouse drag only: touch and pen already scroll natively.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !scroller.current) return;
    drag.current = { id: e.pointerId, x: e.clientX, scroll: scroller.current.scrollLeft, moved: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = scroller.current;
    if (!d || !el || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < DRAG_THRESHOLD) return;
    if (!d.moved) {
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    el.scrollLeft = d.scroll - dx;
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (scroller.current?.hasPointerCapture(e.pointerId)) scroller.current.releasePointerCapture(e.pointerId);
    drag.current = null;
    setDragging(false);
  };

  const fades = {
    "--fade-l": edges.left ? FADE_LEFT : "0px",
    "--fade-r": edges.right ? FADE_RIGHT : "0px",
  } as CSSProperties;

  return (
    <div>
      {/* Bleeds out of main to the viewport's right edge (including the empty band beside the
          centred layout ≥ 1440, as in "About — 1920"). */}
      <div
        ref={scroller}
        role="region"
        aria-label="Side quests gallery"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
        style={fades}
        className={`relative -mr-(--page-right) overflow-x-auto overscroll-x-contain [scrollbar-width:none] [mask-image:linear-gradient(to_right,transparent,black_var(--fade-l),black_calc(100%-var(--fade-r)),transparent)] focus-visible:outline-offset-[-2px] [&::-webkit-scrollbar]:hidden ${
          dragging ? "cursor-grabbing select-none" : "cursor-grab"
        }`}
      >
        <ul className="flex w-max items-end gap-2 pr-(--page-right)">
          {slides.map((slide, i) => (
            <li
              key={captions[i]}
              style={{ "--h": `${heights[i]}px`, "--ar": ratios[i] } as CSSProperties}
              className="flex shrink-0 flex-col gap-1"
            >
              <p className="font-sans text-label whitespace-nowrap text-text">
                <span aria-hidden="true">• </span>
                {captions[i]}
              </p>
              {/* Explicit size on the image (or its placeholder), never cropped: the display
                  height × the manifest's ratio. */}
              <ImageReveal innerClassName="[&>*]:aspect-(--ar) [&>*]:h-[var(--h)] [&>*]:w-[calc(var(--h)*var(--ar))] [&>*]:object-cover [&_img]:pointer-events-none">
                {slide}
              </ImageReveal>
            </li>
          ))}
        </ul>
      </div>

      <p aria-hidden="true" className="mt-3 font-mono text-[calc(11px*var(--text-scale))] text-muted">
        Drag or scroll →
      </p>
    </div>
  );
}
