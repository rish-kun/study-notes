# Graphs: research notes

What was read and weighed for `SPEC.md`. Nothing here is binding; the spec is.

## 1. What was read

| Source | What it settled |
|---|---|
| `skill/references/CONTENT_FORMAT.md` (all) | the directive rules a `:::graph` must fit: bodies are never nested, a code fence in a body is safe, ids and prefixes, hue names, where markers may stand |
| `skill/references/EXPLANATION_SPEC.md` section 9 | the three part figure note, the "cover the pinned figure" test (the model for the data table test), the widget line rule |
| `skill/references/MECHANICAL_CHECKS.md` | rule ids in use (G is free), the read item level, the false positive column, how FP1 to FP8 are documented |
| `skill/references/WRITER_BRIEF_TEMPLATE.md`, `SKILL.md` | where a writer is told about pins and widgets; the procedure's gates; no judge step exists in the skill today |
| `skill/references/UI_ACCEPTANCE.md` | last check is 120; the extension limits (page globals are not visible, so state must be mirrored in attributes) |
| `skill/references/UI_DECISIONS.md` A.4, A.5 | how Slide colours and section pins were decided and worded |
| `web-app/src/lib/parser.ts`, `content.ts` | a figure block and `DOC.figures` are the one place every consumer reads; the page parses the part files at load |
| `components/Figure.tsx`, `PinShelf.tsx`, `FigurePeek.tsx`, `LinkLayer.tsx`, `lib/pins.ts`, `sectionPins.ts`, `pinFit.ts` | every place that assumes a figure is an image with a natural size: five call sites |
| `components/Widgets.tsx`, `widgets/`, `template/widget-packs/example`, `lib/widgetMemory*.ts`, `vite.config.js` | what a widget is, and the virtual module pattern that leaves unused packs out of the build |
| `lib/figPrefs.ts`, `figTone.ts`, `styles/figures.css` | Diagram style and the hue keeping dark palette |
| `lib/slideToneCore.ts`, `components/SlideTone.tsx`, `lib/coursePrefs.ts`, `lib/store.ts` | how a reader choice is stored per part and shared across a course |
| `styles/perf.css` | `content-visibility` units, which make a separate lazy mount for graphs unnecessary |
| `ratings/themes/SPEC.md` | seven themes with kinds, `SwatchPicker`, Match theme, checks 121 to 144, the surfaces of each theme |
| `ratings/ask-ai/SPEC.md` | what a selection may start in, how a table is quoted, checks 121 to 148 |
| the dataviz skill (form, colour formula, marks, interaction, anti patterns, validator) | the mark specs, one axis, legends and direct labels, the table twin, and the computed colour checks |

## 2. Candidates in the Comparc notes

Read to find where a graph would truly teach and where it would not. No content change is planned.

| Passage | What is there | Verdict |
|---|---|---|
| Part 1, Amdahl's Law (`#l1-amdahls-law`) | two single value examples, the limit 1 / (1 - f) argued in words, an `amdahl` widget, a bar diagram of the time split | a curve with the limit line and a slider for f is warranted (good 1) |
| Part 1, Moore's Law and uniprocessor performance (`l1-moores-law-trend`, `l1-uniprocessor-perf`) | trend charts from slides 7 to 9, drawn in TikZ | slide charts; the first fits a graph (points on a log10 y axis with a dashed doubling line), the second has five coloured growth bands and is better left a drawing |
| Part 1, CPI and the performance equation | products of three numbers, tables of instruction classes | no graph: every relation is a product read once (bad 3) |
| Part 1, SPEC ratios and the geometric mean | a table of ratios, a diagram of the mean's properties | no graph: the reader multiplies and takes a root; a bar per benchmark would be decoration |
| Part 6 and part 12, single cycle against multicycle against pipelined | three times, a TikZ bar chart of them | no graph (bad 1) |
| Part 12, the gcc instruction mix | five percentages that feed a weighted sum | no graph (bad 2) |
| Part 13, predictor accuracy charts (`l25-accuracy-2bit`, `-correlating`, `-tournament`, `-size`) | bar and line charts from the slides | slide charts; each fits a graph (two series of ten bars; a line against table size on a log2 axis) |
| Part 14, miss rate against block size (`l30a-block-size-chart`) | a pgfplots chart of 5 by 4 values and a table of them | fits a ramp graph (good 2) |
| Part 14, cache performance example (slides 31 to 34) | three machines, shares 41 and 58 percent | a share against penalty curve is warranted (good 3); the stacked bars of the mockup are the same numbers as bars |
| Part 15, miss rate against associativity (`l30b-associativity-chart`) | a pgfplots chart with eight series | over the limit of five hues or six ramp steps: stays TikZ, or two graphs of four |
| Part 15, multilevel caches | CPI with one and two cache levels, single cases | borderline: a curve of CPI against the second level's miss rate would be an own graph and would need the review |
| Parts 2 to 11, 16 to 19 (instruction encoding, arithmetic, datapaths, control, hazards, Tomasulo) | structures, traces, tables | no graphs at all. Most of the course has none, which is the expected density |

Count: in 19 parts and about 1.4 MB of text, three own graphs would pass the test and about seven slide charts could be redrawn as graphs. That is the scale the density rule (G13: one own graph per section, three per part) was set against.

## 3. Options weighed

**A new block, a widget pack, or pgfplots.** Table in SPEC 2.1. The deciding facts: a figure already has numbering, pins, section pins, the large view, the hover card and search; a widget has none of them and is code per project.

**Format of the spec.** A line grammar (`x P 1..64 log2 "Improvement factor"`) reads well for one graph and badly for the next writer, needs a parser in the page and a grammar in the docs. YAML needs a parser nobody may install. JSON costs nothing to parse, is strict about unknown fields, and the one trap (a backslash in TeX) is caught by a rule.

**Where the formula goes.** Inside the JSON as TeX it needs doubled backslashes. As an ordinary `$$` block in the directive body it is checked by the existing KaTeX check and needs no escaping. Chosen: the body.

**Where the data goes.** Inline (chosen) or `web-content/graphs/<id>.json`. See SPEC 3.9.

**What "Graph colours" should choose.** Two readings of the request: (a) the same kind of choice as Slide colours, a look per theme with Match theme as default; (b) a choice between series palettes (standard, vivid, single ink). Chosen (a): it is what the request points at, it uses the same picker in the same grid places, and it makes a separate "vivid" set unnecessary. A vivid set was also searched for and dropped: at high chroma no amber exists that still reads as amber and passes the gates on every surface (`calc/palette-final.txt`, "bold: no candidates for amber"). A single ink mode is covered by print and forced colours, which add line patterns.

**Series colours from the theme tokens.** Tried first and measured: the theme's text hues fail as marks (Light: green and red 3.7 apart under deuteranopia, grey and violet 14.1 apart for normal vision, blue under the chroma floor). Hence the search.

**One set per theme, or one per kind.** `calc/palette-search.txt` has seven independent sets; they pass but disagree with each other (a light blue in Paper, a dark blue in Light). One set per kind, constrained to hold on every surface of the kind, is ten colours to maintain and looks the same family everywhere.

**Lazy mount.** An intersection observer per graph against the existing `content-visibility` units. See SPEC 9.3.

**Remembering sliders.** Widgets do; graphs do not, because the text beside a graph describes one state.

**A judge.** The skill has no judge step, only checker gates and browser QA. A verdict file with the hash of the spec makes the second reading a gate the checker can hold, in the way `notes.json` holds the slide skips.

## 4. What was computed

| File | Result |
|---|---|
| `calc/palette-final.txt` | the light and dark series sets: worst pair 8.7 and 10.1 under simulation, 18.0 and 19.1 for normal vision, no fail and no warning from the validator on any of the seven surfaces with all pairs; the six step ramps pass the ordinal checks, eight steps do not |
| `calc/looks.txt` | grid and axis colours per look and the contrast of every series colour on every surface (lowest 3.08 and 3.07) |
| `calc/graph-core.check.mjs` | 71 assertions: grammar, refusals, scales, ticks, formats, sampling, spec structure |
| `calc/graph-render.check.mjs` | 61 assertions on the three samples at three widths |
| `calc/measure.txt` | pure draw 0.01 to 0.06 ms per graph in node; 27 to 46 SVG elements |
| `calc/build-mockup.mjs` | sizes before minifying: core 17.7 KB, drawing 12.8 KB, CSS 7.0 KB; the three specs are 824, 707 and 629 bytes |

Not done: nothing was opened in a browser, so the mockup's layout, its pointer handling and its CSS are untested by eye; only the syntax of its scripts was checked with `node --check`.
