import { links } from "@/content/site";
import { SectionLabel } from "./SectionLabel";

/** Home hero kicker, every width. "previously NIBSS" links out in accent green, underlined
 *  like the other inline links (WorkRow), so it doesn't rely on colour alone. */
export function HomeKicker({ className = "" }: { className?: string }) {
  return (
    <SectionLabel className={className}>
      hello, i’m a designer based in London ·{" "}
      <a href={links.nibss} target="_blank" rel="noopener noreferrer" className="text-accent underline">
        previously NIBSS
      </a>
    </SectionLabel>
  );
}
