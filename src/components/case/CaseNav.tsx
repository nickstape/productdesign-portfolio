"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { OVERVIEW_ID, type CaseToc } from "@/lib/case-toc";

/** The detail region's id: the target of the button's aria-controls. */
export const DETAIL_ID = "case-detail";

type State = {
  expanded: boolean;
  /** true: the next open / close happens without the height animation (nav jumps, hash links). */
  instant: boolean;
};

type CaseNavValue = {
  toc: CaseToc;
  expanded: boolean;
  instant: boolean;
  /** Open or close the detail. `instant` skips the animation. */
  setExpanded: (expanded: boolean, opts?: { instant?: boolean }) => void;
  /** The section in view (scroll-spy). */
  active: string;
  /** Open the detail first if `id` is inside it, then scroll there (offset: --case-scroll-offset). */
  goTo: (id: string) => void;
};

const Ctx = createContext<CaseNavValue | null>(null);

export function useCaseNav(): CaseNavValue {
  const v = use(Ctx);
  if (!v) throw new Error("useCaseNav must be used inside <CaseNavProvider>");
  return v;
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollOffset() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--case-scroll-offset");
  return parseFloat(v) || 0;
}

/**
 * Case study page state, shared by <Detail>, <CaseSidebar> (≥ 1194) and <JumpBar> (< 1194):
 * whether the full case study is open, which section is in view, and goTo().
 * A URL hash that names a detail section (e.g. #ui-flow) opens the detail on load and scrolls there.
 */
export function CaseNavProvider({ toc, children }: { toc: CaseToc; children: ReactNode }) {
  const [state, setState] = useState<State>({ expanded: false, instant: false });
  // Read by goTo() and the scroll-spy without re-subscribing. Kept in step after each commit.
  const expandedRef = useRef(false);
  useLayoutEffect(() => {
    expandedRef.current = state.expanded;
  }, [state.expanded]);

  const detailIds = useMemo(() => new Set(toc.detail.map((i) => i.id)), [toc]);
  const allIds = useMemo(() => [...toc.summary, ...toc.detail].map((i) => i.id), [toc]);

  const setExpanded = useCallback((expanded: boolean, opts?: { instant?: boolean }) => {
    setState({ expanded, instant: Boolean(opts?.instant) });
  }, []);

  // ---- Scroll-spy -------------------------------------------------------------------------
  const [active, setActive] = useState<string>(OVERVIEW_ID);
  // While goTo() is smooth-scrolling, the spy would flick through every section on the way.
  const lockUntil = useRef(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (performance.now() < lockUntil.current) return;
      const line = scrollOffset() + 24;
      const region = document.getElementById(DETAIL_ID);
      // Collapsed: sections below the teaser are clipped; they don't count as visible.
      const clipBottom = !expandedRef.current && region ? region.getBoundingClientRect().bottom : Infinity;
      const visible = allIds.filter((id) => {
        const el = document.getElementById(id);
        if (!el || !el.getClientRects().length) return false; // hidden at this size (<Desktop>/<Mobile>)
        return !detailIds.has(id) || el.getBoundingClientRect().top < clipBottom;
      });
      let current = visible[0] ?? OVERVIEW_ID;
      for (const id of visible) {
        if (document.getElementById(id)!.getBoundingClientRect().top <= line) current = id;
      }
      // At the very bottom the last sections can't reach the line: count the last visible one.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom && visible.length) current = visible[visible.length - 1];
      setActive(current);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [allIds, detailIds, state.expanded]);

  // ---- goTo -----------------------------------------------------------------------------
  const goTo = useCallback(
    (id: string) => {
      if (detailIds.has(id) && !expandedRef.current) {
        // Open instantly and synchronously, so the target has its real position before we scroll.
        flushSync(() => setState({ expanded: true, instant: true }));
      }
      const behavior: ScrollBehavior = reducedMotion() ? "auto" : "smooth";
      lockUntil.current = performance.now() + (behavior === "smooth" ? 900 : 0);
      setActive(id);
      const el = document.getElementById(id);
      if (id === OVERVIEW_ID) window.scrollTo({ top: 0, behavior });
      else el?.scrollIntoView({ behavior, block: "start" }); // lands at scroll-margin-top
      history.replaceState(null, "", `#${id}`);
      el?.focus({ preventScroll: true });
    },
    [detailIds],
  );

  // ---- Hash links: #ui-flow on load (or a later hash change) opens the detail ------------
  // Open, then scroll once the open state has committed (<Detail> sets its height in a layout
  // effect, which runs before this effect).
  const pendingScroll = useRef<string | null>(null);
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!detailIds.has(id)) return;
      if (expandedRef.current) {
        document.getElementById(id)?.scrollIntoView({ block: "start" });
        return;
      }
      pendingScroll.current = id;
      setState({ expanded: true, instant: true });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [detailIds]);

  useEffect(() => {
    const id = pendingScroll.current;
    if (!state.expanded || !id) return;
    pendingScroll.current = null;
    lockUntil.current = 0;
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, [state.expanded]);

  const value = useMemo<CaseNavValue>(
    () => ({ toc, expanded: state.expanded, instant: state.instant, setExpanded, active, goTo }),
    [toc, state, setExpanded, active, goTo],
  );

  return <Ctx value={value}>{children}</Ctx>;
}
