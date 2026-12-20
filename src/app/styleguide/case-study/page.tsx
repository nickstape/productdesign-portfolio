import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  ArrowList,
  BeforeAfter,
  Constraints,
  Decision,
  Decisions,
  Desktop,
  Exploration,
  Figure,
  KeyDecision,
  Media,
  MetaRow,
  Metric,
  Mobile,
  Note,
  Notes,
  Outcome,
  OutcomeStat,
  ProcessSteps,
  ResultCard,
  RoleFlow,
  Screen,
  Screens,
  Step,
  SummaryCard,
  SummaryCards,
  Testimonial,
  Testimonials,
} from "@/components/case";
import { CasePager } from "@/components/case/CasePager";
import { SIZES_FULL } from "@/components/case/Media";
import { SectionLabel } from "@/components/SectionLabel";

export const metadata: Metadata = {
  title: "Case study components",
  robots: { index: false, follow: false },
};

/** Test page for the reusable case study components. Check it at 1440 and 390. */
const demos = [
  { id: "meta-row", label: "MetaRow" },
  { id: "summary", label: "Summary blocks" },
  { id: "steps", label: "ProcessSteps" },
  { id: "role-flow", label: "RoleFlow" },
  { id: "constraints", label: "Constraints" },
  { id: "decisions", label: "Decisions" },
  { id: "exploration", label: "Exploration" },
  { id: "media", label: "Media / Figure" },
  { id: "screens", label: "Screens" },
  { id: "outcome", label: "Outcome / Testimonials" },
  { id: "arrows", label: "ArrowList" },
  { id: "breakpoints", label: "Desktop / Mobile" },
  { id: "pager", label: "CasePager" },
];

export default function CaseStudyComponentsPage() {
  return (
    // data-case: the case study colour scope (fluid mono labels), as on /work/[slug].
    <div data-case className="flex flex-col py-8">
      <header className="flex flex-col gap-2">
        <SectionLabel>styleguide / case study</SectionLabel>
        <h1 className="font-display text-h1">Case study components</h1>
        <p className="max-w-[640px] text-intro text-muted">
          The reusable blocks NDD and TNS are built from. Media uses existing NDD keys; a file that
          isn’t in /public yet shows its placeholder. Text in [brackets] is sample copy.
        </p>
      </header>

      <nav aria-label="Components" className="mt-4 flex flex-wrap gap-x-3 gap-y-1">
        {demos.map((d) => (
          <a key={d.id} href={`#${d.id}`} className="font-mono text-meta text-muted hover:text-text">
            {d.label}
          </a>
        ))}
      </nav>

      <Demo id="meta-row" name="<MetaRow>" note="≥ 834: equal cells (4 on both case studies). Below: stacked, 96px label column.">
        <MetaRow
          cells={[
            { label: "role", value: "[Lead product designer]" },
            { label: "timeline", value: "[3 weeks]" },
            { label: "platform", value: "Web application" },
            { label: "outcome", value: "[23+ integrations]", accent: true },
          ]}
        />
      </Demo>

      <Demo id="summary" name="<SummaryCards> / <ResultCard> / <KeyDecision>" note="Summary blocks above <Detail>. An id + nav on one lists it in the case study nav.">
        <SummaryCards>
          <SummaryCard label="the challenge">[What was wrong, in two or three sentences.]</SummaryCard>
          <SummaryCard label="the solution">[What changed, in two or three sentences.]</SummaryCard>
          <ResultCard title="[Headline result]">
            <Metric value="7 → 1">[metric caption]</Metric>
            <Metric value="2×">[metric caption]</Metric>
          </ResultCard>
        </SummaryCards>
        <KeyDecision>[The one decision that shaped the project.]</KeyDecision>
      </Demo>

      <Demo id="steps" name="<ProcessSteps>" note="5 across ≥ 1194, 3 across 834–1193, stacked below.">
        <ProcessSteps>
          <Step n={1} title="[Step]">[What happened]</Step>
          <Step n={2} title="[Step]">[What happened]</Step>
          <Step n={3} title="[Step]">[What happened]</Step>
          <Step n={4} title="[Step]">[What happened]</Step>
          <Step n={5} title="[Step]">[What happened]</Step>
        </ProcessSteps>
      </Demo>

      <Demo id="role-flow" name="<RoleFlow>" note="HTML diagram: three columns ≥ 834, stacked with ↓ arrows below. Colour AND name on every group.">
        <RoleFlow
          groups={[
            { name: "[Group A]", colour: "amber", roles: ["[Role]", "[Role]"] },
            { name: "[Group B]", colour: "blue", roles: ["[Role]"] },
          ]}
          door={{ label: "one door", title: "[Entry]", note: "[how]" }}
          journeys={[
            { title: "[Journey]", note: "[what it does]", colour: "amber" },
            { title: "[Journey]", note: "[what it does]", colour: "green", result: "✓ [result]" },
          ]}
          foundation="[Foundation bar]"
          caption="[Caption]"
        />
      </Demo>

      <Demo id="constraints" name="<Constraints>" note="#141414 card, .constraints, → list (markdown).">
        <Constraints>
          <ul>
            <li>[A constraint.]</li>
            <li>[Another constraint.]</li>
          </ul>
        </Constraints>
      </Demo>

      <Demo id="decisions" name="<Decisions> / <Decision>" note="3 across ≥ 834, stacked below. Title, body, mono cost line.">
        <Decisions>
          <Decision title="[Decision]" cost="Cost: [what it cost].">[What it did.]</Decision>
          <Decision title="[Decision]" cost="Cost: [what it cost].">[What it did.]</Decision>
          <Decision title="[Decision]" cost="Cost: [what it cost].">[What it did.]</Decision>
        </Decisions>
      </Demo>

      <Demo id="exploration" name="<Exploration> / <Notes> / <BeforeAfter>" note="Sub-heading, note cards (trade-off tinted, result green), then media. BeforeAfter: one shared height, each figure grows by its ratio, captions numbered.">
        <Exploration title="Exploration 1 · [Title]">
          <Notes>
            <Note label="problem">[The problem.]</Note>
            <Note label="what I did">[What I did.]</Note>
            <Note label="trade-off" tint>[The trade-off.]</Note>
          </Notes>
          <BeforeAfter w={395} h={473} before="nddExp03Before" after="nddExp03After" beforeCaption="before · [caption]" afterCaption="after · [caption]" beforeFig={1} afterFig={2} />
        </Exploration>
        <Exploration title="Exploration 2 · [Title]">
          <Notes>
            <Note label="problem">[The problem.]</Note>
            <Note label="result" accent>[The result.]</Note>
          </Notes>
        </Exploration>
      </Demo>

      <Demo id="media" name="<Media> / <Figure>" note="Media: bare frame (image, or a video that autoplays and pauses off screen). Figure: media in a #141414 panel, label inside, mono caption under.">
        <Media img="nddProblem" w={1152} h={576} sizes={SIZES_FULL} caption="Media caption: JetBrains Mono 12" />
        <Figure img="nddExp04FilteringVideo" w={1066} h={610} label="[Label inside the panel]" caption="[mono caption under the panel]" />
      </Demo>

      <Demo id="screens" name="<Screens> / <Screen>" note="2 columns ≥ 834; a last odd screen is centred. Keys not in images.ts show placeholders.">
        <Screens>
          <Screen n={1} title="[Screen]" img="nddExp01DesignSystem">[What it does.]</Screen>
          <Screen n={2} title="[Screen]" img="nddProblem">[What it does.]</Screen>
          <Screen n={3} title="[Screen]" img="missingKey">[What it does.]</Screen>
        </Screens>
      </Demo>

      <Demo id="outcome" name="<Outcome> / <Testimonials>" note="Stats 3 across ≥ 834 with a mono “my part” line; testimonial cards.">
        <Outcome>
          <OutcomeStat value="~26.55M" part="my part · [contribution]">[what it measures]</OutcomeStat>
          <OutcomeStat value="[n]%" part="my part · [contribution]">[what it measures]</OutcomeStat>
          <OutcomeStat value="Shipped" accent={false} part="my part · [contribution]">[what it measures]</OutcomeStat>
        </Outcome>
        <Testimonials>
          <Testimonial quote="[A quote.]" by="[Attribution]" />
          <Testimonial quote="[A second quote.]" by="[Attribution]" />
        </Testimonials>
      </Demo>

      <Demo id="arrows" name="<ArrowList>" note="→ list, Instrument Sans 16 #A7A7A3 (reflection).">
        <ArrowList>
          <ul>
            <li>[A lesson.]</li>
            <li>[Another lesson.]</li>
          </ul>
        </ArrowList>
      </Demo>

      <Demo id="breakpoints" name="<Desktop> / <Mobile>" note="CSS only. Only one of the two paragraphs below shows.">
        <Desktop>
          <p className="font-sans text-case-body text-copy">[Desktop copy: shown at 834px and up.]</p>
        </Desktop>
        <Mobile>
          <p className="font-sans text-case-body text-copy">[Mobile copy: shown below 834px.]</p>
        </Mobile>
      </Demo>

      <Demo id="pager" name="<CasePager>" note="Two nav cards side by side ≥ 834, stacked below (mobileFirst moves one to the top). No href: the card is not clickable.">
        <CasePager
          cards={[
            { label: "all work", arrow: "left", title: "Back to all case studies", href: "/" },
            { label: "next · research project", arrow: "right", title: "[Next case study title]", href: "/work/ndd", mobileFirst: true },
          ]}
        />
        <CasePager
          cards={[
            { label: "previous · case study 01", arrow: "left", title: "[Previous case study title]", href: "/work/ndd" },
            { label: "next · case study", arrow: "right", title: "[A case study that isn’t live yet]" },
          ]}
        />
      </Demo>
    </div>
  );
}

function Demo({ id, name, note, children }: { id: string; name: string; note: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-8 flex scroll-mt-(--case-scroll-offset) flex-col gap-3 border-t border-line pt-4">
      <div className="flex flex-col gap-0.5">
        <p className="font-mono text-label text-text">{name}</p>
        <p className="font-mono text-meta text-muted">{note}</p>
      </div>
      {children}
    </section>
  );
}
