"use client";

import { createContext, use, type ReactNode } from "react";
import { CountUpText } from "../motion";

/** True inside a case study's outcome section: its stat numbers count up. */
const Counting = createContext(false);

/** Set by <Section id="outcome">. */
export function CountScope({ children }: { children: ReactNode }) {
  return <Counting value>{children}</Counting>;
}

/**
 * A stat's value: counts up (<CountUpText>) inside <CountScope>, plain text anywhere else. So a
 * <StatCard> in ".context" stays still, and the same card in ".outcome" counts.
 */
export function StatNumber({ value }: { value: string }) {
  return use(Counting) ? <CountUpText text={value} /> : <>{value}</>;
}
