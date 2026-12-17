/**
 * Construction guides around a wordmark (decorative, aria-hidden, 70% opacity): cap height along
 * the top of the mark, the baseline along the bottom, and a dashed clear-space box around it.
 * `tone` sets the line colour: green on black, red on white.
 */
export function Guides({ tone }: { tone: "accent" | "red" }) {
  const c = tone === "accent" ? "border-accent" : "border-soroya-red";
  const label = `absolute left-0 font-mono text-[10px] leading-none ${tone === "accent" ? "text-accent" : "text-soroya-red"}`;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70">
      <span className={`absolute -inset-x-6 top-0 border-t ${c}`} />
      <span className={`absolute -inset-x-6 bottom-0 border-b ${c}`} />
      <span className={`absolute -inset-[14%] rounded-[2px] border border-dashed ${c}`} />
      <span className={`${label} -top-2`}>cap height</span>
      <span className={`${label} -bottom-2`}>baseline</span>
    </span>
  );
}
