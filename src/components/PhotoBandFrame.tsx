"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";

/**
 * <PhotoBand>'s client shell: renders it on Home only, and watches it with one
 * IntersectionObserver. [data-playing] while any of it is on screen (the drift runs only then);
 * [data-revealed] the first time it appears (the rows rise 40px and fade in once, then stay).
 * z-30 on the page background: ≥ 1194 the fixed logo and sidebar (z-20) pass under the band
 * instead of over the photos. usePathname sits in a Suspense boundary, as in <NavLinks>.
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
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} aria-label="Photos from my life outside work" data-photo-band className="relative z-30 overflow-hidden bg-bg pt-6 pb-8">
      {children}
    </section>
  );
}
