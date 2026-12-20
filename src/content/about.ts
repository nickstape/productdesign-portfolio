import { images, type Img } from "./images";

/**
 * Words for /about. Edit copy here; layout lives in src/app/about/page.tsx.
 * Figma "About" (1440) and "Mobile — About" (390), updated 24 Nov.
 */

/** The one bio, at every width (Instrument Sans 19 from 834, text-ui below). */
export const bio: string[] = [
  "I’m a designer with 5+ years in payments and complex B2B systems. I work across research, service and product design: finding the real problem, mapping how the service works end to end, then designing the system and screens that solve it.",
  "At NIBSS, the infrastructure behind Nigeria’s payments, I led the design of NIBSS Direct Debit, the console banks and billers use to set up and approve recurring payments. In 2024 I moved to London for an MA in Design Management at UAL.",
  "Alongside, I run Sóróya, a small research-led project documenting the work of African women creatives.",
];

/** < 834px: the mono label above the bio (no dot, it's added). */
export const mobileLabel = "about";

/** The ".experience" list, in display order. */
export type Experience = {
  name: string;
  role: string;
  years: string;
  /** Current role: years show in accent green. */
  current?: boolean;
};

export const experience: Experience[] = [
  { name: "Sóróya", role: "Founder project", years: "Now · 2026", current: true },
  { name: "LCC Accelerate", role: "Founder member", years: "2026" },
  { name: "MA Design Management", role: "University of the Arts London", years: "2024–2026" },
  { name: "NIBSS", role: "Design lead · NDD, TNS, DevPortal", years: "2021–2024" },
];

/** ".side quests gallery", in display order. Paths and alt text live in images.ts. */
export type GalleryItem = {
  img: Img;
  /** Shown above the image as "• caption". Lowercase. */
  caption: string;
  /** Desktop display height in px (300–480). Width = height × the manifest's width/height ratio.
   *  The strip is bottom-aligned, so mixed heights share one baseline. */
  height: number;
};

export const gallery: GalleryItem[] = [
  { img: images.gallery01, caption: "richmond hike", height: 480 },
  { img: images.gallery02, caption: "exhibiting studio eko: a barter system", height: 300 },
  { img: images.gallery03, caption: "lcc accelerate 2026 founder member", height: 380 },
  { img: images.gallery04, caption: "international women’s day", height: 300 },
  { img: images.gallery05, caption: "ma grad", height: 340 },
  { img: images.gallery06, caption: "studio eko short film", height: 400 },
  { img: images.gallery07, caption: "building H2OPE", height: 300 },
  { img: images.gallery08, caption: "postcards taken by me in senegal", height: 360 },
  { img: images.gallery09, caption: "first 10k", height: 320 },
  { img: images.gallery10, caption: "side quest 10001", height: 380 },
];
