import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ImagePlaceholder } from "@/components/ImagePlaceholder";
import { SectionLabel } from "@/components/SectionLabel";
import { contrastRatio } from "@/lib/contrast";
import { LiveSize } from "./LiveSize";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

const BG = "#000000";
const SURFACE = "#141414";

/** Figma "Website Elements", 1 Dec. Figma "body" → copy, "label" → muted (text-body and
 *  text-label are font sizes). */
const colours = [
  { name: "bg", hex: BG, use: "Page background", swatch: "bg-bg" },
  { name: "surface", hex: SURFACE, use: "Cards, meta row, nav cards", swatch: "bg-surface" },
  { name: "surface-green", hex: "#12201a", use: "The “headline result” card only", swatch: "bg-surface-green" },
  { name: "text", hex: "#e8e8e5", use: "Headings, primary text, wordmark", swatch: "bg-text" },
  { name: "copy", hex: "#a7a7a3", use: "Figma “body”: paragraphs, card descriptions", swatch: "bg-copy" },
  { name: "muted", hex: "#a0a09c", use: "Figma “label”: dot labels, captions, meta labels", swatch: "bg-muted" },
  { name: "line", hex: "#262626", use: "1px dividers, card borders", swatch: "bg-line" },
  { name: "accent", hex: "#42f57e", use: "Active nav, links, key numbers, small squares. Never a fill", swatch: "bg-accent" },
  { name: "pill", hex: "#e8e8e5", use: "Pill button fill (“Read the full case study”)", swatch: "bg-pill" },
  { name: "on-pill", hex: "#000000", use: "Text on the pill", swatch: "bg-on-pill" },
  { name: "subtle", hex: "#b8b8b4", use: "Mobile top bar links, mobile “← Home”, Home hero line", swatch: "bg-subtle" },
  { name: "annotate", hex: "#ff6b6b", use: "Case studies only: before/after annotation labels", swatch: "bg-annotate" },
  // Sóróya brand artwork only (/work/soroya)
  { name: "soroya-red", hex: "#e60b0b", use: "Sóróya only: quote block, ticker slashes", swatch: "bg-soroya-red" },
  { name: "soroya-red-deep", hex: "#bf0909", use: "Sóróya only: Active text on the blush pill (4.9:1)", swatch: "bg-soroya-red-deep" },
  { name: "soroya-blush", hex: "#ffd6d6", use: "Sóróya only: the Active pill", swatch: "bg-soroya-blush" },
  { name: "soroya-ink", hex: "#0e0e0e", use: "Sóróya only: wordmark and S tiles", swatch: "bg-soroya-ink" },
  { name: "soroya-white", hex: "#ffffff", use: "Sóróya only: pillars card, positive wordmark tile", swatch: "bg-soroya-white" },
  { name: "soroya-coral", hex: "#ff6b6b", use: "Sóróya palette", swatch: "bg-soroya-coral" },
  { name: "soroya-yellow", hex: "#ffd93d", use: "Sóróya palette", swatch: "bg-soroya-yellow" },
  { name: "soroya-sky", hex: "#89cff0", use: "Sóróya palette", swatch: "bg-soroya-sky" },
  { name: "soroya-navy", hex: "#1e3a5f", use: "Sóróya palette", swatch: "bg-soroya-navy" },
  { name: "soroya-sage", hex: "#c1d1c6", use: "Sóróya palette", swatch: "bg-soroya-sage" },
] as const;

const fonts = [
  { name: "Instrument Sans", token: "font-sans", role: "Body and UI text", cls: "font-sans" },
  { name: "Space Grotesk", token: "font-display", role: "Case study headlines", cls: "font-display" },
  { name: "JetBrains Mono", token: "font-mono", role: "Section labels, metadata, years, captions", cls: "font-mono" },
  { name: "Fraunces", token: "font-wordmark", role: "Only the “Mary Fisher” wordmark (and the Yoruba word on Sóróya)", cls: "font-wordmark" },
  { name: "Instrument Serif", token: "font-brand-serif", role: "Only inside Sóróya brand artwork: the campaign tile and the ticker", cls: "font-brand-serif" },
] as const;

const typeScale = [
  { token: "text-case-title", spec: "48 / 28 · lh 1.15 · case study H1 (40 at 834, 44 at 1194)", cls: "font-display text-case-title", sample: "Winning back partner trust in Nigeria’s national direct debit console" },
  { token: "text-case-headline", spec: "28 / 24 · lh 1.2 · section H2", cls: "font-display text-case-headline", sample: "Five steps, each one earning the next" },
  { token: "text-case-subhead", spec: "20 / 18 · lh 1.3 · sub-heading", cls: "font-sans text-case-subhead", sample: "Build the system first and prove it on sign-in" },
  { token: "text-case-body", spec: "17 / 15 · lh 1.65 · body (16–17 on tablet)", cls: "font-sans text-case-body text-copy", sample: "Banks and billers rely on NDD to collect recurring payments, but the console was losing their trust." },
  { token: "text-small", spec: "15 / 14 · lh 1.5 · small text, captions", cls: "font-sans text-small text-muted", sample: "role workspaces on one design system" },
  { token: "text-label (case)", spec: "13 / 11 mono · case study dot labels", cls: "font-mono text-label text-muted", sample: ".the challenge", caseScope: true },
  { token: "text-meta (case)", spec: "12 / 11 mono · case study meta", cls: "font-mono text-meta text-muted", sample: ".case study 01 · Fintech · B2B platform", caseScope: true },
  { token: "text-header", spec: "15 fixed · case study header nav (≥ 834)", cls: "font-sans text-header", sample: "Work  About  CV" },
  { token: "text-case-lead", spec: "47 / 26 · lh 1.1 · .tldr headline", cls: "font-display text-case-lead", sample: "NDD is where Nigeria’s recurring payments get permission." },
  { token: "text-case-intro", spec: "19 / 16 · lh 1.55 · case study intro", cls: "font-sans text-case-intro text-copy", sample: "I identified that NIBSS Direct Debit (NDD) was losing partner trust through its experience." },
  { token: "text-card-title", spec: "22 / 15 · lh 1.3 · audience cards", cls: "font-sans text-card-title font-semibold", sample: "Raise the mandates" },
  { token: "text-next-title", spec: "26 / 21 · lh 1.25 · next case study", cls: "font-display text-next-title", sample: "Giving operators control of Direct Debit" },
  { token: "text-quote", spec: "31 / 21 · lh 1.25 · quotes", cls: "font-display text-quote", sample: "“Every time I see this login screen, I wonder if we should be using something else.”" },
  { token: "text-testimonial", spec: "31 / 20 · lh 1.25 · testimonials", cls: "font-display text-testimonial", sample: "“Every time I see this login screen, I wonder if we should be using something else.”" },
  { token: "text-stat", spec: "29 / 22 · lh 1.15 · stat cards", cls: "font-sans font-semibold text-stat text-accent", sample: "32% → 12%" },
  { token: "text-outcome", spec: "48 / 32 · lh 1.2 · outcome numbers", cls: "font-display text-outcome text-accent", sample: "~26.55M" },
  { token: "text-campaign", spec: "60 / 44 · lh 0.92 · Sóróya campaign tile (Instrument Serif)", cls: "font-brand-serif text-campaign", sample: "Celebrate Women Everyday." },
  { token: "text-pillar", spec: "32 / 22 · lh 1 · Sóróya pillar names", cls: "font-display text-pillar", sample: "DOCUMENT" },
  { token: "text-pull-quote", spec: "34 / 26 · lh 1.3 / 1.25 · pull quote", cls: "font-display text-pull-quote", sample: "Celebrate Women Everyday." },
  { token: "text-yoruba", spec: "220 / 128 · lh 1 · the Yoruba word (Fraunces, opsz 144)", cls: "font-wordmark text-yoruba", sample: "soro" },
  { token: "text-ticker", spec: "56 / 32 · lh 1.2 · Sóróya ticker (Instrument Serif)", cls: "font-brand-serif text-ticker", sample: "Sóróya / Research-led" },
  { token: "text-h1", spec: "32–40 / 30 · lh 1.15 · Home, About", cls: "font-display text-h1", sample: "I design products people can trust." },
  { token: "text-headline", spec: "28 / 24 · lh 1.15", cls: "font-display text-headline", sample: "Back-office tooling for mandates" },
  { token: "text-intro", spec: "20 / 18 · lh 1.4", cls: "font-sans text-intro", sample: "Senior product designer for payments. I design the moments where money moves and people need to trust it." },
  { token: "text-body", spec: "18 / 16 · lh 1.4", cls: "font-sans text-body text-copy", sample: "Back-office tooling for users, mandates and failed collections, used daily by operations teams across 23+ integrated banks." },
  { token: "text-ui", spec: "16 fixed · sidebar, footer links", cls: "font-sans text-ui", sample: "Work  About" },
  { token: "text-nav", spec: "14 mono fixed · top bar links", cls: "font-mono text-nav text-muted", sample: "Work  About  CV ↗" },
  { token: "text-toc", spec: "15 fixed · case study contents", cls: "font-sans text-toc text-muted", sample: "Design Explorations" },
  { token: "text-toc-sub", spec: "14 fixed · contents sub-items", cls: "font-sans text-toc-sub text-muted", sample: "exploration 1" },
  { token: "text-label", spec: "13 mono · site-wide", cls: "font-mono text-label text-muted", sample: ".selected work" },
  { token: "text-meta", spec: "12 mono · site-wide", cls: "font-mono text-meta text-muted", sample: "02 · Bank / fintech · Lead product designer · 2023" },
] as const;

/** src/lib/motion.ts (JS) and the --duration-* / --ease-* variables in globals.css. */
const motion = [
  { name: "hover", value: "150ms", css: "--duration-hover", use: "Every hover and colour change (hover only where @media (hover: hover))" },
  { name: "press", value: "90ms · scale 0.97 · brightness 0.92", css: "--duration-press", use: "Touch pressed state on every tappable element" },
  { name: "expand · desktop", value: "450ms ease-in-out", css: "--duration-expand / --ease-expand", use: "Read the full case study / Show less" },
  { name: "expand · touch", value: "320ms ease-out", css: "--duration-expand / --ease-expand", use: "The same, on touch devices (hover: none)" },
  { name: "sheet", value: "250ms ease-out", css: "--duration-sheet / --ease-sheet", use: "Bottom sheet (jump menu) sliding up" },
  { name: "reduced motion", value: "0ms", css: "all of the above", use: "Everything instant, no fades, no press scale" },
  { name: "ease · editorial", value: "cubic-bezier(0.2, 0.7, 0.2, 1)", css: "--ease-editorial / REVEAL.ease", use: "Scroll reveals, line reveals, count-ups (src/components/motion)" },
  { name: "reveal · text", value: "0.6s · 24px", css: "--duration-reveal-text / --reveal-distance-text", use: "<Reveal>, <RevealItem>, <LineReveal> lines" },
  { name: "reveal · image", value: "0.6s · opacity only", css: "--duration-reveal-image", use: "<ImageReveal>: images fade in, never move, scale or clip" },
  { name: "reveal · rise", value: "0.9s · 40px", css: "--duration-reveal-rise / --reveal-distance-rise", use: "<Rise>: the footer wordmark" },
  { name: "count up", value: "1.2s", css: "--duration-count", use: "<CountUp>: 0 → value" },
  { name: "stagger", value: "0.08s, capped at 6 · lines 0.06s", css: "--reveal-stagger / --reveal-line-stagger", use: "<RevealGroup> items; <LineReveal> lines" },
  { name: "reveal trigger", value: "once · 20% visible · 0px 0px -10% 0px", css: "REVEAL.viewport", use: "Below the fold. Above it on first load: load sequence (label, h1, lede, hero; 0.08s apart, 0.1s after fonts)" },
  { name: "reveal · reduced motion", value: "opacity 0.2s", css: "globals.css, Scroll reveals", use: "No movement; things just appear. CountUp shows its final value" },
] as const;

const grid = [1, 2, 3, 4, 6, 8, 12, 16] as const; // × 8px

export default function StyleguidePage() {
  return (
    <div className="flex flex-col gap-12 py-8">
      <header className="flex flex-col gap-2">
        <SectionLabel>styleguide</SectionLabel>
        <h1 className="font-display text-h1">Design tokens</h1>
        <p className="max-w-[640px] text-intro text-muted">
          Every colour, font and type size in the system. Sizes marked “rendered” are read from
          the browser, so resize the window to watch the fluid sizes grow from 390px to 834px.
          Case study components:{" "}
          <Link href="/styleguide/case-study" className="text-accent underline underline-offset-4 hover:no-underline">
            /styleguide/case-study
          </Link>
          . Scroll motion:{" "}
          <Link href="/styleguide/motion" className="text-accent underline underline-offset-4 hover:no-underline">
            /styleguide/motion
          </Link>
          .
        </p>
      </header>

      <Section label="colours">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {colours.map((c) => {
            const onBg = contrastRatio(c.hex, BG);
            const onSurface = contrastRatio(c.hex, SURFACE);
            return (
              <div key={c.name} className="flex flex-col overflow-hidden rounded-image border border-line">
                <div className={`h-12 ${c.swatch}`} />
                <div className="flex flex-col gap-1 bg-surface p-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-body">{c.name}</p>
                    <p className="font-mono text-meta text-muted">{c.hex.toUpperCase()}</p>
                  </div>
                  <p className="font-mono text-meta text-muted">
                    --color-{c.name} · {c.swatch} / text-{c.name}
                  </p>
                  <p className="text-body text-muted">{c.use}</p>
                  {c.name !== "bg" && (
                    <p className="font-mono text-meta text-muted">
                      <Ratio value={onBg} /> on bg · <Ratio value={onSurface} /> on surface
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section label="fonts">
        <div className="flex flex-col">
          {fonts.map((f) => (
            <div key={f.name} className="grid grid-cols-1 gap-1 border-t border-line py-3 lg:grid-cols-[280px_1fr] lg:gap-4">
              <div className="flex flex-col gap-0.5">
                <p className="text-body">{f.name}</p>
                <p className="font-mono text-meta text-muted">{f.token}</p>
                <p className="font-mono text-meta text-muted">{f.role}</p>
              </div>
              {f.cls === "font-wordmark" ? (
                <p
                  className="font-wordmark text-[clamp(64px,10vw,144px)] leading-none"
                  style={{ fontVariationSettings: '"SOFT" 0, "WONK" 1' }}
                >
                  Mary Fisher
                </p>
              ) : (
                <div className={`flex flex-col gap-1 ${f.cls}`}>
                  <p className="text-headline">Money moves. People need to trust it.</p>
                  <p className="text-body text-muted">
                    ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 ₦ £ % → ·
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section label="type scale">
        <div className="flex flex-col">
          {typeScale.map((t) => (
            <div key={t.token} className="grid grid-cols-1 gap-1 border-t border-line py-3 lg:grid-cols-[280px_1fr] lg:gap-4">
              <div className="flex flex-col gap-0.5">
                <p className="font-mono text-meta text-text">{t.token}</p>
                <p className="font-mono text-meta text-muted">desktop / mobile: {t.spec}</p>
              </div>
              <div data-case={"caseScope" in t ? "" : undefined}>
                <LiveSize>
                  <p className={`max-w-[760px] ${t.cls}`}>{t.sample}</p>
                </LiveSize>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section label="motion and touch">
        <div className="flex flex-col">
          {motion.map((m) => (
            <div key={m.name} className="grid grid-cols-1 gap-1 border-t border-line py-2 lg:grid-cols-[280px_1fr] lg:gap-4">
              <div className="flex flex-col gap-0.5">
                <p className="font-mono text-meta text-text">{m.name}</p>
                <p className="font-mono text-meta text-muted">{m.css}</p>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="font-mono text-meta text-accent">{m.value}</p>
                <p className="text-body text-copy">{m.use}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#main"
            className="relative touch-target rounded-full bg-pill px-3 py-1.5 font-sans text-small font-medium text-on-pill transition-colors hover:bg-text/85"
          >
            Read the full case study ↓
          </a>
          <div className="rounded-card bg-surface-green px-3 py-2">
            <p className="font-mono text-meta text-muted">.headline result</p>
            <p className="font-display text-case-headline text-accent">One system now runs every journey</p>
          </div>
        </div>
        <p className="text-body text-copy">
          Pill and headline-result samples. On a touch screen, press the pill to see the pressed
          state. Tap targets are at least 44 × 44 on touch (the touch-target utility pads the hit
          area, not the text). Haptics: tap() in src/lib/haptics.ts, Android only, never on scroll.
        </p>
      </Section>

      <Section label="labels">
        <div className="flex flex-wrap gap-4">
          {["hello", "experience", "tldr", "selected work"].map((l) => (
            <SectionLabel key={l}>{l}</SectionLabel>
          ))}
        </div>
        <p className="text-body text-muted">
          Lowercase mono, always starting with a dot. Never uppercase. Left-aligned only, never justified.
        </p>
      </Section>

      <Section label="spacing">
        <div className="flex flex-col gap-1">
          {grid.map((n) => (
            <div key={n} className="flex items-center gap-2">
              <span className="w-8 font-mono text-meta text-muted">{n * 8}px</span>
              <span className="h-1 bg-accent" style={{ width: n * 8 }} />
              <span className="font-mono text-meta text-muted">p-{n} · gap-{n}</span>
            </div>
          ))}
        </div>
        <p className="font-mono text-meta text-muted">
          --spacing: 8px · content column starts at x=145 on 1440 (var(--content-left))
        </p>
      </Section>

      <Section label="images">
        <p className="text-body text-muted">
          8px radius, 1px line border. Placeholders stand in for files not yet in /public.
        </p>
        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-[2fr_1fr_1fr]">
          <ImagePlaceholder name="example-cover.png" width={536} height={402} />
          <ImagePlaceholder name="example-portrait.png" width={600} height={800} />
          <ImagePlaceholder name="example-tag.png" width={120} height={120} />
        </div>
      </Section>
    </div>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <SectionLabel as="h2">{label}</SectionLabel>
      {children}
    </section>
  );
}

function Ratio({ value }: { value: number }) {
  const pass = value >= 4.5;
  return (
    <span className={pass ? "text-accent" : "text-muted"}>
      {value.toFixed(2)}:1 {pass ? "AA" : "—"}
    </span>
  );
}
