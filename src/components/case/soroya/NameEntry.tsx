import type { ReactNode } from "react";
import { Reveal } from "../../motion";
import { SpeakButton } from "./SpeakButton";
import { YorubaWord } from "./YorubaWord";

type Props = {
  /** "/sɔ̀.ɾɔ̀/ · verb · Yoruba" */
  pronunciation: string;
  /** "1. to speak. 2. to talk, to say out loud." (Space Grotesk 28) */
  definition: ReactNode;
  /** "+ a feminine ending = Sóróya, she speaks." */
  ending: ReactNode;
  /** Beside the speak button ("Tap to hear it"), and while it plays. */
  hint?: string;
  playingHint?: string;
};

/**
 * The name: <YorubaWord>, then a dictionary entry beside it from 1194 (below it before): the
 * pronunciation in mono, the definition in Space Grotesk 28, the feminine ending, and the
 * <SpeakButton>.
 */
export function NameEntry({ pronunciation, definition, ending, hint, playingHint }: Props) {
  return (
    <Reveal className="flex flex-col gap-3 desktop:flex-row desktop:items-end desktop:gap-8">
      <YorubaWord />
      <div className="flex max-w-measure-lede flex-col gap-2 desktop:pb-4">
        <p lang="und" className="font-mono text-label text-muted">
          {pronunciation}
        </p>
        <p className="font-display text-case-headline text-text">{definition}</p>
        <p className="font-sans text-case-body text-copy">{ending}</p>
        <SpeakButton hint={hint} playingHint={playingHint} />
      </div>
    </Reveal>
  );
}
