import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { MDXComponents } from "mdx/types";
import type { ComponentType } from "react";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";

/** Case study content lives in src/content/work/<slug>.mdx. */
const DIR = path.join(process.cwd(), "src/content/work");

export type CaseFrontmatter = {
  title: string;
  /** A phrase inside the title to set in accent green, e.g. "partner trust". */
  titleAccent?: string;
  slug: string;
  /** Mono kicker above the title, e.g. ".case study 01 · fintech · B2B platform" */
  kicker: string;
  /** Plain text (also the meta description). Phrases named in `introLinks` become links. */
  intro: string;
  /** { "phrase in the intro": "https://source" }: each phrase renders as an accent source link. */
  introLinks?: Record<string, string>;
  /** The four default meta cells (.role / .timeline / .platform / .outcome). Not needed with `meta`. */
  role?: string;
  /** Shows a visible TODO in the meta row until it's set. */
  timeline?: string;
  platform?: string;
  /** Platform text below 834, if it differs. */
  platformMobile?: string;
  outcome?: string;
  /** The meta row written out, when it isn't role / timeline / platform / outcome (e.g. H2OPE). */
  meta?: { label: string; value: string; accent?: boolean }[];
  /** <title> text, if it differs from `title` (" — Mary Fisher" is added). */
  metaTitle?: string;
  /**
   * Key in src/content/images.ts, e.g. "nddHero". Shows a placeholder until the entry and file
   * exist. Leave it out when the MDX's first block is the hero (Sóróya's hero row).
   */
  hero?: string;
  /** The hero's [width, height] for its placeholder until the images.ts entry exists. Default 1098 × 711. */
  heroSize?: [number, number];
  order: number;
  /** What this project is, for the "next · …" nav card label, e.g. "research project". Default "case study". */
  kind?: string;
  /** Slug of the next case study: its card is built from that case study's frontmatter. */
  next?: string;
  /**
   * The "next" nav card written out, for a project without an MDX file here yet (e.g. H2OPE).
   * Overrides `next`.
   */
  nextCard?: { title: string; href: string; kind: string };
  /**
   * Both nav cards written out (e.g. H2OPE: "← previous" and "all work →"). Overrides `next` and
   * `nextCard`. One of `next`, `nextCard` or `pager` is required.
   */
  pager?: PagerCard[];
};

export { OVERVIEW_ID, type CaseToc, type TocItem } from "./case-toc";
import type { PagerCard } from "@/components/case/CasePager";
import { OVERVIEW_ID, type CaseToc, type TocItem } from "./case-toc";

const REQUIRED: (keyof CaseFrontmatter)[] = ["title", "slug", "kicker", "intro", "order"];
/** Required unless `meta` is set. */
const META_DEFAULTS: (keyof CaseFrontmatter)[] = ["role", "platform", "outcome"];

export function listSlugs(): string[] {
  return readdirSync(DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

export async function getCase(slug: string) {
  const mod = (await import(`@/content/work/${slug}.mdx`)) as {
    default: ComponentType<{ components?: MDXComponents }>;
    frontmatter?: Record<string, unknown>;
  };
  return { Content: mod.default, frontmatter: checkFrontmatter(slug, mod.frontmatter) };
}

function checkFrontmatter(slug: string, fm: Record<string, unknown> | undefined): CaseFrontmatter {
  const required = fm?.meta ? REQUIRED : [...REQUIRED, ...META_DEFAULTS];
  const missing = required.filter((k) => fm?.[k] === undefined || fm?.[k] === "");
  if (missing.length) {
    throw new Error(`src/content/work/${slug}.mdx: frontmatter is missing ${missing.join(", ")}`);
  }
  if (!fm!.next && !fm!.nextCard && !fm!.pager) {
    throw new Error(`src/content/work/${slug}.mdx: frontmatter needs \`next\`, \`nextCard\` or \`pager\``);
  }
  // Frontmatter values may be written as `images.nddHeroVideo`; the manifest key is the last part.
  const hero = fm!.hero ? String(fm!.hero).replace(/^images\./, "") : undefined;
  return { ...(fm as CaseFrontmatter), hero, slug };
}

/**
 * The full story of a case study told on two pages (Sóróya): src/content/work/<slug>/story.mdx,
 * served at /work/<slug>/story. Its frontmatter is the page header (kicker, title, optional intro).
 */
export type StoryFrontmatter = {
  /** Optional: without a kicker and title (Sóróya), the story starts at its first section and
   *  the page's h1 is the case study's title, visually hidden. */
  kicker?: string;
  title?: string;
  titleAccent?: string;
  intro?: string;
  /** Brand ticker after the pager (Sóróya): the phrases, in order, separated by red slashes. */
  ticker?: string[];
};

const storyFile = (slug: string) => path.join(DIR, slug, "story.mdx");

export function hasStory(slug: string) {
  return existsSync(storyFile(slug));
}

export function storyHref(slug: string) {
  return `/work/${slug}/story`;
}

export async function getStory(slug: string) {
  const mod = (await import(`@/content/work/${slug}/story.mdx`)) as {
    default: ComponentType<{ components?: MDXComponents }>;
    frontmatter?: Record<string, unknown>;
  };
  const fm = mod.frontmatter ?? {};
  // A header needs both a kicker and a title; with neither, the story starts at its first section.
  if (Boolean(fm.kicker) !== Boolean(fm.title)) {
    throw new Error(`src/content/work/${slug}/story.mdx: give both kicker and title, or neither`);
  }
  return { Content: mod.default, frontmatter: fm as StoryFrontmatter };
}

function parseMdx(file: string) {
  const source = readFileSync(file, "utf8");
  return unified().use(remarkParse).use(remarkMdx).use(remarkFrontmatter).parse(source) as JsxNode;
}

/** Every <Section> in a story file, in order (they all sit at the top level). */
function storySections(slug: string): TocItem[] {
  const items: TocItem[] = [];
  const walk = (node: JsxNode) => {
    if (node.type === "mdxJsxFlowElement" && node.name === "Section") {
      const id = attr(node, "id");
      const label = attr(node, "nav") ?? attr(node, "label");
      if (!id || !label) throw new Error(`${slug}/story.mdx: <Section> needs an id and a label`);
      items.push({ id, label });
      return;
    }
    node.children?.forEach(walk);
  };
  walk(parseMdx(storyFile(slug)));
  return items;
}

/**
 * Navigation for /work/<slug>/story: the short page's summary items (links back to it), then
 * the story's sections, in page. Same shape as getToc(), so the sidebar and sheet are shared.
 */
export function getStoryToc(slug: string): CaseToc {
  const short = getToc(slug);
  const back = `/work/${slug}`;
  return {
    ...short,
    summary: short.summary.map((it) => ({ ...it, href: it.id === OVERVIEW_ID ? back : `${back}#${it.id}` })),
    detail: storySections(slug),
  };
}

type JsxNode = {
  type: string;
  name?: string | null;
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: JsxNode[];
};

function attr(node: JsxNode, name: string): string | undefined {
  const a = node.attributes?.find((x) => x.type === "mdxJsxAttribute" && x.name === name);
  if (!a) return undefined;
  if (typeof a.value === "string") return a.value;
  // {1} → expression value
  const v = (a.value as { value?: string } | null)?.value;
  return v === undefined ? undefined : String(v).replace(/^["']|["']$/g, "");
}

/**
 * Navigation for the sidebar and the jump sheet, read from the MDX source (see CaseToc). Built
 * from the same nodes that render, so it can't list a section that doesn't exist. Throws on a
 * missing or duplicate id, a missing <Detail>, or more than one.
 */
export function getToc(slug: string): CaseToc {
  const tree = parseMdx(path.join(DIR, `${slug}.mdx`));
  const toc: CaseToc = { summary: [{ id: OVERVIEW_ID, label: "Overview" }], detail: [], detailNav: "", inside: "" };
  const seen = new Set<string>([OVERVIEW_ID]);
  let details = 0;

  const add = (list: TocItem[], item: TocItem) => {
    if (seen.has(item.id)) throw new Error(`${slug}.mdx: duplicate section id "${item.id}"`);
    seen.add(item.id);
    list.push(item);
  };

  const walk = (node: JsxNode, inDetail: boolean, only?: TocItem["only"]) => {
    const jsx = node.type === "mdxJsxFlowElement" ? node.name : null;
    if (jsx === "Desktop" || jsx === "Mobile") {
      only = jsx === "Desktop" ? "desktop" : "mobile";
    } else if (jsx === "Detail") {
      if (inDetail) throw new Error(`${slug}.mdx: <Detail> can't be nested`);
      details += 1;
      toc.detailNav = attr(node, "nav") ?? "";
      toc.inside = attr(node, "inside") ?? "";
      if (!toc.detailNav) throw new Error(`${slug}.mdx: <Detail> needs a nav="…" label for the sidebar`);
      inDetail = true;
    } else if (jsx && inDetail && jsx === "Section") {
      const id = attr(node, "id");
      const label = attr(node, "nav") ?? attr(node, "label");
      if (!id || !label) throw new Error(`${slug}.mdx: <Section> needs an id and a label`);
      add(toc.detail, { id, label, ...(only ? { only } : {}) });
      return;
    } else if (jsx && !inDetail) {
      const id = attr(node, "id");
      const nav = attr(node, "nav");
      if (id && nav) add(toc.summary, { id, label: nav, ...(only ? { only } : {}) });
    }
    node.children?.forEach((c) => walk(c, inDetail, only));
  };

  walk(tree, false);
  if (details === 0 && hasStory(slug)) {
    // Two-page case study: the story's sections are listed here as links to /story.
    const href = storyHref(slug);
    return {
      ...toc,
      story: true,
      detailNav: "In the full case study ↓",
      detail: storySections(slug).map((it) => ({ ...it, href: `${href}#${it.id}` })),
    };
  }
  if (details !== 1) throw new Error(`${slug}.mdx: needs exactly one <Detail> (found ${details})`);
  return toc;
}

/** Caption props that make a figure, in the order they appear inside one element. */
const CAPTION_PROPS = ["caption", "beforeCaption", "afterCaption", "posterCaption"] as const;

/**
 * Figure numbers for a case study ("Fig. 01 — …"), read from the MDX source so they're fixed in
 * the server HTML: every captioned media block (<Figure>, <BeforeAfter>'s two captions,
 * <RoleFlow>, <BrandCanvas>, <Media caption>), numbered 1, 2, 3… in page order. Keyed by the
 * caption text, which is unique within a case study (it throws on a repeat); the template looks
 * each caption up (src/app/work/[slug]/page.tsx).
 */
export function figureNumbers(slug: string, part?: "story"): Map<string, number> {
  const tree = parseMdx(part === "story" ? storyFile(slug) : path.join(DIR, `${slug}.mdx`));
  const numbers = new Map<string, number>();
  const walk = (node: JsxNode) => {
    if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
      for (const prop of CAPTION_PROPS) {
        const text = attr(node, prop);
        if (text === undefined) continue;
        if (numbers.has(text)) throw new Error(`${slug}.mdx: two figures share the caption "${text}"`);
        numbers.set(text, numbers.size + 1);
      }
    }
    node.children?.forEach(walk);
  };
  walk(tree);
  return numbers;
}
