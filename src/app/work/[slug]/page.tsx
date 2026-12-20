import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CaseHeader, CasePager, Desktop, Hero, Mobile } from "@/components/case";
import type { PagerCard } from "@/components/case/CasePager";
import type { MetaCell } from "@/components/case/MetaRow";
import { CaseNavProvider } from "@/components/case/CaseNav";
import { CaseSidebar } from "@/components/case/CaseSidebar";
import { JumpBar } from "@/components/case/JumpBar";
import { caseHref, isCaseLive } from "@/content/case-status";
import { CASE_COLUMN, figureProps } from "@/components/case/figure-props";
import { SerifTicker } from "@/components/case/soroya/SerifTicker";
import { figureNumbers, getCase, getToc, listSlugs, type CaseFrontmatter } from "@/lib/case-studies";
import { pageMetadata } from "@/lib/seo";

/**
 * Case study template: the 1 Dec "one page" system (Figma "Case study NDD — one page · collapsed"
 * 3804:2172 / "· expanded" 3826:2282, and the 1920 / 1194 / 834 / 390 frames).
 *
 * 1. Header: logo top left; Work / About / CV top right (site chrome: <Sidebar>, <MobileHeader>).
 * 2. Summary, always visible: <CaseHeader> (kicker, H1, intro, <MetaRow>), <Hero>, then the MDX
 *    blocks before <Detail> (e.g. <SummaryCards>, <KeyDecision>).
 * 3. <Detail>: every remaining section, collapsed to a teaser behind "Read the full case study".
 * 4. <CasePager> nav cards, the frontmatter's `ticker` if any (Sóróya), then the site footer.
 * Motion (src/components/motion): the first screen is a load sequence (kicker 0, H1 lines 1,
 * lede 2, facts row 3, hero 4); everything after it reveals as it scrolls in (<Section>, the
 * summary blocks, <CasePager>, the footer). The sidebar and jump bar never animate in.
 * Navigation: ≥ 1194 <CaseSidebar> (fixed at x 38); below, <JumpBar> + bottom sheet. Both read the
 * MDX through getToc() and share state through <CaseNavProvider>.
 * Content column: x 270 at 1194, 294 at 1440 (1098 wide), 340 at 1920 (--case-left), 48px from
 * the right, max 1240. Below 1194, main's gutters: x 40 at 834, x 20 below.
 */
/** Case studies that can be opened: every slug in development (to preview a draft such as TNS);
    in production only the live ones (case-status.ts), so a draft's TODOs are never public. */
function openSlugs(): string[] {
  return process.env.NODE_ENV === "production" ? listSlugs().filter(isCaseLive) : listSlugs();
}

export function generateStaticParams() {
  return openSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!openSlugs().includes(slug)) return {};
  const { frontmatter } = await getCase(slug);
  // Title and description come from the MDX frontmatter.
  return pageMetadata({
    title: frontmatter.metaTitle ?? frontmatter.title,
    description: frontmatter.intro,
    path: `/work/${slug}`,
  });
}

/**
 * The [data-case] wrapper is static; everything that reads `params` renders inside <Suspense>, as
 * Cache Components requires. The slugs from generateStaticParams are still prerendered in full.
 */
export default function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <div data-case className="relative pb-4">
      <Suspense>
        <CaseStudy params={params} />
      </Suspense>
    </div>
  );
}

async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Unknown slugs, and drafts in production, 404 (dynamicParams isn't available with cacheComponents).
  if (!openSlugs().includes(slug)) notFound();
  const { Content, frontmatter: fm } = await getCase(slug);
  const toc = getToc(slug);
  const figures = figureProps(figureNumbers(slug));
  const pager = fm.pager ?? (await defaultPager(fm));
  const meta: MetaCell[] = fm.meta ?? [
    { label: "role", value: fm.role },
    ...(fm.timeline ? [{ label: "timeline", value: fm.timeline }] : []),
    {
      label: "platform",
      value: fm.platformMobile ? (
        <>
          <Desktop as="span">{fm.platform}</Desktop>
          <Mobile as="span">{fm.platformMobile}</Mobile>
        </>
      ) : (
        fm.platform
      ),
    },
    { label: "outcome", value: fm.outcome, accent: true },
  ];

  return (
    <CaseNavProvider toc={toc}>
      <CaseSidebar />
      <JumpBar />
      <div className={CASE_COLUMN}>
        <CaseHeader
          kicker={fm.kicker}
          title={fm.title}
          titleAccent={fm.titleAccent}
          intro={fm.intro}
          introLinks={fm.introLinks}
          meta={meta}
        />
        {/* No `hero` (Sóróya): the MDX's first block is the hero, at load step 4. */}
        {fm.hero && <Hero img={fm.hero} w={fm.heroSize?.[0]} h={fm.heroSize?.[1]} note={fm.heroNote} />}
        {/* Overview: hero, summary blocks and <Detail>, the tighter rhythm: 40 below 834, 48 from
            834, 64 from 1194. Full sections inside <Detail> are 72 / 96 / 120 apart (<Section>). */}
        <div className="mt-5 flex flex-col gap-5 tablet:mt-6 tablet:gap-6 desktop:mt-8 desktop:gap-8">
          <Content components={figures} />
        </div>
        <div className="mt-9 tablet:mt-12 desktop:mt-15">
          <CasePager cards={pager} />
        </div>
      </div>
      {/* Brand ticker (Sóróya), edge to edge, once, between the pager and the site footer. */}
      {fm.ticker && <SerifTicker items={fm.ticker} />}
    </CaseNavProvider>
  );
}

/** "← all work" plus "next · <kind> →", from `nextCard` or the `next` case study's frontmatter. */
async function defaultPager(fm: CaseFrontmatter): Promise<PagerCard[]> {
  const nextFm = fm.nextCard ? null : (await getCase(fm.next!)).frontmatter;
  const next = fm.nextCard ?? { href: caseHref(nextFm!.slug), title: nextFm!.title, kind: nextFm!.kind ?? "case study" };
  return [
    { label: "all work", arrow: "left", title: "Back to all case studies", href: "/" },
    { label: `next · ${next.kind}`, arrow: "right", title: next.title, href: next.href, mobileFirst: true },
  ];
}
