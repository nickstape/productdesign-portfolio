import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CaseHeader, CasePager, Hero } from "@/components/case";
import { CaseNavProvider } from "@/components/case/CaseNav";
import { CaseSidebar } from "@/components/case/CaseSidebar";
import { JumpBar } from "@/components/case/JumpBar";
import { caseHref } from "@/content/case-status";
import { getCase, getToc, listSlugs } from "@/lib/case-studies";
import { pageMetadata } from "@/lib/seo";

/**
 * Case study template: the 1 Dec "one page" system (Figma "Case study NDD — one page · collapsed"
 * 3804:2172 / "· expanded" 3826:2282, and the 1920 / 1194 / 834 / 390 frames).
 *
 * 1. Header: logo top left; Work / About / CV top right (site chrome: <Sidebar>, <MobileHeader>).
 * 2. Summary, always visible: <CaseHeader> (kicker, H1, intro, <MetaRow>), <Hero>, then the MDX
 *    blocks before <Detail> (e.g. <SummaryCards>, <KeyDecision>).
 * 3. <Detail>: every remaining section, collapsed to a teaser behind "Read the full case study".
 * 4. <CasePager> nav cards, then the site footer.
 * Navigation: ≥ 1194 <CaseSidebar> (fixed at x 38); below, <JumpBar> + bottom sheet. Both read the
 * MDX through getToc() and share state through <CaseNavProvider>.
 * Content column: x 270 at 1194, 294 at 1440 (1098 wide), 340 at 1920 (--case-left), 48px from
 * the right, max 1240. Below 1194, main's gutters minus 8 at 834 (x 40) plus 4 at 390 (x 20).
 */
export function generateStaticParams() {
  return listSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!listSlugs().includes(slug)) return {};
  const { frontmatter } = await getCase(slug);
  // Title and description come from the MDX frontmatter.
  return pageMetadata({ title: frontmatter.title, description: frontmatter.intro, path: `/work/${slug}` });
}

/**
 * The [data-case] wrapper is static; everything that reads `params` renders inside <Suspense>, as
 * Cache Components requires. The slugs from generateStaticParams are still prerendered in full.
 */
export default function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <div data-case data-enter className="relative pb-4">
      <Suspense>
        <CaseStudy params={params} />
      </Suspense>
    </div>
  );
}

async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Unknown slugs 404 (dynamicParams isn't available with cacheComponents).
  if (!listSlugs().includes(slug)) notFound();
  const { Content, frontmatter: fm } = await getCase(slug);
  const toc = getToc(slug);
  const next = await getCase(fm.next);

  return (
    <CaseNavProvider toc={toc}>
      <CaseSidebar />
      <JumpBar />
      <div className="mx-[4px] tablet:-mx-1 desktop:mr-1 desktop:ml-[calc(var(--case-left)-var(--page-left))] desktop:max-w-[1240px]">
        <CaseHeader
          kicker={fm.kicker}
          title={fm.title}
          titleAccent={fm.titleAccent}
          intro={fm.intro}
          introLinks={fm.introLinks}
          role={fm.role}
          timeline={fm.timeline}
          platform={fm.platform}
          platformMobile={fm.platformMobile}
          outcome={fm.outcome}
        />
        <Hero img={fm.hero} />
        {/* Summary blocks, then <Detail>: 64px apart from 834 (40 below). */}
        <div className="mt-5 flex flex-col gap-5 tablet:mt-8 tablet:gap-8">
          <Content />
        </div>
        <div className="mt-5 tablet:mt-8">
          <CasePager
            next={{
              href: caseHref(next.frontmatter.slug),
              title: next.frontmatter.title,
              kind: next.frontmatter.kind ?? "case study",
            }}
          />
        </div>
      </div>
    </CaseNavProvider>
  );
}
