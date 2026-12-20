"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { OUTSIDE_WORK_ID } from "./OutsideWorkCue";

/** Space kept between the poster content and the band's top edge at the end of the pin (the
 *  band's own 48px top padding sits under it), so the drifting tags stay clear. */
const PIN_CLEAR = 8;

/** Document top of an element from offsetTop/offsetParent: layout only, so the pin, the intro
 *  and the tags' drift (all transforms) don't change it. */
function docTop(el: HTMLElement): number {
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
  return y;
}

/**
 * --pin on <html>, Home ≥ 834 (globals.css, "First-screen pin"): how far the page scrolls while the
 * first screen holds still and the band slides up over its footer. Until the band would reach the
 * poster content (the centre column and the tags with their captions), and never more than the
 * page can scroll. 0 below 834 and with reduced motion (the CSS doesn't run there either).
 */
function measurePin(band: HTMLElement) {
  const html = document.documentElement;
  const main = document.getElementById("main");
  const on =
    window.matchMedia("(min-width: 52.125rem)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!on || !main) {
    html.style.setProperty("--pin", "0px");
    return;
  }
  const parts = [
    ...main.querySelectorAll<HTMLElement>("[data-home-column], [data-home-tags] > li"),
  ];
  const contentBottom = Math.max(0, ...parts.map((el) => docTop(el) + el.offsetHeight));
  const bandTop = docTop(band);
  const maxScroll = html.scrollHeight - window.innerHeight;
  const pin = Math.max(0, Math.min(bandTop - contentBottom - PIN_CLEAR, maxScroll));
  html.style.setProperty("--pin", `${Math.round(pin)}px`);
}

/**
 * <PhotoBand>'s client shell: renders it on Home only, and watches it with one
 * IntersectionObserver. [data-playing] while any of it is on screen (<PhotoBandScroller> drifts
 * only then); [data-revealed] the first time it appears (the row rises 40px and fades in once,
 * then stays). It also sets --pin, the first-screen pin length (measurePin).
 * z-15 on the page background: above the pinned first screen's footer, below the poster (#main,
 * Home ≥ 834, globals.css "First-screen pin"), the fixed logo and sidebar (z-20) and the sticky
 * tablet/mobile top bar (z-30), so the band never hides the navigation. usePathname sits in a Suspense boundary, as in <NavLinks>.
 */
export function PhotoBandFrame({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <HomeOnly>{children}</HomeOnly>
    </Suspense>
  );
}

function HomeOnly({ children }: { children: ReactNode }) {
  return usePathname() === "/" ? <Band>{children}</Band> : null;
}

function Band({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Ratios, not isIntersecting: at ≥ 834 the band starts exactly at the bottom of the first
    // screen, and an edge that only touches the viewport counts as intersecting.
    const observer = new IntersectionObserver(
      ([entry]) => {
        el.toggleAttribute("data-playing", entry.intersectionRatio > 0);
        if (entry.intersectionRatio >= 0.1) el.setAttribute("data-revealed", "");
      },
      { threshold: [0, 0.1] },
    );
    observer.observe(el);

    const measure = () => measurePin(el);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const main = document.getElementById("main");
    if (main) ro.observe(main);
    const queries = ["(min-width: 52.125rem)", "(prefers-reduced-motion: reduce)"].map((q) => window.matchMedia(q));
    queries.forEach((q) => q.addEventListener("change", measure));
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    measure();

    // The pinned footer row stays "on screen" under the band, so the browser won't scroll to a
    // link focused there (Tab to LinkedIn, Email, Cookie settings…). Scroll back up to it.
    const onFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("#main ~ footer")) return;
      if (target.getBoundingClientRect().bottom <= el.getBoundingClientRect().top) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    };
    document.addEventListener("focusin", onFocus);

    return () => {
      observer.disconnect();
      ro.disconnect();
      queries.forEach((q) => q.removeEventListener("change", measure));
      window.removeEventListener("resize", measure);
      document.removeEventListener("focusin", onFocus);
      document.documentElement.style.removeProperty("--pin");
    };
  }, []);

  return (
    <section ref={ref} id={OUTSIDE_WORK_ID} aria-label="Photos from my life outside work" data-photo-band className="relative z-[15] overflow-hidden bg-bg pt-6 pb-8">
      {children}
    </section>
  );
}
