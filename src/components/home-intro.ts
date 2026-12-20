/**
 * Home intro (preloader): shared by the inline <head> script in layout.tsx and <HomeIntro>.
 * Kept out of HomeIntro.tsx because a "use client" module's exports reach a server component
 * as client references, not as strings.
 */

/** sessionStorage key: set once the intro has played (or been skipped) in this browser session. */
export const INTRO_FLAG = "introSeen";

/** Same widths as --breakpoint-tablet / --breakpoint-desktop in globals.css. */
export const INTRO_MIN_WIDTH = "(min-width: 52.125rem)"; // 834px
export const INTRO_DESKTOP = "(min-width: 74.625rem)"; // 1194px
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** The intro's whole budget, from navigation start: hidden wait, animation and fade (< 1.5s). */
export const INTRO_BUDGET_MS = 1450;
/** Shorter than this left of the budget when <HomeIntro> starts: skip the intro instead. */
export const INTRO_MIN_MS = 300;

/**
 * Runs before first paint on every hard load. On "/" at ≥ 834px, with motion allowed and the
 * flag unset, it marks <html data-intro="pending">, which hides Home (globals.css, "Home
 * intro") until <HomeIntro> hydrates and starts. If the page's JS hasn't taken over within the
 * budget, or the visitor clicks or presses a key first, Home shows as it is (flag set, no intro).
 * Client-side navigations never run it.
 */
export const INTRO_LOADER = `(function(){try{var d=document.documentElement;if(location.pathname==="/"&&matchMedia(${JSON.stringify(
  INTRO_MIN_WIDTH,
)}).matches&&!matchMedia(${JSON.stringify(REDUCED_MOTION)}).matches&&!sessionStorage.getItem(${JSON.stringify(
  INTRO_FLAG,
)})){d.setAttribute("data-intro","pending");var s=function(){removeEventListener("pointerdown",s,true);removeEventListener("keydown",s,true);if(d.getAttribute("data-intro")==="pending"){d.removeAttribute("data-intro");try{sessionStorage.setItem(${JSON.stringify(
  INTRO_FLAG,
)},"1")}catch(e){}}};addEventListener("pointerdown",s,true);addEventListener("keydown",s,true);setTimeout(s,${INTRO_BUDGET_MS}-performance.now())}}catch(e){}})()`;
