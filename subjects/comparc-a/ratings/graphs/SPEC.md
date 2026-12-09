# Graphs in the notes: design spec

Status: design only. No app, content or skill file was changed. Everything here was read from `skill/template/web-app` (the comparc-a and comparc-b apps are the same code) and from the Comparc part files. The numbers come from the scripts in `calc/` of this folder: the palette search and its checks, a working prototype of the expression compiler, the scales and the drawing code (132 node assertions pass), and `mockup.html`, which is built from that prototype. Nothing was opened in a browser, so the mockup's layout and CSS are unrendered.

The request: "allow adding a graph module itself as well for the website and update the skill as well ... add the same features, like the colours and the themes which the slides have ... graph colour should also be there. The graph should be interactive and this should be a very well-planned feature ... Not everything requires a graph ... the agent should not just force graphs where there is not much requirement."

This is built last, after the themes work (`ratings/themes/SPEC.md`) and Ask AI (`ratings/ask-ai/SPEC.md`), in the template first. It reuses the `SwatchPicker` and `lib/themes.ts` of the themes work.

## 0. Decisions in one page

1. **A graph is a figure.** `:::graph <id>` makes the same block as `:::diagram <id>`: one numbering ("Figure 12"), the same `{{fig:id}}` and `#fig:id` references, the same `:::explain` note, the same Pin button, pin board, section pins (`{pin:id}`), large view, hover card and search entry. Only the picture differs: a live SVG drawn by the page in place of an image. It is not a widget pack: widgets are code an engineer writes per project and cannot be numbered, pinned or opened large; a graph is data a writer declares.
2. **The writer declares, the page draws.** The body of the block is the caption, an optional display formula (the rule the graph plots) and one fenced block of JSON: axes, up to five series (a function of x as a safe expression, or up to 40 data points), up to three sliders, marks, readouts. Everything lives in the part file. There is no `web-content/graphs/` folder and no generated file.
3. **Expressions are compiled by a 150 line parser into closures.** No `eval`, no `Function`. Names are the x variable, the sliders, `pi` and `e`; fourteen functions; anything else is a build error with a character position.
4. **Purposeful interaction only.** A cursor that reads every series at one x (pointer, touch or arrow keys) into a fixed readout line; sliders with the formula, the value and derived readouts beside them; series switched on and off from the legend; a data table of the same numbers; writer made presets and links from the text that set a slider. No zoom, no pan, no animation.
5. **Graph colours is a reader setting with the same picker as Theme and Slide colours**: Match theme (default) and the seven looks Light, Paper, Sepia, Dark, Dusk, Night, Contrast, in the same grid places. A look gives the graph its paper, ink, grid and axis from that theme's own tokens.
6. **Series colours keep the six hue names of the diagrams**: blue, red, green, amber, violet, grey. One set for the light looks and one for the dark looks, found by search and checked on every surface: every pair of the five hues stays apart for normal vision (18 or more) and under simulated protanopia and deuteranopia (8.7 or more), all at 3:1 or better against the surface. An ordered family (five cache sizes) takes one hue in up to six steps instead.
7. **Guardrails against forced graphs.** No target and no quota (own graphs never count toward `checks.minFigures`). Every graph carries `why` (what the reader sees that the text cannot show) and `from` (the slide whose chart it redraws, or `own`). Eighteen checker rules G1 to G18 catch broken specs, unused sliders, sliders that change nothing, three bar charts, straight lines and crowded sections. An own graph is published only with a keep verdict from a second reader, recorded with the hash of the spec it was given for.
8. **Cost.** About 25 KB in a page that has graphs (limit 30 KB); under 2 KB in a page that has none, because the renderer is left out of the build when no part file has a `:::graph`. One graph is 0.6 to 1.5 KB of text; the two pgfplots charts of part B are 48 KB and 55 KB as SVG files.
9. **Existing notes are not edited.** comparc-a and comparc-b get the same app code and no graph. Their pages show no new row and no new Help table.

## 1. What is there today

- **Figures.** `:::diagram <id>` plus `:::explain` becomes one `figure` block (`lib/parser.ts`, `resolveDirectives`). `lib/content.ts` numbers figures in document order (`DOC.figures`), loads `web-content/diagrams/<id>.svg` as text and shows each through an `<img>` with an object URL (`diagramUrl`, `diagramSize`). `components/Figure.tsx` draws the card: picture, caption bar with Pin and Open large, and the note labelled "Reading the diagram", beside the picture or under it.
- **Everything else keys off the figure list.** Manual pins store `fig:<id>` (`lib/pins.ts`, at most 8); section pins resolve `{pin:<id>}` against the same ids (`buildPinStretches`, `lib/sectionPins.ts`); the large view is `ui.lightbox = n` (`components/FigurePeek.tsx`); the hover card of a `{{fig:id}}` link shows a thumbnail (`components/LinkLayer.tsx`); search indexes "Figure N. caption" (`lib/searchIndex.ts`).
- **Charts today are TikZ.** `tex/preamble.tex` loads pgfplots, and part B has two such charts: `l30a-block-size-chart` (miss rate against block size, five cache sizes, 48 KB SVG) and `l30b-associativity-chart` (eight cache sizes, 55 KB). They are static, their colours are remapped by hue in the dark theme, and the reader cannot read a value off them except by eye.
- **Widgets** (`template/widget-packs/`, `components/Widgets.tsx`) are React components per project, placed by `:::widget`, with saved inputs (`lib/widgetMemory.ts`). comparc-a has an `amdahl` widget and comparc-b a `weighted-cpi` widget. They calculate; they do not plot.
- **Reader colour settings.** Theme and Slide colours become two `SwatchPicker` radio grids in the themes work, with `lib/themes.ts` holding the seven theme ids and their kinds. "Diagram style" (Dark or Paper) stays for diagrams in dark themes.
- **Rendering cost rule.** Each section is a `.cv` unit with `content-visibility: auto` (`styles/perf.css`), so the browser skips style, layout and paint of what is far from the window; print shows everything.
- **No charting library.** `package.json` has katex, react, react-dom and three build packages. Nothing may be installed, so the renderer is written in the app.

## 2. The model

### 2.1 Why a figure and not a widget

| Question | Figure kind (chosen) | Widget pack | pgfplots in TikZ |
|---|---|---|---|
| Who makes one | the writer, in the part file | an engineer, per project | the writer, in the tex file |
| Numbered, referenced with `{{fig:id}}` | yes, already | no | yes |
| Manual pin, `{pin:id}`, large view, hover card, search | yes, already | none of them | yes |
| Themes | live CSS variables, every look | each pack's own CSS | recoloured by hue from an image |
| Reads exact values | cursor and data table | not a plot | by eye |
| Sliders | yes | yes | no |
| Bytes per chart | about 1 KB | code | about 50 KB |
| Screen reader | summary, slider semantics, data table | per pack | the caption only |

Putting graphs in the widget system would mean a second numbering, a second pin path and no large view, for a block that the reader meets exactly as they meet a figure: a picture with a caption and a note beside a passage.

### 2.2 What a graph is, and is not

- A graph plots **numbers against numbers or against named categories**: curves of a function, data read from a slide, bars.
- A structure, a flow, a state machine, a timeline, a datapath, a table drawn as a picture: these stay TikZ diagrams.
- A calculator with steps, a trace player, a simulator: these stay widgets.
- TikZ with pgfplots stays available for the chart the module cannot draw (more than five hues, more than 40 points a series, two y scales are never drawn by either).

### 2.3 Words

| Word | Meaning |
|---|---|
| graph | a `:::graph` figure |
| spec | the JSON of one graph |
| series | one line, set of points, set of bars or area |
| parameter | a named number the reader changes with a slider |
| mark | a reference line, a highlighted point, a band or a label the writer puts on the plot |
| cursor | the x position the reader is reading, shown as a hairline |
| look | one of the seven colour sets a graph can be drawn in |
| own graph | a graph the writer thought of (`"from": "own"`), as opposed to one that redraws a chart on a slide |

## 3. Authoring format

### 3.1 The block

````md
{{fig:l1-amdahl-curve}} draws the law for one affected fraction.

:::graph l1-amdahl-curve
Overall speedup against the improvement factor $P$ of the affected part.

$$
\text{Speedup} = \frac{1}{(1 - f) + f / P}
$$

```graph
{
  "why": "The curve flattens under 1 / (1 - f) however large P gets; the two worked examples give single values and do not show that there is a ceiling or how early the curve bends.",
  "from": "own",
  "x": { "var": "P", "label": "Improvement factor $P$", "min": 1, "max": 64, "scale": "log2", "snap": 1 },
  "y": { "label": "Overall speedup", "min": 1, "max": 6 },
  "params": [
    { "name": "f", "label": "Affected fraction $f$", "min": 0.1, "max": 0.95, "step": 0.05, "value": 0.8 }
  ],
  "series": [
    { "id": "s", "label": "Speedup", "fn": "1 / ((1 - f) + f / P)" }
  ],
  "marks": [
    { "kind": "hline", "y": "1 / (1 - f)", "label": "limit", "color": "grey" },
    { "kind": "point", "series": "s", "x": 16, "label": "P = 16" }
  ],
  "readouts": [ { "label": "Limit 1 / (1 - f)", "expr": "1 / (1 - f)", "digits": 2 } ],
  "digits": 2
}
```
:::

:::explain
The improvement factor runs along the bottom, doubling at each step; the overall speedup runs up the side. Follow the curve to the right: it climbs quickly at first and then flattens under the dashed limit line. Find the speedup at $P = 16$, then move the slider for $f$ and watch the limit move.
:::
````

Rules of the block:

- **Opener**: `:::graph <id>` and at most the option `layout=split` or `layout=stack`, as for a diagram. The id follows the diagram id rules: the file's prefix (P1), `[a-z][a-z0-9-]*`, unique among all figures of the project (diagrams and graphs share one namespace). No `{#id}`: a graph is addressed as `fig:<id>`. Aliases `chart` and `plot` parse as `graph`; write `graph`.
- **Body**, in this order: the caption (one paragraph of inline Markdown, its lines joined), at most one display math block (the rule the graph plots, shown with the sliders), and exactly one code fence with the language word `graph`. Nothing else. A code fence inside a directive body is already safe in the parser.
- **`:::explain` follows directly**, as for a diagram (no marker between them, rule S5). The note is labelled "Reading the graph".
- A slide marker or a pin marker never goes on the opener or inside the body (S1, FP1, unchanged).

The parser gives the block the shape of a figure with two more fields: `{ t: 'figure', kind: 'graph', id, caption, captionText, explain, opts, graph: { src, spec, rule } }`, where `src` is the text of the fence, `spec` the parsed object (or null when it does not parse or fails the structure test of 3.2) and `rule` the TeX of the math block (or null). A diagram has no `kind`.

### 3.2 The spec

Strict JSON. Every field is listed here; any other field is an error (G2). JSON was chosen over a YAML like form or a line grammar because the page already has a JSON parser (no bytes, no second grammar for writers to learn), an unknown field is trivial to detect, and the error has a position.

**Top level**

| Field | Required | Value |
|---|---|---|
| `why` | yes | One sentence of 12 words or more: what the reader sees in the graph that the text, a table or a diagram cannot show. Never drawn, never indexed. Section 8.3 |
| `from` | yes | `"own"`, or the slide key whose chart this redraws (`"L30-27"`), which must exist |
| `x` | yes | the horizontal axis, below |
| `y` | yes | the vertical axis, below |
| `series` | yes | 1 to 5 series; 1 to 6 with `"colors": "ramp"` |
| `params` | no | up to 3 sliders |
| `marks` | no | up to 6 marks |
| `readouts` | no | up to 3 named values computed from the sliders, shown beside the formula |
| `presets` | no | up to 4 buttons that set sliders |
| `colors` | no | `"hues"` (default) or `"ramp"` (section 7.4: 2 to 6 series, all of type `line`, `step` or `area`) |
| `stack` | no | `true` stacks the bar series of each category |
| `aspect` | no | `"standard"` (3:2, default), `"wide"` (16:9), `"square"` |
| `digits` | no | decimal places of series values in the readout and the table, 0 to 6. Default: three significant figures |

**`x`**

| Field | Value |
|---|---|
| `label` | required; inline Markdown, `$...$` allowed |
| `unit` | optional, plain text, shown after the label in brackets and after values |
| `var` | the name of x inside expressions; default `x` |
| `min`, `max` | required for a numeric axis |
| `scale` | `"linear"` (default), `"log2"`, `"log10"`; a log scale needs `min` above 0 |
| `ticks` | optional list of tick values; default round values (1, 2 or 5 times a power of ten) or the powers of the base |
| `snap` | optional step the cursor and the function samples land on (`1` for a count of processors) |
| `categories` | 2 to 12 names: a category axis for bars or points; then none of `min`, `max`, `scale`, `ticks`, `snap` |

**`y`**: `label` (required), `unit`, `min` and `max` (both or neither; **both are required when the graph has parameters**, so the frame holds still while a slider moves and the reader sees the curve change, not the axis), `scale`, `ticks`. There is one y axis. A second scale is never drawn: two measures of different scale are two graphs.

**A parameter**: `name` (a letter then letters, digits or `_`, at most 12 characters, not a function or constant name), `label` (inline Markdown), `unit`, `min`, `max`, `step`, `value`. `step` divides the range into at most 200 steps and `value` lies on a step. `value` is the state the text describes.

**A series**

| Field | Value |
|---|---|
| `id` | required; `[a-z][a-z0-9-]*`, at most 24 characters, unique in the graph |
| `label` | required; inline Markdown; shown in the legend, at the line's end, in the readout and the table |
| `type` | `line` (default on a numeric axis), `points`, `area`, `step`, `bars` (default and only with `categories`, where `points` is the other choice) |
| `fn` | an expression in x and the parameters (3.3); numeric axis only |
| `data` | on a numeric axis: `[[x, y], ...]` in rising x, at most 40 pairs; on a category axis: one number or `null` per category |
| `color` | one of `blue`, `red`, `green`, `amber`, `violet`, `grey`. Default: the hues in that order, skipping none. Not with a ramp |
| `dash` | `true` draws the line dashed: a bound, an ideal, a prediction |
| `domain` | `[from, to]`: the function is drawn only there |

Exactly one of `fn` and `data`.

**A mark**

| `kind` | Fields | Draws |
|---|---|---|
| `hline` | `y` (number or expression of the parameters), `label`, `color` | a dashed horizontal line with its label and value; a line above or below the frame is named at the frame's edge as "off this scale" |
| `vline` | `x`, `label`, `color` | a dashed vertical line |
| `point` | `series`, `x`, `label` | a ring on that series at x, with the label and the computed y. The y is never typed |
| `band` | `x: [from, to]`, `label` | a faint band over an x range |
| `text` | `x`, `y`, `label` | a plain label at a place |

Mark labels are plain text (they are SVG text). Values in marks and readouts may use the parameters, never x.

**A readout**: `label`, `expr` (number or expression of the parameters), `unit`, `digits`. **A preset**: `label`, `set` (`{ "f": 0.1 }`, each value inside the parameter's range).

**Labels and TeX.** `label` fields of axes, series and parameters are inline Markdown and may hold `$...$`; they are drawn as HTML through the page's own inline renderer. Inside JSON a backslash is written twice (`"$\\alpha$"`). A single backslash before `f`, `t`, `b`, `n` or `r` is a control character in JSON and would silently drop the command (`"\frac"` becomes a form feed and "rac"), so any control character in a string is an error (G4).

### 3.3 Expressions

```
cmp   := sum (('<' | '<=' | '>' | '>=' | '==' | '!=') sum)?     gives 1 or 0
sum   := prod (('+' | '-') prod)*
prod  := unary (('*' | '/') unary)*
unary := '-' unary | power
power := atom ('^' unary)?              right associative; -x^2 is -(x^2)
atom  := number | name | name '(' cmp (',' cmp)* ')' | '(' cmp ')'
```

- **Names**: the x variable, the parameters, `pi`, `e`.
- **Functions**: `abs sqrt exp ln log2 log10 floor ceil round` (one value), `min max pow` (two), `clamp(v, lo, hi)`, `if(test, a, b)`.
- **Not in the language**: strings, member access, assignment, `**`, implicit products (`2x`), a leading `+`, logical words (use `min`, `max` or a product of comparisons).
- **Limits**: 160 characters, nesting depth 24.
- **How it runs**: a recursive descent parser builds a tree of closures once per graph; drawing calls it with a plain object of numbers. The source is never passed to `eval`, `Function`, `setTimeout` or the DOM. A name is looked up in a list made from the spec, and function names with `hasOwnProperty`, so `constructor`, `toString` and `window` are "unknown name" errors (the prototype's checks include each).
- **No value**: where a function gives no finite number (a division by zero, a root of a negative) the line breaks and the readout says "no value".

The prototype is `calc/graph-core.mjs` (`compile`); its checks use the notes' own numbers: Amdahl with f = 0.1 and P = 2 gives 20/19; f = 0.8 and P = 16 gives 4; the stall formula gives 3.376.

### 3.4 Sampling

A function series is evaluated at 161 x positions spread evenly in scale space (so a log axis gets even spacing on screen), or exactly on the snap grid when that has at most 160 positions. Function, data and bar series never mix x systems: a graph is numeric or categorical.

### 3.5 Limits, and why they are small

| Limit | Value | Reason |
|---|---|---|
| Series by hue | 5 | five hues can be told apart in every pair by every reader (7.3); a sixth cannot |
| Series in a ramp | 6 | six steps of one hue keep a visible gap between neighbours on every surface |
| Points per data series | 40 | a graph in notes is read, not mined |
| Parameters | 3 | more sliders than that is a simulator: a widget |
| Marks | 6 | a plot with more labels than that is not read |
| Spec text | 4000 characters | the part file stays readable |

A chart that needs more is two graphs, or a TikZ figure.

### 3.6 Numbering, references, links

- A graph takes the next figure number in document order, shared with diagrams. `{{fig:id}}` prints "Figure 12"; `[text](#fig:id)` links to it; both resolve across part files as today.
- **A link that sets sliders**: `[raise $f$ to 0.95](#fig:l1-amdahl-curve?f=0.95)`. After `?`, `name=value` pairs joined by `&`, each a parameter of that graph with a value in range and on a step (G5). Following it sets the values at once when the graph is mostly on screen (60 percent or more of its card) or its pinned copy is showing, and marks the slider row for 1.2 seconds; otherwise it first goes to the figure as a `#fig:` link does. It is the graph's counterpart of the widget's `#try:` link, so the prose can say "raise $f$ to 0.95 and the limit leaves the frame" and let the reader do it in one press.
- The automatic references, the registry rule and the "never rename a published id" rule are unchanged.

### 3.7 Pins

Nothing new to write. `{pin:<id>}` accepts a graph id (FP2 becomes "the id of a `:::diagram` or `:::graph` of this page"); the Pin button and Option D pin a graph as `fig:<id>`; FP3 to FP8 apply as they are. A graph with a slider is a strong case for a section pin: a worked example that reads four values off one curve keeps the curve beside it.

### 3.8 Search

The figure entry stays "Figure N. caption". For a graph its text also holds the axis labels, the series labels and the parameter labels, so "miss rate" or "block size" finds the graph. `why` is never indexed, drawn or printed.

### 3.9 Where the data lives

Inline, in the part file, always. Considered and rejected: `web-content/graphs/<id>.json`. A second file per graph separates the numbers from the sentence that reads them, gives writers one more file to keep in step (the md caption and the TikZ caption already drift, CONTENT_FORMAT 19.9), and buys nothing at 40 points a series. There is also no build output for graphs: no SVG is extracted, no index is written. `publish.ts` only checks.

### 3.10 Two more complete examples

A chart redrawn from a slide, as an ordered family (today's `l30a-block-size-chart`):

````md
:::graph l30a-block-size-chart
Miss rate against block size for five cache sizes, with values read from the chart on slide 27.

```graph
{
  "why": "Each line falls and then rises again, and the rise is steep for a small cache and absent for a large one; the table gives the 20 numbers but not that shape.",
  "from": "L30-27",
  "x": { "label": "Block size", "unit": "bytes", "min": 4, "max": 256, "scale": "log2", "ticks": [4, 16, 64, 256] },
  "y": { "label": "Miss rate", "unit": "%", "min": 0, "max": 40 },
  "colors": "ramp",
  "series": [
    { "id": "k1", "label": "1 KB", "data": [[4, 37.5], [16, 22], [64, 18.5], [256, 27]] },
    { "id": "k8", "label": "8 KB", "data": [[4, 16], [16, 10], [64, 7.5], [256, 8]] },
    { "id": "k16", "label": "16 KB", "data": [[4, 11.5], [16, 6], [64, 5], [256, 6]] },
    { "id": "k64", "label": "64 KB", "data": [[4, 5.5], [16, 3], [64, 2], [256, 2]] },
    { "id": "k256", "label": "256 KB", "data": [[4, 2.5], [16, 1], [64, 1], [256, 1]] }
  ]
}
```
:::
````

Stacked bars over categories:

````md
:::graph l30a-stall-share
Clock cycles per instruction for the three machines of slide 31, split into execution and memory stalls.

```graph
{
  "why": "The stall parts stay the same height when the base CPI halves, and double when the clock doubles, so the share of the bar that is waiting grows; the results table lists the totals but not the shares side by side.",
  "from": "own",
  "x": { "label": "Machine", "categories": ["As given", "CPI 1", "Doubled clock"] },
  "y": { "label": "Cycles per instruction", "min": 0, "max": 5 },
  "stack": true,
  "series": [
    { "id": "base", "label": "Execution", "data": [2, 1, 2], "color": "grey" },
    { "id": "ic", "label": "Instruction cache stalls", "data": [0.8, 0.8, 1.6], "color": "blue" },
    { "id": "dc", "label": "Data cache stalls", "data": [0.576, 0.576, 1.152], "color": "amber" }
  ],
  "digits": 3
}
```
:::
````

All three are in `mockup.html`.

## 4. The figure on the page

### 4.1 Anatomy

```
+---------------------------------------------------------------+----------------------------+
| Overall speedup                              [legend, if 2+]  | Reading the graph          |
| P 16   Speedup 4.00                          (readout line)   |                            |
| 6 |                                                           | The improvement factor     |
| 5 |- - - - - - - - - - - - - - - - - - - - - - limit 5        | runs along the bottom ...  |
| 4 |                      o P = 16: 4.00  ___________          |                            |
| 3 |             ______---                                     |                            |
| 2 |      __---                                                |                            |
| 1 |__--                                                       |                            |
|   +----+----+----+----+----+----+----+                        |                            |
|    1    2    4    8    16   32   64                           |                            |
|               Improvement factor P                            |                            |
|  Speedup = 1 / ((1 - f) + f / P)       Limit 1 / (1 - f) = 5.00                            |
|  Affected fraction f   [=========o====]   0.80                |                            |
|  [f = 0.1 (slide 44)] [f = 0.8 (slide 45)]        [Data table]|                            |
+---------------------------------------------------------------+----------------------------+
| Figure 12  Overall speedup against the improvement factor P ...        [Pin] [Open large]  |
+--------------------------------------------------------------------------------------------+
```

- **The y title** is a horizontal line of text above the plot, left. Never rotated.
- **The legend** is on the same line, right, and wraps under it. Present for two or more series; a single series has none, because the caption names it.
- **The readout line** sits between the legend and the plot, with its height reserved, so nothing moves when it fills. It is above the plot so a finger does not cover it.
- **The plot** is one SVG, drawn at one SVG unit per CSS pixel of its box (measured with the existing `useWidth`), so tick text is always 12px and lines 2px. Height is the width over the aspect, at least 200px and at most 420px inline.
- **The x title** is centred under the plot.
- **The controls** come under a hairline: the formula (the block's `$$` rule through KaTeX) with the readouts on its line, one row per slider (label, native range input, value), then presets and Reset on the left and Data table on the right. A graph with no formula and no slider has no controls block, only the Data table button.
- **The caption bar** is the figure's own: number, caption, Pin, Open large.

### 4.2 Layout in the figure card

- With a note: **split** (graph left, note right) from 760px of card width up, the graph column 62 percent; **stack** below that and with `layout=stack`. The graph has no natural size, so the "1.5 px per pt" rule of diagrams does not apply; `figureLayout` returns `split` for a graph with a note unless the option says `stack`.
- Stacked, the plot is at most 720px wide and centred; a single curve is not stretched across a 980px card.
- On a phone the plot takes the width, ticks thin to four per axis, end labels are dropped (the legend carries the names) and the controls keep their rows.

### 4.3 Marks, the way they are drawn

| Thing | Rule |
|---|---|
| Line | 2px, round joins and caps |
| Data point | a marker of 8px with a 2px ring in the surface colour; the shape differs per series (circle, square, diamond, triangle) |
| Bar | at most 24px thick, 4px rounded at the data end and square at the baseline; 2px of surface between neighbours and between stacked parts |
| Area | the series colour at 12 percent, under its line |
| Grid | solid hairlines one step off the surface, horizontal only; vertical too on a log x axis |
| Axis | one hairline at the baseline; no box around the plot |
| Reference line (a mark, or `dash`) | dashed: a limit or a prediction is the one thing that is rightly dashed |
| Ticks | round numbers, tabular figures, muted ink; whole numbers without decimals |
| Direct labels | the series name at the right end of each line, for 2 to 4 line series, only when the ends are 14px or more apart; otherwise the legend alone |
| Text | always the ink or the muted ink, never the series colour; a coloured key beside it carries identity |
| Numbers on points | none, except a `point` mark; the cursor and the table give every value |

### 4.4 DOM contract

```html
<div class="fig-group" data-fig="l1-amdahl-curve" data-kind="graph" data-layout="split">
  <figure class="fig" id="fig-l1-amdahl-curve">
    <div class="fig-paper fig-graph">
      <div class="gr" data-graph="l1-amdahl-curve" data-view="inline" data-look="paper" data-kind="light"
           data-params="f=0.8" data-cursor="">
        <div class="gr-head">
          <span class="gr-ytitle">Overall speedup</span>
          <div class="gr-legend" role="group" aria-label="Series of Figure 12">
            <button type="button" class="gr-leg" data-s="k1" aria-pressed="true">...</button>
          </div>
        </div>
        <div class="gr-readout" aria-hidden="true">...</div>
        <div class="gr-plot" tabindex="0" role="slider" aria-label="Read values on Figure 12"
             aria-valuemin="1" aria-valuemax="64" aria-valuenow="16" aria-valuetext="P 16. Speedup 4.00"
             aria-describedby="gr-sum-l1-amdahl-curve-inline">
          <svg class="g-svg" aria-hidden="true" focusable="false">...</svg>
        </div>
        <div class="gr-xtitle">Improvement factor P</div>
        <div class="gr-controls">
          <div class="gr-rule">...</div><div class="gr-outs">...</div>
          <div class="gr-param"><label for="...">...</label><input type="range" data-p="f" ...><output>0.80</output></div>
          <div class="gr-row"><button class="gr-btn" data-preset="0">...</button><button class="gr-btn gr-reset">Reset to f = 0.8</button></div>
        </div>
        <p class="sr-only" id="gr-sum-l1-amdahl-curve-inline">Line graph. Horizontal axis: ...</p>
        <p class="gr-print">f = 0.8</p>
        <div class="gr-foot"><button type="button" class="gr-btn gr-tbl" aria-expanded="false">Data table</button></div>
        <div class="gr-tablewrap" hidden><table class="gr-table">...</table></div>
      </div>
    </div>
    <figcaption>...</figcaption>
  </figure>
  <div class="explain" role="note" aria-label="Reading the graph, Figure 12">
    <p class="explain-label">Reading the graph</p>...
  </div>
</div>
```

`data-view` is `inline`, `pin`, `peek` or `card`. `data-params`, `data-cursor`, `data-look` and `data-kind` mirror the state for the browser checks, because the tester's evaluator sees the DOM but not the page's globals. `window.__graphProbe()` returns the same for every graph, with draw times.

## 5. Interaction

Every interaction answers a question a student has while reading: what is the value there, what happens when this number changes, which line is which, and can I have the numbers.

### 5.1 The cursor and the readout

- **Pointer.** Moving over the plot sets the cursor to the nearest position: on a function with `snap`, the nearest snap value; on a function without, the x under the pointer; on data and bars, the nearest data position or category. A hairline shows it (a faint column on bars), with a ringed dot on every visible series. The pointer never has to be on a line.
- **The readout line** then shows x and every visible series at that x: "P 16 | Speedup 4.00". The value is the strong part, in the ink; the name is muted; a short stroke of the series colour keys each. At rest it shows one muted hint: "Move over the graph, or focus it and press the arrow keys, to read values".
- **Touch.** A tap or a horizontal drag sets the cursor; it stays until the next tap elsewhere. `touch-action: pan-y` keeps vertical page scrolling.
- **Leaving.** The cursor clears when a mouse leaves the plot, unless the plot has keyboard focus.
- **Why not a floating tooltip.** It covers the curve it describes, behaves differently under a finger, and needs a second design for the keyboard. One fixed line serves all three.

### 5.2 Sliders, formula, readouts

- A native `<input type="range">` per parameter, with its label and its value in an `<output>`, formatted to the step's decimals. Its `aria-valuetext` is "Affected fraction f 0.80".
- While it moves, the curve, the marks and the readouts follow on the same frame (one draw per animation frame). The axes do not move, because a graph with parameters fixes its y range.
- **The formula** of the block is shown beside the sliders, and the **readouts** on its line give the computed values the lesson is about ("Limit 1 / (1 - f) = 5.00"). A highlighted point shows its own computed y on the plot.
- **Reset** appears when any value differs from the authored one, labelled with the values it returns to ("Reset to f = 0.8"), because the surrounding text describes those values.
- **Presets** are plain buttons in that row ("f = 0.1 (slide 44)").
- **Not remembered across reloads.** A widget keeps its inputs; a graph does not. A reader who comes back should see the figure the text describes. Within a visit the values are held per graph id, so the inline copy, the pinned copy and the large view always agree.

### 5.3 Series on and off

Each legend entry is a button with `aria-pressed`. Pressing hides or shows that series; the last visible one cannot be hidden. Colours follow the series, never the place among the visible ones, so nothing is repainted. Hidden series leave the readout and stay in the data table. Within a visit the choice is held per graph id like the sliders.

### 5.4 The data table

"Data table" under the graph opens a real table in place: one row per cursor position (data positions or categories; for a function, the tick values plus the x of each point mark, at most 40 rows), one column per series, at the current slider values, with a caption that states them. It is the non visual twin of the picture and the reader's way to copy numbers. It is also the writer's test: if the table teaches the same as the graph, the graph should not exist (8.1).

### 5.5 What is deliberately not there

| Left out | Why |
|---|---|
| Wheel or pinch zoom, pan, a brush | The writer chooses the range that shows the lesson; zoom fights page scrolling; the large view gives size. To revisit only if a real graph needs two ranges, and then as two named views, not free zoom |
| A switch between linear and log | One scale is the right one for a given lesson; the writer picks it |
| Animated transitions | A curve that follows the slider directly is clearer than one that eases after it |
| Tooltips on hover of single points | the cursor reads every series at once |
| Editing data, adding series | that is a widget |
| Remembered slider positions | 5.2 |

### 5.6 Keyboard

Tab order inside a graph: legend buttons, the plot, sliders, presets and Reset, Data table. Every action above has a key.

| Focus on | Keys | Does |
|---|---|---|
| the plot | Left, Right | move the cursor one position (one snap step, one data position, one category, or one hundredth of the width) |
| | Shift with Left or Right, Page Up, Page Down | ten positions |
| | Home, End | first and last position |
| | Escape | clear the cursor |
| a slider | the browser's own: arrows, Page Up and Down, Home, End | |
| a legend button | Enter, Space | hide or show the series |
| Data table, presets, Reset | Enter, Space | |

Up and Down are left alone on the plot, so the page still scrolls. No new global shortcut: Option D already pins the figure on the reading line, graph or diagram.

### 5.7 Screen readers

- The plot is `role="slider"` named "Read values on Figure 12", with `aria-valuetext` equal to the readout ("P 16. Speedup 4.00") and described by a hidden sentence made from the spec: "Line graph. Horizontal axis: Improvement factor P, 1 to 64, logarithmic. Vertical axis: Overall speedup, 1 to 6. One series: Speedup. Adjustable: Affected fraction f, now 0.8."
- The SVG is `aria-hidden`; its content is reachable through the slider semantics and the table.
- No live region: a slider announces its own new value; the readout line is `aria-hidden` because the plot's value text says the same.
- The caption and the note are in the reading order as for any figure.

### 5.8 Motion

There is none to reduce: curves follow the slider, the cursor follows the pointer, nothing eases. The one timed effect is the mark on a slider row after a link set it: a background that fades over 1.2 seconds, and under `prefers-reduced-motion` a static outline for the same time.

## 6. Where graphs appear

| Place | Behaviour |
|---|---|
| Notes | the figure of section 4 |
| Pin board (manual pin) | the plot fitted to the pane, with the readout line and compact slider rows under it; presets and the table button are left out; the pane scrolls as the Explanation does when it is short. "Fill height" is not offered (a graph always fits). Explanation, Open large, Go to source and Unpin as for a diagram |
| Section pin (`{pin:id}`) | the same pane with Keep and Hide; the hand over thresholds measure the inline card, as today |
| Large view | the graph at up to 1100px wide beside or above its note, fully interactive; the zoom group and the Diagram style control are hidden (a graph is redrawn at the size, and has its own colour setting); previous and next step through all figures |
| Hover card of a `{{fig:}}` link | a static thumbnail drawn by the same code at 280px: axes, grid and series, no text smaller than 11px (tick labels thinned to the ends), no controls |
| Practice | a question body cannot hold a directive, so no graph is drawn there; a `{{fig:id}}` link in a question opens the large view over Practice as it does for a diagram |
| Revise | collects boxes and recaps, never figures: nothing |
| Slides window | never shows figures: nothing. The reader's Graph colours choice is not sent to it |
| Search | 3.8 |
| Ask AI | the caption, the note and an open data table are quoted like any text; the plot, legend, readout and controls are `user-select: none`, so a selection never starts or ends in them. The path line ends with "Figure N" |
| Print | 7.7 |

Slider values and hidden series are shared between the inline copy, the pane and the large view. The cursor and the open table belong to each view.

## 7. Graph colours

### 7.1 The reader's setting

One block in the Aa panel, "Graph colours", after Slide colours and before Diagram style, shown only on a page with at least one graph. It is the `SwatchPicker` of the themes work: a radio group in a grid of four by two, in the same places as the Theme grid.

```
Graph colours                      Match theme (Paper)
[Match ] [Light] [Paper] [Sepia   ]
[Dark  ] [Dusk ] [Night] [Contrast]
```

| Choice | Label | Title |
|---|---|---|
| `match` | Match (name "Match theme") | Match theme: graphs in the colours of the theme |
| `light` | Light | Light: white paper |
| `paper` | Paper | Paper: cream paper |
| `sepia` | Sepia | Sepia: tan paper |
| `dark` | Dark | Dark: charcoal, light ink |
| `dusk` | Dusk | Dusk: warm dark |
| `night` | Night | Night: near black, softer ink |
| `contrast` | Contrast | Contrast: black, white ink |

- **Match theme is the default** and resolves to the theme on screen (`themeOnScreen` of `lib/themes.ts`), live, also under System. The value line reads "Match theme (Paper)".
- Any other choice draws every graph in that look in every theme: a reader in Dark can keep graphs on white paper, a reader in Light can have dark graphs.
- **A swatch** is a tiny plot in that look: its paper, an axis in its axis colour, a blue and an amber curve of its kind. The Match swatch shows "Aa" on the page colour beside the tiny plot of the look it resolves to, as the Match slide swatch does.
- **Storage**: `<prefix>:graphlook`, and with a course the section `graph` of the course preferences (field `look`), so it is shared across the parts like the slide colours. An unknown stored value reads as `match`.
- **No key.** Option T and Option Shift T are taken by the theme and the slides, and a graph look is not something to flip while reading.
- **Diagram style does not apply to graphs.** That row decides how TikZ images are recoloured in dark themes; a graph is drawn in its look directly. A reader who wants light graphs on a dark page picks Light or Paper here.
- If the themes work ends with fewer themes (its open question on Contrast), the list of looks follows `THEME_IDS` and the look's CSS block is dropped; nothing else changes.

### 7.2 Colour roles

| Role | Variable | Used by |
|---|---|---|
| Surface | `--g-surface` | the graph's paper, the ring around markers, gaps between bars |
| Ink | `--g-ink` | values, end labels, the cursor line, focus outlines |
| Muted ink | `--g-muted` | tick text, axis titles, names in the readout, mark labels |
| Grid | `--g-grid` | grid hairlines, the rules of the controls and the table |
| Axis | `--g-axis` | the baseline, button outlines |
| Series | `--g-blue`, `--g-red`, `--g-green`, `--g-amber`, `--g-violet` | lines, markers, bars, areas, keys |
| Reference | `--g-grey` | reference lines and a series the writer marks grey (a baseline, the part that is not the point) |
| Ramp | `--g-r0` to `--g-r5` | the steps of an ordered family, faintest first |

The neutrals of each look are that theme's own tokens, so a graph on Match is made of the page's colours (`calc/looks.txt`):

| Look | Surface | Ink | Muted | Grid | Axis | Ink on surface | Muted on surface |
|---|---|---|---|---|---|---|---|
| Light | `#fffefb` | `#1d1c1a` | `#5d5a53` | `#e6e5e2` | `#a09f9d` | 16.9 | 6.8 |
| Paper | `#fbf6e8` | `#3a2e21` | `#6b5c48` | `#e6e0d2` | `#aaa294` | 12.2 | 6.0 |
| Sepia | `#f3ead4` | `#2e2316` | `#594a36` | `#ddd4bf` | `#a09684` | 12.8 | 7.1 |
| Dark | `#1c1f23` | `#e9e6e0` | `#a5a199` | `#333538` | `#727372` | 13.3 | 6.4 |
| Dusk | `#26211c` | `#dcd2c2` | `#a69a88` | `#3a342e` | `#726b62` | 10.7 | 5.8 |
| Night | `#131416` | `#d8d5ce` | `#918d85` | `#29292a` | `#666563` | 12.6 | 5.6 |
| Contrast | `#000000` | `#ffffff` | `#cfcfcf` | `#383838` | `#999999` | 21.0 | 13.5 |

Surfaces are the figure paper of the light themes and the card surface of the dark ones, the same values the themes work uses for diagrams (its 5.4). Grid is the surface mixed 11 percent toward the ink (22 in Contrast), axis 42 percent (60 in Contrast). When the look differs from the page theme, the graph paints its own surface inside the figure card; the caption bar stays in the page's colours, like a slide of another colour in its card.

### 7.3 The series colours

The theme's own text hues (`--accent`, `--warn`, `--ok`, `--amber`, `--violet`) cannot be the series colours: they were chosen as text at one depth, and as marks they fail (in Light, green and red are 3.7 apart under deuteranopia, and blue is under the chroma floor). So the series set was searched for (`calc/palette-final.mjs`): for each kind, five colours inside the hue window of each name, inside the lightness band for marks, with chroma 0.125 to 0.15, at 3:1 or more against **every** surface of the kind, maximising the smallest distance over **all ten pairs**, for normal vision and under protanopia and deuteranopia (Machado 2009 at full severity, distances in OKLab times 100, the method and validator of the dataviz skill).

| Name | Light, Paper, Sepia | Dark, Dusk, Night, Contrast |
|---|---|---|
| blue | `#00538f` | `#129fe7` |
| red | `#91220f` | `#bc484f` |
| green | `#0c794f` | `#1db77a` |
| amber | `#ae7c02` | `#cc8d02` |
| violet | `#8e66c9` | `#8158ba` |
| grey (reference) | `#878581` | `#6f6d69` |

| Check | Light kind | Dark kind | Gate |
|---|---|---|---|
| Worst pair, colour blind simulation (all 10 pairs) | 8.7 | 10.1 | 8 or more |
| Worst pair, normal vision (all 10 pairs) | 18.0 | 19.1 | 15 or more |
| Lowest contrast against a surface | 3.08 (amber on Sepia) | 3.07 (violet on Dusk) | 3 or more |
| Validator, all pairs, on every surface of the kind | no fail, no warning | no fail, no warning | |

All pairs, not only neighbours, because any two lines of a graph can cross. The colours differ in lightness as well as hue (in the light kind blue and red sit at 0.43, green at 0.51, violet at 0.59, amber at 0.62), which is what keeps red, green and amber apart for a reader who cannot tell their hues.

Identity never rests on colour alone: every series has a text label in the legend and (for two to four lines) at its end, data points have a different marker shape per series, the readout and the table name every series in words, and print adds a line pattern per series (7.7).

### 7.4 An ordered family takes a ramp

When the series are steps of one ordered quantity (cache sizes 1 KB to 256 KB, affected fractions 0.5 to 0.95), `"colors": "ramp"` draws them in one hue, from faint for the first series to strong for the last, so the reader sees the order in the colour. The writer lists the series from smallest to largest.

| Step | Light kind | Dark kind |
|---|---|---|
| `r0` (first, faintest) | `#59aaf8` | `#0465af` |
| `r1` | `#3e8fdc` | `#2c7fca` |
| `r2` | `#2075c0` | `#4999e7` |
| `r3` | `#015ca0` | `#69b4ff` |
| `r4` | `#01457a` | `#a0cefe` |
| `r5` (last, strongest) | `#012f56` | `#d1e7ff` |

Six steps pass the ordinal checks on every surface (lightness monotone, 0.084 between neighbours, the faint end 2:1 or more); eight do not (0.060 between neighbours), which is where the limit of six comes from. With n series the steps used are spread over the six (five series take `r0 r1 r3 r4 r5`). End labels are the main identity channel here, and the checker requires them to fit: a ramp graph is a line graph of 2 to 6 series.

### 7.5 Hue names in the text

- The writer names a series colour with the same six words the TikZ figures use, and a caption or note may name a hue only with those words. In every look a blue series is blue and an amber one amber; they differ between looks in depth, not in name. This is the rule the dark diagram palette already follows ("every hue keeps its name").
- **A note names a series by its label first.** "The 1 KB line falls to its lowest point at 64 bytes" is complete; "the 8 KB line, in violet" may add the hue. A hue alone ("the amber line") is not enough: on paper the hue may be grey, and the label is on the graph in every case.
- A hue word in a graph's caption or note that none of its series or marks has is flagged (G14). In a ramp graph the only hue is blue, and the note speaks of "a stronger line", never of lighter or darker (the existing warning on those two words stays, since which end is lighter flips between light and dark looks).
- A project keeps a hue's meaning fixed (CONTENT_FORMAT section 16: green for safe, red for wrong, blue for the item in focus). Graph series follow the same meanings where one applies; otherwise they take the default order.

### 7.6 CSS

`styles/graphs.css`, imported by the graph component so it leaves the build with it:

```css
.gr[data-look='light'] { --g-surface: #fffefb; --g-ink: #1d1c1a; --g-muted: #5d5a53; --g-grid: #e6e5e2; --g-axis: #a09f9d; }
/* ... one line per look, values of 7.2 ... */
.gr[data-kind='light'] { --g-blue: #00538f; --g-red: #91220f; --g-green: #0c794f; --g-amber: #ae7c02; --g-violet: #8e66c9; --g-grey: #878581;
  --g-r0: #59aaf8; --g-r1: #3e8fdc; --g-r2: #2075c0; --g-r3: #015ca0; --g-r4: #01457a; --g-r5: #012f56; }
.gr[data-kind='dark'] { /* the dark column of 7.3 and 7.4 */ }
.g-c-blue { --c: var(--g-blue); } /* ... one per name and per ramp step ... */
.g-line { fill: none; stroke: var(--c); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
```

The component writes `data-look` (the resolved look) and `data-kind` on each graph root from the store, so there is no page level attribute and no inline script in `index.html`: a graph is drawn by script in any case, and it is drawn in its look from its first frame. The full set of rules is in `mockup.html`.

### 7.7 Print and forced colours

- **Print** is always white paper: surface `#fff`, ink `#111`, the light series set, whatever the look on screen. Each line series gets a dash pattern by its index (solid, `7 4`, `2 3`, `9 3 2 3`, `5 2`, `1 3`), so a greyscale print still tells lines apart; an authored dashed series keeps its own dash. Sliders, buttons and the table button are hidden; one line states the slider values ("f = 0.8"); an open data table prints. The graph prints in the state on screen. The pin board and the large view do not print, as today.
- **Forced colours** (Windows contrast themes): surface `Canvas`, ink and series `CanvasText`, grid `GrayText`, with the same line patterns and the marker shapes.

## 8. Guardrails against forced graphs

### 8.1 The test

A graph is warranted when all four hold. This list is the writer's test, the reviewer's rubric and the text for the standard.

1. **A relationship over a range.** It shows how one quantity changes as another runs through a range (five or more positions that matter), or how a few series compare across the same positions. Not a few separate numbers.
2. **A shape the text uses.** There is a feature of the shape the passage names and reasons from: a ceiling, a minimum, a crossover, a knee, a gap that widens, a line that stays flat while another climbs.
3. **Nothing simpler shows it.** A sentence, a table of the same numbers or a diagram would lose that feature. Test: open the graph's own data table and cover the plot. If the passage teaches the same, the graph goes.
4. **The reader is sent to it.** The sentence before it says what it is for, and the note gives one value to find or one slider to move and what to watch.

For a slider, a fifth: **the parameter's effect is the lesson.** The text discusses what changes when it changes. A slider added because the formula has a letter in it is decoration.

Not warranted, each with what to write instead:

| Case | Write |
|---|---|
| one number, or one number per case | a sentence, or a worked step |
| two or three values compared | a sentence or a two row table |
| numbers that feed a calculation (an instruction mix, a weight list) | a table in **Given** |
| a straight line or a constant | the proportion in words, or the formula |
| a structure, a flow, a sequence in time, a state machine | a TikZ diagram |
| a calculation the reader should try with other inputs | a widget |
| "the section has no picture yet" | nothing |

A chart that the lecturer's slide shows is a different case: it is source content and must be covered. It is redrawn as a graph (`"from": "<slide key>"`) when it fits the limits of 3.5, with the values read from the slide and the caption saying so; otherwise as a TikZ figure, as today.

### 8.2 Three good and three bad, from the Comparc notes

No graph is being added to these notes. The examples show what the rules would say.

**Good 1. Amdahl's ceiling** (part 1, `#l1-amdahls-law`, slides 43 to 45). The section works two single cases (f = 0.10, P = 2 gives 1.053; f = 0.80 needs P = 16 for 4.0) and then states that 5.0 can never be reached. The widget line already says "watch the overall speedup flatten near 1.11". The curve of speedup against P with the limit line and a slider for f is that flattening as a picture: a relationship over a range, a ceiling the text reasons from, and a parameter whose effect is the lesson. It is the first example of 3.1.

**Good 2. Miss rate against block size** (part 14, `#l30a-larger-blocks`, slide 27; today the pgfplots figure `l30a-block-size-chart`). The slide itself is a chart, so it must be covered. The note asks the reader to "find the block size where the 8 KB line is lowest": with the cursor at 64 bytes the readout says 7.5 for 8 KB and the other four values with it. Five ordered cache sizes are a ramp. It is the second example of 3.10, in 707 bytes against a 48 KB image.

**Good 3. How much time the stalls take** (part 14, `#l30a-performance-example`, slides 31 to 34). The example ends with two shares, 41 percent at CPI 2 and 58 percent at CPI 1, and the slide's sentence "the lower the CPI, the more pronounced the impact of stall cycles". A graph of the stall share against the miss penalty, `s * p / (base + s * p)` with `s = 0.0344`, one line for base CPI 2 and one for base CPI 1, with points at 40 cycles (0.41 and 0.58) and at 80 cycles on the CPI 2 line (0.58), shows two things the three worked parts do not put side by side: the share climbs with the penalty and flattens, and doubling the clock does to the CPI 2 machine exactly what halving the CPI does (both land on 0.58).

**Bad 1. Three bars for three numbers** (part 12, `#l21b-pipelined-cpi`; today the TikZ figure `l21b-perf-comparison-chart`). 8.00, 8.04 and 2.365 ns. There is no range and no shape; the table directly above the figure holds the three values and both ratios, and the sentence says "over 3.38 times faster". As a graph it would trip G11 (three data values). A sentence and the table are the whole lesson.

**Bad 2. The gcc instruction mix as bars** (part 12, `#l21b-perf-baselines`). 23, 13, 19, 2 and 43 percent. The reader does not compare these; they multiply each by a cycle count and add. They belong in **Given** as a list or a table, which is where they are. G11 again (five values), and the rubric's first question fails.

**Bad 3. CPU time against CPI** (part 1, `#l1-cpi-performance-equation-mips`). With the instruction count and the clock fixed, CPU time is a straight line through the origin. The formula and the words "proportional to" say all of it; a slider for the instruction count would only tilt the line. G12 (a straight line) and G10 would both speak, and nothing in the shape is used by the text.

Also not graphs, for the other reason: the pipeline diagrams, the datapaths and the predictor state machines are structures and stay TikZ; the eight series associativity chart of slide 50 (`l30b-associativity-chart`) is a real chart but over the limit of 3.5, so it stays a TikZ figure or becomes two graphs of four.

### 8.3 The justification fields

- **`why`** is written before the series are. One sentence, 12 words or more, that names what the reader sees: "The curve flattens under 1 / (1 - f) however large P gets; the two worked examples give single values and do not show that there is a ceiling". It is checked for presence, length and stock phrases (G7), and listed for the reviewer. A `why` that could be pasted under any graph ("helps to understand the trend") is the sign of a forced graph.
- **`from`** separates a chart the slide shows from one the writer chose. Only own graphs are counted by the density rule (G13) and need a verdict (G18).
- **In the hand-in** the writer lists every graph with its `from` and `why`, and every chart on their slides that they did not make a graph, with the reason.

### 8.4 Checker rules

New file `scripts/graph-checks.ts` (pure: the text of the part files, the slide index and the config in, findings out), called by `check-content.ts` and by `explain-checks.ts` for one file. Dormant while no part file has a `:::graph`. Messages print as `web-content/<file>:<line>: <message> (Gn)`; the summary line gains `N graph(s) (M own)`.

| Id | Level | Rule | Catches |
|---|---|---|---|
| G1 | error | The block: `:::graph <id>` with at most `layout=`; no `{#id}`; the id has the file's prefix and is no other figure's; the body is a caption paragraph, at most one `$$` block and exactly one `graph` fence, nothing else; the fence is JSON of at most 4000 characters | a block the page would draw as "could not be drawn" |
| G2 | error | A field the spec does not define, at any level | a misspelt field silently ignored ("colour", "lable") |
| G3 | error | A missing, malformed or contradictory field: the lists of 3.2 (types, ranges, `min` below `max`, a log scale from 0, a value off its step, `fn` and `data` together, bars without categories, a `y` range missing on a graph with parameters, a mark that names no series) | |
| G4 | error | An expression that does not compile, with the character position; a control character in any string (a single backslash before a TeX command) | a typo in a formula; `"\frac"` |
| G5 | error | References: `from` is neither `own` nor a slide of `index.json`; a `#fig:<id>?name=value` link whose figure is not a graph, whose name is not its parameter, or whose value is out of range or off a step | a link that sets nothing |
| G6 | error | Over a limit of 3.5 | a data dump; a rainbow |
| G7 | error | `why` missing, under 12 words, or holding a stock phrase: "visual aid", "to visualise", "to visualize", "for better understanding", "for a better understanding", "to make it clear", "to make it clearer", "to make it interesting", "for completeness", "to break up the text", "as an illustration", "to illustrate the concept" | a graph nobody decided on |
| G8 | error | A parameter that no series, mark or readout uses | a slider wired to nothing |
| G9 | error | Values at the authored state: a function series with no finite value at more than 5 percent of its positions, or wholly outside the y range; a data point outside either range; a `point` or `vline` mark outside the x range | an empty frame; a clipped chart |
| G10 | warn | A slider with no visible effect: from its `min` to its `max`, with the others at their values, no series and no mark moves by 2 percent of the y range anywhere | a slider added because it was possible |
| G11 | warn | Few values: no `fn` series and six data values or fewer in the whole graph | the three bar chart |
| G12 | warn | A straight line: one `fn` series, no parameters, both scales linear, within half a percent of the y range of the line through its ends. Or a constant | a proportion drawn as a picture |
| G13 | warn | Density: more than one own graph in a `##` section, or more than `checks.maxOwnGraphs` (default 3) own graphs in a part file | graphs as a habit |
| G14 | warn | The note: a graph with parameters whose `:::explain` names none of them (no label, no symbol); a hue word in the caption or note that no series or mark of the graph has; in a ramp graph any hue word but blue | a note that says nothing to try; "the red line" on a graph without one |
| G15 | read | A data graph of which 80 percent or more of the y values stand in one Markdown table of the same `##` section, with the table's line | a graph that repeats a table. Read item, never a failure: a slide's chart is often rightly beside the table of values read from it. The writer says in the hand-in which of the two carries the lesson |
| G16 | read | A `why` that names no feature of a shape. Word list: flatten, level, ceiling, limit, floor, peak, minimum, maximum, lowest, highest, dip, rise, fall, climb, steep, knee, bend, cross, gap, widen, narrow, faster than, slower than, share, grows, shrinks, linear, doubles, halves, saturate | a justification that describes the topic, not the picture |
| G17 | warn | A graph with a slide in `from` whose block is not mapped to that slide by its slide marker | a redrawn chart placed away from its slide |
| G18 | error with `--strict`, else warn | An own graph without a current keep verdict in `web-content/graphs.json` (8.5) | an own graph nobody else looked at |

Existing rules that now also cover graphs, with no new id: a figure without `:::explain` (error); F1, F2, F4 on the note; F3 and D1 on `{{fig:id}}`; S5 (a marker between the graph and its note); FP1 to FP8; the warning on white, black, darker and lighter in a note; P1 on the id. `checks.minFigures` and `exactFigures` count diagrams and graphs that redraw a slide, **never own graphs**, so no target can be met by adding one.

False positive notes. G10 can fire on a slider whose effect is only visible on a readout (the limit value): moving a mark counts, a readout alone does not, on purpose. G11 fires on a legitimate slide chart with six values; the writer answers it in the hand-in. G12 does not fire when the straight line is one of several series (a linear cost against a curved one is a real comparison).

### 8.5 The graph review

The mechanical rules cannot tell a pointless graph that is well formed. A second reader can, cheaply, because every graph states its own reason.

- `node web-app/scripts/graph-checks.ts --review` writes `<ratings>/graphs/REVIEW.md`: for each graph its id, part and section heading, `from`, `why`, kind, series, parameters, the number of values, the G10 to G17 findings, the paragraph before it and its note, and the first twelve rows of its data table.
- A reviewer who did not write the part (the planning model of the project, or the orchestrator) answers the five questions of 8.1 for every own graph and gives one verdict: `keep`, or what it should be instead (`sentence`, `table`, `diagram`, `widget`, `remove`), with one line of reason. For a graph that redraws a slide the reviewer checks only its values against the slide image.
- The orchestrator records the verdicts in `web-content/graphs.json` (orchestrator owned, like `notes.json`): `{ "l1-amdahl-curve": { "verdict": "keep", "sha": "3f9a1c20b7d4", "note": "the ceiling is the section's point" } }`. `sha` is the first 12 hex digits of the SHA-256 of the fence text, printed in `REVIEW.md`. G18 holds while a graph has no entry, a verdict other than `keep`, or a `sha` that no longer matches: editing a graph asks for a second look.
- A verdict other than `keep` goes back to the writer's thread in the reviewer's words. The writer replaces the graph or answers with a better `why`; the review runs again.

This is step 6 of the skill's procedure (Checks), before the browser.

### 8.6 What browser QA adds

The tester does not judge teaching. Two things it does see: for every graph of the project, the value its note asks the reader to find can be read with the cursor, and every slider moves something on the plot (acceptance check 204). A graph that fails either is reported with its id.

## 9. Rendering pipeline and performance

### 9.1 Build time

| Step | Where | What |
|---|---|---|
| Parse | `lib/parser.ts` at page load, and in the checker | the `graph` directive becomes a figure block; the fence is `JSON.parse`d inside try and catch |
| Structure | `lib/graphSpec.ts` `validateSpec`, shared by page and checker | fields, types, limits, expressions compile (G2, G3, G4, G6, G8) |
| Document rules | `scripts/graph-checks.ts` | G1, G5, G7, G9 to G18, with sampling at the authored state and at the slider ends |
| Decide what ships | `vite.config.js` | scans the listed part files for a `graph` directive and builds the virtual module of 9.4 |
| Refuse a broken build | `scripts/publish.ts` | with graphs in the parts, the built file must contain the renderer's marker string; the new check files run |

Nothing is precomputed into the page. A function series costs 161 evaluations of a closure tree, about 2 microseconds for the Amdahl rule in node (`calc/measure.txt`), and compiling it about 1 microsecond; shipping sampled points would cost more bytes than the function costs time, and a slider needs the function in the page anyway.

### 9.2 Run time

- **Drawing** is a pure function from (spec, slider values, hidden series, width) to a list of primitives (`lib/graphDraw.ts`), which `components/Graph.tsx` maps to SVG elements. The prototype draws the three sample graphs as 27 to 46 SVG elements each (a line is one path whatever its number of points); the legend, readout and controls add about 30 HTML elements.
- **First draw of a graph**: the prototype's pure draw takes 0.01 to 0.06 ms per graph in node; building the elements through React is the larger part. Budget for the checks: 2 ms median on the fixture, read from `__graphProbe()`.
- **A slider step**: one draw per animation frame of that graph and of its pinned copy if shown. Budget 4 ms; no task over 50 ms while dragging.
- **The cursor**: pointer moves are coalesced to one update per frame, and only the cursor layer (the hairline, the dots, the readout line) changes; the series paths are memoised on (values, hidden, width).
- **Width**: one `ResizeObserver` per mounted graph (`useWidth`, already in `widgets/ui.tsx`), redraw only when the rounded width changes.

### 9.3 Off screen graphs

Graphs are mounted with their section like every other block, and the section's `.cv` unit (`content-visibility: auto`) already keeps the browser from styling, laying out or painting them while they are far from the window. There is **no separate lazy mount**: an intersection observer per graph would add a print path, a jump landing path and a search path for a saving of about half a millisecond per graph at load. A page with 30 graphs adds about 2500 elements to a page of about 212,000, and by the budget above at most 60 ms of script at load, spread over the units as they mount.

The card's size is known before the draw (the width of its column and the aspect), so a graph never changes the height of its unit after mount, and the jump and reading position rules are untouched.

The gate that would reverse this decision: on the 12 graph part of the fixture, the sum of first draws over 25 ms, or a long task at load that the same page without graphs does not have (check 203). The fallback is then to mount the SVG when the graph's unit is first drawn, and to mount all of them on `beforeprint`.

Pinned copies, the large view and hover thumbnails are mounted only when shown.

### 9.4 A page without graphs pays nothing

`vite.config.js` gains `virtual:notes-graphs`, in the way it already makes `virtual:notes-widget-packs`. When a listed part file has a `graph` directive, the module re-exports the real `Graph`, `GraphThumb`, `GraphColoursRow` and `GraphHelpRows`; otherwise it exports stubs that draw nothing. `Figure.tsx`, `PinShelf.tsx`, `FigurePeek.tsx`, `LinkLayer.tsx`, `Chrome.tsx` and `Help.tsx` import from the virtual module only, so the renderer, the expression compiler, the look store and `graphs.css` are in the build only when a graph is. The Aa row and the Help table also test `HAS_GRAPHS` from `lib/content.ts`. The comparc builds therefore gain only the parser branch, the figure kind and the stubs.

### 9.5 Bytes

The prototype without comments and indentation, before any minifier (`calc/build-mockup.mjs` prints these): core 17.7 KB (about half of it is the structure test with its long messages, which the page needs only in a short form), drawing 12.8 KB, graph CSS 7.0 KB. A minifier that renames locals roughly halves script.

| Part | In a page with graphs (built) |
|---|---|
| Expression compiler | 2.5 KB |
| Spec guard for the page (structure only, short messages) | 2.0 KB |
| Scales, ticks, formats, sampling | 2.5 KB |
| Drawing and the component (cursor, sliders, legend, table, summary) | 9.5 KB |
| State per graph, look store, picker items and swatches | 2.5 KB |
| `graphs.css` (seven looks, two series sets, the rules) | 5.0 KB |
| Parser, content, figure, pin, peek, card, search, link changes | 1.5 KB |
| **Total** | **about 25 KB** (limit for this change: 30 KB) |
| **In a page without graphs** | **under 2 KB** (limit: 2 KB) |

Part B: 16.62 MB today, about 16.63 MB after the themes work and 16.64 MB after Ask AI, then at most 2 KB more: unchanged at two decimals, under its 17 MB limit. A graph in content costs its JSON, 0.6 to 1.5 KB.

## 10. Files and what changes

New, all in `skill/template/web-app` (then copied unchanged to each project's `web-app`):

| File | What |
|---|---|
| `src/lib/graphExpr.ts`, `graphExpr.check.ts` | the expression compiler of 3.3 |
| `src/lib/graphSpec.ts`, `graphSpec.check.ts` | the spec's types and `validateSpec` (structure rules, shared with the checker) |
| `src/lib/graphScale.ts`, `graphScale.check.ts` | scales, ticks, number formats, sampling, snapping, paths |
| `src/lib/graphDraw.ts`, `graphDraw.check.ts` | (spec, state, width) to primitives, the legend items, the table rows, the summary sentence |
| `src/lib/graphState.ts` | slider values and hidden series per graph id, for this visit; `setGraphParams` for links; `__graphProbe` |
| `src/lib/graphLookCore.ts`, `graphLookCore.check.ts` | the choice (`match` or a theme id), `resolveLook`, the stored value's test |
| `src/lib/graphLook.ts` | the store, `<prefix>:graphlook`, the course section `graph` |
| `src/components/Graph.tsx` | `Graph` (views `inline`, `pin`, `peek`), `GraphThumb`, `GraphColoursRow`, `GraphHelpRows` |
| `src/styles/graphs.css` | section 7.6 and the layout of section 4 |
| `src/graphs.d.ts` | types of `virtual:notes-graphs` |
| `scripts/graph-checks.ts`, `graph-checks.check.ts` | rules G1 to G18 and `--review` |
| `scripts/fixtures/graphs/` | the fixture of section 12.2 |

Changed:

| File | Change |
|---|---|
| `vite.config.js` | the `virtual:notes-graphs` plugin (9.4) |
| `src/lib/parser.ts` | `graph` in `resolveDirectives` (with `chart`, `plot` as aliases), the two fields on the figure block, graph labels in `plainBlocks` |
| `src/lib/content.ts` | `FigureInfo.graph`, `HAS_GRAPHS`, `figureReady(id)` (an SVG or a valid spec) used by pins and by `buildPinStretches`, `figureSize(id)` (the nominal 480 by 320 for a graph) |
| `src/lib/pins.ts`, `sectionPins.ts`, `pinFit.ts` | `available` and sizes through the two functions above; nothing else |
| `src/lib/linkNav.ts`, `components/Render.tsx` (Xref) | `#fig:<id>?name=value` |
| `src/lib/searchIndex.ts` | labels of a graph in its figure entry |
| `src/components/Figure.tsx` | the picture is `<Graph>` for a graph; the note label; `figureLayout` for a graph |
| `src/components/PinShelf.tsx` | `PinPicture` draws `<Graph view="pin">`; no Fill height for a graph |
| `src/components/FigurePeek.tsx` | the stage draws `<Graph view="peek">`; zoom and Diagram style hidden for a graph |
| `src/components/LinkLayer.tsx` | the hover card thumbnail |
| `src/components/Chrome.tsx` | the Graph colours block |
| `src/components/Help.tsx` | a "Graphs" table (the rows of 5.6), only with graphs |
| `src/styles/figures.css` | `.fig-graph` (the paper takes `--g-surface`), the print rules |
| `scripts/check-content.ts` | calls `graph-checks.ts`; `graph` in the directive lists; the figure count rule of 8.4; the summary |
| `scripts/explain-checks.ts`, `slide-audit.ts`, `pin-markers.ts` | `graph` wherever `diagram` is named (the F rules, the S5 pair, FP1 and FP2) |
| `scripts/publish.ts` | runs the new check files; the marker test; `--qa-facts` prints the graph line (12.3) |
| `scripts/project-checks.ts`, `projects/types.ts` | `checks.maxOwnGraphs` |

Not changed: `slideLink.ts` and the slides window, Practice, Revise, `store.ts` (the look has its own small store, like the diagram style), `index.html`.

## 11. Skill documents

Each is edited in the same task as the template code. The wording of the standard and the brief is given in full because it is the guardrail.

### 11.1 `references/EXPLANATION_SPEC.md`, section 9 "Figures and widgets", a new part after "Keeping a figure beside the text"

> **Graphs** (`:::graph`, `CONTENT_FORMAT.md` section 7.10). A graph plots numbers: a curve of a rule, values read from a chart, bars. The reader can read any value off it, move a slider and switch a line off. Draw one only when all of these hold.
>
> 1. It shows how one quantity changes as another runs through a range, or how a few series compare across the same positions. A few separate numbers are not a range.
> 2. The shape has a feature that your text names and reasons from: a ceiling, a lowest point, a crossover, a bend, a gap that widens.
> 3. Nothing simpler shows that feature. Open the graph's own data table and cover the plot: if the passage teaches the same, write the table or the sentence and drop the graph.
> 4. The sentence before it says what it is for, and its note gives one value to find or one slider to move and what to watch.
>
> A slider needs one more reason: the effect of that number is the lesson, and your text says what changes when it changes.
>
> Do not draw a graph for one number, for two or three values (write the sentence or a small table), for numbers that feed a calculation (they go in **Given**), for a straight line (say the proportion), for a structure or a sequence (that is a diagram), or because a section has no picture. No part needs a graph, and none counts toward the figures of a part.
>
> A chart on a slide is source content and is covered. Redraw it as a graph with `"from"` naming the slide, the values read from the slide, and a caption that says so. When it has more lines or points than a graph allows, draw it in TikZ.
>
> Write the `why` field first: one sentence saying what the reader sees in the graph that your text cannot show. If the sentence would fit under any graph, you do not have a reason yet.
>
> The figure note of a graph has the same three parts. It names each line by its label ("the 1 KB line"), and may add the hue after it. Its thing to find is a value the reader can check with the cursor, and for a graph with a slider, one move to make and what to watch ("raise $f$ to 0.95 and watch the limit leave the frame"). The numbers on a graph are computed by the page from your rule; recompute every value your text reads off it, as for any number.

Section 12 (the final pass) gains one line in step 1: "For every graph: its `why`, and the data table test."

### 11.2 `references/WRITER_BRIEF_TEMPLATE.md`

Section 5, a new bullet after the pin bullet:

> - Graphs: none is required and there is no target. Draw one only where spec section 9 says a graph is warranted, in the format of CONTENT_FORMAT section 7.10. Charts on your slides that must be covered: <<slide keys with a one line description each, or "none in your range">>; redraw each as a graph unless it is over the limits, then in TikZ. Answer every G10 to G17 finding in your report.

Section 8, after the targets table: "Graphs of your own are not diagrams and do not count toward these numbers."

Section 10, validation: `node web-app/scripts/explain-checks.ts web-content/partN.md --claims` already runs the graph rules for the file; add the line `node web-app/scripts/graph-checks.ts web-content/partN.md --table <id>   # the data table the page will show: check every value your text reads off the graph`.

Section 11, a new item after Diagrams: "**Graphs**: each id with its `from` and its `why`; for your own graphs, what a table would lose. Then every chart on your slides that you did not draw as a graph, with the reason."

Section 4 rule 6 (files never edited) gains `web-content/graphs.json`.

### 11.3 `references/CONTENT_FORMAT.md`

- Ground truth table: `scripts/graph-checks.ts`, `src/lib/graphSpec.ts`, `src/lib/graphExpr.ts`.
- Section 1: `web-content/graphs.json` (orchestrator; the review verdicts).
- Section 3: "Every picture is a TikZ diagram or a graph."
- Section 6.1: the `#fig:<id>?name=value` row.
- Section 7.1: aliases `chart`, `plot`. Section 7.2: the `:::graph` row.
- **New section 7.10 `:::graph`**: sections 3.1 to 3.6 of this spec, with the three examples.
- Section 7.5 last bullets and section 8.8: "a `:::diagram` or `:::graph`".
- Section 16, under the hue table: the same six names are the `color` values of a graph; section 7.5 of this spec as two sentences.
- Section 17: the graph id row; the link row.
- Section 18: rules G1 to G18 by reference; the figure count rule.

### 11.4 `references/MECHANICAL_CHECKS.md`

A new group "Graphs" after "Pin markers": the table of 8.4 with its false positive notes, the fixture file `scripts/fixtures/graphs/bad-graphs.md`, and the sentence that own graphs never count toward `minFigures`.

### 11.5 `references/UI_DECISIONS.md`

A new section "Graphs" under A, with the next free number (A.8 if the themes work and Ask AI took A.6 and A.7): the rules of sections 4 to 7 and 9.3 of this spec as numbered decisions, with the known limits of section 14.

### 11.6 `references/UI_ACCEPTANCE.md`

The checks of 12.3, the graph line of `--qa-facts`, and the fixture in "Before the checks".

### 11.7 `SKILL.md`

- Step 3 (brief): "List the charts on the slides for brief section 5 (a chart is a slide whose content is axes and plotted values). Graphs have no target."
- Step 6 (checks): "Graphs: `node web-app/scripts/graph-checks.ts --review`, have a reader who did not write the part give each own graph a verdict (`references/EXPLANATION_SPEC.md` section 9), and record the keeps in `web-content/graphs.json`. **Gate:** no G18."
- Step 8: "`--qa-facts` also prints the graph facts; a project without graphs runs checks 173 to 206 on the graph fixture."
- Who does what: graphs are content (the writers); the renderer is app work.

### 11.8 `template/README.md`

The regression test list gains the six check files; a short "Graphs" section points at the fixture.

## 12. Checks

### 12.1 Node check files (run by `publish.ts`, each alone with `node <file>`)

| File | Covers | Starting cases |
|---|---|---|
| `src/lib/graphExpr.check.ts` | grammar, precedence, every function, every refusal with its position, the length and depth limits, prototype names | the 30 expression cases of `calc/graph-core.check.mjs` |
| `src/lib/graphSpec.check.ts` | one passing spec per series type; one failing spec per line of G2, G3, G4, G6, G8 | the 14 spec cases there |
| `src/lib/graphScale.check.ts` | linear and log scales both ways, round ticks, thinned log ticks, formats (three significant figures, fixed digits, grouping, no negative zero), snap, sampling, gaps, step paths | the 27 cases there |
| `src/lib/graphDraw.check.ts` | the three sample graphs at 320, 616 and 980 wide: no NaN or undefined in any primitive; stack tops 3.376, 2.376, 4.752; the Amdahl point 4 and limit 5; a hidden series keeps the others' colours; the off scale label; the summary sentence; table rows | `calc/graph-render.check.mjs` (61 assertions) |
| `src/lib/graphLookCore.check.ts` | `resolveLook` for every theme and System; unknown stored values | |
| `scripts/graph-checks.check.ts` | every rule G1 to G18 on `fixtures/graphs/bad-graphs.md` (one case that fires and one neighbour that must not, per rule); the fixture's good part gives zero errors; `--review` output for one graph; the `sha` of a fence | |

### 12.2 The fixture: `scripts/fixtures/graphs/`

Built like the section pin fixture: a scratch project in `/tmp`, storage prefix `graphsfix`, served from `/tmp/graphs-qa` on its own port (8766), decks made with `pdflatex` from the section pin fixture's `deck.tex`. Nothing is installed. The explanation checks run as warnings there (`checks.explain: 'warn'`), since the filler is not written to the standard.

| File | What |
|---|---|
| `README.md` | the build commands, the facts for the tester |
| `part1.md` (lecture L1, prefix `gx-`) | one graph per kind and interaction, each under its own `##` with numbered filler so a tester can name the block on the reading line. `gx-curve`, `gx-data` and `gx-stack` are the three samples of `calc/samples.mjs` with their Comparc numbers, so the checks can name exact values |
| `part2.md` (lecture L2, prefix `gy-`) | twelve small graphs in a row (cost), a graph pinned from part 1 across parts, a graph as the last block of the page |
| `part1.tex` | two TikZ diagrams (`gx-tikz`, `gx-tikz2`), so pin boards hold both kinds |
| `graphs.json` | keep verdicts for the own graphs |
| `bad-graphs.md` | the checker's cases, never built |

Graphs of `part1.md`:

| Id | Exercises |
|---|---|
| `gx-curve` | one function line, `log2` x with `snap`, one slider, an `hline` with an expression, a `point` mark, the formula, one readout, two presets, `digits` |
| `gx-family` | five function lines as a ramp, end labels, a `domain` |
| `gx-data` | five data lines from a "slide" (`from: "L1-3"`), `ticks`, a unit on both axes, the cursor on data positions |
| `gx-hues` | five hue series with markers of four shapes, one `dash`, one grey; the legend toggles |
| `gx-bars` | grouped bars over four categories, two series, a `null` |
| `gx-stack` | stacked bars, three series |
| `gx-area` | one area and one line over it, a `band` and a `text` mark, `aspect: "wide"` |
| `gx-step` | a step series on a snap grid, `aspect: "square"`, a `vline` |
| `gx-points` | a scatter of twelve points with a function line through it |
| `gx-two` | two sliders, three readouts, a link in the prose that sets both (`#fig:gx-two?a=2&b=0.5`), a graph whose `hline` leaves the frame at one slider end |
| `gx-pin` | a `##` section with `{pin:gx-curve}` (a far pin), then a section whose own graph is pinned by its heading |
| `gx-break` | a function with a gap (`1 / (x - 2)`), to see the line break and "no value" |
| `gx-broken` | present only in a second build variant: a fence that is not JSON, to see the fallback text |

### 12.3 Browser acceptance checks

Numbered after the template's last check when this is built. With the themes checks (24) and the Ask AI checks (28) in first, as planned, these are **173 to 206**; on today's template they would be 121 to 154. Keep the order and shift the numbers if the count before them differs.

`publish.ts --qa-facts` prints one line `qa    graphs:` with the count and, when the project has them, `<gfn>` (a function graph with a slider), `<gdata>` (a data graph with two or more series), `<gbars>` (a bar graph), `<gpin>` (a graph kept by a `{pin:}` stretch), or `none (checks 173 to 206 run on the graph fixture, or are not applicable)`. On the fixture: `<gfn>` gx-curve, `<gdata>` gx-data, `<gbars>` gx-stack, `<gpin>` gx-curve under `#gx-far`.

Helpers: `g = (id, view = 'inline') => document.querySelector('.gr[data-graph="' + id + '"][data-view="' + view + '"]')`; `ro = (id) => g(id).querySelector('.gr-readout').textContent.replace(/\s+/g, ' ').trim()`. Clear `<prefix>:graphlook` and, with a course, the `graph` section of the course preferences before each group. Extension limits known from earlier rounds apply: a plain key may not reach the page, reduced motion and the print preview cannot be set, page globals are not visible to the evaluator (the `data-` attributes of 4.4 are there for this).

**A page without graphs**

173. **Nothing added.** On a build with no `:::graph` (the project itself when it has none, else an earlier project on this template version): no element matches `.gr`; the Aa panel has no "Graph colours" block; the Help sheet has no "Graphs" table; `publish.ts` reported the file at most 2 KB above the build before this change.

**The figure**

174. **A graph is a figure.** `<gfn>`: the card is `.fig-group[data-kind="graph"]` with a caption bar reading "Figure N" where N continues the page's figure numbers across diagrams and graphs; a `{{fig:}}` link to it in the text reads the same N; the note's label is "Reading the graph"; the caption bar has Pin and Open large.
175. **Drawn to its box.** At 1440, 1280 and 390 wide: the SVG's `width` attribute equals the `clientWidth` of `.gr-plot` within 1; no tick label overlaps its neighbour or is cut at the card's edge; tick text computes to 12px; at 390 each axis has at most five tick labels and no end labels are drawn. `document.documentElement.scrollWidth <= innerWidth`.
176. **Layout.** At 1440 with a note: graph left and note right, the graph column between 58 and 66 percent of the card. With `layout=stack` (fixture `gx-area`), and at 700 wide: note under the graph, and the plot at most 720px wide and centred.
177. **Every kind.** On the fixture, by eye and by count: `gx-curve` one line; `gx-family` five lines in one hue from faint to strong, each named at its right end; `gx-hues` five lines in five hues with different marker shapes; `gx-bars` bars at most 24px wide with a rounded top and square foot and a 2px gap; `gx-stack` three parts per bar with 2px gaps and tops at 3.376, 2.376 and 4.752 by the cursor; `gx-area` a faint fill under its line; `gx-step` a staircase; `gx-points` twelve markers and a line; `gx-break` a line in two pieces.
178. **Marks.** `gx-curve`: a dashed horizontal line labelled "limit 5" at the authored values, and a ringed point labelled with its computed value (4.00). `gx-area`: a faint band with its label and a plain text label. `gx-two` with its first slider at its maximum: no reference line in the frame and a label at the frame's top edge that ends "off this scale".

**Reading values**

179. **Pointer.** Move the pointer across `<gfn>`'s plot: a vertical hairline follows, one ringed dot sits on each visible line, `data-cursor` holds an x on the snap grid, and `ro()` reads the x label, that x and each series' value. For `gx-curve` at 16: "4.00". Move off the plot: the hairline goes and the readout shows the hint sentence. The card's height is the same before, during and after (within 1px).
180. **Data positions.** `<gdata>`: the cursor rests only on data x values (four of them on the fixture); between two it snaps to the nearer; the readout lists all five series in legend order.
181. **Bars.** `<gbars>`: the pointer over a category shades its column and the readout names the category and each part.
182. **Keys on the plot.** Tab to the plot of `<gfn>`: a focus outline shows; Right moves the cursor one step and `ro()` changes; Shift Right moves ten; Home and End go to the ends; Escape clears; Up and Down scroll the page and do not move the cursor. `aria-valuetext` equals `ro()` at each stop. (A key that does not reach the page through the extension is reported as an extension limit; dispatch a synthetic `keydown` on the plot where the evaluator allows.)
183. **Touch.** With touch emulation, or on a phone when one is at hand: a tap sets the cursor and it stays; a vertical drag starting on the plot scrolls the page. Otherwise "not checked".
184. **No value.** `gx-break` at x = 2: the readout says "no value" for that series and the table cell says the same.

**Sliders**

185. **A slider redraws.** `<gfn>`: drag the slider (or focus it and press Right five times): the `<output>` beside it follows with the step's decimals, `data-params` follows, the line's `d` attribute changes, the limit line and its label move, the readout on the formula line changes, and the y axis tick labels do not change.
186. **Reset and presets.** After a change a button "Reset to f = 0.8" (the authored values) is shown; pressing it restores `data-params`, hides itself and leaves focus on the slider. A preset button sets its values in one press.
187. **A link sets sliders.** Fixture `gx-two`: with the graph on screen, follow the link in the prose: `data-params` is `a=2&b=0.5`, the page did not scroll, and the slider rows carry a mark for about a second. Scroll the graph away and follow it again: the page goes to the figure and the values are set.
188. **Not kept.** Change a slider and hide a series, reload: the authored values are back and every series shows. No stored value under `<prefix>:` holds a slider value or a hidden series (a pinned graph is still `fig:<id>` in `<prefix>:pins`, nothing more).
189. **One state, several views.** Change the slider of `<gfn>`, pin the figure, open it large: the pane (`data-view="pin"`) and the large view (`data-view="peek"`) have the same `data-params`; changing it in the pane changes the inline copy.

**Series and table**

190. **Legend.** `<gdata>`: each legend entry is a button with `aria-pressed="true"`; pressing one removes that line and its end label, sets `aria-pressed="false"`, leaves every other line's stroke colour unchanged, and keeps focus on the button. With one line left, pressing its button changes nothing. A graph with one series has no legend.
191. **Data table.** Press "Data table": a `<table>` appears under the graph with a caption naming the y label (and the slider values on `<gfn>`), one column per series, a row header per position, and the values the cursor shows at those positions. `aria-expanded` is true. After moving a slider with the table open its numbers follow. Press again: it closes.

**Graph colours**

192. **The picker.** Aa panel, after Slide colours: a radio group named "Graph colours" with eight radios in two rows of four: Match (accessible name "Match theme"), Light, Paper, Sepia, Dark, Dusk, Night, Contrast. From cleared storage Match is checked and the text right of the label reads "Match theme (<theme on screen>)". The keys of check 122 work. Each swatch draws a small plot; the Match swatch shows "Aa" beside one.
193. **Match theme.** With Match, walk the seven themes: `g(id).dataset.look` is the theme's id and `dataset.kind` its kind; `getComputedStyle(g(id)).backgroundColor` is the look's surface (`#fffefb`, `#fbf6e8`, `#f3ead4`, `#1c1f23`, `#26211c`, `#131416`, `#000000`); the first line's `stroke` is `#00538f` in the three light themes and `#129fe7` in the four dark ones. With System it follows the system setting.
194. **Every look in every theme.** In Light and in Night choose each of the seven looks: every graph on the page, the pinned copy and the large view take that look whatever the theme; the caption bar and the note stay in the page's colours. The value text names the look.
195. **Contrast by measurement.** In each look read the computed surface, the tick text colour and the five series colours of `gx-hues` and compute the WCAG ratios with `cr` of check 124: tick text against the surface 5.5 or more; each series 3.0 or more.
196. **Kept and shared.** Choose Dusk, reload: Dusk is checked and the first graph drawn is already in it (no frame in another look). `<prefix>:graphlook` holds `dusk`; with a course the `graph` section of the course preferences does too and another part with graphs opens in Dusk. A stored `banana` reads as Match.
197. **By eye, each look.** In Light, Sepia, Dark and Contrast on `gx-hues` and `gx-family`: the five hues are clearly five; the six ramp steps (on `gx-family` five) read in order; grid lines are quiet; nothing glows or vanishes. Report the look and the pair for anything that is hard to tell apart.

**Pins, large view, links, search**

198. **Manual pin.** Pin `<gfn>` and a TikZ figure: the board has two tabs; the graph's pane draws the plot at the pane's width with its sliders; no "Fill height" on the graph's pane; Explanation shows its note; the cursor works in the pane; `<prefix>:pins` holds `fig:<id>`; after a reload the pin is back. Unpin and Undo work as for a diagram.
199. **Section pin.** In `<gpin>`: the section pane shows the graph with the tag "For this passage"; the hand over at 60 and 85 percent of the inline card behaves as check 105; Keep makes it a reader's pin; Hide hides it for the passage.
200. **Large view.** Open large on `<gfn>`: the graph is drawn larger (its SVG width at least 1.4 times the inline one at 1440), the note is beside it, the slider and cursor work, there is no zoom group and no Diagram style control; Next goes to the next figure, graph or diagram; Escape returns focus to the Open large button and the reading position is within 2px.
201. **Hover card and search.** Hover a `{{fig:}}` link to a graph: the card shows a small static plot in the current look and the caption, with no controls. Search for a word that is only in an axis label of `<gdata>`: the figure is listed in Figures and choosing it lands on the card.
202. **Ask AI.** Select words of a graph's note: the Ask button appears and the path ends with "Figure N". Drag across the plot, the legend and a slider: no selection starts and no button appears. With the data table open, select two of its rows: the prompt holds them as table rows.

**Cost, print, the whole project**

203. **Cost.** On the fixture: `__graphProbe()` (or the `data-draw-ms` attribute of each `.gr`) gives a median first draw of 2 ms or less and a sum of 25 ms or less for part 2's twelve graphs. With a Long Tasks observer, drag a slider end to end for three seconds and sweep the pointer across a plot: no task over 50 ms. Scroll the whole page once: no long task that the same page lacks in a build with the graphs removed (extension limit when no observer is available).
204. **Every graph of the project** (on a project with graphs). For each graph: the value its note asks the reader to find can be read with the cursor or the table and equals the text's value; each slider, moved to both ends, changes the plot; the graph's legend names match the names the note uses. List any graph that fails, by id.
205. **Print and reduced motion.** Print preview in a dark look: white paper, dark ink, each line of `gx-hues` in a different dash pattern, no sliders or buttons, a line with the slider values under the plot, an open data table printed (extension limit when the preview cannot be inspected: check with `matchMedia('print')` emulation where available). With reduced motion the mark on a slider row after a link is a static outline (extension limit: not settable).
206. **Names and a broken graph.** In the accessibility tree: the plot is a slider named "Read values on Figure N" with a description that starts with the kind of graph; each slider is named by its label; legend buttons are named by their series; the group is "Graph colours". On the variant build with `gx-broken`: its card reads "This graph could not be drawn (gx-broken)", the rest of the page works, and the console has one warning that names it.

Existing checks that gain a line: 36 to 47 (pins: run once with a graph among the pins), 49 and 115 (themes walked: a graph on Match follows each), 54 and 96 (print), 78 and 139 (the Aa panel with one more block still fits at 1280 by 720).

## 13. Work breakdown

One engineer, in `skill/template/web-app`, after the themes and Ask AI ports are in the template. Each step ends with `node` on the named check files and a build of the fixture.

1. **Pure core.** `graphExpr.ts`, `graphSpec.ts`, `graphScale.ts` with their check files, ported from `calc/graph-core.mjs` to TypeScript. Nothing imports them yet. Gate: the three check files pass.
2. **Drawing.** `graphDraw.ts` and its check, from `calc/graph-render.mjs` (primitives in place of strings). Gate: the check passes on the three samples.
3. **Parser and content.** The `graph` directive, the figure fields, `HAS_GRAPHS`, `figureReady`, `figureSize`. Gate: the existing `test-pin-markers.ts`, `pin-markers.check.ts` and `explain-checks.check.ts` still pass; a part with one graph parses to a figure with the right number.
4. **The checker.** `graph-checks.ts`, `bad-graphs.md`, the wiring into `check-content.ts`, `explain-checks.ts`, `slide-audit.ts`, `pin-markers.ts`, the figure count rule, `graphs.json` and `--review`. Gate: `graph-checks.check.ts` passes; the fixture's good parts give zero errors.
5. **The virtual module and the component.** `vite.config.js`, `Graph.tsx` (view `inline`), `graphs.css`, `graphState.ts`, the change in `Figure.tsx`. From here a graph shows in the notes. Gate: the fixture builds; a build of a project without graphs differs in size by under 2 KB.
6. **Looks.** `graphLookCore.ts`, `graphLook.ts`, `GraphColoursRow` on `SwatchPicker`, the block in `Chrome.tsx`.
7. **Other views.** `PinShelf.tsx`, `pins.ts`, `sectionPins.ts`, `FigurePeek.tsx`, the hover thumbnail, search labels.
8. **Links, Help, print.** `#fig:<id>?...`, the Help table, the print and forced colours rules.
9. **Publish.** The new check files and the marker test in `publish.ts`, `--qa-facts`, `checks.maxOwnGraphs`.
10. **Fixture and browser acceptance** (a Codex agent through Helium, as the acceptance file says): checks 173 to 206 on the fixture, and a regression pass of the pin, theme and print checks named in 12.3.
11. **The projects.** Copy the changed and new app files to `subjects/comparc-a/web-app` and `subjects/comparc-b/web-app` unchanged (no content edit). Run all checks, build both, confirm each is at most 2 KB larger and part B is under 17 MB, and run check 173 on each.
12. **Skill documents** (section 11), in the same task as the template code, then the skill's own commit, push and release as `SKILL.md` requires.

Steps 1 to 4 need no browser and can be reviewed from their node checks. Steps 5 to 9 need the browser.

## 14. Risks, limits, and what is not in this version

| Risk | How it is held |
|---|---|
| Writers add graphs because they can | no target, own graphs outside the figure count, `why` and `from`, G7 and G10 to G16, the review with its hash (G18), the data table test in the standard |
| A wrong number on a graph | the page computes every plotted and marked value from the writer's rule; `--table <id>` prints the table for the writer's own recomputation; check 204 compares the note's value with the readout |
| An expression does something it should not | a closed grammar compiled to closures, names from a fixed list, no `eval`; the refusal cases are in the check file |
| JSON with TeX loses a command silently | control characters in strings are an error (G4) |
| Five colours are not enough for a chart on a slide | a ramp of six for an ordered family; otherwise two graphs or TikZ. The limit is the price of every pair staying distinct |
| The amber of the light kind is at 3.08 on Sepia, the violet of the dark kind at 3.07 on Dusk | they pass the gate with little room; if a theme's surface changes in the themes work, `calc/palette-final.mjs` is rerun with the new surfaces |
| A look other than the theme looks like a patch on the page | the graph paints only its own paper inside the figure card, as a slide of another colour does; Match is the default |
| Many graphs slow the page | 9.3, with its measured gate and fallback |
| The Aa panel grows again | one more block of about 110px, shown only with graphs; the panel already scrolls inside itself after the themes work (its check 139) |
| The mockup's CSS has never been rendered | step 5 starts from it; the browser checks 175 to 178 are the first real look |

Known limits accepted for the first release: no zoom; one y axis; linear, log2 and log10 scales only; no error bars, no histograms from raw data, no pies; mark labels are plain text (no TeX on the plot itself); the pointer cursor on a function without `snap` reads the x under the pointer, not a round value; a graph's slider state is lost on reload by design.

Not in this version: graphs inside questions or solutions (bodies hold no directive; a question links to a figure); exporting a graph as an image; a reader made graph; converting the existing pgfplots charts of comparc-b.

## 15. Open questions for the user

1. **Charts on slides become graphs by default.** For future courses the standard says: a chart the lecturer shows is redrawn as a `:::graph` when it fits, and only otherwise in TikZ. The alternative is to leave slide charts in TikZ and keep graphs for the writer's own curves. The first gives readouts, a data table, theme colours and about 50 KB less per chart, and is what this spec assumes.
2. **The two pgfplots charts already in part B** (`l30a-block-size-chart`, 48 KB, and the eight line `l30b-associativity-chart`, 55 KB). This spec plans no content change. Converting the first would be a small edit by its writer and would free about 45 KB of part B's 0.38 MB of room; the second is over the series limit and would stay as it is or become two graphs.

Decided here without asking; say so if any is wrong: a graph shares the figure numbers; Graph colours is a choice of look with the same eight swatches as the theme and slide pickers, and Diagram style does not apply to graphs; slider positions are not remembered across reloads; an own graph needs a second reader's keep before a publish; own graphs never count toward the figure targets; there is no zoom.

## 16. Files in this folder

| File | What it is |
|---|---|
| `SPEC.md` | this document |
| `mockup.html` | three graphs (the two samples of 3.1 and 3.10 and the stacked bars) and the Graph colours picker, in real markup and CSS, built from the prototype. Not opened in a browser by its author |
| `RESEARCH.md` | what was read, the candidates found in the Comparc notes, the options weighed |
| `calc/graph-core.mjs`, `graph-core.check.mjs` | prototype of the expression compiler, the spec structure test, scales, ticks, formats and sampling; 71 assertions |
| `calc/graph-render.mjs`, `graph-render.check.mjs` | prototype of the drawing code; 61 assertions |
| `calc/samples.mjs` | the three sample specs |
| `calc/mockup.src.html`, `build-mockup.mjs` | the mockup's source and the script that puts the prototype inline and prints the sizes |
| `calc/palette-search.mjs`, `.txt`, `.json` | first search: one set per theme |
| `calc/palette-final.mjs`, `.txt`, `.json` | the chosen sets per kind, checked on every surface, the grey and the ramps |
| `calc/looks.mjs`, `.txt`, `.json` | the seven looks: surface, ink, grid, axis, and each series colour's contrast on each surface |
