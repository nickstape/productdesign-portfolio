import type { Metadata } from "next";
import Image from "next/image";
import { ViewTransition, type CSSProperties } from "react";
import { ContentImage } from "@/components/ContentImage";
import { CurrentlyReading } from "@/components/CurrentlyReading";
import { HomeIntro } from "@/components/HomeIntro";
import { ImageReveal, LineReveal, Reveal } from "@/components/motion";
import { MobileHome } from "@/components/MobileHome";
import { OneScreenLayout } from "@/components/OneScreenLayout";
import { ProjectTags } from "@/components/ProjectTags";
import { SectionLabel } from "@/components/SectionLabel";
import { TAG_DISSOLVE, homeTags } from "@/content/home-tags";
import { images } from "@/content/images";
import { contact } from "@/content/site";
import { HOME_LOAD } from "@/lib/motion";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ description: DEFAULT_DESCRIPTION, path: "/" });

/**
 * Short screens (thresholds in <OneScreenLayout>). 100cqh is the space left for the
 * block (the content area is a size container; its padding holds the 114px top and 40px bottom
 * minimums).
 * tan(atan2(a, b)) = a / b: CSS can't divide a length by a length directly.
 * --gs: gap scale, 1 from --os-a-max up, down to 0.6 at --os-a1.
 * --pf: portrait, 1 (124 tall) from --os-a1 up, 0 (93 tall) at --os-a2.
 */
const GAP_SCALE =
  "calc(0.6 + 0.4 * clamp(0, tan(atan2(100cqh - var(--os-a1), var(--os-a-max) - var(--os-a1))), 1))";
const PORTRAIT_FIT = "clamp(0, tan(atan2(100cqh - var(--os-a2), var(--os-a1) - var(--os-a2))), 1)";

/** schema.org Person, rendered as JSON-LD on Home only. */
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  jobTitle: "Product Designer",
  address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
  url: `${SITE_URL}/`,
  sameAs: [contact.linkedin],
  image: `${SITE_URL}${images.portrait.src}`,
};

/**
 * Home — the poster: Figma "Home — 834" (3408:964), "Home — 1194" (3407:1654), "Home " (1440,
 * 3363:751) and "Home — 1920" (3407:824); below 834px, <MobileHome> (3294:633) instead.
 * ≥ 834px the page is exactly one viewport tall, no scroll (<OneScreenLayout>): the content
 * area runs from the top of the page to the top of the wordmark's letters. The content block
 * (kicker to Currently reading, gaps 10 / 24 / 24 / 46) sits at least 114px from the top of the
 * page and 40px above the letters; spare
 * height goes 2/3 above it and 1/3 below (Figma 1440 × 820 and 1440 × 1024), so it reads as
 * centred. The tags are placed in % of the content area.
 * Short screens: all gaps scale down together (to 0.6×), then the portrait shrinks
 * (to 72 × 93), then under 680px tall the intro line hides.
 * The tags are the selected work: each opens its case study (click, or Tab + Enter), and its
 * preview shows on hover and focus. Currently reading is one line (a button) under the intro.
 * Clicking a tag dissolves Home into the case study (the <ViewTransition> exit, TAG_DISSOLVE).
 * Motion: a load sequence only, no scroll reveals (HOME_LOAD): kicker, headline lines, portrait
 * (<ImageReveal>), intro line, the tags one by one (<ProjectTags load>), Currently reading, then
 * the footer wordmark rises last. On the first visit of a session <HomeIntro> plays instead.
 */
export default function Home() {
  const portrait = images.portrait;

  return (
    <ViewTransition exit={{ [TAG_DISSOLVE]: TAG_DISSOLVE, default: "none" }} default="none">
    <OneScreenLayout home className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      {/* < 834px: a separate text layout (Figma "Mobile — Home"). */}
      <MobileHome />

      {/* ≥ 834px, first visit per session: the tags fly in before the rest of Home appears. */}
      <HomeIntro>
      {/* Content area: full width, the column centred both ways, the tag field spans it. */}
      <div
        className="relative hidden min-h-0 flex-1 flex-col pt-(--os-pt) pb-5 [container-type:size] before:flex-[2] before:content-[''] after:flex-1 after:content-[''] tablet:-mr-(--page-right) tablet:-ml-(--page-left) tablet:flex"
        style={{ "--gs": GAP_SCALE, "--pf": PORTRAIT_FIT } as CSSProperties}
      >
      <div>
        {/* data-home-column: the intro hides everything here but the tags (globals.css). */}
        <div data-home-column className="mx-auto flex max-w-[520px] flex-col items-center text-center">
          <Reveal load={HOME_LOAD.kicker}>
            <SectionLabel>hello, i’m a designer based in London</SectionLabel>
          </Reveal>

          <LineReveal
            as="h1"
            load={HOME_LOAD.headline}
            text="I design products people can trust."
            className="mt-[calc(10px*var(--gs))] font-sans text-[22px] leading-[30px] font-normal whitespace-nowrap text-text"
          />

          {/* The 1px #404040 border is part of the portrait, and fades in with it. */}
          <ImageReveal load={HOME_LOAD.portrait} className="mt-[calc(24px*var(--gs))]">
            <Image
              src={portrait.src}
              alt={portrait.alt}
              width={portrait.width}
              height={portrait.height}
              sizes="96px"
              loading="eager"
              className="aspect-[96/124] h-[calc(93px+31px*var(--pf))] w-auto rounded-[2px] border border-[#404040] object-cover object-[72%_50%] grayscale"
            />
          </ImageReveal>

          <Reveal
            as="p"
            load={HOME_LOAD.intro}
            className="mt-[calc(24px*var(--gs))] font-sans text-[17px] leading-[1.4] whitespace-nowrap text-subtle [@media(height<680px)]:hidden"
          >
            I turn complex, high-stakes systems into products that feel simple.
          </Reveal>

          <ProjectTags
            load={HOME_LOAD.tags}
            tags={homeTags}
            previews={homeTags.map((tag) => (
              // Fills the card's 264 × 180 mat; media is cropped to fill it.
              <ContentImage key={tag.label} img={tag.image} frame={false} sizes="264px" className="size-full object-cover" />
            ))}
          />

          <Reveal load={HOME_LOAD.reading} className="mt-[calc(46px*var(--gs))]">
            <CurrentlyReading variant="line" />
          </Reveal>

        </div>
      </div>
      </div>
      </HomeIntro>
    </OneScreenLayout>
    </ViewTransition>
  );
}
