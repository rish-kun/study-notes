# Graphs: implementation record

Implementation of `../SPEC.md` with `../DECISIONS.md` applied (no second reader: no G18, no `web-content/graphs.json`, no REVIEW.md, no `--review`). Date 2026-12-09. Nothing was committed and nothing was published; no browser was used (the server render described under Checks is the closest look taken).

**Scope.** Midway the orchestrator moved three parts to other agents: the skill docs (step 4), the comparc-b L30 conversion (step 3) and the fixture's content (its part files, notes.json, part1.tex, broken-variant.md and README under `scripts/fixtures/graphs/`). This record covers the module in the template app, the checker rules G1 to G17 with their node checks, the copies in both comparc apps with their dry runs, building and serving the fixture and comparc-b, and the measurements. Deviations from the spec's syntax and rule ids, written for the other agents as they were decided, are in `SYNTAX-NOTES.md` beside this file.

## 1. Files

All paths are under `skill/template/web-app/` and are copied unchanged to `subjects/comparc-a/web-app/` and `subjects/comparc-b/web-app/`.

### New

| File | What |
| :- | :- |
| `src/lib/graphExpr.ts` | the expression compiler of SPEC 3.3: recursive descent to closures, no eval or Function, names by hasOwnProperty, 160 characters, depth 24, positions in errors |
| `src/lib/graphSpec.ts` | the spec's types and limits; `validateSpec` (G2, G3, G4, G6, G8 with full messages, for the checker); `guardSpec` (the page's short structural guard, SPEC 9.5); `parseSpecSrc`, `specWords`, `authored` |
| `src/lib/graphScale.ts` | scales, round and log ticks, thinning, number formats, sampling, snapping, paths |
| `src/lib/graphDraw.ts` | (spec, state, width) to SVG primitives; the cursor layer and readout text; legend items; the data table; the summary sentence; end labels nudged apart (at most 14px off their line, else none) |
| `src/lib/graphState.ts` | slider values and hidden series per graph id for this visit (shared by every view); the spec of a block, parsed once; `graphLink` for `#fig:<id>?name=value`; `window.__graphProbe()` |
| `src/lib/graphLookCore.ts` | Graph colours, pure: the choices, Match resolution, stored value test, the token tables (for the check file) |
| `src/lib/graphLook.ts` | the Graph colours store: `<prefix>:graphlook`, the course section `graph` (field `look`), live theme following |
| `src/components/Graph.tsx` | `GraphView` (views inline, doc, pin, peek), `GraphThumb`, `GraphColoursRow` (SwatchPicker), `GRAPH_HELP_ROWS`, `graphWords`, `graphLink` |
| `src/components/GraphStub.tsx` | the same names drawing nothing, for a page without graphs |
| `src/graphs.d.ts` | types of `virtual:notes-graphs` |
| `src/styles/graphs.css` | the seven looks, the two series sets and the ramps, layout, marks, views, print patterns, forced colours, swatches |
| `src/lib/graphExpr.check.ts`, `graphSpec.check.ts`, `graphScale.check.ts`, `graphDraw.check.ts`, `graphLookCore.check.ts` | node checks: 66, 82, 46, 96 and 121 assertions |
| `scripts/graph-checks.ts` | rules G1 to G17 (`checkGraphs`), `graphFacts` for `--qa-facts`, `tableLines`; alone: `node web-app/scripts/graph-checks.ts [files] [--table <id>]` |
| `scripts/graph-checks.check.ts` | every rule on `fixtures/graphs/bad-graphs.md` (exact file:line:rule match), levels, dormancy, and the fixture parts when present (47 assertions in the template, 41 in the comparc copies, which have no fixture parts) |
| `scripts/fixtures/graphs/bad-graphs.md` | the checker's cases, two part files, annotated per line |

### Shared files edited (one line each)

| File | Edit |
| :- | :- |
| `vite.config.js` | the `notesGraphs` plugin: `virtual:notes-graphs` is Graph.tsx when a part file has a `:::graph` (or `chart`, `plot`), else GraphStub.tsx; registered after `widgetPacks()` |
| `src/lib/parser.ts` | figure block gains `kind: 'graph'` and `graph: { src, rule }`; `chart` and `plot` alias `graph`; `graphBody` reads caption, `$$` rule and fence; the diagram branch of `resolveDirectives` also takes `graph` |
| `src/lib/content.ts` | `FigureInfo.graph`; `figureReady` and `figureSize` (graphs have no SVG); `HAS_GRAPHS`; section pin stretches use `figureReady`; `resolveHref` accepts `fig:<id>?...` and returns `gset` |
| `src/lib/pins.ts` | `available()` through `figureReady` and `figureSize` |
| `src/lib/searchIndex.ts` | a graph's figure entry is also matched on its axis, series and slider labels (`graphWords` from the virtual module) |
| `src/lib/units.ts` | the height estimate of a graph card (about 33em, plus the note when stacked) |
| `src/components/Figure.tsx` | a graph draws `GraphView` in `.fig-paper.fig-graph`; `data-kind="graph"`; split unless `layout=stack`; "Reading the graph"; Pin and Open large once its fence exists |
| `src/components/PinShelf.tsx` | a graph pane draws `GraphView view="pin"` sized from the stage; no Fill height; sizes through `figureSize`; "Reading the graph" |
| `src/components/FigurePeek.tsx` | a graph draws `GraphView view="peek"`; zoom group and Diagram style hidden for a graph; "Reading the graph" |
| `src/components/LinkLayer.tsx` | the hover card draws `GraphThumb` for a graph; a `#fig:<id>?name=value` link sets the sliders and moves the page only when the graph is not mostly on screen |
| `src/components/Chrome.tsx` | `<GraphColoursRow />` after Slide colours (one import line, two JSX lines; the Ask AI lines untouched) |
| `src/components/Help.tsx` | a "Graphs" key table after Lecture slides, only when the page has graphs (one import, six JSX lines; the Ask AI lines untouched) |
| `scripts/check-content.ts` | `graph` known, aliased and anchor free; graph ids are figure ids; `#fig:<id>?...` links resolve; graph rule and labels through KaTeX; own graphs left out of `minFigures` and `exactFigures`; calls `checkGraphs` (G errors, warnings, read items); summary `N graph(s) (M own)`; header lists G1 to G17 |
| `scripts/explain-checks.ts` | `graph`, `chart`, `plot` read as `diagram` (F rules, D1); the CLI also runs `checkGraphs` on its file |
| `scripts/slide-audit.ts` | `graph`, `chart`, `plot` read as `diagram` (S5) |
| `scripts/pin-markers.ts` | `graph`, `chart`, `plot` read as `diagram` (FP1 placement) |
| `scripts/publish.ts` | runs the six graph check files; refuses a build whose renderer presence does not match the parts; `--qa-facts` prints the graph line; header paragraph (the Ask AI lines untouched) |
| `projects/types.ts` | `checks.maxOwnGraphs` (default 3) and the figure count comment |

Not edited by me: `skill/scripts/site.ts`, `site.check.ts`, `index.html`, `store.ts`, `App.tsx`, `Render.tsx` (the `#fig:` query needed no change there), `shortcuts.ts`, `styles.css`, any skill doc, any comparc web-content or tex.

## 2. Deviations from the spec

The syntax and rule deviations are in `SYNTAX-NOTES.md`. Others:

1. **The renderer is about 44 KB in a page with graphs** (34 KB script, 8 KB CSS, measured in the comparc-b build) against SPEC 9.5's estimate of 25 KB and limit of 30 KB. The build is minified; the excess is the component and the drawing code, which carry every feature of SPEC 4 to 7. The full validator with its checker messages was moved out of the page (the page ships `guardSpec`, a subset that passes every spec `validateSpec` passes; `graphSpec.check.ts` holds the two together), which took 9 KB off. Part B still fits its cap (section 4).
2. **No separate `figures.css` edit**: the `.fig-graph` paper, the split basis (62 to 38) and the print rules live in `graphs.css`, so they leave the build with the renderer.
3. **`data-view="doc"`** for a graph inside a link peek (SPEC 4.4 lists inline, pin, peek, card).
4. **Readout**: the full x label (`Improvement factor P 16. Speedup 4.00`), and for stacked bars a final `Total 3.376`. The text is also the plot's `aria-valuetext`, with hidden ". " separators so the readout's text content equals it.
5. **Spec parsing is lazy**: the parser keeps the fence as text (`graph.src`); the page parses it inside the graph module, and `figureReady` only asks that the fence exist. This kept a page without graphs under 2 KB.
6. **`explain-checks.ts <file>` runs G1 to G17 on that file** without the slide index (a slide key in `from` is checked for its grammar only) and without id prefixes; `check-content.ts` runs them with both.
7. `GraphView` sizes its own plot in the pin board and the large view from the box it is given (`fitH`), instead of the caller computing a height.

## 3. Checks run

| Check | Result |
| :- | :- |
| `node src/lib/graphExpr.check.ts` | 66 passed |
| `node src/lib/graphSpec.check.ts` | 82 passed |
| `node src/lib/graphScale.check.ts` | 46 passed |
| `node src/lib/graphDraw.check.ts` | 96 passed |
| `node src/lib/graphLookCore.check.ts` | 121 passed (every colour of graphs.css equals the token tables; ink 7 or more, muted 5.5 or more, each series 3 or more on every surface of its kind) |
| `node scripts/graph-checks.check.ts` | 47 passed (template, with the fixture parts) |
| existing: test-slide-markers, test-pin-markers, pin-markers.check, explain-checks.check, slide-text.check, jumpSettle, panel, pinFit, sectionPinsCore, themes, searchNorm | all pass, unchanged counts |
| comparc-a `node web-app/scripts/publish.ts --dry-run --allow-unjudged` | every check passed (`--allow-unjudged` is not an option of this publish.ts and is ignored) |
| comparc-b, the same with `--serve-copy` | every check passed; 93 figures, 1 graph (0 own); G15 read item on the converted chart (its table stands in the same section) |
| fixture `publish.ts --dry-run --serve-copy /tmp/graphs-fixture-qa` | every check passed; 28 figures, 26 graphs (10 own); warnings G13 (file total, on purpose) and S6, as the fixture README says |
| server render through Vite's SSR loader (`/tmp/gscratch-ssr/ssr-fix.mjs`, a stub window) | all 26 fixture graphs in all four views and the thumbnail render with no NaN or undefined; Figure card has `data-kind="graph"`, "Reading the graph", Pin and Open large; the large view has the graph, no zoom group, no Diagram style (a diagram keeps both); Help has the Graphs table; search finds `gx-curve` by "affected fraction"; the broken fallback reads "This graph could not be drawn (gx-broken)" |
| dash scans of every dry run | 0 hits |

## 4. Sizes

| Build | Bytes | Against |
| :- | -: | :- |
| comparc-a, before (its own app without the graph code, same content) | 20,953,043 | |
| comparc-a, after | 20,955,063 | **+2,020 bytes** for a page without graphs (limit 2,048); 19.98 MB of 22 MB |
| comparc-b, same app, committed content (the chart still TikZ) | 17,487,448 | |
| comparc-b, after (the content agent's converted chart, renderer in) | 17,510,597 | **+23,149 bytes net**; 16.70 MB of 17 MB; **315,195 bytes left** |
| the conversion alone | | the TikZ SVG out: 48,113 bytes raw, 22,143 as bundled; part14.md +1,182 bytes; about 21 KB saved |
| the renderer alone | about 44,000 | script about 34 KB, CSS about 8 KB |
| fixture | 1,636,480 | |

## 5. Served copies (sha256)

| Copy | sha256 | Serve with |
| :- | :- | :- |
| `/tmp/graphs-fixture-qa/Graphs_Fixture.html` | `80e2418a2fb578853947fc7806016ee28e4f5842129d22514372e56dc8a9eddb` | `python3 -I -m http.server 8766 --bind 127.0.0.1 --directory /tmp/graphs-fixture-qa`, open `/Graphs_Fixture.html` |
| `/tmp/comparcbnotes-graphs-qa/CompArch_Notes_L21_L43.html` | `f4811392be2c8df9e2c545c9721300410d1648aa4481d9b9324de111284f9070` | `python3 -I -m http.server 8768 --bind 127.0.0.1 --directory /tmp/comparcbnotes-graphs-qa`, open `/CompArch_Notes_L21_L43.html#l30a-block-size-miss-rate` (the converted chart) |
| `/tmp/graphs-broken-qa/index.html` (fixture README step 6, vite directly, part 1 with `gx-broken`) | `c6b6458ca0938823586d14653bac9f8e917459489ffff4f0ac378d0e413063e1` | `python3 -I -m http.server 8767 --bind 127.0.0.1 --directory /tmp/graphs-broken-qa`, open `/index.html#gx-broken-sec` |

Each of the first two equals the `build ... sha256` line of its dry run. The comparc-a dry run build (not served) had `9354a49c6dd5193fc20f1d9ecef4d9b22e9b5921e88b3a1e7a5c719e2e63ee3c`. The fixture project is `/tmp/graphs-fixture` (storage prefix `graphsfix`, its app synced from the template after the last change).

`--qa-facts`:

```text
fixture:   qa    graphs: 26 graph(s), 10 own; <gfn> gx-curve; <gdata> gx-data; <gbars> gx-bars; <gpin> gx-curve under #gx-far; Graph colours under graphsfix:graphlook (with a course, the section graph of the course preferences)
comparc-b: qa    graphs: 1 graph(s), 0 own; <gfn> none; <gdata> l30a-block-size-chart; <gbars> none; <gpin> none; Graph colours under comparcbnotes:graphlook (with a course, the section graph of the course preferences)
```

## 6. Riskiest points for the browser tester (checks from 175)

Nothing here has been seen in a browser; these are the places most likely to be wrong.

1. **Layout** (`graphs.css` was never rendered): the split card (graph column `62 1 470px`, note `38 1 280px`, so the note wraps under about 760px), the stacked card (plot at most 720px, centred), the plot height and the 12px tick text at 1440, 1280 and 390 wide, and no horizontal page scroll. The plot width comes from a ResizeObserver; an inline graph is drawn at a fallback 600px until it is measured, so watch for a jump when a far section first comes into view.
2. **The pin board**: the graph pane has no fitting rule of its own; the plot height is the stage height minus about 92px and 38px a slider (`fitMaxH` in Graph.tsx), and the stage scrolls when that is not enough. All view uses the nominal 480 by 320 size of `figureSize`. Check that nothing is clipped and that Fill height never shows for a graph.
3. **The large view**: arrows on a focused plot move the cursor (the handler stops the event, so Next and Previous do not fire); Escape clears the cursor first and closes on the second press; the stage is `max-width: 1156px` with the graph at most 1100px.
4. **Readout and `aria-valuetext`**: built to be equal, through hidden ". " separators; check `ro()` against `aria-valuetext` at several stops, and on `gx-stack` the `Total`.
5. **Links that set sliders**: the "mostly on screen" test is 60 percent of the inline card (or 30 percent of a pinned copy showing); the slider rows flash for 1.2 s (a static outline with reduced motion).
6. **Graph colours**: the swatches are tiny `.gr` elements coloured by the same CSS variables (`.gr.gr-tiny`); the Match swatch reuses `.match-swatch`. `data-look` and `data-kind` sit on every `.gr`, also the hover thumbnail (`data-view="card"`).
7. **Print and forced colours** are untested: white paper, the light set, a dash pattern per line by index (`data-k`), slider rows and buttons hidden, the `.gr-print` line shown.
8. **KaTeX inside legend buttons, slider labels and table heads** (labels with `$...$`); the readout and the summary use plain text.
9. **Selection** (Ask AI): head, readout, plot, x title, controls and foot are `user-select: none`; the caption, the note and an open table are selectable.
10. `data-draw-ms` is set only on the first draw after the plot was measured; `__graphProbe()` also returns the first draw times per view.

## 7. Notes

- Early on, the Ask AI agent copied a snapshot of the template, with my files half written, into both comparc apps; it later put them back. Before each of my copies I checked that every comparc file differed from the template only by my hunks (`diff` per file; files only I touch were compared with the committed template).
- One copy attempt failed on zsh word splitting and created two empty stray folders (`src/components/Graph.tsx src`, nested, no files) in each comparc app; I removed exactly those folders and copied again with an array.
- Scratch folders left in `/tmp`: `gscratch-project`, `gscratch-deck`, `gscratch-out`, `gscratch-ssr` (the server render harness), `gmeasure-*`, `gb-*`, `ga-t`, `graphs-deck`, `graphs-out`.

## 8. QA1 fixes

The two failures of `../qa/QA1.md` (2026-12-09). No browser was used for the fixes; the checks below are node checks and dry runs, so 177 and 178 want a browser re-run on the new copies.

### 177: tick labels overlapped (`gx-log`, Figure 6)

**Cause.** Two things together. (1) Tick labels were only ever thinned by count (`thinTicks(…, 5)` below 420px), never by width, and authored `ticks` were drawn as given at every width; nothing compared a label's width with the distance to its neighbour. (2) A log10 tick was written in full with grouping: `100 000 000 000 000` is 19 characters, about 125px at 12px, against 58px between ticks on the 496px plot. The width estimate itself was not the fault (0.58 em a character gave 250px for the last two labels, measured 238.5), it was simply never used for the ticks. Category names were thinned by the widest name against the band, so the last name could be dropped, or poke out of the box when kept.

**Fix** (`lib/graphScale.ts`, `lib/graphDraw.ts`):

- `powerLabel(v)` and `tickLabels(ticks, kind)`: on a log10 axis whose ticks are all powers of ten, every label is written 10ⁿ (Unicode superscript digits, `10⁻¹` below one) as soon as one plain label would take more than six characters; an axis never mixes the two styles. Linear and log2 labels stay plain numbers (`1 048 576`), as before. The spec names no style for this; superscripts keep the label one text run, so its `textContent` reads `10⁴`.
- `labelW(s, px)`: a width estimate on the wide side, per character (digit 0.64 em, space and point 0.3, superscript 0.45, capital, m, w, % 0.8, other letters 0.6), calibrated against QA1's measurement (the two labels: 238.5px measured, 243.8 estimated).
- `fitLabels(pos, size, gap, most)`: every k-th label from the first with k as small as fits, the last always kept (it replaces the one before it when those two would touch), else the first alone. `draw` runs it on the x labels (8px of air), the y labels (12px tall, 4px of air) and the category names (6px). Only labels are left out: every tick keeps its grid line, so "each grid line is a hundred times the last" stays true. The count limit at 390 (five, SPEC 4.2) is applied first as before.
- The left margin holds half the first x label and the right margin half the last; on a category axis the margins grow until half a band plus the margin holds half the first and the last name.
- No label is rotated (SPEC 4.1 keeps text horizontal).

Result for `gx-log`: at 580 and 496px all seven x labels show (`10²` to `10¹⁴`) and all five y labels (`10⁻¹` to `10⁷`); at 309px the x axis shows `10²`, `10⁶`, `10¹⁰`, `10¹⁴`. The plot gained about 40px of width (the y labels are narrower).

### 178: the stacked plot was 752px wide (`gx-area`, Figure 9)

**Cause.** The cap in `styles/graphs.css` was written as `max-width: 752px` on `.gr-body`, 720 plus the 2 × 16px padding of `.gr`; but `.gr-body` sits inside that padding and has none of its own, so the plot (`.gr-plot`, whose `clientWidth` the SVG is drawn to) was 752px. The rule also required `data-layout='stack'`, so it missed a split whose note had wrapped under the graph (a card of about 750 to 760px gives a plot just over 720) and a graph in a link peek (`data-view="doc"`).

**Fix.** One rule for every layout: `.fig-graph > .gr:is([data-view='inline'], [data-view='doc']) > .gr-body { max-width: 720px; margin-inline: auto; }`. The pin and the large view keep their own sizes. `PAGE_MAX_W = 720` in `graphDraw.ts` names the number for the check.

### Checks added

| File | Cases |
| :- | :- |
| `graphScale.check.ts` (46 to 64) | `powerLabel` (powers and non-powers); `tickLabels` (log10 long and short, a non-power tick, log2, linear decimals); `labelW` no smaller than QA1's 238.5px pair; `fitLabels` (all, every other, last in place of the one before, a falling y axis, `most`, first and last, first alone, none); the old `gx-log` labels at the 1280 geometry cannot all be shown |
| `graphDraw.check.ts` (96 to 439) | at plot widths 240, 280, 309, 383, 496, 580, 907 and 1100 (QA1's 1440, 1280 and 390, the pin, the large view, the extremes): no two x labels or y labels touch, every label inside the box, each axis keeps a label, five at most under 420; for `gx-log` as authored (and its thumbnail at 160 and 280), log10 1 to 10¹⁵ without ticks, log2 1 to 2³⁰ (plain numbers kept), log2 with twelve authored ticks, linear with twelve seven-digit ticks and twelve four-decimal y ticks, bars with twelve long names (first and last kept at 309), and the spec's three samples; `gx-log` at 496 shows all seven x and five y labels as powers; the 720px rule read from `graphs.css` (one `max-width` on `.gr-body`, equal to `PAGE_MAX_W`, centred, not tied to `data-layout`, inline and doc views only, no side padding on `.gr-body` or `.gr-plot`) |

Before the margin fix for category names, the new cases failed on `Unlimited` (bars at 240 to 496) and `Doubled clock` (the stall sample at 240), which is how that part was found.

### Files changed

`src/lib/graphScale.ts`, `src/lib/graphDraw.ts`, `src/lib/graphScale.check.ts`, `src/lib/graphDraw.check.ts`, `src/styles/graphs.css`, in `skill/template/web-app/` and copied byte for byte to `subjects/comparc-a/web-app/` and `subjects/comparc-b/web-app/` (each comparc file was first checked equal to the template's pre-fix copy, kept in `/tmp/gqa1-orig/`). The fixture app `/tmp/graphs-fixture/web-app` received the same five files only; its Ask AI files are left as they were. No shared file and no skill doc was edited; UI_ACCEPTANCE 177 and 178 are unchanged (the rules did not change).

### Runs

| Run | Result |
| :- | :- |
| `node src/lib/graphScale.check.ts` | 64 passed |
| `node src/lib/graphDraw.check.ts` | 439 passed |
| graphExpr, graphSpec, graphLookCore, `scripts/graph-checks.check.ts` | 66, 82, 121, 47 passed (unchanged) |
| fixture `publish.ts --dry-run --serve-copy /tmp/graphs-fixture-qa` | every check passed; 28 figures, 26 graphs (10 own); 1,637,718 bytes |
| comparc-b `publish.ts --dry-run --serve-copy /tmp/comparcbnotes-graphs-qa` | every check passed; 1 graph (0 own); 17,517,782 bytes, 16.71 MB of 17.0 MB (this build also carries the Ask AI agent's current files in that app) |
| comparc-a `publish.ts --dry-run` | every check passed; no graphs and no renderer in the page; 20,961,040 bytes |
| dash scans | 0 hits in each |

### New served copies (sha256)

| Copy | sha256 | Served |
| :- | :- | :- |
| `/tmp/graphs-fixture-qa/Graphs_Fixture.html` | `98c67596c636e528f9fb4175ee767d323f3ce9ecda1956a1bf8caa0c6e86a334` | `python3 -I -m http.server 8766 --bind 127.0.0.1 --directory /tmp/graphs-fixture-qa` (running), open `/Graphs_Fixture.html#gx-log-sec` and `#gx-area-sec` |
| `/tmp/comparcbnotes-graphs-qa/CompArch_Notes_L21_L43.html` | `ca342f100c7fa433ff8db61878fa8ed3153d73c86a454766d9f04c4d40a8230b` | `python3 -I -m http.server 8768 --bind 127.0.0.1 --directory /tmp/comparcbnotes-graphs-qa` (running), open `/CompArch_Notes_L21_L43.html#l30a-block-size-miss-rate` |
| comparc-a dry run build (not served) | `8ce0546da79e91ae8f63acf7bf2ce1bd405e72a3093159d27393c230676ea29b` | |

Each equals the `build ... sha256` line of its dry run. The broken variant (`/tmp/graphs-broken-qa`) was not rebuilt.

**For the re-run of 177 and 178.** Expect on `gx-log` labels as 10ⁿ with none touching at 1440, 1280 and 390, and on `gx-area` at 1440 a plot of 720px centred in the card. Superscript glyphs come from the UI font (`-apple-system`, SF Pro on macOS); a font without them would fall back per glyph.

## 9. QA2 fix

The one failure of `../qa/QA2.md` (2026-12-09), check 181 at 390px: Figure 1 (`gx-curve`) grew by 13.80px with the pointer off the plot, because the idle hint wrapped to two lines and the reading at P = 16 took one. No browser was used for the fix.

**Fix.** The readout is now a `.gr-readline` grid whose one cell holds three layers: the live `.gr-readout` (unchanged content, still the only `.gr-readout`, so its text equals `aria-valuetext`), and two `.gr-ghost` copies with `visibility: hidden`: the hint, and the widest reading. The cell is as tall as the tallest of the three at any width, so the line has one height idle and reading. `readoutGhost(d, st)` in `graphDraw.ts` picks the widest reading (by `labelW` plus 20px a series) over `readoutStops(d)`: the stops, or for a function every snap value (up to 2000), else every 2px of the plot, and both ends. One rule styles `.gr-readout, .gr-ghost`; the 4px 0 2px margin moved to `.gr-readline`; `user-select: none` now names `.gr-readline`; print hides `.gr-ghost`. The ghost follows the sliders and legend toggles, so only those (not a reading) can change the line's height.

**Files.** `src/lib/graphDraw.ts`, `src/lib/graphDraw.check.ts`, `src/components/Graph.tsx`, `src/styles/graphs.css` in `skill/template/web-app/`, copied byte for byte to both comparc apps and `/tmp/graphs-fixture/web-app` (each copy first checked equal to the pre-fix template, kept in `/tmp/gqa2-orig/`).

**Checks** (`graphDraw.check.ts`, 439 to 483): for the three sample graphs at 240, 309, 580 and 1100, a ghost exists and no reading is wider; P = 16 at 309 reads `Improvement factor P 16. Speedup 4.00` and is covered; the CSS (grid, one shared cell, hidden but laid out ghosts, one shared rule, margin on the readline only, print) and `Graph.tsx` (one live `.gr-readout`, then the hint ghost and the reading ghost). The first run caught that 4px sampling skipped P = 16 on the log2 axis, hence every snap value.

| Run | Result |
| :- | :- |
| `node src/lib/graphDraw.check.ts` | 483 passed (template and both comparc copies) |
| graphScale, graphExpr, graphSpec, graphLookCore, `scripts/graph-checks.check.ts` | 64, 66, 82, 121, 47 (41 in the comparc copies) passed |
| comparc-a `publish.ts --dry-run` | every check passed; no graphs; `b0718ecdd6d15b6f253cd221718802ba1f3480307fecdb30820115bcf4d50ea4`, 20,967,559 bytes |
| comparc-b `publish.ts --dry-run --serve-copy /tmp/comparcbnotes-graphs-qa` | every check passed; 1 graph; `b1045cb80ba0db12096150e57303ef1dfac36aaaa3aa2104e7c8b20a6038cf81`, 17,525,245 bytes (16.71 MB of 17.0) |
| fixture `publish.ts --dry-run --serve-copy /tmp/graphs-fixture-qa` | every check passed; 28 figures, 26 graphs (10 own); `42b58823cbffe8c4f8b4dfe12fa27af98c000a28f3e0946faec19b8f1d642127`, 1,638,656 bytes |
| dash scans | 0 hits |

Served (running, hashes checked over HTTP): the fixture on 8766 (`python3 -I -m http.server 8766 --bind 127.0.0.1 --directory /tmp/graphs-fixture-qa`, open `/Graphs_Fixture.html#gx-curve-sec`) and comparc-b on 8768. **For the re-run of 181:** at 390 the card should stay at the idle height (the two-line hint) with the pointer on and off the plot; at 1440 nothing changes (one line both ways).
