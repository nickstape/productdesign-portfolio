import { Fragment } from "react";
import { CountUp } from "./CountUp";

/** Same formatting as <CountUp>, so a number only counts if it would end on exactly its text. */
function format(n: number, places: number) {
  return n.toLocaleString("en-GB", { minimumFractionDigits: places, maximumFractionDigits: places });
}

/**
 * A stat written as text ("7 → 1", "2×", "~26.55M", "64%"): every number in it counts up with
 * <CountUp>; the words and symbols around it stay as they are. A number whose counted form
 * wouldn't match the text exactly (e.g. "2050", which would show "2,050") is left as text, and
 * so is a string with no number ("Shipped").
 */
export function CountUpText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\d+(?:\.\d+)?)/);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
        const places = part.split(".")[1]?.length ?? 0;
        const value = Number(part);
        return format(value, places) === part ? (
          <CountUp key={i} value={value} decimals={places} className={className} />
        ) : (
          <Fragment key={i}>{part}</Fragment>
        );
      })}
    </>
  );
}
