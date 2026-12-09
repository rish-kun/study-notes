# UI decisions the template implements

These are the user's finalised UI/UX decisions for the study page. The template app already implements them; read this before changing the app, and keep the app and this file in step. Section A is the current side panel and pin board design (it overrides anything in section B it conflicts with); section B is the earlier decision list, kept for every rule A does not replace. Full design with sizes, sketches and the layout function: `references/UI_PROPOSAL.md` (its section 0 is copied below as A.1). Developed on an Operating Systems notes project; dates below are the user's decisions there.

## A. Side panel, dividers and pin board (current)

### A.1 The design in one page

1. **One side panel on the right, in every state.** The lecture slide and the pinned diagrams live in a panel to the right of the notes. The left rail goes back to one job: the contents, always 308px, never widened. Reference on the right, navigation on the left, and neither moves when Focus is switched.
2. **Two layouts only.** *Three columns* (contents, notes, panel) when the window is wide enough for the notes to keep at least 45 times the body size (about 788px) beside a 360px panel: from 1512px up at the medium text size. *Two columns* (notes, panel) otherwise: in Focus mode, and automatically below that width, where the contents fold into their existing drawer (menu button) for as long as the panel is open.
3. **Two-width reading layout kept.** Prose stays at `--measure`, cards at `--card-w` (or the reading area when that is narrower), both on one axis. In two columns the notes, a 28px gap and the panel form one centred group with equal outer margins, the mirror image of today's rule.
4. **Larger slide where there is room.** The automatic panel width is the larger of 30.5 percent of the window and "whatever is left after full width cards", up to 720px: 390 at 1280, 439 at 1440, 592 at 1680, 720 at 1920 (today 390, 439, 512, 560).
5. **Two dividers.** A column divider between the notes and the panel (width) and a row divider under the slide (height share of slide and pins). Drag, double click to reset, arrow keys when focused, ⌥⇧ arrows from anywhere, and ⌥ plus scroll over the panel: sideways for width, up and down for height. Sizes are saved per file.
6. **Pins become a pin board.** One selected diagram drawn as large as its pane allows (never clipped, never folded by the app), a tab strip at the bottom of the panel to switch, a One or All switch to compare, labelled controls (Explanation, Open large, Go to source), a remembered selection and an Undo after unpinning.
7. Nothing changes when the panel is closed: with Slides off and no pins the page is pixel identical to today.


Additional rules from the build and its browser acceptance:

- Keyboard route: ⌥⇧P moves focus into the panel (selected pin tab, or the slide); ⌥⇧P again, Escape, or Shift+Tab from the column divider returns focus to the reading position without scrolling.
- In All view, when the pin stack does not fit, the slide row shrinks toward its minimum (196px) to give the board room; One view restores the reader's own saved row size, which All view never overwrites.
- No panel change (open, close, drag, reset, fold) may move the reading-line block by more than 2px.
- Motion names in `?motion=debug`: `side-panel-slide`, `side-reset`, `pin-in`.
- Trace-table legend text comes from `config.ui.traceFault` and `config.ui.traceHit` (neutral defaults).
- Every test build served on a shared origin gets its own storage prefix, or test tabs overwrite each other's pins and sizes.

### A.2 Earlier rules this design replaced

| Current rule | Replaced by |
|---|---|
| Layout: "Left sidebar (308px) with the contents..." | unchanged, and now strict: the rail never widens and holds only the contents |
| Slides: "Current slide at the top of the left rail (rail widens 308 to 440px)" | the slide is at the top of the side panel on the right, in every state; panel width from `panelLayout` (390 at 1280, 439 at 1440, 592 at 1680, 720 at 1920 in two columns) |
| "Slides with the sidebar closed": slide card, 28px gap and reading column as one centred group with the slide on the left; `--sl-fit`, `--sl-left` in `slides.css` | the same centred group mirrored: notes, 28px gap, panel; equal outer margins; `--sp-w`, `--sp-right`, `--sp-pad-l` from `lib/panel.ts` |
| (new) | below 1512px at medium text the contents fold into their drawer while the panel is open; three columns from there up |
| (new) | adjustable column and row dividers, keys, ⌥ scroll, reset, saved in `<prefix>:panel` |
| Pinned diagrams: "a shelf in the left rail (under the slide card, above the contents)" | a pin board in the side panel under the slide |
| "newest first, foldable cards ... in-place zoom, Details toggle" | tabs in pinning order, one selected diagram fitted to its pane, One or All view, Explanation, Fill height, Open large, Go to source; no folding |
| "Pins widen the rail like Slides and reuse its focus-mode centring" | pins open the side panel; same layout function as Slides |
| "with Slides and pins in the rail the contents list keeps at least 128px and the shelf scrolls first" | gone: the contents have their own rail |
| "Unpin all by button or ⌥⇧D (one restore)" | kept, plus an Undo chip for any unpin and restore of a single unpin |
| "Stored as `<prefix>:pins` by diagram id" | kept, format `v: 2` with `active` and `view`, `v: 1` migrated |
| Top bar: "nothing floats over the reading column" | kept; Back to top and the round Back button move into the panel's foot while the panel is open |

Kept as they are: the two widths, the Focus button, up to 8 pins, ⌥D, pins not shown in the separate slides window, the caption line as an inert label, one motion family, Option forms first.

### A.3 Source pages (course intake, 2026-12-06)

Instructor notes and other documents with a coverage duty (`config.sources`, shown as `link`; `references/COURSE_INTAKE.md` section 4) are in the page as images, but the reading column gains nothing. Three rules, and they are the only UI changes for source documents:

1. **The side panel follows unit deck slides only.** A marker's notes page keys (`N3-4`) are left out of the panel's runs; a passage mapped only to notes pages behaves as a Notes only passage (the nearest earlier slide of its unit, dimmed). Stepping, the scrubber, `showSlide` and the slides window never show a notes page. Implemented in `lib/content.ts` (`SOURCE_DECKS`, the panel map and the full map), `lib/slides.ts` (`showSlide`, `goToSlideInNotes`).
2. **A `#slide:N3-4` link opens the large view directly** (`SlidePeek`). Its header names the document ("Module 3 notes, page 4 of 11"); Previous, Next and the filmstrip stay inside that document; "Explained in the notes" lists the places mapped to that page; going there shows the passage's own slide in the panel, never the notes page. Search lists notes pages in the Slides group with the document's label.
3. **A portrait page in the large view is fitted to the stage width** (at most 1040px) and the stage scrolls vertically (`.sl-peek-doc` in `styles/slides.css`); landscape slides keep the whole-slide fit.

Writers place a source link only where the notes quote the source's wording, at a conflict or an erratum, and in the lead sentence of a code listing or figure taken from it (rule CP6 lists mapped pages no link opens). Browser acceptance: a source link opens notes page 3 in the large view, the page fills the width and scrolls, the side panel never shows a notes page, and closing returns to the reading position within 2px (`UI_ACCEPTANCE.md` checks 58 to 61).


### A.4 Slide colours (dark slides, 2026-12-09)

The user asked for a dark mode for the lecture slides, chosen separately from the site theme, that darkens a slide rather than inverting it. Built and browser checked on a Computer Architecture project (four QA rounds in Helium); template code in `lib/slideDark.ts` (the transform), `lib/slideTone.ts` (the choice), `lib/slideDarkUrl.ts` and `lib/slidePixels.ts` (the pipeline), `components/SlideTone.tsx` and `SlideThumb.tsx`, and `scripts/slide-dark.ts` (the build metadata). Rules:

1. **One row in the Aa panel, "Slide colours": Match theme, Original, Dark**, after Theme and before Diagram style. Named so because the panel already has a Slides switch. Shown when the page has slides and the project has not set `slideDark: false`; in every theme, since Light with dark slides is a real choice. Shared across the parts of a course (the course preferences, section `slides`) and sent to the slides window with every state message (it never reads the setting from storage).
2. **Default: Match theme.** It changes nothing for a reader in Light or Paper, and a reader in Dark or Night gets dark slides without having to find the row: a white slide, even dimmed, was the brightest thing on a dark page, and diagrams already follow the dark theme by default. To keep that from being a surprise, the first slide shown dark because of Match theme shows one message under the slide's state row for 6 seconds, once per course: "Slides are dark to match the theme. Aa, Slide colours changes this." A project can start elsewhere with `slideDark: { default: 'original' }`.
3. **Night has no button of its own.** A dark slide uses the Night palette (paper `#131416`) while the site tone is Night and the dark palette (`#1c1f23`) otherwise, also on a Light or Paper page. A reader who chose Night chose it for brightness, and a fourth button would only add combinations nobody asked for.
4. **The Original toggle**, on the slide's tool row, in the large view's bar and in the slides window: a sticky per slide escape hatch, remembered in `<prefix>:slideorig` (newest last, at most 400 keys, per part because slide keys are per part). A slide the transform handles badly is bad on every visit, so a hold to peek would be the wrong tool. Shown only while the slide resolves to dark and is not kept whole. ⇧T (and ⌥⇧T) switches between Original and Dark from what is on screen, the pair of T for the site theme. The author's permanent form is `notes.json` `dark` (`CONTENT_FORMAT.md`).
5. **Print is always the original.** A dark slide box carries a print only image with the original WebP; under `@media print` it replaces the dark layers, so print never depends on `beforeprint` timing or on the theme.
6. **One look: a dark image is never filtered by CSS.** When a slide's variant is dark, every image of it on the page (the panel, the large view, the slides window, the scrubber and filmstrip thumbnails, the slide link hover card) comes from the pipeline, including a slide kept whole (the pass dims it), and the dim and cream filters of the themes apply only to originals (`:not([data-dk])`). The slide box is the dark paper from the first frame (`html[data-slides]`, set by the inline script of `index.html`), and a layer is swapped in only after its image has decoded, so there is never a white frame; the switch is the usual 140 ms crossfade.
7. **What is left alone is decided at build time.** Pictures (boxes from the PDF, each decided by its pixels), panels that are already dark, and pages that are already dark stay as they are, dimmed, from `web-content/slides/dark.json` (`build-slides.ts`; rule S10). The page never analyses a slide's layout.
8. **Pixels come from WebCodecs `ImageDecoder`, not the canvas.** Chromium based browsers with fingerprint protection (Helium, Brave) add a little noise to canvas readback, and the first QA round lost dark slides to it. The page decodes the shipped WebP with `ImageDecoder` (lossy slides are converted from I420 with libwebp's own arithmetic, so the result equals `dwebp`), then recolours it and shows it as an uncompressed BMP behind a `blob:` URL. Canaries pick the way once: the decoder when it decodes two embedded WebPs exactly; else the canvas, tolerated up to 4 levels of noise (with the plain fold there); else dark slides are off, the row is disabled and says "Dark slides are not available in this browser.", and the originals show as before.

Known limits accepted at the first release (the user's decision): at the panel's size the smallest text of a dense slide (small formulas in coloured table cells) may need the large view; one 0.7 s task was seen on a fast filmstrip sweep in Dark, while the same sweep in Original also stalled for 0.3 s; a plain ⇧T could not be verified through the browser extension (⌥⇧T could).

## B. Earlier decision list (still binding where section A does not replace it)



**Layout**
- Layout "B (Centred)" with exactly **two widths**: prose column (`--measure`, 35 x body size, about 612px) and card width (`--card-w`, 56 x body size, about 980px at medium) for every boxed block (callouts, questions, figures, tables, widgets, code). Both centred on one axis.
- Serif reading face, system fonts only; three text sizes (16, 17.5, 19.5px); light, dark and system themes.
- Left sidebar (308px) with the contents grouped by lecture, scrollspy at about 35% of the viewport, keeps the active row in view, current section shown under a collapsed lecture. Focus mode hides it.
- Top bar: section crumb, Notes / Practice / Revise views, Search, Solutions switch, Slides, theme, "Aa" reading options. The Back chip and the "Back where you left off" note live in the top bar (nothing floats over the reading column).

**Figures**
- Figure beside its "Reading the diagram" note when the diagram stays legible (at least about 1.5 px per pt); wide, short diagrams stack with the note below. Expand button in the caption bar, never on the artwork.
- Expand opens a Notion-style peek: diagram and note side by side (or stacked for wide diagrams), zoom and pan, notes toggle, previous/next, "Go to in notes", Esc.
- Dark mode remaps diagram colours by hue (no plain inversion); a Dark / Paper diagram style in the Aa menu.

**Reading aids**
- Key terms show a small definition card on hover (curated terms first), at most once per term per section; links show compact previews; a hover card never opens under a still cursor after a jump.
- Remembered reading position (block plus offset), "Back where you left off" note with "Start from top"; open solutions survive reload; URL hash follows the section.
- Pinned diagrams: section A (pin board in the side panel). Kept from the first design: up to 8 pins, ⌥D pins the diagram on the reading line, ⌥⇧D unpins all, stored as `<prefix>:pins` by diagram id, not in the separate slides window, diagrams only, the pinned card's caption line is an inert label.
- **Focus control in the top bar (user, 2026-12-05):** a permanent Focus toggle left of Slides (pressed state when on, ⌥F hint from 1440 up), replacing the old exit-only button; the Help sheet shows Option forms first.
- **Foldable sidebar groups (user, 2026-12-05):** every list group in the sidebar can be folded with a caret: each lecture, and the Playground list (widget links). Folds are remembered (`settings.collapsed`, key `playground` for the Playground). Default: open.
- **Per-lecture progress line (user, 2026-12-05):** when a page holds several lectures, the reading progress line under the top bar shows progress through the lecture being read (from its first heading reaching the reading line to the next lecture's), not through the whole page. Single-lecture pages and the Practice and Revise views keep whole-page progress.
- **Per-lecture resume (user, 2026-12-05):** each lecture keeps its own last reading position. In the sidebar, the lecture name (for example "L8 Page Replacement") takes the reader back to where they left that lecture (a Back-chip jump; the first chapter if the lecture has not been read yet); the caret beside it folds the list. Clicking the name of the lecture being read folds the list as before. Chapter and section links still go to their headings. Stored as `<prefix>:scroll-lec`; "Start from top" clears it. Applies to every notes file and any merged file.
- Back stack after jumps (search, links, sidebar, In context), retiring to a small round button.

**Study tools**
- Question cards with Show solution (animated), Got it / Review again grades saved locally; Practice view with lecture, topic and status filters and per-lecture score; Revise view collecting recaps, formulas, exam traps and key ideas with a Hide answers switch and In context links.
- Search (Cmd/Ctrl+K): grouped results (sections, terms, formulas, figures, questions, text, slides), word-start matching, no solution text while Solutions is off, `fig 8` / `q 12` / `slide 17` jumps.
- Interactive "Try it" widgets placed right after the concept they use, opened with presets from inline links, starting at step 0, view titles that follow the view, no layout shift when switching views.

**Lecture slides that follow the reader**
- Off by default; Slides button or ⌥L turns it on; remembered.
- The current slide (in the side panel, section A) follows the reading line after scrolling settles (one 140ms fade), holds with ⌥[ ⌥], ⌥. follows again, Notes only state dims the slide, pips for multi-slide passages, deck scrubber, large view (⌥O). In a Notes only passage (or before the first slide marker of its lecture) the card shows the nearest earlier slide of the lecture being read (the deck's first slide if none), never a slide of another lecture, also right after a jump (2026-12-05 fix in all four apps: `notesOnlyFallbacks` in `lib/parser.ts`, rule in `lib/slideCommit.ts`, tested by `scripts/test-slide-markers.ts`).
- Slides with the sidebar closed: section A (notes, gap and panel as one centred group). Avoid wasted space generally: wide windows should not leave large empty areas next to the reading column.
- **Separate synced slides window** (⌥⇧L) for dual-screen study (notes on the monitor, slides on the laptop): large centred slide, follows the notes, stepping syncs back, survives reloads of either window, ⌥F full screen with a fallback hint, Bring back.

**Motion**: one family, 120 to 220ms, `cubic-bezier(0.22, 1, 0.36, 1)`; dialogs animate in and out; solution reveal animates height; all off under reduced motion.

**Not wanted** (user rejected): section furniture listed in section 4, floating pills over prose, layout switchers, mid-cell formula wrapping, single-letter-only shortcuts.

