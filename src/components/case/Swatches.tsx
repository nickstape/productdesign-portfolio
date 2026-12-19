import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "../motion";

/** Colour swatches built in HTML (Figma 1 Dec H2OPE "Palette"): 2 columns below 834 (1 below 390, so no column is narrower than 160px), 4 from 834. Revealed one after another. */
export function Swatches({ children }: { children: ReactNode }) {
  return (
    <RevealGroup as="ul" className="grid grid-cols-2 gap-2 max-[24.375rem]:grid-cols-1 tablet:grid-cols-4 tablet:gap-3">
      {children}
    </RevealGroup>
  );
}

type Props = {
  /** The colour's own name, e.g. "blanc perle". */
  name: string;
  /** Its English name, e.g. "pearl white". */
  en: string;
  hex: string;
  /** Text colour on the swatch. Default: black or white, whichever contrasts more. */
  ink?: string;
};

/** A filled swatch, 180px tall from 834: the name (Instrument Sans 16), then "en · #HEX" (mono 12). */
export function Swatch({ name, en, hex, ink }: Props) {
  return (
    <RevealItem
      as="li"
      style={{ background: hex, color: ink ?? contrastInk(hex) }}
      className="flex h-[140px] flex-col justify-end gap-0.5 rounded-card p-2 tablet:h-[180px] tablet:p-3"
    >
      <p className="font-sans text-ui font-medium">{name}</p>
      <p className="font-mono text-meta">
        {en} · {hex}
      </p>
    </RevealItem>
  );
}

/** #000 or #fff, whichever has the higher WCAG contrast against `hex`. */
function contrastInk(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05) ? "#000" : "#fff";
}
