"use client";

import { usePathname } from "next/navigation";
import { Suspense, useLayoutEffect, useSyncExternalStore } from "react";
import { HaloLoader } from "./HaloLoader";

/**
 * The halo loader, only when a navigation is slow. On a normal connection nobody sees it.
 *
 * - A navigation is pending from an internal link click or back / forward to another path, or
 *   while a loading.tsx fallback (<RouteLoading>) is mounted, until the new page has rendered.
 * - Nothing for the first 400ms; then the loader fades in over 200ms. Once fully in, it stays at
 *   least 300ms, then fades out over 200ms. Reduced motion: no fades, the same timings.
 * - While it's up, the new page's load sequence (label, h1 lines, lede…) is held
 *   (html[data-halo-hold] in globals.css) and plays as the loader fades out.
 * - It covers the content area only: below the 60px top bar under 1194px; at 1194 and up, under
 *   the logo and the site nav, which are raised above it while it shows.
 */
const DELAY = 400;
const FADE = 200;
const MIN_SHOWN = 300;
/** A pending navigation that never completes (a link whose click was cancelled) gives up. */
const GIVE_UP = 30_000;

type Phase = "idle" | "waiting" | "in" | "out";

let phase: Phase = "idle";
/** Opacity transition for the current phase change, ms (0: jump). */
let fadeMs = 0;
let clickPending = false;
let fallbacks = 0;
let hydrated = false;
let shownAt = 0;
let showTimer: ReturnType<typeof setTimeout> | undefined;
let leaveTimer: ReturnType<typeof setTimeout> | undefined;
let giveUpTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function set(next: Phase, fade = 0) {
  phase = next;
  fadeMs = reducedMotion() ? 0 : fade;
  const root = document.documentElement;
  // Raises the site header above the overlay (globals.css) for as long as the overlay exists.
  root.toggleAttribute("data-halo-loading", next !== "idle");
  listeners.forEach((l) => l());
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function hold(on: boolean) {
  document.documentElement.toggleAttribute("data-halo-hold", on);
}

/** A navigation began at `t0` (performance.now() time). */
function begin(t0 = performance.now()) {
  clearTimeout(giveUpTimer);
  giveUpTimer = setTimeout(() => {
    clickPending = false;
    settle();
  }, GIVE_UP);

  if (phase === "out") {
    // Back before it had gone: stay up, the minimum already served.
    clearTimeout(leaveTimer);
    set("in", FADE);
    return;
  }
  if (phase !== "idle") return;
  const elapsed = performance.now() - t0;
  // Already past the fade-in (a hard load that showed the CSS fallback): no fade.
  const show = () => {
    shownAt = performance.now();
    set("in", elapsed >= DELAY + FADE ? 0 : FADE);
  };
  if (elapsed >= DELAY) return show();
  set("waiting");
  showTimer = setTimeout(show, DELAY - elapsed);
}

/** Re-checks after any change: ends the loader once nothing is pending. */
function settle() {
  if (clickPending || fallbacks > 0) return;
  clearTimeout(giveUpTimer);
  if (phase === "waiting") {
    clearTimeout(showTimer);
    set("idle");
    return;
  }
  if (phase !== "in") return;
  // The new page is in the DOM under the loader: hold its load sequence until the fade-out.
  hold(true);
  const fadeIn = reducedMotion() ? 0 : FADE;
  const wait = Math.max(0, shownAt + fadeIn + MIN_SHOWN - performance.now());
  clearTimeout(leaveTimer);
  leaveTimer = setTimeout(() => {
    hold(false);
    set("out", FADE);
    leaveTimer = setTimeout(() => set("idle"), reducedMotion() ? 0 : FADE);
  }, wait);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Internal page links that change the path: not new tabs, downloads, files, hashes or queries. */
function isRouteLink(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const a = (e.target as Element | null)?.closest?.("a[href]");
  if (!(a instanceof HTMLAnchorElement)) return false;
  if (a.target && a.target !== "_self") return false;
  if (a.hasAttribute("download")) return false;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return false;
  if (/\.[a-z0-9]+$/i.test(url.pathname)) return false; // /docs/cv.pdf and other files
  return url.pathname !== location.pathname;
}

/** In <PageShell>, once. Renders the overlay; tracks clicks, back / forward and path changes. */
export function NavLoader() {
  const current = useSyncExternalStore(subscribe, () => phase, () => "idle" as Phase);

  useLayoutEffect(() => {
    hydrated = true;
    // From here the overlay is the visible loader; loading.tsx fallbacks only register.
    document.documentElement.toggleAttribute("data-halo-js", true);
    let lastPath = location.pathname;

    const onClick = (e: MouseEvent) => {
      if (!isRouteLink(e)) return;
      clickPending = true;
      begin();
    };
    const onPop = () => {
      if (location.pathname === lastPath) return; // hash changes
      clickPending = true;
      begin();
    };
    const onPath = () => {
      lastPath = location.pathname;
    };
    // Capture: runs before <Link> handles the click, whatever stops propagation below it.
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    window.addEventListener("halo:path", onPath);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("halo:path", onPath);
    };
  }, []);

  const visible = current === "in";
  return (
    <>
      <Suspense fallback={null}>
        <PathWatch />
      </Suspense>
      {current !== "idle" && (
        <div
          aria-hidden={!visible}
          className="fixed inset-x-0 top-[60px] bottom-0 z-[25] flex items-center justify-center bg-bg desktop:top-0"
          style={{
            opacity: visible ? 1 : 0,
            transition: `opacity ${fadeMs}ms ease-out`,
            pointerEvents: visible ? "auto" : "none",
          }}
        >
          <HaloLoader />
        </div>
      )}
    </>
  );
}

/** The new page has rendered when the path changes (unless a loading.tsx fallback is up). */
function PathWatch() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    window.dispatchEvent(new Event("halo:path"));
    if (!clickPending) return;
    clickPending = false;
    settle();
  }, [pathname]);
  return null;
}

/**
 * The loading.tsx fallback. Registers a pending navigation for as long as it's mounted (it
 * unmounts when the page arrives). Before hydration it is also the visible loader, shown by CSS
 * after 400ms ([data-halo-route] in globals.css); once <NavLoader> is running, the overlay is.
 */
export function RouteLoading() {
  useLayoutEffect(() => {
    fallbacks += 1;
    // Mounted during hydration: the page has been loading since navigation start.
    begin(hydrated ? performance.now() : 0);
    return () => {
      fallbacks -= 1;
      settle();
    };
  }, []);

  return (
    <div
      data-halo-route
      className="flex min-h-[calc(100dvh-60px)] items-center justify-center desktop:min-h-dvh"
    >
      <HaloLoader />
    </div>
  );
}
