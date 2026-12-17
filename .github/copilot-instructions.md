# Project rules — Mary Fisher product design portfolio

Pages are built one Figma screen at a time. Match the design closely: spacing, type sizes and alignment matter more than speed.

## Stack
- Next.js 16, App Router, code in `src/`. TypeScript throughout.
- This Next version has breaking changes, so check `node_modules/next/dist/docs/` before using an API.
- Tailwind CSS v4, CSS-first. All tokens live in `src/app/globals.css` under `@theme`. There is no `tailwind.config` file; don't add one.
- MDX via `@next/mdx`. Case study content goes in `src/content/work/*.mdx`.
- Fonts via `next/font/google` in `src/app/fonts.ts`, with `display: "swap"`.
- Motion (`motion/react`) for small interactions only. Deployed on Vercel. Node 22.
- No UI kits, no component libraries, no placeholder gradients or stock styling.

## Colour tokens (dark only, no light mode; Figma "Website Elements", 1 Dec)
Tailwind's stock palette is removed. Use only these, e.g. `bg-surface`, `text-muted`, `border-line`:
- `bg` #000000: page
- `surface` #141414: cards, meta row, nav cards
- `surface-green` #12201A: the "headline result" card only
- `text` #E8E8E5: headings, primary text, the footer wordmark (off-white, never pure white)
- `copy` #A7A7A3: paragraphs and card descriptions (Figma calls it "body"; `text-body` is a font size)
- `muted` #A0A09C: dot labels, captions, meta labels (Figma calls it "label"; `text-label` is a font size)
- `line` #262626: 1px dividers and card borders
- `accent` #42F57E: active nav, links, key numbers, small squares. Use sparingly; it's a signal, never a fill.
- `pill` #E8E8E5 with `on-pill` #000000 text: pill buttons ("Read the full case study")
- `subtle` #B8B8B4: mobile top bar links, mobile "← Home", Home hero line
- `annotate` #FF6B6B: case studies only, annotation labels on before/after images
- No hard-coded hex values where a token exists. High contrast mode lifts `muted`, `copy` and `subtle` to `text`.

## Font tokens
- `font-sans`: Instrument Sans, for body and UI text
- `font-display`: Space Grotesk, for headings
- `font-mono`: JetBrains Mono, for section labels, metadata, years and captions
- `font-wordmark`: Fraunces, only for the giant "Mary Fisher" wordmark

## Type scale (desktop / mobile; fluid)
- Sizes are fluid: each grows linearly via `clamp()` from its mobile size at 390px to its desktop size at 834px, then holds. Values live in `--fs-*` in `globals.css`. No jumps at breakpoints.
- Case studies (Figma 1 Dec):
  - `text-case-title` H1 48 / 28, Space Grotesk (40 at 834, then on to 48 at 1440)
  - `text-case-headline` section H2 28 / 24
  - `text-case-subhead` sub-heading 20 / 18
  - `text-case-body` body 17 / 15 (16–17 on tablet)
  - `text-small` small text and captions 15 / 14
  - labels: `text-label` 13 / 11 and `text-meta` 12 / 11 mono inside `[data-case]` (fluid there only)
  - `text-header` 15: the case study header nav
- Site-wide: `text-body` 18/16 and `text-intro` 20/18 (lh 1.4); `text-h1` 32–40/30 and `text-headline` 28/24 (lh 1.15); `text-label` 13 mono, `text-meta` 12 mono.
- Don't hard-code font sizes or colours that a token covers. `/styleguide` renders every token.

## Touch
- Hover styles only inside `@media (hover: hover)`. Tailwind v4's `hover:` and `group-hover:` already are; hand-written `:hover` CSS must be wrapped.
- Every tappable element has a pressed state on touch (global rule in `globals.css`): `scale: 0.97` and `brightness(0.92)` over 90ms (`--duration-press`). No tap highlight (`-webkit-tap-highlight-color: transparent`).
- Tap targets at least 44 × 44, header links included: add `relative touch-target`, which pads the hit area, not the text.
- Haptics: `tap()` from `src/lib/haptics.ts` calls `navigator.vibrate(8)` where supported (Android, touch). Use it when the full case study opens or closes and when a jump-menu item is chosen. Never on scroll. iOS has no web haptics; the pressed state is the feedback.

## Motion
- Constants live in `src/lib/motion.ts` (`MOTION`, `toMotion()`, `REVEAL`; the hook `useMotionTiming()` is in `src/lib/useMotionTiming.ts`) and as CSS variables in `globals.css`. Use them; don't invent durations.
  - hover: 150ms (`--duration-hover`, also Tailwind's default transition duration)
  - expand / collapse: 450ms ease-in-out with a mouse; 320ms ease-out on touch (`--duration-expand`, `--ease-expand` switch automatically)
  - bottom sheet slide: 250ms (`--duration-sheet`)
- `prefers-reduced-motion`: everything instant, no fades, no press scale.
- No scroll-linked or parallax effects on touch devices.

## Header
- Case study pages: Work, About, CV top right (Instrument Sans 15, 28px apart, 38px from the edge). Work is green on a case study; CV opens `files.cvPdf` (/docs/cv.pdf) in a new tab. No Contact link; the footer covers it. ≥ 1194 it's in `<Sidebar>`, 834–1193 in `<MobileHeader>`.
- Mobile (< 834) uses the same `<MobileHeader>` on every page: logo left, Work / About / CV ↗ right.
- Home and About keep the left sidebar on desktop.

## Conventions
- Section labels are lowercase mono and start with a dot: ".hello", ".experience", ".tldr". Use `<SectionLabel>`. Never uppercase them.
- Left-aligned text only. Never justify.
- 8px spacing grid: `--spacing` is 8px, so `p-1` = 8px, `p-2` = 16px and so on.
- Content column starts at x=145 on a 1440 frame, right of the sidebar: `var(--content-left)`.
- Case study grid: content at x 294, 1098 wide at 1440 (x 40 at 834, x 20 at 390); `case-grid` is 12 / 8 / 4 columns, 24px gutter; card grids use 24px column gaps. One left edge per section. Full sections 120 / 96 / 72 apart, overview blocks 64 / 48 / 40; label → h2 20, h2 → body 16, body → figure 32, figure → caption 8.
- Measure: case study text has no width cap: paragraphs, ledes and headings run the full content column, as in production. Headings wrap normally on case studies (balance only elsewhere); paragraphs pretty. Left-aligned, never justified.
- Mobile (< 834): no side-by-side text columns (label above value, title above description), except the facts table and number pairs under 8 characters.
- Images and videos have no border, only a radius (`rounded-media` 16px; case study hero 20px from 834; all case study media 12px below 834; About gallery 16px; Home hover-card media 6px). The one exception is the Home portrait: 1px #404040 border, 2px radius.
- Case study figures: no panel around media (only `tone="light"` diagrams on white keep a paper panel). Captions via `<FigCaption>`: "Fig. 01 — …", numbered from the MDX (`figureNumbers()`), optional `source` right-aligned (second line on mobile). Two media in a row share one height via flex-grow = width / height (`<PairItem>`).

## Images
- `src/content/images.ts` is the only place image paths live (`type Img = { src, alt, width, height }`).
- Files go in `public/assets/{shared,home/tags,about/gallery,work/ndd,work/tns,work/h2ope}`.
- For an "Images for this screen" table, add one entry per row to `images.ts`. Copy key, src, alt, width and height exactly as given, and use them on that screen.
- Render with `<ContentImage img={images.key} />`. It uses `next/image` with the manifest width/height, and CSS controls the display size.
- If a file isn't in the folder yet, `ContentImage` falls back to `<ImagePlaceholder>`. Tell the user which files are missing. The real image swaps in once the file appears.
- Never hard-code an image path, invent alt text, or create, download or generate an image.

## Pack 3 rules (Dec 2026)
- Stack: Next.js App Router, TypeScript, Tailwind v4 (@theme tokens in globals.css), MDX, Framer Motion. No new UI libraries.
- Fonts: Space Grotesk 400 (headings, numbers), Instrument Sans 400/500/600 (body, UI), JetBrains Mono 400 (labels, captions), Fraunces 400 (footer name and the Yoruba word only). Instrument Serif appears ONLY inside Sóróya brand artwork: the Celebrate Women Everyday tile and the footer ticker.
- Colours: bg #000000, card #1C1C1C, pager card #141414, text #E8E8E5, body #A7A7A3, label #A0A09C, accent #42F57E.
- No borders or strokes, except the 1px lines on the case study facts row (role, timeline, scope, live on) and on the CV highlights row.
- Content reveals as you scroll, using components/motion (built in Prompt 1). Home uses a load sequence instead.
- Images always show at their real aspect ratio, never in padded or tinted boxes.
- Reuse existing components. Don't fork or restyle the header, footer, sidebar or pager.
- Every change must work at 390, 834, 1194 and 1440 px wide, and with prefers-reduced-motion on.
