import Link from "next/link";
import { selectedWork } from "@/content/home-mobile";
import { TAG_DISSOLVE } from "@/content/home-tags";
import { Label } from "./Label";

/**
 * Home ≥ 834px: ".selected work", one line per live case study, visible without hovering, so
 * every project is one click (or Tab + Enter) away. Same data as the mobile list (selectedWork in
 * src/content/home-mobile.ts, its order); projects that aren't live yet (no href) are left out
 * and the rest numbered 01, 02, 03. Each line is one link: number, the name (styled as the link),
 * the mono meta line and an arrow. Left-aligned inside Home's centred column.
 */
export function HomeWorkList() {
  const live = selectedWork.filter((work) => work.link.href);

  return (
    <section className="text-left">
      <Label as="h2">selected work</Label>
      <ol className="mt-1">
        {live.map((work, i) => (
          <li key={work.link.label}>
            <Link
              href={work.link.href}
              transitionTypes={[TAG_DISSOLVE]}
              className="group relative flex items-baseline gap-1 whitespace-nowrap touch-target"
            >
              <span aria-hidden="true" className="w-3 shrink-0 font-mono text-meta text-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-sans text-small text-accent underline underline-offset-4 group-hover:no-underline">
                {work.link.label}
              </span>
              <span aria-hidden="true" className="font-mono text-meta text-muted">
                —
              </span>
              <span className="font-mono text-meta text-muted">{work.meta}</span>
              <span aria-hidden="true" className="font-sans text-small text-accent transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
