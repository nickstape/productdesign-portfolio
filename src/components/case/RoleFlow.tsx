import { ImageReveal } from "../motion";
import { FigCaption } from "./Figure";
import { FIGURE_DELAY } from "./Media";

type Colour = "amber" | "blue" | "green";

/** Static class names so Tailwind sees them. Colour is never the only cue: everything is named. */
const DOT: Record<Colour, string> = { amber: "bg-group-amber", blue: "bg-group-blue", green: "bg-accent" };

type Group = { name: string; colour: Colour; roles: string[] };
type Journey = { title: string; note: string; colour: Colour; /** Green status pill, e.g. "✓ Mandate active · debits can run". */ result?: string };

type Props = {
  /** Left column: who signs in. */
  groups: Group[];
  /** Centre: the single entry point. */
  door: { label: string; title: string; note: string };
  /** Right column: what each role does in the shared shell. */
  journeys: Journey[];
  groupsLabel?: string;
  journeysLabel?: string;
  /** Bar along the bottom of the panel. */
  foundation?: string;
  /** Mono caption under the panel ("Fig. 0n — …"). */
  caption?: string;
  /** Figure number, set by the template (figureNumbers()). */
  fig?: number;
};

/**
 * Figma 1 Dec "Diagram · seven roles, one shell" (3810:2250), built in HTML (not an image).
 * ≥ 834: three columns, who signs in → one door → same shell, with the foundation bar under them.
 * Below 834 it stacks top to bottom, the arrows pointing down. Each group and journey has a colour
 * AND its name; the role counts are worked out from the lists.
 * A diagram: the panel wipes in like a figure (<ImageReveal>, 20px corners).
 */
export function RoleFlow({
  groups,
  door,
  journeys,
  groupsLabel = "who signs in",
  journeysLabel = "same shell, menu by role",
  foundation,
  caption,
  fig,
}: Props) {
  const arrow = (
    <span aria-hidden="true" className="self-center justify-self-center font-sans text-case-subhead text-muted">
      <span className="tablet:hidden">↓</span>
      <span className="hidden tablet:inline">→</span>
    </span>
  );

  return (
    <figure className="flex flex-col gap-1">
      <ImageReveal radius="20px" delay={FIGURE_DELAY}>
      <div className="flex flex-col gap-2 rounded-[20px] bg-surface p-2 tablet:p-4">
        <div className="grid grid-cols-1 gap-2 tablet:grid-cols-[minmax(0,1fr)_auto_minmax(120px,170px)_auto_minmax(0,1fr)] tablet:items-center">
          {/* Who signs in */}
          <div className="flex flex-col gap-1.5">
            <h3 className="font-mono text-meta font-normal text-muted">{groupsLabel}</h3>
            <ul className="flex flex-col gap-1.5">
              {groups.map((g) => (
                <li key={g.name} className="flex flex-col gap-1 rounded-[12px] bg-surface-raised p-2">
                  <p className="flex flex-wrap items-baseline gap-x-1 font-sans text-header font-semibold text-text">
                    <span aria-hidden="true" className={`size-[10px] shrink-0 self-center rounded-full ${DOT[g.colour]}`} />
                    {g.name}
                    <span className="font-mono text-meta font-normal text-muted">
                      {g.roles.length} {g.roles.length === 1 ? "role" : "roles"}
                    </span>
                  </p>
                  <ul className="flex flex-wrap gap-1">
                    {g.roles.map((r) => (
                      <li key={r} className="rounded-full bg-line px-1 py-0.5 font-sans text-note text-text">
                        {r}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>

          {arrow}

          {/* One door */}
          <div className="flex flex-col items-center gap-0.5 rounded-full bg-surface-raised px-3 py-2.5 tablet:aspect-[170/121] tablet:justify-center tablet:px-1">
            <span className="font-mono text-meta text-muted">{door.label}</span>
            <span className="font-sans text-case-subhead text-text">{door.title}</span>
            <span className="font-sans text-note text-copy">{door.note}</span>
          </div>

          {arrow}

          {/* Same shell */}
          <div className="flex flex-col gap-1.5">
            <h3 className="font-mono text-meta font-normal text-muted">{journeysLabel}</h3>
            <ul className="flex flex-col gap-1.5">
              {journeys.map((j) => (
                <li key={j.title} className="flex gap-1.5 rounded-[12px] bg-surface-raised p-2">
                  <span aria-hidden="true" className={`w-[4px] shrink-0 rounded-full ${DOT[j.colour]}`} />
                  <div className="flex flex-col gap-[2px]">
                    <p className="font-sans text-header font-semibold text-text">{j.title}</p>
                    <p className="font-sans text-note text-copy">{j.note}</p>
                    {j.result && (
                      <p className="mt-0.5 self-start rounded-full bg-surface-green px-1 py-0.5 font-sans text-note text-accent">
                        {j.result}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {foundation && (
          <p className="rounded-[12px] bg-surface-raised px-2 py-1.5 font-sans text-small text-text">{foundation}</p>
        )}
      </div>
      </ImageReveal>
      <FigCaption fig={fig}>{caption}</FigCaption>
    </figure>
  );
}
