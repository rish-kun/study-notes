# Dark slides: architecture and product proposal

Angle: how the feature fits this codebase and the skill template. The exact tone curve is the colour proposal's job. Here a stand-in curve (OKLab lightness remap, hue kept, chroma reduced into sRGB) was used only to measure cost, bytes and fidelity.

## 1. Recommendation in short

Ship one set of slide images, as today. Make the dark slide in the browser from the original, with one pure TypeScript function that the page, the build script and a node check all share. The build adds a few bytes of metadata per slide that say which rectangles are pictures to leave alone.

- Size cost: about 0.3 KB of metadata for this course plus a few KB of script. No second image set.
- Speed: 2.0 ms median and 7.9 ms worst per 1280 x 720 slide for the exact transform (node on an Apple M4, all 339 shipped slides).
- Quality: for the 107 lossy slides, the dark slide made from the shipped WebP is as close to the ideal dark slide as the shipped original is to the pristine render (36.1 dB median in both cases).
- The setting is its own choice in the Aa panel (Auto, Original, Dark), shared across the parts of a course, sent to the slides window, and never used for print.

## 2. What was measured

Everything below was run on this machine (Apple M4, 10 cores, node v26, poppler 26.12, cwebp 1.6.0, Ghostscript 10.08). The scripts are in `arch/evidence/` (`render.sh`, `run.mjs`, `bench.mjs`, `boxes.mjs`, `xycut.mjs`, `dark.mjs`). They expect to run from `/tmp/pdfdark-arch/`, and `render.sh` writes about 900 MB of PPM files there.

### 2.1 Where the page stands today

| Fact | Value |
|---|---|
| Slides in comparc-a | 339, all 1280 x 720 |
| Shipped WebP total | 10,484,954 bytes (10.00 MiB) of a 10.1 MiB budget |
| Encoding state | already one step down the budget loop: lossy slides at q68, lossless slides at near lossless 60 |
| Split | 232 lossless, 107 lossy (3.30 MB of the total) |
| Published HTML, part 1 | 20,828,497 bytes, cap `maxHtmlMB: 22` |
| comparc-b | 276 slides, 9,139,652 bytes, budget 9.0, cap 17 |

### 2.2 A second, dark WebP set (option a)

Every slide was rendered again from its PDF, transformed, and encoded with the build's current settings (lossless `-z 8 -near_lossless 60` and lossy `-q 68`, smaller kept).

| Set | Bytes |
|---|---|
| Originals, encoded again here (method check) | 9.93 MiB (index.json says 10.00) |
| Dark set, same settings | 9.32 MiB, 93.8 percent of the originals |
| Per slide, dark bytes / original bytes | min 0.69, median 0.95, p90 0.97, max 1.07 |
| Lossless wins | 259 of 339 dark, 264 of 339 original |

Dark slides compress about 6 percent better, not 50 percent better. Shipping both sets gives about 19.3 MiB of WebP. As base64 that adds about 12.4 MiB to a page that is 19.9 MiB today, so the page would be about 32 MiB against a cap of 22. Lazy loading does not help: the page is one offline file with no network, so every byte is in the file whether or not it is decoded.

### 2.3 Recolouring in the browser (option b)

Per slide, 1280 x 720 (921,600 pixels), on the decoded shipped WebP, median of 9 runs:

| Strategy | Text slide (L1-5, lossless) | Photo heavy (L1-40, lossy) | Notes |
|---|---|---|---|
| OKLab maths on every pixel | 23.7 ms | 24.6 ms | exact |
| Exact, with a memo (skip when the pixel equals the last one, then a 65,536 entry table keyed by colour) | 1.9 ms | 6.3 ms | exact, same output as the row above |
| 3D table, 6 bits per channel, nearest entry | 1.0 ms | 0.8 ms | approximate (input rounded to 4 levels); table 1 MB, built in 7.8 ms |
| 3D table, 5 bits per channel | 1.0 ms | 0.8 ms | approximate (8 levels); table 128 KB, built in 1.5 ms |

Over all 339 shipped slides with the exact memo pass: median 2.0 ms, p90 3.6 ms, max 7.9 ms. Lossless slides: median 2.0, max 3.6. Lossy slides: median 3.1, max 7.9. Distinct colours per slide: median 100 on pristine renders, up to 76,821 on a decoded lossy slide. A 320 x 180 thumbnail takes 0.21 ms.

Turning the result back into an `<img>` source (a proxy, since no browser may be used here): deflate of the dark RGBA rows at level 3 took 4 to 16 ms and gave 66 to 599 KB, which is the bulk of a PNG encode. A raw 24 bit BMP took 1.7 to 2.3 ms and is 2.7 MB. `canvas.toBlob` itself must be timed by the browser agent.

Fidelity, as PSNR against the pristine render (or against the ideal dark slide, which is the pristine render transformed):

| Slides | Shipped original vs pristine | Dark made in the browser vs ideal dark |
|---|---|---|
| 232 lossless (near lossless 60) | median 60.6 dB, min 55.4 | median 55.5 dB, min 46.3 |
| 94 lossy (13 kept whole are left out) | median 36.1 dB, min 31.9 | median 36.1 dB, min 30.3 |

For the worst lossy slide (L1-40) the browser result is 30.3 dB and a baked dark WebP at q68 is 31.4 dB. `evidence/lossy-crop.webp` shows the ideal, the browser result, the baked file and the original side by side. They cannot be told apart at reading size. So a baked dark file buys no visible quality on this course.

### 2.4 What the PDF can tell the build (option c)

- `pdftohtml -xml` does report image boxes: `<image top left width height>` in its own page units (1440 x 810 for these 960 x 540 pt pages). Over the 9 decks: 460 boxes, 99 distinct, every slide has at least one (the logo banner is on 330 slides).
- The build calls it today with `-i`, and with `-i` it prints no `<image>` at all (0 of 86 on the L18 deck). Without `-i` it also writes each image to disk: 1.47 s and 1.8 MB of temporary files for the 62 page deck, against 0.08 s with `-i`.
- `pdfimages -list` gives no positions. It does give the encoding (jpeg or flate) and whether there is a soft mask.
- The extracted image files must not be used to classify. The L18-30 datapath is an all black RGB image whose shape lives in a separate soft mask, so the extracted PNG is a black rectangle. Classify from the rendered page pixels inside the box.
- "JPEG means photograph" is wrong on this course. The pale blue textured diagram panels (L1-12, L1-14, L7-12, L7-25) are JPEG and must be remapped like the page.
- A two rule classifier on the rendered pixels in each box matched a by-eye reading of every box in this course: keep the box when under half of its pixels are light (already dark charts, book covers, photographs), or when it is a bright photograph (400 or more of 4,096 quantised colours, half or more of its pixels coloured, under half white). Everything else is remapped with the page. Result: 17 slides carry metadata, 318 bytes of JSON for the whole course (`evidence/meta.json`). 4 slides have keep rectangles (L1-4, L1-8, L1-10, L1-11), 13 are kept whole.
- One pattern needs more than a box. L1-2, L4-2, L7-2 and L10-2 have a full page background image that is a photograph on top and plain white below. Kept whole, the slide stays half white. Cutting the box into bands by its row and column profiles fixes it (`evidence/xycut.webp`: the photo is kept, the white band goes dark). The first version of that cut also kept a 24 px line of text as tiny rectangles and garbled it, so the rule must be: a band is kept only when it is at least 48 px in both directions and at least half of its pixels are not light. L1-2 should be a named test case.
- Ghostscript can separate layers: `-dFILTERIMAGE` renders the page without its images (62 pages in 2.2 s). Comparing that with a full render gives a per pixel image mask. This is a useful cross check for decks where `pdftohtml` misses pictures (stencil masks, shadings, patterns), but it makes Ghostscript a build dependency, which the template does not have today. Keep it out of the first version.

### 2.5 Vector routes (option d)

- `pdftocairo -svg` works offline. Six sample slides came to 160 to 397 KB of SVG each, against 19 to 75 KB of WebP: 6.8 times larger in total, and still 2.6 times larger when gzipped (the single file page is not gzipped). Text becomes glyph paths and pictures become base64 PNG inside the SVG. For 339 slides that is roughly 90 MB.
- Recolouring the SVG would be easy (6 to 9 distinct fills per slide). But there is no SVG rasteriser installed (no rsvg-convert, Inkscape or ImageMagick), so the SVG cannot even be used as a build step that ends in WebP.
- Ghostscript colour changes: a transfer function is applied per channel, so it can only invert. Measured on L18-5 with images filtered out: the dark red bullets (192, 0, 0) came out cyan (63, 255, 255). Ghostscript 10 reads PDF with its C interpreter, so redefining PostScript colour operators does not reach PDF content. A hue keeping remap is not possible this way.
- Any vector route also ends in a second image set, with the size problem of option a.

### 2.6 CSS and SVG filters (option e)

- `invert(1) hue-rotate(180deg)` was computed exactly as the filter specification defines it (`evidence/css-vs-remap.webp`). It treats every pixel the same, so the dark blue charts of L1-8 and the book covers of L1-4 turn pale and washed out, which is the "inverted" look the reader rejected. The background becomes pure black. On L1-5, 63 percent of the coloured pixels clip a channel, which shifts their hue and lightness (the dark red headings turn salmon pink). `hue-rotate` is a linear matrix, not a true hue rotation.
- An SVG filter can do better than that: `feColorMatrix` into a luma plus two colour difference channels, `feComponentTransfer` with a table on luma only (any tone curve), `feColorMatrix` back. It still cannot reduce chroma to fit the gamut (channels clip), and it has no idea where the pictures are.
- Pictures could be patched back with unfiltered crops laid over the filtered image, using the same keep rectangles. That is a real alternative with no canvas and no memory cost. Reasons it is not the recommendation: the colour result is approximate and differs between browsers (`color-interpolation-filters`, Safari's handling of `filter: url()` on images), it cannot be run or checked in node, and every thumbnail would need the patches too.

## 3. Options matrix

| | a. Second WebP set | b. Browser recolour, no metadata | c. Browser recolour with build metadata (recommended) | d. Vector re-render | e. CSS or SVG filter |
|---|---|---|---|---|---|
| Added page size | +12.4 MiB (page 32 MiB, cap 22) | a few KB of script | a few KB of script + 0.3 KB metadata | about +90 MB as SVG, or as option a after rasterising | under 1 KB |
| Per slide cost at view time | none | 2 to 8 ms + encode | 2 to 8 ms + encode | none | filter on every repaint of the image |
| Photographs and dark charts kept | yes, decided at build | only by guessing from pixels in the browser | yes, from PDF image boxes, reviewed at build | yes | no (or with overlay patches) |
| Colour quality | best (pristine source) | same as c | 36.1 dB median on lossy slides, same as the originals; exact on lossless | best | approximate, channels clip |
| Same result in every browser | yes | yes (integer maths on sRGB bytes) | yes | yes | no |
| Can be checked in node, no browser | yes | yes | yes | no rasteriser installed | no |
| New build dependency | none | none | none (`pdftohtml` is already used) | SVG rasteriser | none |
| Works for any course | yes, if the budget allows | yes, pictures at risk | yes, with per slide overrides | no | yes, pictures at risk |
| Main risk | size | misjudged pictures | misjudged pictures (overridable), canvas read blocked | size, tooling | the rejected look |

A mixed form of a and c stays open for later: one baked dark WebP for a single slide that the transform handles badly, counted in the same budget. The data format below leaves room for it. The measurements give no reason to build it now.

## 4. Recommended architecture

### 4.1 One transform, three users

`src/lib/slideDark.ts` is pure (typed arrays in, typed arrays out, no DOM, no imports from the app).

- The page runs it on canvas pixels.
- `build-slides.ts` runs it to make review sheets and to classify image boxes.
- `slideDark.check.ts` runs it in node, inside `publish.ts`.

Because the implementers and checkers may not use a browser, this is the property that matters most: what the build previews is, byte for byte on lossless slides, what the reader sees.

### 4.2 Runtime pipeline

1. **Resolve the variant.** `slideTone` (Auto, Original, Dark) plus the site theme give `dark` or `original`. A slide marked `keep`, or one the reader switched back, is always `original`.
2. **Palette.** `night` when `html[data-tone='night']`, else `dark`. (Light or Paper site with dark slides uses `dark`.)
3. **Source.** `darkUrl(key, size)` in `src/lib/slideTone.ts`:
   - decode the original (`new Image()`, `decode()`), as `warm()` does today;
   - draw it to one shared 2D canvas (`willReadFrequently: true`), full size, or 320 px wide for a thumbnail;
   - `getImageData`, run the exact memo pass with the slide's keep rectangles, `putImageData`;
   - `canvas.toBlob('image/png')`, then `URL.createObjectURL`.
4. **Cache.** An LRU of object URLs keyed by `key|palette|size`: 12 full size (PNG, 66 to 599 KB each by the proxy, so under about 7 MB) and 400 thumbnails. A URL is revoked when it leaves the cache and no `<img>` shows it. In flight requests for the same key are shared.
5. **Show.** Every consumer stays an `<img>`. `SlideImage` treats `key + variant + palette` as the thing shown, so switching the setting is an ordinary crossfade from the original to the dark slide. The incoming layer is swapped in only after the dark image has decoded, as today, so there is never a white or half drawn frame.
6. **Warm.** `warmAround` asks for the two neighbours each side in `requestIdleCallback`, so stepping is instant.
7. **Thumbnails** (scrubber hover, large view filmstrip, link hover card) use a `SlideThumb` component: the original `src` when the variant is original, else the cached dark thumbnail, made when the thumbnail scrolls into view (IntersectionObserver, two at a time).

Why object URLs and `<img>`, not `<canvas>` on screen: the two layer crossfade, `decode()`, `object-fit`, the filmstrip's lazy loading and the slides window all work on `<img>` today. A canvas on screen would mean a second code path in `SlideImage` and 3.7 MB per layer. If the browser agent finds `toBlob` slow, the fallback is a hand built 24 bit BMP blob (1.7 to 2.3 ms measured, 2.7 MB each, cache cut to 8).

Why not WebGL: the exact CPU pass already costs 2 to 8 ms. A shader would be a second copy of the transform that node cannot run, plus context loss handling and a read back to get an image. WebGL does run on `file://` and a texture from a `data:` image is not tainted, so it is possible, but it buys nothing here.

Why not a worker: the page is one file, so a worker needs a blob URL script, and the main thread share is about one frame.

**First paint.** `index.html` sets `html[data-slides='dark']` before the first paint, next to the theme. The slide box background becomes a CSS variable (`--sl-paper`: `#fff`, or the palette's background). The first slide after a load appears about one decode and one pass later than today, in a dark box, not a white one.

**Guards.**
- Canvas read blocked or altered (Firefox with resistFingerprinting returns blank data; a tainted canvas throws): at first use draw a 2 x 2 canvas of known colours and read it back. On a mismatch or an exception, dark slides are switched off for the session, the originals show, and the Aa row says "Dark slides are not available in this browser".
- An `index.json` with no `dark` metadata (a project built before this change): the pass still runs on the whole slide, and the shared `slideIsDark()` test (under half of the pixels light) keeps an already dark slide as it is.

### 4.3 Build pipeline

In `build-slides.ts`, per deck:

1. One `pdftohtml -xml` call without `-i`, writing into the deck's temporary folder. Fonts and image boxes are both parsed from that one file (`slide-text.ts` gains `parsePdfImages`). The image files it writes are deleted with the folder.
2. Per page, read the rendered PNG's pixels. Node has no PNG decoder, so add a small one on `node:zlib` (`scripts/png-read.ts`, 8 bit RGB, the five filters), or have `pdftoppm` write PPM, which `cwebp` reads (checked here; costs about 0.9 GB of temporary files for 339 slides).
3. Per image box of at least 0.4 percent of the page: scale to slide pixels, clip, classify on the rendered pixels (2.4), cut partly light boxes into bands. A whole page that is not light is `keep` even with no image box (a dark themed deck).
4. Write `dark` into the slide's `index.json` entry. `notes.json` overrides win.
5. Report: "dark: 322 remapped whole, 4 with kept pictures (L1-4 L1-8 L1-10 L1-11), 13 kept whole (...)".

New flags:

- `--dark-meta`: recompute only the `dark` fields of an existing `index.json`. No WebP is written, so the slide bytes and any QA hash of them do not change. This is how comparc-a and comparc-b get the metadata.
- `--dark-previews`: contact sheets per deck in `<paths.ratings>/slides/dark/` (original beside dark, kept rectangles outlined), as PNG through `cwebp` then `dwebp`. The orchestrator reads them in step 3 of the skill and fills overrides.

The budget loop is untouched: the feature adds no image bytes.

## 5. Data format changes

`index.json`, per slide, one optional field:

```json
"L1-8":  { "...": "...", "dark": [[156, 148, 870, 527]] },
"L1-1":  { "...": "...", "dark": "keep" },
"L1-5":  { "...": "..." }
```

- absent: remap the whole slide;
- `"keep"`: show the original (already dark, or one picture);
- an array of `[x, y, w, h]` in slide pixels: remap everything outside these rectangles.

Top level: `"dark": { "v": 1, "keep": 13, "rects": 4 }`. `v` is the classifier version; its presence tells the page that the metadata was built.

`notes.json` (hand written, already holds titles and skips): `"dark": { "L7-25": "keep", "L1-2": [[0, 0, 1280, 450]], "L16-17": "remap" }`. `"remap"` clears what the build decided.

Reserved, not built now: `"dark": { "file": "L7-12.dark.webp" }` for a baked slide, and `"wp": 232` (a paper white point for scanned pages).

`SlideInfo` (content.ts) gains `dark?: 'keep' | number[][]`.

`ProjectConfig` (projects/types.ts) gains:

```ts
slideDark?: false | {
  default?: 'auto' | 'original' | 'dark';   // the reader's starting choice, default 'auto'
  decks?: Record<string, 'keep'>;           // a deck that is already dark: never remapped
};
```

`false` removes the Aa row and the pipeline. It reaches the page through `appConfig` as plain data.

Reader state:

- `Settings.slideTone: 'auto' | 'original' | 'dark'`, added to `SHARED_SETTINGS`, so `coursePrefs` shares it across parts and migrates it like the theme.
- `<storagePrefix>:slideorig`: the slide keys this reader switched back to the original. Per part, since the keys are per part.

Wire (`slideLink.ts`): `WireState` gains two optional fields, `slides?: 'dark'` (the resolved variant in the notes window) and `orig?: true` (the slide shown is one the reader switched back). Optional, like `tone`, so a page built before this still decodes the state and an older slides window ignores them. One new message from the slides window, `{ t: 'orig', key, on }`, added to `DECK_SENDS`.

## 6. File by file changes

Web app (`web-app/src`):

| File | Change |
|---|---|
| `lib/slideDark.ts` (new) | Palettes, `darkPixel`, the memo pass with keep rectangles, `classifyBox`, `cutBands`, `slideIsDark`. Pure. |
| `lib/slideDark.check.ts` (new) | Node checks (section 9.1). Added to `checks.selfChecks`. |
| `lib/slideTone.ts` (new) | The store (choice, resolved variant, palette), the canary, `darkUrl`, the LRU, `useSlideSrc`, the per slide list. |
| `lib/content.ts` | Read `dark` from `index.json` and `notes.json` into `SlideInfo`. |
| `lib/store.ts` | `slideTone` in `Settings` and `SHARED_SETTINGS`; default from `project.slideDark`. |
| `lib/coursePrefs.ts` | Comment only (the list of shared settings). |
| `lib/slideLink.ts` | The two `WireState` fields, `decodeState`, the `orig` message. |
| `lib/shortcuts.ts`, `components/Help.tsx` | Option+Shift+T: switch the slides between original and dark (Option+T is the site theme). |
| `components/SlideRail.tsx` | `SlideImage` takes its source from `slideTone` and marks a dark layer with `data-dk`; `warm()` warms the dark URL; the scrubber thumbnail uses `SlideThumb`; an "Original" toggle in `.sl-tools`. |
| `components/SlidePeek.tsx` | Filmstrip through `SlideThumb`; the same toggle in the header bar. |
| `components/LinkLayer.tsx` | Hover card thumbnail through `SlideThumb`. |
| `components/SlideWindow.tsx` | Send and apply the two fields; the toggle sends `orig`; a print only original layer. |
| `components/Chrome.tsx` | The "Slide colours" row in `OptionsPanel`. |
| `App.tsx`, `index.html` | Write `html[data-slides]`; set it before the first paint. |
| `styles/slides.css`, `styles/slide-window.css` | `--sl-paper`; the brightness dim and the paper overlay skip `[data-dk]`; print rules. |

Scripts and config (`web-app/scripts`, `web-app/projects`):

| File | Change |
|---|---|
| `projects/types.ts`, `scripts/project-env.ts` | `slideDark`; refuse an unknown `default` or a deck id that is not configured. |
| `scripts/slide-text.ts` | `parsePdfImages(xml)`; one `pdftohtml` call serves fonts and boxes. |
| `scripts/png-read.ts` (new) | PNG pixels through `node:zlib`. |
| `scripts/build-slides.ts` | Section 4.3; header comment and `SlideEntry.dark`. |
| `scripts/check-content.ts` | A `notes.json` `dark` entry must name a known slide, and its rectangles must lie inside the slide. |
| `scripts/publish.ts` | `--qa-facts` lists the kept and partly kept slides for the browser checklist. |

Skill:

| File | Change |
|---|---|
| `skill/template/web-app/**` | The same files, ported after comparc-a passes (README: "port fixes deliberately and rerun the regression fixture"). |
| `skill/template/README.md` | `slideDark` in "Project config"; the two flags in "Commands"; `slideDark.check.ts` in "Regression checks". |
| `skill/SKILL.md` | Step 2: `--build-slides` now also writes the metadata. Step 3: read the dark contact sheets and put overrides in `notes.json`. Step 8: the QA brief includes the dark facts. |
| `skill/references/UI_ACCEPTANCE.md`, `UI_DECISIONS.md`, `MECHANICAL_CHECKS.md` | The browser checks of 9.2, the decisions of section 7, the new `notes.json` rule. |

Order of work: comparc-a first, then the twin comparc-b, then the template with its regression fixture. Each project gets its metadata with `build-slides.ts --dark-meta`.

## 7. Product design

### 7.1 The setting

A new row in the Aa panel, under Theme and above "Diagram style", shown when the page has slides and `slideDark` is not `false`:

```
Slide colours   [ Auto | Original | Dark ]
```

- The same segmented control as "Text size" and "Diagram style" (`.seg`, `role="group"`, `aria-pressed`).
- "Auto" has the title "Dark slides with a dark theme, original slides with a light one".
- It is always visible, not only in the dark theme, because Light site with dark slides is a real choice.
- The row is named "Slide colours", not "Slides", because the panel already has a "Slides" switch that shows or hides the panel.

Independence from the site theme, all 15 pairs:

| Site theme | Auto | Original | Dark |
|---|---|---|---|
| Light | original | original | dark palette |
| Paper | original, cream multiply as today | the same | dark palette, no cream overlay |
| Dark | dark palette | original, dimmed to 0.88 as today | dark palette |
| Night | night palette | original, dimmed to 0.7 as today | night palette |
| System | follows the system, live | original | dark |

### 7.2 What "Auto" means

Auto follows the theme on screen (`html[data-theme]`), including the System choice when the operating system switches at dusk. It is the default: a reader in the dark theme gets dark slides without finding the setting, and a reader in a light theme sees no change. A course can start elsewhere with `slideDark.default`.

Considered and left out: Auto by time of day (the system theme already does that), and Auto per deck (a deck that is already dark is handled by `keep`, whatever the setting).

Open for the user: whether the default should be Auto or Original. Auto is recommended; Original is the cautious choice if any deck in a course is not yet reviewed.

### 7.3 The per slide escape hatch

- A small toggle on the slide card's tool row, in the large view's bar and in the slides window: "Original" (`aria-pressed`, label "Show the original slide" or "Show the dark slide"). It appears only while the slide is shown dark.
- It is remembered per slide (`<prefix>:slideorig`), so a slide the transform handles badly stays original for this reader on every later visit. A badly handled slide is usually bad every time, so a hold-to-peek alone would be wrong.
- A kept slide (`"keep"`) shows no toggle: it is already the original.
- For the course author the same decision is permanent in `notes.json`.

### 7.4 The slides window and the other part

- The notes window sends its resolved variant with every state, as it sends the theme, so the slides window never needs its own storage read. This matters on `file://`, where storage events between windows are unreliable.
- The slides window's Original toggle sends `orig` to the notes window, which owns the list.
- The slides window is the same HTML file, so it holds the same transform and metadata and makes its own dark images.
- `slideTone` sits in the shared settings, so part 2 opens with the choice made in part 1, and a slides window that follows the reader to another part gets the variant with the first state.

### 7.5 Print

- The notes page already hides the slide card and the large view in print. Nothing changes.
- The slides window does print its slide. It gets a print only `<img>` with the original source (hidden on screen, shown under `@media print`, while `[data-dk]` layers are hidden). Print is always the original, with no dependence on `beforeprint` timing.

### 7.6 Accessibility

- Contrast: the node check requires black text on the mapped background at 12:1 or better in the dark palette and 9:1 in night, and each of the deck's named text colours at 4.5:1 or better. Under `prefers-contrast: more` a third palette with a darker background and lighter text is used.
- Colour meaning: hue is kept, so colour coded diagrams keep their code. A reader with a colour vision difference gets the same distinctions as in the original.
- No flash: a change of setting or slide never paints a white frame (4.2), which matters most to the readers who chose dark for light sensitivity.
- Motion: the switch is the existing 140 ms crossfade and is instant under `prefers-reduced-motion`.
- The control is keyboard reachable and names its state. The slide's `aria-label` (its title) does not change, and nothing is announced on a switch: the pressed button is the feedback.
- Forced colours (Windows high contrast): images are not recoloured by the system; the setting keeps working as chosen.

### 7.7 Other courses

- A dark themed deck: every page fails the "light page" test and is `keep`; or the config says `decks: { L3: 'keep' }`.
- Beamer and other vector decks: no image boxes, whole slide remap, the best case.
- Scanned handouts: one light image box per page, remapped. Paper grey and scan noise turn into a noisy dark grey. Acceptable for a first version; the reserved `wp` field is the fix.
- Charts with meaningful colours: hue is kept; a raster chart on white is remapped, an already dark chart is kept.
- Instructor notes pages (`kind: 'pages'`) go through the same path.
- A course that wants none of this sets `slideDark: false`.

## 8. Risks

| Risk | What reduces it |
|---|---|
| A picture is misjudged (a bright photograph remapped into a negative, or a white diagram kept as a white box) | Contact sheets reviewed at build, `notes.json` overrides, the reader's per slide toggle. On this course the rules matched every box. |
| `pdftohtml` misses a picture (stencil mask, shading, pattern, or a photograph drawn as vector tiles) | The whole page test still catches dark pages. Later: the Ghostscript layer comparison as an optional cross check. |
| A partly light image box | The band cut, with the 48 px and half filled rule found in 2.4; L1-2 as a fixed test. |
| Canvas read blocked or altered by privacy settings | The canary; a fall back to the originals with a line in the Aa panel. |
| `toBlob` slower than the proxy suggests, or thumbnails janky | Browser agent measures first; BMP path; thumbnails made only when in view, two at a time. |
| Memory | Bounded caches: under about 7 MB of full size blobs and 400 small thumbnails; one shared canvas. |
| Lossy halos becoming visible on dark | Measured: no loss beyond the original's (36.1 dB both). The curve sends the top few lightness levels to the flat background, which hides ringing around text. |
| Colour judgement (pale yellow panels turning olive, the logo dimming) | Belongs to the colour proposal. This design only needs the curve to be a pure function of a pixel and a palette. |
| A course hop between parts built at different times | The new wire fields are optional and an unknown message is dropped by `decode`. |
| Two looks if a CSS fall back were used | None is used: when the pipeline cannot run, the reader gets the originals, never a filter. |
| Object URLs on `file://` or a future CSP | No CSP today. Browser agent checks `blob:` images on `file://` in Chrome, Safari and Firefox. |

## 9. Test plan

### 9.1 Node checks (`slideDark.check.ts`, and additions to existing checks)

1. White maps to the palette background exactly, black to the palette text colour; for 256 greys the output lightness never increases as the input gets lighter.
2. Hue: for 24 saturated colours the OKLab hue angle moves by under 3 degrees.
3. Contrast: the ratios of 7.6, for the dark, night and high contrast palettes.
4. Keep rectangles: pixels inside are byte identical, pixels outside change; rectangles that overlap, touch an edge or lie partly outside the slide are clipped, not an error.
5. The memo pass equals the per pixel maths on a random buffer of 200,000 distinct colours (table collisions) and on a flat one.
6. Alpha stays 255; a buffer whose length is not `4 * w * h` throws.
7. The top lightness levels (sRGB 246 to 255 grey) all map to one background colour.
8. Classifier, on recorded statistics from this course: logo banner remap; L1-8 chart keep; L7-12 pale panel remap (although JPEG); L1-4 covers keep; a synthetic bright photograph keep.
9. Band cut on a synthetic L1-2 (photo over a white band with three lines of text and a rule line): one rectangle whose lower edge is within 2 px of the photo's edge, and nothing under 48 px.
10. `parsePdfImages` on a recorded XML fixture: page scale, clipping, and the page with no image.
11. `png-read` against a PPM render of the same page: identical pixels.
12. `decodeState`: a state without `slides` passes, `slides: 'blue'` fails; `{ t: 'orig' }` is accepted only from the deck role and only with a valid slide key.
13. `courseCore.check.ts`: `slideTone` migrates from a part's own settings and is shared.
14. A loose speed guard: the pass on a 1280 x 720 text like buffer takes under 50 ms.
15. `check-content.ts`: a `notes.json` `dark` entry for an unknown slide, or a rectangle outside the slide, is an error.
16. After `build-slides.ts --dark-meta` on comparc-a: the WebP files are byte identical, and the report names L1-4, L1-8, L1-10, L1-11 as partly kept.

### 9.2 Browser checks (for the separate agent, on the release build, opened as a file and from the local server)

1. Aa panel: the "Slide colours" row exists, has three buttons, exactly one pressed; Tab reaches each; the row is absent with `slideDark: false`.
2. The 15 pairs of 7.1: for each site theme and each choice, the slide box shows the expected variant (read `data-dk` on the front image and one background pixel through a canvas).
3. Auto with the System theme: switching the system appearance switches the slide.
4. No white frame: record the slide box while switching Original to Dark, while stepping 20 slides, and on reload in Dark; no frame has a white box.
5. Timing in the console: `darkUrl` wall time and main thread time for L1-5, L1-40 and L18-30 (target: under 60 ms wall, under 16 ms blocking); the same with 4 times CPU throttling.
6. Kept slides: L1-1 shows the original (dimmed in a dark theme); L1-8 shows a dark page with its chart unchanged; L1-2 shows the photo unchanged and the band below dark.
7. Thumbnails: the scrubber hover thumbnail, the filmstrip and a `#slide:` hover card are dark when the slide is; opening the large view on the 62 slide deck stays responsive.
8. Per slide Original: toggle on L18-30, step away and back, reload, and it is still original; it is not shown on L1-1; Option+Shift+T switches the global choice.
9. Slides window: opens in the same variant; follows a change of the setting and of the site theme within one state message; its Original toggle changes the notes window's card too; with the notes window on part 2 after a course hop it keeps the variant.
10. Print preview: the notes page as today; the slides window prints the original slide while showing the dark one.
11. Paper theme with Dark slides: no cream overlay on the dark slide; with Original the cream is as today.
12. Reduced motion: the switch is instant.
13. Settings shared: set Dark in part 1, open part 2, it is Dark before the first slide paints.
14. Memory: step through all 339 slides in Dark; the heap settles and the count of live `blob:` URLs stays at or under the cache sizes.
15. Blocked canvas: with canvas reads overridden to return blank data, the originals show and the Aa row says dark slides are not available; no error loops in the console.
16. `file://` in Chrome, and in Safari and Firefox if present: dark slides appear, `getImageData` does not throw, `blob:` images load.
17. A page built before the change (old `index.json`): dark slides still work, title slides stay original through the runtime test.
18. Text check by eye on L1-5, L7-25 and L1-35 at the panel's size and in the large view: every line readable, headings still red, body still blue.

## 10. Evidence files

- `evidence/dark1.webp`: nine slides through the stand-in transform with keep rectangles.
- `evidence/css-vs-remap.webp`: CSS `invert(1) hue-rotate(180deg)` on the left, the remap on the right.
- `evidence/lossy-crop.webp`: ideal dark, browser dark, baked dark, original (L1-40).
- `evidence/xycut.webp`: the band cut on L1-2, with the text line fault described in 2.4.
- `evidence/hard1.webp`, `evidence/photos.webp`: the image boxes that are not photographs, and the ones that are.
- `evidence/meta.json`: the metadata the classifier produced for comparc-a.
