/**
 * Image manifest — the ONLY place image paths live.
 * One entry per row of each screen's "Images for this screen" table,
 * copied exactly (key, src, alt, width, height).
 * PDF paths (the CV) live here too, in `files` at the end.
 */
export type Img = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Videos only: still shown before playback and with reduced motion. */
  poster?: string;
  /** Short visible label (lowercase), e.g. under the phone card stack. Not alt text. */
  label?: string;
  /** CSS background behind the image where it's letterboxed (object-fit: contain), sampled
      from the image's own edges so the bars don't show. */
  bg?: string;
  /** Personal data to hide (names, emails, amounts, codes): boxes in fractions of the image,
      [left, top, width, height], drawn by <Media> as a blur + tint (<Redactions>). Cosmetic only:
      the file itself is unchanged, so re-export it with fake data and drop the boxes. */
  redact?: Box[];
  /** Videos only: show the (redacted) poster instead of playing, for a recording whose layout
      changes mid-way, so fixed `redact` boxes can't follow it. Remove once it's re-exported. */
  holdPoster?: boolean;
};

/** [left, top, width, height], each 0–1 of the image. */
export type Box = [number, number, number, number];

/**
 * Pixel boxes → fractions. `rows`: one box per table row (so the row lines between them stay
 * sharp), from x0 to x1, centred on each y, `h` tall.
 */
function boxes(w: number, h: number, parts: { x0: number; x1: number; ys: number[]; h: number }[]): Box[] {
  const r = (n: number) => Math.round(n * 10000) / 10000;
  return parts.flatMap(({ x0, x1, ys, h: bh }) => ys.map((y): Box => [r(x0 / w), r((y - bh / 2) / h), r((x1 - x0) / w), r(bh / h)]));
}

/* NDD All mandates (the hero video, its poster and the UI-flow screen share this layout,
   1728 wide): the signed-in email, then mandate code, biller, payer and amount in all 8 rows. */
const allMandatesRows = [400, 456, 512, 568, 624, 680, 736, 792];
const ALL_MANDATES_REDACT = boxes(1728, 1117, [
  { x0: 1440, x1: 1664, ys: [35], h: 34 },
  { x0: 290, x1: 978, ys: allMandatesRows, h: 30 },
]);
/* NDD review queue (1728 × 1117): the email, then biller, payer, amount and "raised by". */
const reviewRows = [513, 569, 625, 681, 737, 793];
const REVIEW_REDACT = boxes(1728, 1117, [
  { x0: 1440, x1: 1664, ys: [35], h: 34 },
  { x0: 448, x1: 1042, ys: reviewRows, h: 30 },
  { x0: 1198, x1: 1424, ys: reviewRows, h: 30 },
]);
/* NDD filtering video (2762 × 1540, the same page recorded larger). */
const filteringRows = [599, 682, 766, 849, 933, 1016, 1100, 1183].map((y) => y * 1.0723);
const FILTERING_REDACT = boxes(2762, 1540, [
  { x0: 2150 * 1.0723, x1: 2480 * 1.0723, ys: [55 * 1.0723], h: 52 },
  { x0: 432 * 1.0723, x1: 1448 * 1.0723, ys: filteringRows, h: 44 },
]);

export const images = {
  /** Logo mark, shown at 24 × 34 (never cropped round). Its alt is the name of the home link it sits in. */
  siteLogo: { src: "/assets/shared/Vector.png", alt: "Mary Fisher, home", width: 584, height: 836 },

  /* ---- Home ---- */
  portrait: { src: "/assets/home/portrait.jpg", alt: "Mary Fisher, smiling, arms folded, in a black top", width: 192, height: 248 },
  bookTheList: { src: "/assets/home/book-the-list.jpg", alt: "Cover of The List by Yomi Adegoke", width: 80, height: 112 },
  readingWaistDeep: { src: "/reading/waist-deep.jpg", alt: "Cover of Waist Deep by Linea Maja Ernst", width: 325, height: 500 },
  tagPayments: { src: "/assets/home/tags/payments.jpg", alt: "TNS transfer status screens", width: 560, height: 350 },
  tagB2B: { src: "/assets/home/tags/b2b.mp4", alt: "NIBSS Direct Debit All Mandates console", width: 560, height: 350 },
  tag0to1: { src: "/assets/home/tags/0-to-1.mp4", alt: "Sóróya platform home page", width: 560, height: 350 },
  tagBranding: { src: "/assets/home/tags/branding.gif", alt: "H20pe wordmark and brand", width: 560, height: 350 },

  /* ---- About: side quests gallery (captions and display heights in gallery.ts) ----
     width × height are each file's real pixel size, so every photo shows at its own ratio. */
  gallery01: { src: "/assets/about/gallery/01-richmond-hike.jpg", alt: "Mary leaning on a \"Thank you for visiting\" sign in Richmond Park", width: 536, height: 952 },
  gallery02: { src: "/assets/about/gallery/02-studio-eko.jpg", alt: "Mary talking with visitors at the Studio Eko exhibition", width: 6240, height: 4160 },
  gallery03: { src: "/assets/about/gallery/03-lcc-accelerate.jpg", alt: "LCC Accelerate 2026 founders slide on screen at the cohort launch", width: 2268, height: 4032 },
  gallery04: { src: "/assets/about/gallery/04-international-womens-day.jpg", alt: "Mary and a friend with an International Women's Day frame", width: 4032, height: 3024 },
  gallery05: { src: "/assets/about/gallery/05-ma-grad.jpg", alt: "A graduate in a black gown and mortarboard on a city street on graduation day", width: 3213, height: 5712 },
  gallery06: { src: "/assets/about/gallery/06-studio-eko.JPG", alt: "A visitor in headphones watches the Studio Eko short film next to a screen on a stand", width: 6240, height: 4160 },
  gallery07: { src: "/assets/about/gallery/07-h2ope.jpeg", alt: "A team presents a research framework slide to a seated audience in a studio", width: 4032, height: 3024 },
  gallery08: { src: "/assets/about/gallery/08-postcards.JPG", alt: "Two postcards from Senegal: a horse and cart by the beach, and a painted yellow and blue bus on a street", width: 3072, height: 3840 },
  gallery09: { src: "/assets/about/gallery/09-10k.jpg", alt: "A runner bites her finisher’s medal in front of the Access Bank Lagos City Marathon backdrop", width: 3024, height: 4032 },
  gallery10: { src: "/assets/about/gallery/10-quest.jpg", alt: "A woman sits under a painting of two schoolgirls while someone photographs her", width: 3213, height: 5712 },

  /* ---- Work: NDD case study ----
     Files: public/assets/work/ndd/. width × height are each file's real pixel size (the earlier
     table sizes no longer matched the files). Video posters: the frame at 1s, same pixel size,
     shown before playback and instead of the video under reduced motion. */
  nddHeroVideo: { src: "/assets/work/ndd/hero-all-mandates.mp4", alt: "Screen recording of the redesigned NDD console: the All mandates page with search, filter chips and a table of mandates showing workflow and status tags.", width: 1728, height: 1118, poster: "/assets/work/ndd/hero-all-mandates-poster.jpg", redact: ALL_MANDATES_REDACT,
    // The recording collapses the sidebar and opens a mandate's detail page (payer, email,
    // phone, amount), so the boxes can't follow it: the redacted poster shows until it's
    // re-exported with fake data.
    holdPoster: true },
  nddProblem: { src: "/assets/work/ndd/problem-old-login.png", alt: "The original NDD login screen before the redesign", width: 3114, height: 1754 },
  nddExp01DesignSystem: { src: "/assets/work/ndd/exp01-design-system.png", alt: "Cover of the NDD design system, labelled Style, Component, Variant and Auto Layout, with its typography and grid documentation pages behind.", width: 1064, height: 532 },
  nddExp02Before: { src: "/assets/work/ndd/exp02-login-before.png", alt: "The old sign-in form: email and password fields with icon-only labels and a single Login button, annotated 'no visual hierarchy' and 'flat design structure and no clear instructions'.", width: 525, height: 490 },
  nddExp02AfterVideo: { src: "/assets/work/ndd/exp02-sso-after.mp4", alt: "The new login card: Continue with Microsoft as the main button, a line telling bank staff to use their work account, and a Request access link for new institutions.", width: 918, height: 848, poster: "/assets/work/ndd/exp02-sso-after-poster.jpg" },
  nddExp03Before: { src: "/assets/work/ndd/exp03-ia-before.png", alt: "The old NIBSS navigation: two different portal menus, each with its own search box and links such as Billers, User administration, Mandate and Report.", width: 3353, height: 2878 },
  nddExp03After: { src: "/assets/work/ndd/exp03-ia-after.png", alt: "The new NDD sidebar shown expanded with labels and collapsed to icons, with notes: collapsing gives dense tables more room, and nested groups keep each section's job clear.", width: 933, height: 1117 },
  nddExp04FilteringVideo: { src: "/assets/work/ndd/exp04-filtering.mp4", alt: "Screen recording of filtering the All mandates table: adding a 'last 7 days' chip, then clearing it.", width: 2762, height: 1540, poster: "/assets/work/ndd/exp04-filtering-poster.jpg", redact: FILTERING_REDACT },
  nddExp05A11y: { src: "/assets/work/ndd/exp05-accessibility-sheet.png", alt: "Component sheet showing input and dropdown states with contrast checks", width: 1708, height: 1815 },
  /* Full IA (the "see full IA" lightbox in the IA section). No file yet, so the link is hidden.
     To turn it on: add public/assets/work/ndd/full-ia.png, uncomment this line and set width and
     height to the file's pixel size. <Popup> also stays hidden while the file is missing. */
  // nddFullIa: { src: "/assets/work/ndd/full-ia.png", alt: "NDD information architecture: every role's screens and how they connect", width: 0, height: 0 },
  /* UI flow (the 1 Dec images table, 1x sizes). */
  nddUiLogin: { src: "/assets/work/ndd/ui-login.png", alt: "NDD login screen: a green 'Welcome to NIBSS Direct Debit' panel beside the Login card with Continue with Microsoft and Request access.", width: 537, height: 347 },
  nddUiAllMandates: { src: "/assets/work/ndd/ui-all-mandates.png", alt: "NDD All mandates page: a search bar, removable filter chips for next owner and date, and a table listing each mandate's biller, payer, amount, workflow stage, next owner and status.", width: 537, height: 347, redact: ALL_MANDATES_REDACT },
  nddUiViewMandate: { src: "/assets/work/ndd/ui-view-mandate.png", alt: "NDD review queue headed '12 mandates are waiting for you', with counts for waiting, approved today and sent back, and a table of mandates each with a Review button.", width: 537, height: 347, redact: REVIEW_REDACT },

  /* ---- Work: H2OPE case study ----
     Files: public/assets/work/h2ope/. Sizes from the 1 Dec images table (1x), except the hero
     video and the Double Diamond: their files' real pixel sizes (the table's no longer matched,
     so they showed letterboxed). Videos: `alt`
     becomes the <video>'s aria-label (and the poster's alt). */
  h2opeHero: { src: "/assets/work/h2ope/hero.mp4", alt: "The H2OPE logotype in white over deep blue rippled water.", width: 1920, height: 1080 },
  /* Brand canvas tiles: 269 wide, Figma heights (cover-filled in the masonry and the scroller).
     label: shown under the phone card stack. bg: sampled from each file's edges, behind the
     contained image on phones (water: two-tone, its top and bottom edges differ). */
  h2opeCanvas01: { src: "/assets/work/h2ope/canvas-poster.jpg", alt: "Campaign poster: a whale swimming through deep blue water beside the headline 'Whales are not scary but plastic is'.", width: 269, height: 380, label: "campaign poster", bg: "#173c79" },
  h2opeCanvas02: { src: "/assets/work/h2ope/canvas-monogram.jpg", alt: "The H2OPE monogram, a stylised white 2, on navy with its safe-space guides.", width: 269, height: 237, label: "monogram", bg: "#17318a" },
  h2opeCanvas03: { src: "/assets/work/h2ope/canvas-instagram-river.jpg", alt: "Instagram post introducing the River Whale, a white floating collector moored on a river: 'No power, all purpose. Meet the River Whale!'", width: 269, height: 327, label: "instagram post", bg: "#043290" },
  h2opeCanvas04: { src: "/assets/work/h2ope/canvas-logotype.jpg", alt: "The H2OPE logotype in white on navy with its safe-area guides.", width: 269, height: 247, label: "logotype", bg: "#17318a" },
  h2opeCanvas05: { src: "/assets/work/h2ope/canvas-instagram-community.jpg", alt: "Instagram post of a plastic bottle floating in water, headlined '80% of the plastic waste present at sea comes from watercourses'.", width: 269, height: 472, label: "instagram post", bg: "var(--color-paper)" },
  h2opeCanvas06: { src: "/assets/work/h2ope/canvas-bus-stop.jpg", alt: "The 'Whales are not scary but plastic is' poster on a bus-stop billboard in a city street.", width: 269, height: 391, label: "bus stop poster", bg: "#9d8e81" },
  h2opeCanvas07: { src: "/assets/work/h2ope/canvas-business-card.jpg", alt: "Two H2OPE business cards: the logotype on the front, contact details and a QR code on the back.", width: 269, height: 322, label: "business card", bg: "#d7d7df" },
  h2opeCanvas08: { src: "/assets/work/h2ope/canvas-instagram-wordmark.jpg", alt: "Instagram post repeating the H2OPE logotype in lime, light blue and white over a photo of river debris.", width: 269, height: 378, label: "instagram post", bg: "#043290" },
  h2opeCanvas09: { src: "/assets/work/h2ope/canvas-water.jpg", alt: "Brand texture: close-up of rippled blue water.", width: 269, height: 189, label: "water texture", bg: "linear-gradient(#b9d4e9 50%, #095e97 50%)" },
  h2opeCanvas10: { src: "/assets/work/h2ope/canvas-instagram-facts.jpg", alt: "Instagram post for World Oceans Day: 'H2OPE team acts against pollution of rivers and oceans' over an underwater photo.", width: 269, height: 378, label: "instagram post", bg: "#043290" },
  h2opeBottle: { src: "/assets/work/h2ope/plastic-bottle-river.jpg", alt: "A plastic bottle lying on its side in shallow, murky river water.", width: 1098, height: 420 },
  h2opeDiamond: { src: "/assets/work/h2ope/double-diamond-aida.png", alt: "Diagram of the Double Diamond (Discover, Define, Develop, Deliverables) running from current problems to the H2OPE relaunch, with the AIDA steps Attention, Interest, Desire and Action along the bottom. Research methods sit in Discover and Define; content strategy, the identity revamp, mockups and the pitch deck sit in Develop.", width: 5095, height: 2625 },
  h2opeOther1: { src: "/assets/work/h2ope/other-h2ope-1.png", alt: "H2OPE Hydrogen Power Energy logo", width: 240, height: 64 },
  h2opeOther2: { src: "/assets/work/h2ope/other-h2ope-2.png", alt: "H2OPE logo in navy with a water-drop 2", width: 240, height: 64 },
  h2opeOther3: { src: "/assets/work/h2ope/other-h2ope-3.png", alt: "H2OPE logo with a globe as the O", width: 240, height: 64 },
  h2opeOther4: { src: "/assets/work/h2ope/other-h2ope-4.png", alt: "H2OPE logo in thin grey type with a water drop", width: 240, height: 64 },
  h2opeOther5: { src: "/assets/work/h2ope/other-h2ope-5.png", alt: "h2ope Ministries logo", width: 240, height: 64 },
  h2opeOther6: { src: "/assets/work/h2ope/other-h2ope-6.png", alt: "H2OPE Centre logo", width: 240, height: 64 },
  h2opeLogotype: { src: "/assets/work/h2ope/logotype.png", alt: "The H2OPE logotype, built around a stylised 2 for H2O, shown with its safe-area margins.", width: 541, height: 300 },
  h2opeMonogram: { src: "/assets/work/h2ope/monogram.png", alt: "The H2OPE monogram, a stylised 2 drawn from the shape of whale baleen, shown with its safe-space margins.", width: 541, height: 300 },

  /* ---- Work: Sóróya ----
     Files: public/assets/work/soroya/. Sizes are each file's real pixel size (pack 3 README).
     The *White* / *Outline* logos are white on transparent: show them on a dark background. */
  soroyaClearSpace: { src: "/assets/work/soroya/clear-space.jpg", alt: "Clear space rules", width: 2000, height: 1434 },
  soroyaColourWeighting: { src: "/assets/work/soroya/colour-weighting.jpg", alt: "Colour weighting diagram", width: 2000, height: 1375 },
  soroyaCommonMistakes: { src: "/assets/work/soroya/common-mistakes.jpg", alt: "Common mistakes", width: 2000, height: 943 },
  soroyaEarlyLogoExplorations: { src: "/assets/work/soroya/early-logo-explorations.jpg", alt: "Early logo explorations: Sóróya in script and in serif capitals on brown, charcoal and beige panels.", width: 1233, height: 823 },
  soroyaIgPhoneCampaign: { src: "/assets/work/soroya/ig-phone-campaign.jpg", alt: "Instagram template: a red Celebrate Women Everyday post", width: 750, height: 1624 },
  soroyaIgPhonePost: { src: "/assets/work/soroya/ig-phone-post.jpg", alt: "Instagram template: a community highlight post of five women", width: 750, height: 1624 },
  soroyaLogoMonogramBlack: { src: "/assets/work/soroya/logo-monogram-black.png", alt: "The Sóróya monogram: a chunky black S with a white outline and drop shadow.", width: 390, height: 398 },
  soroyaLogoMonogramWhite: { src: "/assets/work/soroya/logo-monogram-white.png", alt: "The Sóróya monogram: a chunky white S.", width: 365, height: 374 },
  soroyaLogoWordmarkBlack: { src: "/assets/work/soroya/logo-wordmark-black.png", alt: "The Sóróya wordmark in chunky black letters with a white outline and drop shadow.", width: 1082, height: 560 },
  soroyaLogoWordmarkOutline: { src: "/assets/work/soroya/logo-wordmark-outline.png", alt: "The Sóróya wordmark drawn as a thin white outline.", width: 1148, height: 585 },
  soroyaLogoWordmarkWhite: { src: "/assets/work/soroya/logo-wordmark-white.png", alt: "The Sóróya wordmark in chunky white letters.", width: 1057, height: 535 },
  soroyaMonogramWhiteHd: { src: "/assets/work/soroya/monogram-white-hd.png", alt: "S monogram on its construction grid", width: 1200, height: 1241 },
  soroyaMoodboard: { src: "/assets/work/soroya/moodboard.jpg", alt: "Moodboard of portraiture, archive and studio images", width: 2000, height: 1663 },
  soroyaPaletteSecondary: { src: "/assets/work/soroya/palette-secondary.jpg", alt: "Colour palette: pure red, coral red, sunset yellow, sky blue, deep navy and sage, each with its HEX, RGB, CMYK and Pantone values.", width: 2000, height: 1711 },
  soroyaProposalCover: { src: "/assets/work/soroya/proposal-cover.jpg", alt: "Feature proposal cover: the wordmark over a textured portrait on red", width: 1190, height: 1684 },
  soroyaProposalFounder: { src: "/assets/work/soroya/proposal-founder.jpg", alt: "Proposal page 'Founder': a short founder bio, a quote from visual artist Ima Tchitanga on Sóróya's mission, and a photo of the founder on London's South Bank.", width: 2000, height: 1415 },
  soroyaProposalPlatform: { src: "/assets/work/soroya/proposal-platform.jpg", alt: "Proposal page 'Platform': four pillars, Access, Document, Produce and Remember, three marked Active, beside a line drawing of figures passing hearts up a slope.", width: 2000, height: 1415 },
  soroyaProposalProblem: { src: "/assets/work/soroya/proposal-problem.jpg", alt: "Proposal page 'The Problem': 60% of Africa's creative workforce are women, yet they are among its least documented.", width: 2000, height: 1415 },
  soroyaProposalSelectedWorks: { src: "/assets/work/soroya/proposal-selected-works.jpg", alt: "Selected works spread from the feature proposal", width: 2000, height: 1415 },
  soroyaProposalWeExist: { src: "/assets/work/soroya/proposal-we-exist.jpg", alt: "Manifesto page: We exist to support black women creatives", width: 1190, height: 1684 },
  soroyaThematicMap: { src: "/assets/work/soroya/thematic-map.jpg", alt: "Thematic map of women creatives in Lagos: six themes, such as career support, invisible barriers and financial exclusion, each with two findings.", width: 2000, height: 214 },
  soroyaTypeSpecimen: { src: "/assets/work/soroya/type-specimen.jpg", alt: "Type specimen: 'Research-led' in a condensed serif and 'Women everyday' in its italic.", width: 1440, height: 544 },
  soroyaWordmarkBlackTransparent: { src: "/assets/work/soroya/wordmark-black-transparent.png", alt: "The Sóróya wordmark in chunky black letters with a white outline.", width: 740, height: 219 },
  soroyaWordmarkWhiteHd: { src: "/assets/work/soroya/wordmark-white-hd.png", alt: "The Sóróya wordmark in chunky white letters.", width: 2400, height: 638 },
} satisfies Record<string, Img>;

/** PDFs (not images), so they sit outside `images`. Link to these, never a typed-in path. */
export const files = {
  cvPdf: "/docs/cv.pdf",
  cvPrintPdf: "/docs/cv-print.pdf",
  /** Mary's own recordings for <SpeakButton>: "sọ̀rọ̀", then "Sóróya". */
  soroyaAudioSoro: "/assets/work/soroya/audio/soro.mp3",
  soroyaAudioSoroya: "/assets/work/soroya/audio/soroya.mp3",
} as const;
