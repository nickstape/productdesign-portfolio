"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { TABLET_FRAMES, TAG_DISSOLVE, type HomeTag } from "@/content/home-tags";
import { Reveal } from "./motion";

/** px: `a` at viewport width w0, `b` at w1, linear in between (100% = the field = viewport width). */
function lerpPx(a: number, b: number, w0: number, w1: number): string {
  if (a === b) return `${a}px`;
  const slope = ((b - a) / (w1 - w0)).toFixed(5);
  return `calc(${a}px + ${slope} * (100% - ${w0}px))`;
}

/**
 * %: `a` at viewport width w0, `b` at w1, linear in between. tan(atan2(x, y)) = x / y turns the
 * length ratio into a plain number (CSS can't divide a length by a length directly).
 */
function lerpPct(a: number, b: number, w0: number, w1: number): string {
  if (a === b) return `${a}%`;
  const t = `clamp(0, tan(atan2(100vw - ${w0}px, ${w1 - w0}px)), 1)`;
  return `calc(${a}% + ${(b - a).toFixed(2)}% * ${t})`;
}

/**
 * --l-tablet / --t-tablet (834–1193, from one Figma frame to the next) and --l-desk / --t-desk
 * (≥ 1194), picked by the breakpoint classes on the <li>. Tops are % of the field, which covers
 * the Home content area.
 */
function placement({ tablet: p, desktop }: HomeTag): CSSProperties {
  const [w0, w1] = TABLET_FRAMES;
  return {
    "--l-tablet": lerpPx(p[0][0], p[1][0], w0, w1),
    "--t-tablet": lerpPct(p[0][1], p[1][1], w0, w1),
    "--l-desk": desktop.maxLeft ? `min(${desktop.left}%, ${desktop.maxLeft})` : `${desktop.left}%`,
    "--t-desk": `${desktop.top}%`,
  } as CSSProperties;
}

/** Real hover only: a mouse or trackpad, never a touch screen (no hover-as-first-tap on iOS). */
const FINE_HOVER = "(hover: hover) and (pointer: fine)";

/* ---- Living tags: after the intro, ≥ 834px, motion allowed ---- */

/** Drift: the largest offset in px on each axis (one sine per axis). */
const DRIFT_AXIS = 2.8;
/** Drift loop length in ms, picked per tag in this range so no two move in step. */
const DRIFT_PERIOD: [number, number] = [6000, 9000];
/** Lean away from the cursor: the largest offset in px, and the cursor distance where it fades to 0. */
const LEAN_PX = 6;
const LEAN_RADIUS = 320;
/** Drift and lean together never take a tag further than this from its resting place: the lean
    gives way, the drift doesn't. */
const LIVING_MAX_PX = 6;
/** A tag whose card closes eases from where it held back onto its living path over this. */
const RESUME_MS = 300;
/** Lean spring (mass 1), settling in about 300ms with a hint of overshoot. */
const SPRING_K = 170;
const SPRING_C = 22;
/** Corner square blink: 1 → 0.4 → 1, at a random moment every 4–8s per tag. */
const BLINK_EVERY: [number, number] = [4000, 8000];
const BLINK_MS = 1200;

const LIVING_QUERY = "(min-width: 52.125rem) and (prefers-reduced-motion: no-preference)";
const LEAN_QUERY = "(hover: hover) and (pointer: fine)";

const between = ([a, b]: [number, number]) => a + Math.random() * (b - a);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * How much of the lean (lx, ly) fits on top of the drift (dx, dy) inside LIVING_MAX_PX: 1 when it
 * all fits, less when it would pass the cap. The drift alone never does (at most 2.8 × √2 ≈ 4).
 */
function leanShare(dx: number, dy: number, lx: number, ly: number): number {
  const max2 = LIVING_MAX_PX * LIVING_MAX_PX;
  const ll = lx * lx + ly * ly;
  if (ll === 0 || (dx + lx) ** 2 + (dy + ly) ** 2 <= max2) return 1;
  // |d + s·l| = max, solved for s.
  const dl = dx * lx + dy * ly;
  const dd = dx * dx + dy * dy;
  return Math.max(0, (-dl + Math.sqrt(Math.max(0, dl * dl - ll * (dd - max2)))) / ll);
}

type Live = {
  li: HTMLElement;
  /** The wrapper that moves (transform only); the <li> keeps its place for measuring. */
  body: HTMLElement;
  square: HTMLElement | null;
  /** Drift clock in ms: stands still while the tag holds, so it resumes without a jump. */
  t: number;
  px: number;
  py: number;
  phase: [number, number];
  /** Lean spring position and velocity. */
  lx: number;
  ly: number;
  vx: number;
  vy: number;
  hovered: boolean;
  /** Last offset written, the pose it holds while its card is open, and when it let go. */
  x: number;
  y: number;
  held: { x: number; y: number } | null;
  resumeAt: number;
  blink?: ReturnType<typeof setTimeout>;
};

/**
 * The tags' "living" state: a slow 6–9s drift of ±2.8px per axis, out of step, the corner squares
 * blinking now and then, and, with a mouse, a spring lean away from the cursor. Drift and lean
 * together stay within 6px of the resting place. A tag whose card is open (`openRef`, however it
 * opened) or that is under the mouse holds still, so the card never moves under the reader; when
 * it closes the tag eases back onto its path over 300ms. Starts once <HomeIntro> is over, pauses
 * while the tab is hidden, never runs with reduced motion or below 834px. Transform and opacity only.
 */
function useLivingTags(ref: RefObject<HTMLElement | null>, openRef: RefObject<number | null>) {
  useEffect(() => {
    const field = ref.current;
    if (!field) return;
    const html = document.documentElement;
    const living = window.matchMedia(LIVING_QUERY);
    const leanMq = window.matchMedia(LEAN_QUERY);

    const tags: Live[] = Array.from(field.querySelectorAll<HTMLElement>(":scope > li")).flatMap((li) => {
      const body = li.querySelector<HTMLElement>("[data-tag-live]");
      if (!body) return [];
      return [
        {
          li,
          body,
          square: li.querySelector<HTMLElement>("[data-tag-square]"),
          t: 0,
          px: between(DRIFT_PERIOD),
          py: between(DRIFT_PERIOD),
          phase: [Math.random() * Math.PI * 2, Math.random() * Math.PI * 2],
          lx: 0,
          ly: 0,
          vx: 0,
          vy: 0,
          hovered: false,
          x: 0,
          y: 0,
          held: null,
          resumeAt: -Infinity,
        },
      ];
    });

    let running = false;
    let frame = 0;
    let last = 0;
    let cursor: { x: number; y: number } | null = null;

    const tick = (now: number) => {
      // Capped so a long frame (or a resume) never throws the spring.
      const dt = Math.min(now - (last || now), 50);
      last = now;
      const s = dt / 1000;
      tags.forEach((tag, i) => {
        const holding = tag.hovered || openRef.current === i;
        if (holding && !tag.held) {
          tag.held = { x: tag.x, y: tag.y };
          tag.vx = tag.vy = 0; // no fling when it lets go
        }
        if (!holding && tag.held && tag.resumeAt < 0) tag.resumeAt = now;
        if (holding) tag.resumeAt = -Infinity;
        if (!holding) {
          tag.t += dt;
          // Lean target: away from the cursor, stronger the nearer it is.
          let tx = 0;
          let ty = 0;
          if (cursor && leanMq.matches) {
            const r = tag.li.getBoundingClientRect();
            const dx = r.left + r.width / 2 - cursor.x;
            const dy = r.top + r.height / 2 - cursor.y;
            const d = Math.hypot(dx, dy);
            if (d > 0 && d < LEAN_RADIUS) {
              const k = (LEAN_PX * (1 - d / LEAN_RADIUS)) / d;
              tx = dx * k;
              ty = dy * k;
            }
          }
          tag.vx += (SPRING_K * (tx - tag.lx) - SPRING_C * tag.vx) * s;
          tag.vy += (SPRING_K * (ty - tag.ly) - SPRING_C * tag.vy) * s;
          tag.lx += tag.vx * s;
          tag.ly += tag.vy * s;
        }
        // One sine per axis on its own period: a loose loop, ±2.8px each way.
        const dx = DRIFT_AXIS * Math.sin((tag.t / tag.px) * Math.PI * 2 + tag.phase[0]);
        const dy = DRIFT_AXIS * Math.sin((tag.t / tag.py) * Math.PI * 2 + tag.phase[1]);
        const share = leanShare(dx, dy, tag.lx, tag.ly);
        let x = dx + tag.lx * share;
        let y = dy + tag.ly * share;
        if (tag.held) {
          // Holding: stay put. Let go: ease from the held pose onto the path (both within the cap,
          // so every step between them is too).
          const p = holding ? 0 : Math.min((now - tag.resumeAt) / RESUME_MS, 1);
          const e = easeInOut(p);
          x = tag.held.x + (x - tag.held.x) * e;
          y = tag.held.y + (y - tag.held.y) * e;
          if (p >= 1) {
            tag.held = null;
            tag.resumeAt = -Infinity;
          }
        }
        tag.x = x;
        tag.y = y;
        tag.body.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });
      frame = requestAnimationFrame(tick);
    };

    const blink = (tag: Live, i: number) => {
      tag.blink = setTimeout(() => {
        // Not while the tag is open (its square is the light "open" square then).
        if (!tag.hovered && openRef.current !== i && !tag.li.matches(":focus-within")) {
          tag.square?.animate([{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], {
            duration: BLINK_MS,
            easing: "ease-in-out",
          });
        }
        blink(tag, i);
      }, between(BLINK_EVERY));
    };

    const start = () => {
      if (running) return;
      running = true;
      last = 0;
      frame = requestAnimationFrame(tick);
      tags.forEach(blink);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
      for (const tag of tags) {
        clearTimeout(tag.blink);
        tag.square?.getAnimations().forEach((a) => a.cancel());
      }
    };

    const reset = () => {
      for (const tag of tags) {
        tag.body.style.transform = "";
        tag.lx = tag.ly = tag.vx = tag.vy = tag.x = tag.y = 0;
        tag.held = null;
        tag.resumeAt = -Infinity;
      }
    };

    /** Runs only when every condition holds; pausing (tab hidden) keeps the pose, the rest reset it. */
    const sync = () => {
      const introOver = html.dataset.intro !== "pending" && html.dataset.intro !== "play";
      if (!living.matches || !introOver) {
        stop();
        reset();
      } else if (document.visibilityState === "hidden") {
        stop();
      } else {
        start();
      }
    };

    const onMove = (e: PointerEvent) => {
      cursor = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null;
    };
    const onOut = () => {
      cursor = null;
    };
    const hover = tags.map((tag) => {
      const enter = (e: PointerEvent) => {
        if (e.pointerType === "mouse") tag.hovered = true;
      };
      const leave = () => {
        tag.hovered = false;
      };
      tag.li.addEventListener("pointerenter", enter);
      tag.li.addEventListener("pointerleave", leave);
      return () => {
        tag.li.removeEventListener("pointerenter", enter);
        tag.li.removeEventListener("pointerleave", leave);
      };
    });

    const intro = new MutationObserver(sync);
    intro.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
    living.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointermove", onMove, { passive: true });
    html.addEventListener("pointerleave", onOut);
    sync();

    return () => {
      stop();
      reset();
      intro.disconnect();
      living.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      html.removeEventListener("pointerleave", onOut);
      hover.forEach((off) => off());
    };
  }, [ref, openRef]);
}

type Props = {
  tags: HomeTag[];
  /** One rendered <ContentImage> per tag, same order. Built on the server (ContentImage reads the file system). */
  previews: ReactNode[];
  /** Load-sequence step of the first tag; each next tag is one step later (one by one). */
  load: number;
};

/**
 * Home page project tags, ≥ 834px (below that the home page is <MobileHome>, without tags):
 * positioned around the centre column with a hover/focus preview card, one open at a time.
 * The tags are the selected work: each opens its case study (click, or Tab + Enter); Payments
 * (TNS, in progress) only opens its card. Esc or a click outside closes the open card however it
 * was opened (WCAG 1.4.13). After the intro the tags drift,
 * blink and lean away from a mouse cursor (useLivingTags).
 * The field is absolute over the whole content area (above the wordmark); open cards may hang
 * over the wordmark and stay on top of it.
 * Load sequence: the tags fade up one by one, steps `load`, `load` + 1 … The reveal sits on an
 * inner wrapper, so the <li>'s placement and the intro's transform are untouched; it takes no
 * space of its own (the <li> is already sized by the chip). The living state moves a wrapper
 * between the two ([data-tag-live]).
 */
export function ProjectTags({ tags, previews, load }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const field = useRef<HTMLUListElement>(null);
  // The open card's index, for useLivingTags' frame loop (read there, never rendered from).
  const openRef = useRef<number | null>(null);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  useLivingTags(field, openRef);

  // A card opened by hover has no focused control to take the key, so listen on the document.
  // A tap or click outside the open tag closes it too (an in-progress tag opens on click, and
  // Safari doesn't focus a clicked button, so blur alone wouldn't close it).
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    const onPointer = (e: PointerEvent) => {
      const li = field.current?.children[open];
      if (!li?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    // data-home-tags / data-tag: hooks for <HomeIntro> and its styles in globals.css.
    <ul ref={field} aria-label="Projects" data-home-tags className="pointer-events-none absolute inset-0">

      {tags.map((tag, i) => (
        <Tag
          key={tag.label}
          tag={tag}
          load={load + i}
          preview={previews[i]}
          open={open === i}
          onOpen={() => setOpen(i)}
          onClose={() => setOpen((cur) => (cur === i ? null : cur))}
        />
      ))}
    </ul>
  );
}

type TagProps = {
  tag: HomeTag;
  /** Load-sequence step. */
  load: number;
  preview: ReactNode;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
};

/** The card's left edge, from the tag's left edge (Figma). */
const CARD_X = 6;
const CARD_W = 280;
/** Half the extra width the 3° turn adds to the 280 × 236 card. */
const CARD_TURN = 6;

/**
 * Default: outlined chip with a green corner square, the project name under it (same control). Open (mouse hover or keyboard focus): green chip, dark
 * label, light square; the preview card rises 14px into place under it.
 */
/** The card's full height below (or above) the tag: 18px bridge + the 236px card + its 3° turn. */
const CARD_DROP = 18 + 236 + 12;

function Tag({ tag, load, preview, open, onOpen, onClose }: TagProps) {
  const captionId = useId();
  const item = useRef<HTMLLIElement>(null);
  // Open upward when the card wouldn't fit below the tag: above the bottom of the window, and on
  // Home above the photo band once it has slid up over the footer (the poster's one-screen box
  // clips at the band's top edge, so a card hanging below would be cut off). Measured before
  // paint each time it opens.
  const [up, setUp] = useState(false);
  useLayoutEffect(() => {
    const li = item.current;
    if (!open || !li) return;
    const band = document.querySelector("[data-photo-band]")?.getBoundingClientRect().top ?? Infinity;
    const floor = Math.min(window.innerHeight, band);
    setUp(li.getBoundingClientRect().bottom + CARD_DROP > floor);
  }, [open]);
  const duration = { transitionDuration: `${tag.durationMs}ms` };

  // Where the card would run past the right edge of the field (narrower screens), pull it left
  // just enough. Offsets ignore transforms, so the intro and the parallax don't disturb this.
  useEffect(() => {
    const li = item.current;
    const field = li?.offsetParent as HTMLElement | null;
    if (!li || !field) return;
    const fit = () => {
      const over = li.offsetLeft + CARD_X + CARD_W + CARD_TURN - field.clientWidth;
      li.style.setProperty("--card-nudge", `${Math.min(0, -over)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(field);
    return () => ro.disconnect();
  }, []);

  // Under the chip, part of the same control: "NIBSS Direct Debit", or "TNS · in progress".
  const project = tag.shortName ?? tag.name;
  const caption = tag.href ? project : `${project} · in progress`;
  const controlProps = {
    // Keyboard focus only: a tap can focus the link too, and must not open the card first.
    onFocus: (e: FocusEvent) => {
      if (e.currentTarget.matches(":focus-visible")) onOpen();
    },
    onBlur: onClose,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    "aria-describedby": captionId,
    "aria-label": tag.href
      ? `${tag.label}, ${project} case study`
      : `${tag.label}, ${project}, case study in progress`,
    className: "relative block touch-target",
  };

  const chip = (
    <span
      data-chip
      style={duration}
      className={`relative block border px-[13px] py-[7px] font-sans text-nav whitespace-nowrap transition-colors ease-out ${
        open ? "border-accent bg-accent text-bg" : "border-text bg-bg text-text"
      }`}
    >
      <span
        aria-hidden="true"
        data-tag-square
        style={duration}
        className={`absolute -top-[5px] -left-[5px] size-[9px] transition-colors ease-out ${open ? "bg-text" : "bg-accent"}`}
      />
      {tag.label}
    </span>
  );

  // The project name, 6px under the chip, left-aligned with it. Named in the control's aria-label.
  const name = (
    <span
      aria-hidden="true"
      className="mt-[6px] block text-left font-mono text-[11px] leading-[1.4] whitespace-nowrap text-muted"
    >
      {caption}
    </span>
  );

  const card = (
    <Preview
      preview={preview}
      name={tag.name}
      role={tag.role}
      outcome={tag.outcome}
      captionId={captionId}
      live={Boolean(tag.href)}
      open={open}
      up={up}
      durationMs={tag.durationMs}
    />
  );

  return (
    <li
      ref={item}
      data-tag={tag.label}
      // The card opens on real hover only. On touch one tap opens the case study straight away.
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && window.matchMedia(FINE_HOVER).matches) onOpen();
      }}
      onPointerLeave={onClose}
      className={`pointer-events-auto absolute left-(--l-tablet) top-(--t-tablet) desktop:left-(--l-desk) desktop:top-(--t-desk) ${
        open ? "z-20" : "z-10"
      }`}
      style={placement(tag)}
    >
      {/* Moved by useLivingTags (transform only); never set anything else on it. */}
      <div data-tag-live>
      <Reveal load={load}>
        {tag.href ? (
          <Link href={tag.href} transitionTypes={[TAG_DISSOLVE]} data-press="tag" {...controlProps}>
            {chip}
            {name}
            {card}
          </Link>
        ) : (
          // Case study in progress: hover, focus or a click opens the card; it never navigates,
          // and the card itself does nothing when clicked.
          <>
            <button
              type="button"
              aria-disabled="true"
              {...controlProps}
              onClick={(e) => {
                e.preventDefault();
                onOpen();
              }}
              className="relative block cursor-default touch-target"
            >
              {chip}
              {name}
            </button>
            {card}
          </>
        )}
      </Reveal>
      </div>
    </li>
  );
}

type PreviewProps = {
  preview: ReactNode;
  name: string;
  role?: string;
  outcome?: string;
  captionId: string;
  /** Has a case study: "Read case study →"; otherwise a muted "Case study in progress" (not a link). */
  live: boolean;
  open: boolean;
  durationMs: number;
  /** Open above the tag instead of below (no room below). */
  up: boolean;
};

/**
 * 280-wide card under the tag, 6px in from its left edge, turned 3° clockwise: the image, the
 * project name, role · outcome (from the case study's facts row), then "Read case study →" (or
 * a muted "Case study in progress" for a project that isn't published). The 18px padding (top, or bottom when it opens upward) is a hover bridge so the
 * card stays open while the pointer moves onto it. Hidden from assistive tech: its text reaches
 * screen readers through the control's aria-describedby.
 * Media sits in a fixed 264 × 180 mat, so an image or a muted looping video fits without
 * layout changes (a video plays only while the card is open).
 */
function Preview({ preview, name, role, outcome, captionId, live, open, up, durationMs }: PreviewProps) {
  const ref = useRef<HTMLDivElement>(null);

  // A video preview plays only while its card is open, and not at all with reduced motion.
  useEffect(() => {
    const video = ref.current?.querySelector("video");
    if (!video) return;
    if (open && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [open]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`absolute left-[calc(6px+var(--card-nudge,0px))] z-30 w-[280px] ${up ? "bottom-full pb-[18px]" : "top-full pt-[18px]"} ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      <div
        style={{ transitionDuration: `${durationMs}ms` }}
        className={`flex rotate-3 flex-col rounded-[10px] border border-text bg-surface p-1 shadow-[0_20px_40px_rgb(0_0_0/0.6)] transition-[opacity,translate,visibility] ease-out motion-reduce:transition-none ${
          open ? "visible translate-y-0 opacity-100" : `invisible opacity-0 ${up ? "-translate-y-[14px]" : "translate-y-[14px]"}`
        }`}
      >
        <div className="h-[180px] w-[264px] shrink-0 overflow-hidden rounded-[6px] bg-[#e8edeb]">{preview}</div>
        {/* 12px in from the card's edge (8px padding + 4). */}
        <div id={captionId} className="flex flex-col gap-0.5 px-0.5 pt-1 pb-0.5">
          <span className="font-sans text-[15px] leading-[1.3] text-text">{name}</span>
          {role && (
            <span className="font-mono text-[11px] leading-[1.4] text-muted">
              {role}
              {outcome && (
                <>
                  {" · "}
                  <span className="text-accent">{outcome}</span>
                </>
              )}
            </span>
          )}
          <span className={`mt-0.5 font-mono text-[11px] leading-[1.4] ${live ? "text-text" : "text-muted"}`}>
            {live ? (
              <>
                Read case study <span aria-hidden="true">→</span>
              </>
            ) : (
              "Case study in progress"
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
