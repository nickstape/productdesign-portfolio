import { IN_PROGRESS, highlights2026, liveWork, workInProgress } from "@/content/home-mobile";
import { ContentImage } from "./ContentImage";
import { CurrentlyReading } from "./CurrentlyReading";
import { Label } from "./Label";
import { LineReveal, Reveal } from "./motion";
import { SectionLabel } from "./SectionLabel";
import { WorkRow } from "./WorkRow";

/**
 * Home below 834px — Figma "Mobile — Home" (3294:633, updated 24 Nov). A plain text page: no
 * tags, no cards, no dividers. Order: hero, currently reading, 2026 highlights, selected work. main's 20px gutter is the side padding.
 * Motion: Home has a load sequence only. Kicker (0), headline lines (1), intro (2), then each
 * block below in order (3–5); the footer wordmark rises last (HOME_LOAD.wordmark).
 */
export function MobileHome() {
  return (
    <div className="pt-4 tablet:hidden">
      {/* Hero */}
      <Reveal load={0}>
        <SectionLabel className="text-meta!">hello, i’m a designer based in London</SectionLabel>
      </Reveal>
      <LineReveal
        as="h1"
        load={1}
        text="I design products people can trust."
        className="mt-1.5 font-display text-[32px] leading-[1.15] font-normal text-text"
      />
      <Reveal as="p" load={2} className="mt-[20px] font-sans text-[17px] leading-[1.4] text-subtle">
        I turn complex, high-stakes systems into products that feel simple.
      </Reveal>

      <Reveal as="section" load={3} className="mt-5">
        <Label as="h2">currently reading</Label>
        <div className="mt-2">
          <CurrentlyReading />
        </div>
      </Reveal>

      <Reveal as="section" load={4} className="mt-5">
        <Label as="h2">2026 highlights</Label>
        <ul className="mt-2 flex flex-col gap-3">
          {highlights2026.map((item) => (
            <li key={item} className="flex items-baseline gap-1.5 font-sans text-ui text-text">
              <span aria-hidden="true" className="shrink-0 font-mono text-label text-accent">
                →
              </span>
              {item}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal as="section" load={5} className="mt-5">
        <Label as="h2">selected work</Label>
        <ol className="mt-1.5">
          {liveWork.map((work, i) => (
            <WorkRow
              key={work.link.label}
              work={work}
              n={i + 1}
              peek={<ContentImage img={work.peek} frame={false} sizes="84px" className="size-full object-cover" />}
            />
          ))}
          {/* Not live yet: plain and muted, no number, link or peek. */}
          {workInProgress.map((work) => (
            <li key={work.link.label} className="py-1.5 font-sans text-[17px] leading-[25px] text-muted">
              {work.link.label} — {IN_PROGRESS}
            </li>
          ))}
        </ol>
      </Reveal>
    </div>
  );
}
