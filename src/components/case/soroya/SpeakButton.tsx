"use client";

import { useEffect, useRef, useState } from "react";
import { files } from "@/content/images";

/** Pause between the two words, in ms. */
const GAP_MS = 450;
/** Fallback wording for an English voice: only the two words, never a meaning. */
const ENGLISH = ["Saw-raw.", "Saw-raw-yah."];
const YORUBA = ["Sọ̀rọ̀.", "Sóróya."];
/** Common female English voices across macOS, iOS, Windows, Android and Chrome. */
const FEMALE = /female|samantha|victoria|karen|moira|tessa|serena|fiona|kate|susan|zira|hazel|libby|sonia|aria|jenny/i;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Plays one <audio> to its end. Rejects if it can't load or play. */
function playAudio(audio: HTMLAudioElement) {
  return new Promise<void>((resolve, reject) => {
    if (audio.error) return reject(audio.error);
    audio.currentTime = 0;
    audio.onended = () => resolve();
    audio.onerror = () => reject(audio.error);
    audio.play().catch(reject);
  });
}

/** The device's voices. Chrome fills the list after page load: wait up to 1s for it. */
function loadVoices(synth: SpeechSynthesis) {
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise<SpeechSynthesisVoice[]>((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1000);
  });
}

/** Speaks one phrase to its end. */
function speak(text: string, voice: SpeechSynthesisVoice | undefined) {
  return new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    u.rate = 0.75;
    u.onend = u.onerror = () => resolve();
    // Some browsers never fire onend: give up after 4s so the button doesn't stay green.
    setTimeout(resolve, 4000);
    window.speechSynthesis.speak(u);
  });
}

/**
 * Plays how sọ̀rọ̀ and Sóróya are pronounced: Mary's recordings (files.soroyaAudioSoro, then
 * files.soroyaAudioSoroya, 0.45s apart), both preloaded. Only if a file fails to load does it fall
 * back to speechSynthesis: a Yoruba voice if the device has one, else a female English voice saying
 * "Saw-raw." then "Saw-raw-yah." at rate 0.75. It says the two words and nothing else.
 * A 48px round button; green while it plays, with `playingHint` beside it (announced politely).
 */
export function SpeakButton({ hint, playingHint = "Playing… sọ̀rọ̀ · Sóróya" }: { hint?: string; playingHint?: string }) {
  const soro = useRef<HTMLAudioElement>(null);
  const soroya = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  // An error that fired before hydration isn't seen by onError: check the elements once mounted.
  useEffect(() => {
    if (soro.current?.error || soroya.current?.error) setFailed(true);
  }, []);

  const fallback = async () => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const voices = await loadVoices(synth);
    const yo = voices.find((v) => v.lang.toLowerCase().startsWith("yo"));
    const en = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
    const voice = yo ?? en.find((v) => FEMALE.test(v.name)) ?? en[0];
    const [first, second] = yo ? YORUBA : ENGLISH;
    await speak(first, voice);
    await wait(GAP_MS);
    await speak(second, voice);
  };

  const play = async () => {
    if (playing) return;
    setPlaying(true);
    try {
      if (failed || !soro.current || !soroya.current) throw new Error("recordings unavailable");
      await playAudio(soro.current);
      await wait(GAP_MS);
      await playAudio(soroya.current);
    } catch {
      setFailed(true);
      await fallback();
    } finally {
      setPlaying(false);
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <audio ref={soro} src={files.soroyaAudioSoro} preload="auto" onError={() => setFailed(true)} />
      <audio ref={soroya} src={files.soroyaAudioSoroya} preload="auto" onError={() => setFailed(true)} />
      <button
        type="button"
        onClick={play}
        aria-label="Hear how sọ̀rọ̀ and Sóróya are pronounced"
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
