/**
 * Haptics (Figma 1 Dec, build note 7). tap() buzzes for 8ms where the browser supports the
 * Vibration API (Android Chrome and friends) and the primary input is touch. iOS Safari has no
 * web haptics, so there it does nothing and the CSS pressed state carries the feedback.
 *
 * Call it from a tap handler only: when the full case study opens or closes, when a jump-menu
 * item is chosen, and (10ms) when the phone logo's halo side quest fires. Never on scroll.
 */
export function tap(ms = 8): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  if (!window.matchMedia("(pointer: coarse)").matches) return;
  try {
    navigator.vibrate(ms);
  } catch {
    // Blocked (e.g. no user activation yet, or a permissions policy): stay silent.
  }
}
