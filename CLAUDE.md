@AGENTS.md

# Mary Fisher — product design portfolio

Next.js (App Router, `src/`), TypeScript, Tailwind CSS v4 (CSS-first), MDX, Motion (`motion/react`), next/font. Deployed on Vercel. Node 22 (`.nvmrc`).

Pages are built one Figma screen at a time. Match the design closely: spacing, type sizes and alignment matter more than speed. No UI kits, no component libraries, no placeholder gradients or stock styling.

## Tokens
- All tokens live in `src/app/globals.css` under `@theme`. There is no `tailwind.config` file. Tailwind's stock palette is removed, so only token colours exist.
- Colours (dark only, Figma 1 Dec): `bg` #000, `surface` #141414, `surface-green` #12201A (headline result card), `text` #E8E8E5 (headings, primary, wordmark), `copy` #A7A7A3 (paragraphs; Figma "body"), `muted` #A0A09C (labels, captions; Figma "label"), `line` #262626, `accent` #42F57E, `pill` #E8E8E5 / `on-pill` #000, `subtle` #B8B8B4, `annotate`. Accent is a signal (active nav, links, key numbers, small squares), never a fill. No hard-coded hex where a token exists.
- Fonts: `font-sans` (Instrument Sans, body/UI), `font-display` (Space Grotesk, headings), `font-mono` (JetBrains Mono, labels/meta/years/captions), `font-wordmark` (Fraunces, only the "Mary Fisher" wordmark).
- Type: fluid with `clamp()` from the mobile size at 390px to the desktop size at 834px, then held. Case studies: H1 `text-case-title` 48/28 (40 at 834, 48 at 1440), section `text-case-headline` 28/24, `text-case-subhead` 20/18, `text-case-body` 17/15, `text-small` 15/14, labels 13–12 / 11 mono (fluid inside `[data-case]`), header nav `text-header` 15. Site-wide: `text-body`, `text-intro`, `text-h1` (grows on to 40 at 1440), `text-headline`; `text-label` (13 mono), `text-meta` (12 mono).
- Motion: constants in `src/lib/motion.ts` and `--duration-*` / `--ease-*` in `globals.css`. Hover 150ms; expand/collapse 450ms ease-in-out (touch 320ms ease-out); bottom sheet 250ms. Reduced motion: everything instant, no fades. No scroll-linked or parallax effects on touch.
- Touch: hover styles only in `@media (hover: hover)` (Tailwind's `hover:` already is). Global pressed state on touch (scale 0.97, brightness 0.92, 90ms), no tap highlight. Tap targets ≥ 44 × 44 via `touch-target` (pads the hit area, not the text). Haptics: `tap()` in `src/lib/haptics.ts` (Android only, never on scroll).
- Header: case study pages have Work / About / CV top right (Instrument Sans 15; Work green; CV opens `files.cvPdf` (/docs/cv.pdf) in a new tab; no Contact). Mobile uses the same `<MobileHeader>` everywhere. Home and About keep the left sidebar on desktop.
- Spacing: `--spacing` is 8px, so `p-1` = 8px, `p-2` = 16px, and so on. Stay on the 8px grid.
- Content column starts at x=145 on 1440 (`var(--content-left)`).
- Case study grid: content at x 294, 1098 wide at 1440 (x 40 at 834, x 20 at 390); `case-grid` is 12 / 8 / 4 columns with a 24px gutter, and card grids use 24px column gaps so they land on it. Section labels, headings, body, figures and captions share one left edge. Full sections are 120 / 96 / 72 apart; the overview blocks (hero, summary cards, key decision, "Read the full case study") 64 / 48 / 40.
- Measure: case study text has no width cap: paragraphs, ledes and headings run the full content column, as in production. Headings wrap normally on case studies (`text-wrap: balance` only elsewhere); paragraphs `pretty` (global). Left-aligned, never justified.
- `/styleguide` renders every token. Check it after any token change.

## Conventions
- Section labels: lowercase mono, starting with a dot (".hello", ".experience", ".tldr"). Use `<SectionLabel>`. Never uppercase them.
- Left-aligned text only. Never justify.
- Images and videos: no border, radius only (`rounded-media` 16px; case study hero 20px from 834; all case study media 12px below 834; About gallery 16px; Home hover-card media 6px). The one exception is the Home portrait: 1px #404040 border, 2px radius.
- Case study figures: no panel around media (only `tone="light"` diagrams drawn on white keep a paper panel). Captions use `<FigCaption>`: mono 12 (11 below 834) `text-muted`, "Fig. 01 — …" numbered automatically from the MDX (`figureNumbers()`), optional `source` on the right. Two media in a row share one height: each item's flex-grow is its width / height (`<PairItem>`), never cropped.

## Images
- `src/content/images.ts` is the only place image paths live. Files go in `public/assets/{shared,home/tags,about/gallery,work/ndd,work/tns,work/h2ope}`.
- When given an "Images for this screen" table, add one entry per row to `images.ts` with key, src, alt, width and height exactly as given, and use them on that screen.
- Render with `<ContentImage img={images.key} />` (next/image with the manifest width/height; CSS controls display size). It falls back to `<ImagePlaceholder>` when the file isn't in `public/` yet. Always tell the user which files are missing.
- Never hard-code an image path, invent alt text, or create, download or generate an image.

## Other
- `legacy/` holds the original static HTML version, for reference only.
