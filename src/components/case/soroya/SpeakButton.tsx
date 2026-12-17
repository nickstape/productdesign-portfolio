"use client";

import { useState, useSyncExternalStore } from "react";

const noop = () => () => {};
const FALLBACK = "Saw-raw. To speak. Saw-raw-yah. She speaks.";

/**
 * Plays the pronunciation with speechSynthesis: a Yoruba voice if the device has one ("Sọ̀rọ̀.
 * Sóróya."), otherwise an English spelling of the sounds, at rate 0.8. A 48px round button; green
 * while it plays, with "Playing…" beside it (announced politely). Not rendered where the browser
 * has no speechSynthesis.
 */
export function SpeakButton({ hint, playingHint = "Playing…" }: { hint?: string; playingHint?: string }) {
  const supported = useSyncExternalStore(
    noop,
    () => "speechSynthesis" in window,
    () => false,
  );
  const [playing, setPlaying] = useState(false);
  if (!supported) return null;

  const speak = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const yo = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("yo"));
    const u = new SpeechSynthesisUtterance(yo ? "Sọ̀rọ̀. Sóróya." : FALLBACK);
    if (yo) {
      u.voice = yo;
      u.lang = yo.lang;
    }
    u.rate = 0.8;
    u.onend = u.onerror = () => setPlaying(false);
    setPlaying(true);
    synth.speak(u);
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={speak}
        aria-label="Hear how sọ̀rọ̀ is pronounced"
        className={`flex size-[48px] items-center justify-center rounded-full transition-colors ${
          playing ? "bg-accent text-bg" : "bg-surface-raised text-text hover:bg-surface"
        }`}
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M3 8v4h3l4 3.5v-11L6 8H3Z" fill="currentColor" />
          <path
            d="M13 7a4 4 0 0 1 0 6M15.5 4.5a7.5 7.5 0 0 1 0 11"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <span aria-live="polite" className={`font-mono text-meta ${playing ? "text-accent" : "text-muted"}`}>
        {playing ? playingHint : hint}
      </span>
    </div>
  );
}
