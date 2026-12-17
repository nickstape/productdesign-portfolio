import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CasePager } from "@/components/case";
import { CaseNavProvider } from "@/components/case/CaseNav";
import { CaseSidebar } from "@/components/case/CaseSidebar";
import { CASE_COLUMN, figureProps } from "@/components/case/figure-props";
import { JumpBar } from "@/components/case/JumpBar";
import { SerifTicker } from "@/components/case/soroya/SerifTicker";
import { StoryHeader } from "@/components/case/StoryHeader";
import { figureNumbers, getCase, getStory, getStoryToc, hasStory, listSlugs } from "@/lib/case-studies";
import { pageMetadata } from "@/lib/seo";

/**
 * The full story of a case study told on two pages (Sóróya, Pack 3 Prompt 4):
 * src/content/work/<slug>/story.mdx. Same shell as the case study template (sidebar, jump bar,
 * content column, pager, footer). Without a kicker and title in its frontmatter, the story starts
 * at its first section under a visually hidden h1 (the case study's title). The sidebar lists the short page's items as links back to it,
 * then the story's sections. Header: <StoryHeader> (load sequence); every <Section> reveals as it
 * scrolls in. The story's frontmatter `ticker` adds the brand ticker after the pager.
 */
export function generateStaticParams() {
  return listSlugs()
    .filter(hasStory)
    .map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]/story">): Promise<Metadata> {
  const { slug } = await params;
  if (!listSlugs().includes(slug) || !hasStory(slug)) return {};
  const [{ frontmatter: fm }, { frontmatter: story }] = await Promise.all([getCase(slug), getStory(slug)]);
  return pageMetadata({
    title: `${story.title ?? "The story behind it"} · ${fm.metaTitle ?? fm.title}`,
    description: story.intro ?? fm.intro,
    path: `/work/${slug}/story`,
  });
}

export default function StoryPage({ params }: PageProps<"/work/[slug]/story">) {
  return (
    <div data-case className="relative pb-4">
      <Suspense>
        <Story params={params} />
      </Suspense>
    </div>
  );
}

async function Story({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!listSlugs().includes(slug) || !hasStory(slug)) notFound();
  const [{ frontmatter: fm }, { Content, frontmatter: story }] = await Promise.all([getCase(slug), getStory(slug)]);
  const pager = fm.pager ?? [
    {
      label: "all work",
      arrow: "left" as const,
      title: "Back to all case studies",
      href: "/",
    },
  ];

  return (
    <CaseNavProvider toc={getStoryToc(slug)}>
      <CaseSidebar />
      <JumpBar />
      <div className={CASE_COLUMN}>
        {story.kicker && story.title ? (
          <StoryHeader kicker={story.kicker} title={story.title} titleAccent={story.titleAccent} intro={story.intro} />
        ) : (
          <h1 className="sr-only">{fm.title}</h1>
        )}
        {/* With a header: one section gap below it. Without: the first section sits where the
            header would start. */}
        <div className={story.kicker && story.title ? "mt-9 tablet:mt-12 desktop:mt-15" : "pt-3 desktop:pt-[114px]"}>
          <Content components={figureProps(figureNumbers(slug, "story"))} />
        </div>
        <div className="mt-9 tablet:mt-12 desktop:mt-15">
          <CasePager cards={pager} />
        </div>
      </div>
      {story.ticker && <SerifTicker items={story.ticker} />}
    </CaseNavProvider>
  );
}
