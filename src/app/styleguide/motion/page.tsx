import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ContentImage } from "@/components/ContentImage";
import { CountUp, ImageReveal, LineReveal, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { SectionLabel } from "@/components/SectionLabel";
import { images } from "@/content/images";
import { REVEAL } from "@/lib/motion";
import { Replay } from "./Replay";

export const metadata: Metadata = {
  title: "Motion",
  robots: { index: false, follow: false },
};

/** Checks every component in src/components/motion. Each panel has a replay button; the tall
 *  gaps between panels let the real scroll triggers fire too. */
export default function MotionStyleguidePage() {
  return (
    <div className="flex flex-col gap-12 py-8">
      {/* The page's own first screen is the load sequence: label → h1 → lede → hero. */}
      <header className="flex flex-col gap-3">
        <Reveal load={0}>
          <SectionLabel>styleguide / motion</SectionLabel>
        </Reveal>
        <LineReveal as="h1" load={1} text="Scroll motion: reveals, wipes, lines and numbers" className="max-w-[720px] font-display text-h1" />
        <Reveal load={2} as="p" className="max-w-[640px] text-intro text-copy">
          Every component in src/components/motion. Replay each one, or scroll to see the real
          trigger: once, when 20% of it is visible. Turn on reduced motion, or switch JavaScript off,
          to check the fallbacks.{" "}
          <Link href="/styleguide" className="text-accent underline underline-offset-4 hover:no-underline">
            Back to tokens
          </Link>
        </Reveal>
        <Specs />
      </header>

      <Panel label="load sequence" note="Above the fold on first load: label, h1 lines, lede, hero, 0.08s apart, starting 0.1s after document.fonts.ready. load={0…3}.">
        <Replay>
          <div className="flex max-w-[720px] flex-col gap-3">
            <Reveal load={0}>
              <SectionLabel>label</SectionLabel>
            </Reveal>
            <LineReveal as="h1" load={1} text="A sample case study title, long enough to wrap onto more than one line" className="font-display text-case-title" />
            <Reveal load={2} as="p" className="text-case-intro text-copy">
              The lede: a sentence or two under the title, revealed after its last line starts.
            </Reveal>
            <ImageReveal load={3} className="max-w-[360px]">
              <ContentImage img={images.soroyaProposalCover} sizes="360px" />
            </ImageReveal>
          </div>
        </Replay>
      </Panel>

      <Spacer />

      <Panel label="reveal" note="<Reveal as delay? load?>: opacity 0 → 1, 24px → 0, 0.6s.">
        <Replay>
          <Reveal as="p" className="max-w-[640px] text-case-body text-copy">
            Africa’s most influential women creatives are also among its least documented. Sóróya asks
            how their work can be recorded beyond moments of visibility.
          </Reveal>
        </Replay>
      </Panel>

      <Spacer />

      <Panel label="reveal group" note="<RevealGroup> + <RevealItem>: 0.08s apart, capped at the 6th. Items 7 and 8 land with item 6.">
        <Replay>
          <RevealGroup as="ol" className="grid grid-cols-2 gap-2 tablet:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <RevealItem as="li" key={i} className="flex flex-col gap-1 rounded-card bg-surface-raised p-2">
                <span className="font-mono text-meta text-muted">item {i + 1}</span>
                <span className="font-mono text-meta text-accent">+{(Math.min(i, REVEAL.staggerCap - 1) * REVEAL.stagger).toFixed(2)}s</span>
              </RevealItem>
            ))}
          </RevealGroup>
        </Replay>
      </Panel>

      <Spacer />

      <Panel label="image reveal" note="<ImageReveal>: opacity 0 → 1, 0.6s. No movement, scale or clip.">
        <Replay>
          <div className="grid grid-cols-1 gap-3 tablet:grid-cols-2">
            <ImageReveal>
              <ContentImage img={images.soroyaProposalProblem} sizes="(min-width: 834px) 50vw, 100vw" />
            </ImageReveal>
            <ImageReveal delay={REVEAL.stagger}>
              <ContentImage img={images.soroyaMoodboard} sizes="(min-width: 834px) 50vw, 100vw" />
            </ImageReveal>
          </div>
        </Replay>
      </Panel>

      <Spacer />

      <Panel label="line reveal" note="<LineReveal as text>: h1 and h2 only. Rendered lines, measured; resize the window and it re-splits. Lines 0.06s apart.">
        <Replay>
          <div className="flex max-w-[720px] flex-col gap-4">
            <LineReveal as="h2" text="Research first: six themes from conversations with women creatives in Lagos" className="font-display text-case-headline" />
            <LineReveal as="h2" text="A brand that celebrates women every day, not just on the day" className="font-display text-case-headline-lg" />
          </div>
        </Replay>
      </Panel>

      <Spacer />

      <Panel label="count up" note="<CountUp value prefix? suffix?>: 0 → value over 1.2s, in a box the final value's own width (nothing moves). Final value in the server HTML.">
        <Replay>
          <div className="flex flex-wrap gap-6">
            <p className="flex flex-col gap-0.5">
              <CountUp value={60} suffix="%" className="font-display text-outcome text-accent" />
              <span className="text-small text-muted">of Africa’s creative workforce are women</span>
            </p>
            <p className="flex flex-col gap-0.5">
              <CountUp value={26.55} prefix="~" suffix="M" className="font-display text-outcome text-accent" />
              <span className="text-small text-muted">decimals kept from the value</span>
            </p>
          </div>
        </Replay>
      </Panel>

      <Spacer />
    </div>
  );
}

function Panel({ label, note, children }: { label: string; note: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <SectionLabel as="h2">{label}</SectionLabel>
        <p className="max-w-[640px] font-mono text-meta text-muted">{note}</p>
      </div>
      {children}
    </section>
  );
}

/** Room to scroll, so each panel enters the viewport from below. */
function Spacer() {
  return (
    <p aria-hidden className="flex h-[60vh] items-end font-mono text-meta text-muted">
      ↓ scroll
    </p>
  );
}

function Specs() {
  const rows = [
    ["ease", `easeEditorial ${REVEAL.easeCss}`],
    ["duration", `text ${REVEAL.duration.text}s · image ${REVEAL.duration.image}s · rise ${REVEAL.duration.rise}s · count ${REVEAL.duration.count}s`],
    ["distance", `text ${REVEAL.distance.text}px · images 0 (fade only) · rise ${REVEAL.distance.rise}px`],
    ["stagger", `${REVEAL.stagger}s, capped at ${REVEAL.staggerCap} · lines ${REVEAL.lineStagger}s`],
    ["trigger", `once · ${REVEAL.viewport.amount * 100}% visible · margin ${REVEAL.viewport.margin}`],
    ["reduced motion", "opacity only, 0.2s · CountUp shows the final value"],
  ];
  return (
    <dl className="grid max-w-[720px] grid-cols-[120px_1fr] gap-x-3 gap-y-0.5 font-mono text-meta">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-muted">{k}</dt>
          <dd className="text-text">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
