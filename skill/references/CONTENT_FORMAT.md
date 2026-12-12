# Content format for study notes (Markdown, slide markers, terms, TikZ diagrams)

This is the complete syntax the template app parses and the checker enforces. It says nothing about how to write: **how every concept, numerical, question, figure note and slide point is explained is set only by `references/EXPLANATION_SPEC.md`**. Where this file and the spec both touch a point (for example where a slide marker goes), the spec decides the writing choice and this file says what is legal.

Ground truth, checked line by line for this file:

| File (under `template/`) | What it decides |
| :- | :- |
| `web-app/src/lib/parser.ts` | Every block and inline rule, slide marker parsing, terms table parsing |
| `web-app/scripts/check-content.ts` | Errors and warnings for ids, links, references, directives, KaTeX, terms, figures, questions, dashes |
| `web-app/scripts/slide-audit.ts` | Slide marker grammar and placement (rules S1 to S8), `notes.json` |
| `web-app/scripts/pin-markers.ts` | Pin marker grammar, placement and stretches (rules FP1 to FP8); the markers and their stretches are parsed in `parser.ts` (`takePin`, `buildPinStretches`) |
| `web-app/scripts/graph-checks.ts`, `web-app/src/lib/graphSpec.ts`, `web-app/src/lib/graphExpr.ts` | The `:::graph` block, its JSON spec and expressions (rules G1 to G17, section 7.10) |
| `web-app/src/lib/content.ts` | Chapters, sections, ids, question keys, the terms block leaving the document |
| `web-app/src/components/Render.tsx`, `Figure.tsx`, `Revise.tsx` | What each block looks like and which blocks Revise collects |
| `tex/extract_diagrams.py`, `tex/preamble.tex`, `tex/build-part.sh` | The diagrams-only TikZ part format and its colours |

When this file and the code disagree, the code wins; report the difference so this file is fixed. Section 19 lists points where older briefs said something else.

Examples use a made up economics lecture `L2` with the id prefix `p2-`. Replace both with your project's lecture ids and prefixes.

## 1. Files

| Path (in the project folder) | Owner | What it holds |
| :- | :- | :- |
| `web-content/partN.md` | one writer per file | The notes. Only the part files listed in `notes.config.ts` (`parts[].file`) are read, in that order; any other `part*.md` is ignored with a warning. |
| `tex/parts/partN.tex` | the same writer | Diagrams only: one `diagram` environment per figure (section 16). No prose. |
| `web-content/diagrams/<id>.svg`, `index.json` | generated | Written by `python3 -I tex/extract_diagrams.py partN`. Never edit by hand. |
| `web-content/slides/index.json`, `*.webp` | generated | Written by `node web-app/scripts/build-slides.ts`. Decides which slide keys exist. |
| `web-content/slides/notes.json` | orchestrator | Slides deliberately mapped nowhere (`skip`), titles for slides with no text (`titles`) and the dark slide overrides (`dark`). Section 8.6. |
| `web-content/slides/dark.json` | generated | What the dark slides leave alone (pictures, dark panels, dark pages), written by `build-slides.ts` (a full build, or `--dark-meta` alone). Never edit by hand; overrides go in `notes.json` `dark`. Rule S10. |
| `notes.config.ts` | orchestrator | Lectures, parts (`file`, default `lecture`, `idPrefix`), widget packs, `iconBadge` (optional: the 1 or 2 letters, A-Z or 0-9, of the badge on the page icon; default the subject title's initials, `template/README.md`, "The page icon"), and `checks`: `registry`, `verified`, `widgetKeys`, `minFigures`, `exactFigures`, `minQuestions`, `forbiddenDirectives`, `maxOwnGraphs` (G13, default 3). |

## 2. Document structure

```md
# Demand and Supply {slides:L2-1} {#p2-demand-supply}

A plain opening paragraph about the topic of the chapter.

## The Demand Curve {slides:L2-2..3} {#p2-demand-curve}

Text of the section.

### Reading a Demand Schedule {slides:L2-4} {#p2-demand-schedule}

Text of the subsection.

## Quick Revision: Demand and Supply {slides:none} {#p2-rev-demand}

:::recap The law of demand {#p2-rev-law}
- When the price rises, the quantity demanded ==falls==. [Demand curve](#p2-demand-curve)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| demand curve | demand curves | #p2-demand-curve | A line showing how much of a good buyers want at each price, other things held fixed. |
:::
```

| Level | Becomes | Rules |
| :- | :- | :- |
| `#` | a chapter: a contents entry under its lecture, a Practice and Revise group | Carries a slide marker naming a slide of its own lecture (section 8.5) and an explicit id. Each part file starts with a `#` heading; content before the first `#` is put into an automatic chapter called "Notes", so never leave any. |
| `##` | a section | Carries a slide marker and an explicit id. A `#` or `##` line also closes any directive left open above it. |
| `###` | a subsection inside the section | Carries an explicit id; a slide marker is optional (it inherits the one above). |
| `####` and deeper | parsed as level 3 | Not used. |

Heading text is inline Markdown (math is allowed). Trailing `#` characters are dropped.

Order inside a file: chapters in reading order; each chapter ends with its Quick Revision section (section 9); the file ends with exactly one `:::terms` block (section 10).

## 3. Lines and blocks

- Lines are split on newlines; trailing spaces and tabs are removed; a byte order mark is ignored.
- Blank lines separate blocks. Consecutive non-blank lines form one paragraph and are joined with spaces (there are no hard line breaks).
- These lines start a new block even without a blank line before them, so they also end a paragraph: a heading, a slide marker line, a code fence, any line starting with `:::`, a line starting with `$$`, a horizontal rule, a list item (`- `, `* `, `+ `, `1. `, `1) `), and a line starting with `|` whose next line is a table separator.
- A pin marker line (`{pin:...}` alone on its line, section 8.8) starts a new block in the same way.
- Trap: a wrapped paragraph line that happens to start with `3. ` or `- ` becomes a list. Rewrap the line.
- Horizontal rules (`***`, `___`) parse but are not used; `---` is a dash error (section 15).
- There are no images, no raw HTML, no footnotes, no strikethrough, no task lists. Every picture is a TikZ diagram or a graph (section 7.10).

## 4. Inline syntax

| Write | Gives | Rules |
| :- | :- | :- |
| `**key term**` | bold | Bold marks a term at its definition, a step label or a final result (spec section 7). The first bold use of a term in each lecture becomes an automatic hover card (section 10.3). |
| `*word*` | italic | Only the star. Underscores never make emphasis, so `max_flow` is safe as text. The opening star must be followed by a non-space, the closing star preceded by one. |
| `` `code` `` | inline code | Use double backticks to quote a backtick. One leading and one trailing space inside are trimmed. |
| `$x^2$` | inline math | KaTeX (section 11). The opening `$` must not be followed by a space or `$`; the closing `$` must not follow a space. So `costs $5 and $10` stays text, but write a money sign as `\$` to be safe. |
| `$$x^2$$` inside a sentence | display style math inside the line | Rare; display blocks (section 11) are the normal form. |
| `[text](#target)` | internal link | Section 6. Link text may hold math, code and nested brackets. The target has no spaces and no parentheses. |
| `[text](https://example.org)` | external link, opens in a new tab | The page is studied offline; avoid. |
| `{{fig:p2-demand-shift}}` | "Figure 8", a link | Section 6.2. |
| `{{q:p2-q-elasticity}}` | "Question 13", a link | Section 6.2. |
| `==answer==` | a cloze (hidden by "Hide answers") | Only inside `:::recap` (section 9). |
| `\*`, `\$`, `\[`, `\|`, `\{`, `\=`, `\#`, `\:`, `` \` ``, `\_`, `\\` | the literal character | A backslash before one of `` \ ` * _ $ [ ] | # : = { } `` prints that character. |

A `{slides:...}` marker inside running text is removed from the page and never applies; the checker reports it (S1).

The same holds for a `{pin:...}` marker (section 8.8, FP1). A marker quoted in inline code or escaped (`\{pin:`) is ordinary text: the page shows it and search finds it, so notes never quote one.

## 5. Explicit ids `{#id}`

- Grammar: `[a-z][a-z0-9-]*`, unique across all part files of the project.
- Placement: once, at the very end of a heading line, of a directive opening line, or of the last line of a top level paragraph. On a heading with a slide marker the id comes last: `## Title {slides:L2-7} {#p2-elastic}`.
- Not allowed (errors): on `:::diagram`, `:::explain`, `:::solution`, `:::terms`; inside any directive body; on a list item, a table row or a display math line; twice on one line; anywhere but the end of the line. An id on an earlier line of a paragraph is still taken but warned.
- Prefix (rule P1): when the part has an `idPrefix` in the config, every explicit id, every diagram id and every question id in that file starts with it (`p2-`). This includes registry ids.
- Every `#`, `##` and `###` heading carries an explicit id (rule P2). Automatic heading slugs exist but collide when projects are merged; a link to one is warned.
- Registry (`checks.registry` in the config): ids that must exist in a named file (a warning, an error with `--strict`). The fixed first chapter id of each part is always in it. Only registry ids may be linked from another file.
- A question's id is also its saved key: Practice grades are stored under the explicit id, else under `q-` plus the slug of the title. Give every question an explicit id, and never rename a published id (grades, pins and saved reading positions use them).

## 6. Links and references

### 6.1 Link targets

| Target | Goes to | Checked |
| :- | :- | :- |
| `[text](#p2-demand-curve)` | the heading or block with that explicit id | Must exist. Across files only to registry ids (error otherwise). An automatic heading id is warned. |
| `[text](#fig:p2-demand-shift)` | the figure with that diagram or graph id | Any file. |
| `[raise $f$ to 0.95](#fig:p2-amdahl-curve?f=0.95)` | the graph, with these slider values set | After `?`, `name=value` pairs joined by `&`, each a parameter of that graph, in its range and on its step (G5). Section 7.10. |
| `[text](#q:p2-q-elasticity)` | the question whose opening line carries that id | Any file. |
| `[Slide 7](#slide:L2-7)` | that slide in the side panel | The lecture must be in the project and the slide in `slides/index.json` (S4, an error in every phase). No zero padding. |
| `[try it](#try:weighted-average?items=90:1,70:3&digits=2)` | the placed widget, with these presets loaded | Widget id and every key and value checked against the widget's preset table. `#try:weighted-average` with no `?` is allowed. Pairs are joined by `&`; lists inside a value use commas; no spaces. |

### 6.2 Automatic references

`{{fig:<diagram or graph id>}}` and `{{q:<question id>}}` render the current number as a link ("Figure 8", "Question 13"). Never type a figure or question number by hand. The id after the colon is lower case `[a-z0-9][a-z0-9-]*`; an unknown id, a malformed `{{...}}` or a `{{` without `}}` is an error. They resolve across files.

## 7. Directives

### 7.1 General rules

```md
:::name optional title or arguments {#optional-id}
body: ordinary Markdown (paragraphs, lists, tables, math, code)
:::
```

- The opener is `:::` (or more colons) and a name at the start of a line (up to three spaces before it). The closer is a line holding only `:::`. Names are case insensitive.
- **Never nested.** A body is parsed without directives, ids or slide markers. An opener inside a body closes the open block there and starts a new one; a `#` or `##` heading also closes it. A forgotten closer therefore swallows everything up to the next opener or section heading. Always close.
- A code fence inside a body is safe: `:::` lines inside the fence do not close the block.
- Aliases: `key`, `idea` = `keyidea`; `warning`, `trap` = `pitfall`; `q` = `question`; `answer`, `sol` = `solution`; `figure`, `fig` = `diagram`; `chart`, `plot` = `graph` (warned, G1); `explanation` = `explain`. Write the full names.
- An unknown name renders as a "Note" box and is warned. Names listed in `checks.forbiddenDirectives` are errors (P3).
- A slide marker on an opener line is removed and is an error (S1).
- A pin marker on an opener line or inside a body is removed, never applies, and is an error (FP1).

### 7.2 The directives

| Directive | Opener arguments | Body | `{#id}` | Rendered as | Collected by |
| :- | :- | :- | :- | :- | :- |
| `:::keyidea` | optional title | Markdown | yes | box labelled "Key idea" | Revise (Key ideas filter, off by default) |
| `:::formula` | title | Markdown, usually display math | yes | box labelled "Formula" | Revise (Formulas) |
| `:::pitfall` | optional title | Markdown | yes | box labelled "Pitfall" | Revise (Exam traps) |
| `:::example` | title | a worked example | yes | box labelled "Example" | |
| `:::question` | short title | the question | yes, and give one (section 5) | numbered question card | Practice |
| `:::solution` | none | the full solution | no | hidden behind "Show solution" | |
| `:::diagram` | diagram id, then options | the caption | no | numbered figure | figure peek, pins, search |
| `:::graph` | graph id, then `layout=` | the caption, at most one `$$` block, one `graph` code fence (section 7.10) | no | numbered figure drawn by the page | figure peek, pins, search |
| `:::explain` | none | the figure note | no | "Reading the diagram" (after a graph: "Reading the graph") beside or under the figure | |
| `:::steps` | title | optional lead, one ordered list, optional text after | yes | vertical stepper | |
| `:::recap` | title | Markdown with `==cloze==` | yes | "Quick revision" card | Revise (Recaps) |
| `:::widget` | widget id, then `key=value` presets | an optional short note | yes | the interactive widget | sidebar Playground |
| `:::terms` | none | the terms table | no | nothing: feeds the hover cards | |
| `:::overview`, `:::related` | | | | **not used**: parsed but render nothing; projects forbid them in `checks.forbiddenDirectives` | |

### 7.3 Boxes: `:::keyidea`, `:::formula`, `:::pitfall`, `:::example`

The rest of the opener line (inline Markdown) is the title. The body is any Markdown except directives. What goes in each box, and where each box sits, is set by the spec (sections 3 and 4).

```md
:::formula Price elasticity of demand {#p2-elasticity-formula}
$$
E_d = \frac{\%\ \text{change in quantity demanded}}{\%\ \text{change in price}}
$$
:::
```

### 7.4 `:::question` and `:::solution`

```md
:::question Elasticity from two price points {#p2-q-two-points}
The price of a ticket rises from 10 to 12 and sales fall from 500 to 450. Find the price elasticity of demand by the midpoint method.
:::

:::solution
**Given.** ...

**Find.** ...

**Method.** ...

**Check.** ...

**Answer.** ...
:::
```

- `:::solution` must follow its `:::question` directly (blank lines between them are fine; a slide marker between them is an error, S5). A question without a solution, or a solution without a question, is an error.
- The forms of a solution (worked, conceptual, lettered) and their bold labels are set by spec section 5.
- Lettered parts: write them as the spec shows (`- **(a)** ...` items in the question, `**(a) Name of the part.**` paragraphs in the solution). The renderer also turns an ordered list whose items begin `(a) `, `(b) `, ... in order into a list that shows only the letters, but the spec forbids writing `1. (a)`.

### 7.5 `:::diagram` and `:::explain`

```md
{{fig:p2-demand-shift}} shows the whole curve moving right when incomes rise.

:::diagram p2-demand-shift
The demand curve before (blue) and after (green) a rise in income.
:::

:::explain
The figure note, written by spec section 9.
:::
```

- The first token after `:::diagram` is the diagram id: it carries the file's prefix, matches a `\begin{diagram}{id}{...}` in `tex/parts/partN.tex`, and needs `web-content/diagrams/<id>.svg`.
- Each diagram id is used exactly once, and every SVG in `web-content/diagrams/` is used by some `:::diagram` (both errors).
- The body is the caption: its lines are joined into one line of inline Markdown. Keep it identical to the TikZ caption.
- `:::explain` must follow directly (blank lines are fine; no marker between, S5). A figure without one is an error.
- Option `layout=split` (figure beside its note) or `layout=stack` (figure across the card, note below). Without it the app chooses from the SVG's size. Set it only when browser QA asks. Any other option, or a token without `=`, is an error.
- Figure notes name hues only (red, blue, green, amber, violet, grey, unshaded) and drawing words (solid, dashed, outlined, hatched). The checker warns on white, black, darker and lighter inside `:::explain`, because the dark theme remaps diagram colours by hue.
- To keep a figure in the side panel beside a passage that keeps reading it, see section 8.8. The `:::diagram` or `:::graph` block is always written, pinned or not.

### 7.6 `:::steps`

```md
:::steps Computing a midpoint elasticity {#p2-midpoint-steps}
A lead paragraph is optional.

1. **Find the percentage change in quantity.** Text of the step.
   - A branch of the step, as a sub-bullet.
2. **Find the percentage change in price.** Text of the step.
3. **Divide.** Text of the step.
:::
```

The first ordered list in the body becomes the stepper. A bold span at the very start of an item is shown as the step name; the rest of the item and its nested blocks form the step body. Blocks before the list are the lead; blocks after it are shown under the stepper. What makes a good steps card is spec section 3.

### 7.7 `:::recap` and cloze

See section 9.

### 7.8 `:::widget`

```md
:::widget weighted-average items=80:2,65:3 digits=1
One line saying what to try and what to watch.
:::
```

- The first token is the widget id; the rest are `key=value` presets with no spaces inside a value (lists use commas). An unknown id, an unknown key, a value the preset table refuses, or a token without `=` is an error. The tables come from each widget pack's `keys.ts` and `checks.widgetKeys` in the config; the project brief lists them.
- Widgets are built while the notes are written. Until a pack is in `widgetPacks`, every placement of its ids is an "unknown widget id" error; writers place the proposed ids from the brief anyway and list those errors in their report. They must be gone before step 7 of the procedure (checks) and before any publish.
- The body is a short note shown with the widget (spec section 9). It may be empty.
- A widget may be placed several times; place it right after the concept it exercises. Inline `#try:` links (section 6.1) open the placed instance with presets.

### 7.9 `:::terms`

See section 10.

### 7.10 `:::graph`

A graph is a figure the page draws from numbers the writer declares: curves of a rule, values read from a chart on a slide, bars. It shares everything with `:::diagram` except the picture: one figure numbering, `{{fig:id}}` and `#fig:id`, the `:::explain` note, the Pin button, `{pin:id}`, the large view, the hover card and search. The reader can read any value with a cursor, move up to three sliders, switch a series off and open a data table. When a graph is warranted is spec section 9; this section says what is legal. Example from a computer architecture course (prefix `l1-`):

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
  "series": [ { "id": "s", "label": "Speedup", "fn": "1 / ((1 - f) + f / P)" } ],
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

**The block.**

- **Opener**: `:::graph <id>` and at most `layout=split` or `layout=stack`, as for a diagram. The id follows the diagram id rules (prefix P1, `[a-z][a-z0-9-]*`); diagrams and graphs share one namespace. No `{#id}`. The aliases `chart` and `plot` parse but are warned: write `graph`.
- **Body**, in this order and nothing else: the caption (one paragraph of inline Markdown), at most one display math block (the rule the graph plots, shown beside the sliders), and exactly one code fence with the language word `graph` holding the spec, at most 4000 characters.
- **`:::explain` follows directly**, as for a diagram (S5), and is labelled "Reading the graph". It names each series by its label ("the 1 KB line"), and may add the hue after it.
- No slide marker or pin marker on the opener or inside the body (S1, FP1).
- A spec that does not parse or fails the structure test is drawn as "This graph could not be drawn (<id>)"; the checker reports it as an error first.

**The spec** is strict JSON. A field not listed here is an error (G2); a missing, malformed or contradictory one is G3.

| Top level field | Required | Value |
| :- | :- | :- |
| `why` | yes | One sentence of 12 words or more: what the reader sees in the graph that the text, a table or a diagram cannot show. Never drawn, printed or indexed. G7, G16 |
| `from` | yes | `"own"`, or the one slide key whose chart this redraws (`"L30-27"`; never a list or a range), which must exist (G5) and be mapped to the graph by its slide marker (G17) |
| `x`, `y` | yes | the axes, below |
| `series` | yes | 1 to 5 series; 2 to 6 with `"colors": "ramp"` |
| `params` | no | up to 3 sliders |
| `marks` | no | up to 6 marks |
| `readouts` | no | up to 3 named values computed from the sliders, shown on the formula's line |
| `presets` | no | up to 4 buttons that set sliders; only with `params`, each value on its parameter's step |
| `colors` | no | `"hues"` (default) or `"ramp"`: one hue from faint to strong for an ordered family (cache sizes 1 KB to 256 KB), listed smallest first; series of type `line`, `step` or `area` only |
| `stack` | no | `true` stacks the bar series of each category (category axis only) |
| `aspect` | no | `"standard"` (3:2, default), `"wide"` (16:9), `"square"` |
| `digits` | no | decimal places of series values in the readout and the table, 0 to 6; default three significant figures |

| Axis field | Value |
| :- | :- |
| `label` | required; inline Markdown, `$...$` allowed |
| `unit` | plain text, shown after the label in brackets and after values |
| `var` | `x` only: the name of x inside expressions, default `x` |
| `min`, `max` | required on a numeric x axis. On `y` both or neither, and **both when the graph has parameters**, so the frame holds still while a slider moves |
| `scale` | `"linear"` (default), `"log2"`, `"log10"`; a log scale needs `min` above 0 |
| `ticks` | a list of tick values; default round values or the powers of the base |
| `snap` | `x` only: the step the cursor and the samples land on (`1` for a count) |
| `categories` | `x` only: 2 to 12 names, a category axis for bars or points; then no `min`, `max`, `scale`, `ticks` or `snap` |

There is one y axis. Two measures of different scale are two graphs.

| Item | Fields |
| :- | :- |
| parameter (slider) | `name` (a letter, then letters, digits or `_`, at most 12 characters, not a function or constant name), `label` (inline Markdown), `unit`, `min`, `max`, `step` (at most 200 steps over the range), `value` (on a step: the state the text describes) |
| series | `id` (`[a-z][a-z0-9-]*`, at most 24 characters, unique in the graph), `label` (inline Markdown; the legend, the end label, the readout, the table), `type` (`line` default, `points`, `area`, `step`; on a category axis `bars` default or `points`), exactly one of `fn` (an expression, numeric axis only) and `data` (numeric axis: `[[x, y], ...]` in rising x, at most 40 pairs; category axis: one number or `null` per category), `color` (`blue`, `red`, `green`, `amber`, `violet`, `grey`; default the hues in that order; not with a ramp), `dash` (`true`: a bound, an ideal, a prediction), `domain` (`[from, to]`: draw the function only there) |
| mark `hline` | `y` (number or expression of the parameters), `label`, `color`: a dashed line with its label and value; one that leaves the frame is named at its edge "off this scale" |
| mark `vline` | `x`, `label`, `color`: a dashed vertical line |
| mark `point` | `series`, `x`, `label`: a ring on that series with its computed y (never typed) |
| mark `band` | `x: [from, to]`, `label`, `color`: a faint band over an x range |
| mark `text` | `x`, `y`, `label`: a plain label |
| readout | `label`, `expr` (number or expression of the parameters), `unit`, `digits` |
| preset | `label`, `set` (`{ "f": 0.1 }`, each value in the parameter's range) |

Mark labels are plain text (no TeX). Values in marks and readouts may use the parameters, never x.

**Labels and TeX.** Axis, series and parameter labels may hold `$...$`. Inside JSON a backslash is written twice (`"$\\alpha$"`): a single backslash before `f`, `t`, `b`, `n` or `r` is a control character that silently eats the command (`"\frac"` becomes a form feed and "rac"), so any control character in a string is an error (G4).

**Expressions** (`fn`, mark values, readouts), compiled by `src/lib/graphExpr.ts`, never by `eval`:

| Part | What is allowed |
| :- | :- |
| Operators | `+ - * /`, `^` (right associative; `-x^2` is `-(x^2)`), brackets, comparisons `< <= > >= == !=` (give 1 or 0) |
| Names | the x variable, the parameters, `pi`, `e` |
| Functions | `abs sqrt exp ln log2 log10 floor ceil round` (one value), `min max pow` (two), `clamp(v, lo, hi)`, `if(test, a, b)` |
| Not allowed | strings, `**`, implicit products (`2x`), a leading `+`, logical words (use `min`, `max` or a product of comparisons), any other name |
| Limits | 160 characters, nesting depth 24 |

An expression that does not compile is an error with its character position (G4). Where it gives no finite number (a division by zero) the line breaks and the readout says "no value". A function series is evaluated at 161 positions, or exactly on the `snap` grid when that has at most 160. A graph is numeric or categorical, never both.

**Limits** (G6): 5 series by hue, 6 in a ramp, 40 points per data series, 3 parameters, 6 marks, 3 readouts, 4 presets, 12 categories, 4000 characters of spec. A chart that needs more is two graphs, or a TikZ figure.

**Numbering, references, links.** A graph takes the next figure number in document order, shared with diagrams; `{{fig:id}}` prints "Figure 12" and `[text](#fig:id)` links to it, across part files. A link may set sliders: `[raise $f$ to 0.95](#fig:l1-amdahl-curve?f=0.95)`, pairs joined by `&` (`#fig:gx-two?a=2&b=0.5`), each a parameter of that graph, in range and on a step (G5). With the graph mostly on screen (or its pinned copy showing) it sets the values at once and marks the slider rows for about a second; otherwise it first goes to the figure. The text then says what to watch.

**Pins.** `{pin:<id>}` takes a graph id like a diagram id (section 8.8), and the reader's Pin and ⌥D pin it as `fig:<id>`. A worked example that reads several values off one curve is a good case for a section pin.

**Search** finds a graph by its caption and by its axis, series and parameter labels. `why` is never indexed.

**Colours.** The six names above are the only colours. They keep their names in every look the reader chooses (Graph colours, `references/UI_DECISIONS.md` A.8); a caption or note names a hue only with those words, only a hue the graph has, and in a ramp graph only blue (G14). The project's meanings of section 16 hold.

**Where the data lives:** inline in the part file, always. There is no `web-content/graphs/` folder, no generated file and no build step; `publish.ts` only checks.

A chart redrawn from a slide, as an ordered family (values read from slide 27):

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

`node web-app/scripts/graph-checks.ts web-content/partN.md --table <id>` prints the data table the page shows for a graph at its authored values: recompute every value the text reads off it.

## 8. Slide markers

A slide marker says which slides a passage explains, so the side panel shows the slide being read.

### 8.1 Grammar (what the checker accepts)

```text
{slides:none}                 the passage is not on any slide
{slides:L2-7}                 one slide
{slides:L2-14,L2-15}          several slides; the first is shown first
{slides:L2-14..16}            a range in one lecture, ascending
{slides:L2-14..16,L2-20}      lists and ranges combined
```

- `KEY` is `<lecture id>-<n>`: the lecture id exactly as in the config (1 to 4 upper case letters and a number 0 to 99 with no leading zero: `L2`, `W12`, `CH4`, `M0` for a course that counts from Module 0), `n` from 1 with no zero padding. A page of an instructor notes document (`config.sources`) is a key too: `<source id>-<page>`, for example `N3-4` (section 8.7).
- A range repeats only the number after `..` (`L2-14..16`, never `L2-14..L2-16`) and must strictly ascend.
- No spaces inside the braces. `none` is never combined with keys. A key named twice is an error. Every key must exist in `web-content/slides/index.json`.
- The parser forgives spaces, lower case and padding so the page never breaks, but the checker reports each of them as an S1 error.

### 8.2 Placement

1. **On a heading**: at the end of the line, after a space and before the id: `## Price Elasticity {slides:L2-7..8} {#p2-elasticity}`. At most one marker per heading.
2. **On a line of its own**: the marker alone, starting at the first column, with a blank line before and after, between two top level blocks. It applies from the next block on.
3. **Never** inside a directive body, on a directive opener, inside a list, a table, a paragraph, a code fence or display math (S1), and never between a `:::diagram` and its `:::explain` or a `:::question` and its `:::solution` (S5). A figure and its note, a question and its solution, always share one slide set: put the marker before the first of the pair.
4. Where to put them is a writing choice set by spec section 6: markers go on the heading of the part that covers those slides (add a `###` heading where the slide changes inside a section); a marker on its own line is for a block that has no heading of its own, such as a question that returns to an earlier slide, and then sits directly above that block.

### 8.3 Scope

A marker is sticky: it applies to every following block until the next marker, across `###` headings. Two markers with nothing between them: the later one wins. A heading's own marker wins over a lone marker directly above it.

### 8.4 Rules S1 to S10

The rules are dormant while no part file contains `{slides:`; they are enforced once any marker exists, and always with `--slides`.

| Rule | What | Level |
| :- | :- | :- |
| S1 | Marker grammar, placement, unknown slide | error |
| S2 | A `#` or `##` heading without a marker | error with `--strict`, else warning |
| S3 | A slide of a covered lecture mapped nowhere and not in `notes.json` skip; or a slide both mapped and skipped (always an error) | error with `--strict`, else warning |
| S4 | `#slide:KEY` link to a slide that does not exist | error, in every phase |
| S5 | A marker between a figure and its note, or a question and its solution | error |
| S6 | A section in which every block is `{slides:none}` | warning (every Quick Revision section triggers it; expected) |
| S7 | More than 12 blocks in a row with `{slides:none}` | warning |
| S8 | A slide mapped in more than 3 places (a notes page: 8) | warning |
| S9 | A page of a configured deck or shown source missing from `index.json`, a count that differs from the config, or a missing or empty WebP | error, whenever `index.json` exists |
| S10 | `dark.json` missing, of another classifier version, or stale (its `stamp` is not the slide count and `totalBytes` of `index.json`: run `build-slides.ts --dark-meta`); a key of `dark.json` or of `notes.json` `dark` that is not a slide; a plan that is not `"keep"` (or `"fold"`, in `notes.json` only) or an object of `img`, `cut` and `box` lists of four integers touching the slide | error, whenever `index.json` lists slides and `slideDark` is not `false` |

A lecture is checked for coverage (S3) once a part file whose default lecture it is exists; an instructor notes document with `cover: 'all'` once a part of its unit exists.

### 8.5 Chapters and lectures

The lecture a chapter belongs to is the lecture of the first key in its `#` heading's marker; with `{slides:none}` or no marker it is the part's default lecture from the config. So every `#` heading names a slide of its own lecture first. A deck's title slide maps to the chapter heading it opens.

### 8.6 `web-content/slides/notes.json`

Owned by the orchestrator (or the coverage reviewer). Writers never edit it; they list skips in their report. The orchestrator fills `titles` and the skips it already knows (sources-only slides, blank slides) while writing the brief (procedure step 3), and the writers' reported skips after each part lands (step 5); every skip is in before the checks of step 7.

```json
{
  "skip": { "L2-1": "title slide, mapped by the chapter heading instead", "L2-31": "blank slide" },
  "titles": { "L2-12": "Demand curve picture" },
  "dark": { "L2-7": "keep", "L2-15": "fold", "L2-20": { "img": [[0, 0, 1280, 450]] } }
}
```

- `skip`: a slide deliberately mapped nowhere, with a non-empty reason. Only slides with no teachable content qualify (blank, closing, "Questions?", a list of sources or references, a repeated agenda). A skipped slide that is also mapped is an error.
- A slide that repeats an earlier content slide (the same picture or text shown twice) is not skipped: it is mapped to the same section as the original (S8 allows a slide in up to 3 places), so the side panel shows it there too.
- `titles`: a title for a slide whose own text is empty or useless (picture slides, charts whose only text is a source line), used in the side panel and search. No em or en dashes. Start from the "slides with under 40 characters of text" line that `build-slides.ts` prints, then look at the slides: a chart with a long source URL passes that test and still needs a title.
- `dark` (optional): the author's decision for a slide whose dark version is wrong, read when the page loads (no rebuild of `dark.json` needed). `"keep"`: the whole slide stays the original, dimmed (a slide the dark version makes worse, a photograph the build missed). `"fold"`: nothing on the slide is kept (a "picture" that is really a drawing on white). An object replaces the build's plan for that slide: `img` (pictures kept as they are), `cut` (white parts inside a picture that are darkened after all) and `box` (dark panels kept), each a list of `[x, y, width, height]` in the slide's pixels (`index.json` gives its width and height); a missing list is empty. To add one rectangle, copy the slide's line from `dark.json` and edit it. Decide these from the `build-slides.ts --dark-meta --dark-previews` sheets (SKILL.md step 3). S10 checks every key and rectangle.
- `node web-app/scripts/slide-audit.ts --suggest` writes a draft mapping (`<ratings>/slides/SUGGEST.md`); the markers in the part files stay the only source of truth. `node web-app/scripts/slide-audit.ts` writes the coverage audit.

### 8.7 Instructor notes pages and the course plan files

Projects scaffolded from a course plan (`references/COURSE_INTAKE.md`) cover more than the slides. Nothing here applies to a project without these files.

- **Notes page keys.** Each instructor notes document has a deck id of its own (`N3` for the Module 3 notes) and its pages are keys like slides: `N3-4` is page 4. A marker that names a slide and notes pages lists the unit's slides first: `{slides:M3-12,N3-3}` (CP5: a marker that starts with a notes page, or names a notes page of another unit, is an error). A passage that exists only in the notes carries `{slides:N3-4}`; the side panel then shows the passage's nearest earlier slide, dimmed: notes pages never go in the panel.
- **Source links.** `[Module 3 notes, page 3](#slide:N3-3)` opens the page in the large view. Use one only where the notes quote the document's wording, at a conflict or an erratum, and in the lead sentence of a code listing or figure taken from it. CP6 (warning) lists mapped notes pages that no link opens.
- **Skips** of notes pages (cover page, contents page, reference list, a blank page) go in `notes.json` `skip` like slide skips.
- **`web-content/topics.json`** (orchestrator): the topic matrix. `{ "t11": { "text": ..., "unit": "M3", "sections": ["m3-goto", "m3-structured"] }, "t38": { "text": ..., "unit": null, "out": "<reason>" } }`. CP1: every topic has a section id that exists in a part of its unit, or an `out` reason; "no section claims it yet" is an error with `--strict`.
- **`web-content/practice.json`** (orchestrator, from the writers' ledgers): `{ "T4": { "label": "Tutorial 4", "unit": "M3", "source": "...", "problems": { "1": "m3-q-ticket-cascade", "5": { "drop": "<reason>" }, "6": "" } } }`. CP3: every problem has a question id that exists, or a drop reason; the question's text names the sheet's label ("From Tutorial 4, Question 3."); an empty entry is "no question yet", an error with `--strict`.
- **`web-content/conflicts.json`** (orchestrator): `[{ "id": "c1", "section": "m3-case", "a": "M3-12", "b": "N3-3", "follows": "M3-12", "note": "..." }]`. CP4: the section exists and holds a `#slide:` link to each side that is a key (a side cited in words is not a key and needs no link), and `follows` is set.
- **CP0.** A part that still holds the scaffold's "Unwritten scaffold stub" paragraph is unwritten: an error with `--strict`, whatever its slide coverage.

### 8.8 Pin markers: a figure kept beside a stretch of text

Automatic can keep a figure beside two kinds of passage:

- A passage that links to an earlier figure with `{{fig:id}}` or `#fig:id`. Nearby references in one subsection or a link introducing a substantial walkthrough can qualify. Links may include graph slider settings such as `#fig:id?f=0.95`.
- The body after a figure and its own `:::explain`. Three body blocks or about 180 words qualify, as does a table, a steps card, a worked example or a list of three or more items. The passage ends at a heading, the next drawn figure, a pin marker or the end of a part.

Recaps, term cards, hidden solutions and code blocks do not supply trailing evidence. Automatic skips figures estimated below 160 px when size data is available. A linked passage takes priority where it overlaps a trailing one. Writer markers override both rules.

```text
{pin:p2-demand-shift}     keep that figure beside this stretch
{pin:none}                no figure beside this stretch
```

- The body is the id of one `:::diagram` or `:::graph` of this page (any part file of it; the file's prefix rule P1 does not apply to it), or `none`. No spaces, lower case, one id (a comma list is an error). A figure of another page of a split course cannot be pinned (FP2).
- **On a `##` or `###` heading**, after the slide marker and before the id: `### Reading the Shift {slides:L2-9} {pin:p2-demand-shift} {#p2-shift-read}`. The stretch is that heading's section: a `##` runs to the next `##` or `#` (through the `###` headings inside it), a `###` to the next heading of any level.
- **On a line of its own**, at the first column, with a blank line before and after, between two top level blocks. The stretch runs from the next block to the next heading of any level or the next lone pin marker. A lone slide marker and a lone pin marker may both stand above the same block, each on its own line, in either order. A lone pin marker followed at once by another one, or by the end of the file, is dropped (FP3).
- The innermost marker decides (a lone marker over a `###` over a `##`). Its scope overrides automatic inference, and when it ends the surrounding scope applies again. `{pin:none}` is a stretch like any other: a lone `{pin:none}` ends a pin early, and `### Title {pin:none} {#id}` keeps one subsection of a pinned `##` section free.
- A figure is never pinned at or above its own place: when the figure is drawn inside the stretch, only the blocks after it (and its note) are pinned. So `## Section {pin:id}` on the section that draws the figure means "from the figure to the end of the section". A figure drawn after the whole stretch is an error (FP4).
- One figure per stretch. Stretches that follow each other with the same figure and nothing unpinned between them (two `##` sections in a row with the same marker) are one chain: the figure stays across the boundary, and the reader's Hide covers the whole chain.
- Never on a `#` heading, a directive opener, inside a directive body, a list, a table, a paragraph, a code fence or display math, between a figure and its note or a question and its solution, directly above a heading (put it on the heading line), or directly above `:::terms` (FP1).
- The marker draws nothing, and the page text, search, print and the slides window never contain it. The figure stays in the text at its `:::diagram`, and the page shows the pinned copy only on a window at least 1024px wide, only in Notes, only while the inline copy is mostly off screen, and only if the reader has not switched "Diagrams beside the text" off. Write the passage so it reads the same without it.
- The slide rules and the explanation checks read the part files with the pin markers taken out (`withoutPinMarkers` in `parser.ts`, line numbers kept), so a pin marker never changes S1, S7, M1, M2 or H1: a heading's first block is still the block after any lone markers.

| Rule | What | Level |
| :- | :- | :- |
| FP1 | Marker grammar and placement (above); also a marker inside a code fence | error |
| FP2 | The id is not a `:::diagram` or `:::graph` of this page | error |
| FP3 | Empty stretch: no block is pinned (a heading or another marker follows at once, the file ends, or the figure is the last block of its own stretch) | error |
| FP4 | The figure comes after the end of the stretch (a later section, or a later part file in the order of `config.parts`) | error |
| FP5 | A stretch with fewer than 3 pinned blocks and under 120 words (a question's words include its solution) | warning |
| FP6 | A writer stretch whose figure lies outside it does not link to the figure in its first three blocks (each stretch of a chain on its own) | warning |
| FP7 | More than 8 writer stretches in one part file, or a writer stretch of more than 30 top level blocks | warning |
| FP8 | A marker that changes nothing (`{pin:none}` with no writer or automatic pin to stop, or the id already in force) | warning |

`check-content.ts` always reports stretch counts by origin and the share of body blocks covered. Run `node web-app/scripts/pin-markers.ts` for those counts and a list of distant figure references or possible unlinked reuse to review. The work list is advice. When a file has an FP1 error, its FP2 to FP8 are skipped until FP1 is fixed.

## 9. Quick Revision sections

- The last `##` of every chapter: `## Quick Revision: <topic> {slides:none} {#p2-rev-<topic>}`. The heading must start with the words "Quick Revision" (the slide audit treats such sections as notes only).
- It holds `:::recap` cards: tables, short lists, ordered lists, math. A link back to where each point is explained, on every row or bullet.
- `==answer==` marks what a student should recall; "Hide answers" in Revise hides it. A cloze may contain inline math. Rules: only inside `:::recap` (error elsewhere); the opening `==` is followed by a non-space; it never spans two lines (the checker requires an even number of `==` on each line, outside math and code).

```md
:::recap Elasticity at a glance {#p2-rev-elasticity}
| Case | Value of $\lvert E_d \rvert$ | Revenue when price rises | Where |
| :- | :-: | :- | :- |
| elastic | ==greater than 1== | ==falls== | [Elasticity](#p2-elasticity) |
| inelastic | ==less than 1== | ==rises== | [Elasticity](#p2-elasticity) |
:::
```

## 10. The terms block

### 10.1 Format

```md
:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| price elasticity of demand | elasticity of demand; PED | #p2-elasticity | How strongly the quantity buyers want reacts to a price change: the percentage change in quantity divided by the percentage change in price. |
| ceteris paribus | | | hide |
:::
```

- At most one per file, and it is the last block of the file (nothing but blank lines after its closer). It is never rendered and leaves the document: no number, no search entry, no Practice or Revise entry. Do not put a slide marker directly before it.
- The header row is exactly `| Term | Also written as | Defined at | Card text |`, followed by a separator row. Only table rows inside the block. Every row has exactly 4 cells.
- **Term**: as it appears in running text. **Also written as**: variants separated by `;` (plurals, abbreviations, other spellings). **Defined at**: `#id` of the heading or block that defines the term, in any part file (an automatic heading id is warned).
- **Card text**: one or two plain sentences. No links, no `{{...}}`, no URLs, in any cell. `$...$` math is allowed, balanced, and must render. More than 35 words is warned.
- **Hide row**: Card text is the single word `hide`; Defined at may be empty. It removes the automatic card of a bold phrase that is not a term.
- The same term or variant curated twice is warned. The brief sets how many rows to curate.

### 10.2 What a curated row does

It replaces the automatic card for that term and its variants. The app then marks the first mention of the term in each section, in paragraphs and list items only, once reading has left the chapter or section of its "Defined at" target (never inside it). When several lectures share a page, a card is marked only in the lectures of its own group.

### 10.3 Automatic terms

The first bold phrase in each lecture that reads like a term becomes a hover card automatically, with the sentence around it as the definition. Not counted: bold with math or digits, bold ending in `.`, `:`, `!` or `?` (step labels such as `**Given.**`), phrases over five words, phrases starting with words like "every", "only", "never", "not". So bold only real terms at their definition, and add a hide row for any bold phrase that still gets a card it should not.

## 11. Math (KaTeX)

- KaTeX 0.19 with no custom macros. The checker renders every inline and display formula, in the notes and in term cards, with errors fatal; one that fails is an error. (The page itself shows a failed formula as red source text instead of breaking.)
- Write standard LaTeX math: `\frac`, `\times`, `\le`, `\ge`, `\approx`, `\sum`, `\text{...}`, `\mathbf{...}`, `\begin{aligned} ... \end{aligned}`, `\lvert x \rvert`. No project macros, no colour commands.
- Display blocks:

```md
$$
E_d = \frac{-10\%}{20\%} = -0.5
$$
```

  A one-line form `$$ ... $$` also works. A multi-line block runs from the line starting with `$$` to the next line ending with `$$`. No id and no slide marker on or inside it.
- Inside a table cell or a link text, a `|` or `]` inside `$...$` or a code span is safe.

## 12. Code blocks

````md
```c
int x = count--;   /* "--" is fine inside code */
```
````

- Fences of three or more backticks or tildes, with an optional language word (`c`, `python`, `sql`, `text`). The block ends at the next line starting with the same three characters. Common indentation is removed; trailing spaces are dropped.
- Shown as a plain monospace block with no syntax colouring. `--` and `---` are allowed inside code fences and inline code; em and en dashes never are.
- How code is explained is spec section 3 ("Code: the line-by-line walkthrough").

## 13. Tables

```md
| Price | Quantity | Revenue |
| -: | -: | -: |
| 10 | 500 | $10 \times 500 = 5000$ |
```

- The first line starts with `|`; the next line is the separator; the table runs while lines start with `|`. Rows with fewer cells are padded.
- **Separator cells use single hyphens**: `-`, `:-`, `-:`, `:-:`. `---`, `--`, `:--` and `|---|` are dash errors (section 15).
- Cells are inline Markdown. `\|` is a literal pipe. Cells of up to 18 characters never wrap.
- No `{#id}` on a table; link to the heading above it.
- Trace marks: a cell written `**F**:5` or `**H**:5` is tinted red or green. The legend printed under any table with a mark is fixed text from the OS notes ("Page fault (page loaded into this frame)"), so do not use these marks until the template makes that legend configurable.

## 14. Lists

- Bullets `-`, `*` or `+`; ordered `1.` or `1)` (the first number sets the start). Nest with two or more spaces of extra indent. A change between ordered and bulleted at one level starts a new list.
- A non-blank line that is not a block start continues the item above. A blank line continues the list only when the next line is an item or an indented line.

## 15. Dashes and characters

- No em dash (U+2014) and no en dash (U+2013) anywhere: part files, figure captions and notes, term cards, `notes.json` titles, TikZ files, reports. The checker also scans the app, the config and the widget packs.
- In the part files, `--` and `---` outside code fences and inline code are errors. Write ranges as "0 to 199", use commas, colons, brackets or a new sentence. (The pattern lets `<--` and `-->` through, but write arrows as `$\to$` or in words.)
- The checker's dash pattern, for an `rg` scan: `rg -n '\x{2014}|\x{2013}|---|(^|[^<-])--([^>-]|$)' web-content/partN.md`. Hits inside code are allowed; every other hit is an error.
- In TikZ, `--` is path syntax and is fine; `build-part.sh` flags `---`, em and en dashes in the part file.

## 16. Diagrams: the TikZ part file

`tex/parts/partN.tex` holds only diagrams, one environment per figure, in the order they appear in the md:

```tex
% Diagrams-only source for part2. Notes text lives only in web-content/part2.md.

\begin{diagram}{p2-demand-shift}{The demand curve before (blue) and after (green) a rise in income.}
\begin{tikzpicture}[font=\sffamily\small, >=Stealth]
  \draw[->, ink, line width=0.7pt] (0,0) -- (6,0) node[below left] {Quantity};
  \draw[->, ink, line width=0.7pt] (0,0) -- (0,4) node[above right] {Price};
  \draw[accent, line width=0.8pt] (0.5,3.5) -- (4.5,0.5) node[right] {$D_1$};
  \draw[okgreen, line width=0.8pt, dashed] (1.5,3.5) -- (5.5,0.5) node[right] {$D_2$};
\end{tikzpicture}
\end{diagram}
```

- `\begin{diagram}{<id>}{<caption>}`, a line break, exactly one `tikzpicture` and nothing else, then `\end{diagram}`. The caption is one line, identical to the md caption, and has no `}` at the end of a line inside it.
- The id carries the file's prefix (`extract_diagrams.py` refuses others, using `tex/diagrams.json`) and is unique in the project.
- Use only the packages and TikZ libraries the preamble loads (tikz, pgfplots, arrows.meta, positioning, calc, shapes.geometric, shapes.multipart, decorations.pathreplacing, fit, backgrounds, matrix, patterns, shadows). Never edit `preamble.tex`; ask the orchestrator.
- **Colours only from `tex/preamble.tex`**, or a tint of one (`accent!40`). Hue names to use in captions and figure notes:

| Preamble colour | Hue name in the notes |
| :- | :- |
| `accent`, `accentlight` | blue |
| `okgreen`, `oklight`, `hit` | green |
| `warnred`, `warnlight`, `fault` | red |
| `amber`, `amberlight` | amber |
| `violet`, `violetlight` | violet |
| `muted`, `gridgray`, `diaggray`, `fillgray` | grey |
| `ink` | lines and text; do not name it |
| no fill | unshaded |

- Keep a hue's meaning fixed within a project (for example green for allowed or safe, red for refused or wrong, blue for the item in focus) and say it once in the text.
- The same six names (blue, red, green, amber, violet, grey) are the `color` values of a graph (section 7.10), and series follow the project's meanings where one applies. A graph's note names a series by its label first and may add the hue ("the 8 KB line, in violet"); a hue alone ("the amber line") is not enough, and a hue the graph does not have is warned (G14).
- Labels `\small` or larger, sans serif (`font=\sffamily\small`), never `\tiny`. Width under about 16.5 cm. Thin lines (0.6 to 0.8 pt), `Stealth` arrow tips, rounded corners.
- Check the TikZ alone with `tex/build-part.sh partN` (compiles in `/tmp`, writes `tex/build/partN.pdf`), look at every page, then `python3 -I tex/extract_diagrams.py partN` writes the SVGs.

## 17. Ids and prefixes, in one place

| Thing | Grammar | Prefix | Unique | Where it is written |
| :- | :- | :- | :- | :- |
| Heading id | `[a-z][a-z0-9-]*` | yes | project | end of the heading line, required on `#`, `##`, `###` |
| Block id (box, question, steps, recap, widget, paragraph) | same | yes | project | end of the opener line or of the paragraph's last line |
| Question id | same | yes | project | end of the `:::question` line; also the Practice key |
| Diagram id | same | yes | project | `:::diagram <id>` and `\begin{diagram}{<id>}` |
| Graph id | same | yes | project, shared with diagram ids | `:::graph <id>` |
| Graph slider link | a graph id, `?`, `name=value` pairs joined by `&` | no (a reference) | | `[text](#fig:<id>?name=value)` (7.10) |
| First chapter id of a part | same | yes | project | the first `#` heading; fixed by the brief and in the registry |
| Slide key | `L2-7` | no | | markers and `#slide:` links |
| Pin marker | a diagram or graph id, or `none` | no (a reference) | | heading lines and lone lines (8.8) |
| Widget id and keys | from the preset tables | no | | `:::widget` and `#try:` |

## 18. What the checker reports

`node web-app/scripts/check-content.ts --strict --slides` must end with 0 errors before anything is published. Besides the rules above:

- Figures: at least `checks.minFigures` (or exactly `checks.exactFigures`); questions: at least `checks.minQuestions`. While a part file is missing these are warnings. Figures counted are diagrams and graphs that redraw a slide; a graph of the writer's own (`"from": "own"`) never counts, so no target is met by adding one.
- Verified numbers (`checks.verified`): each listed substring must stay in its file (spaces ignored). Never remove one.
- A part file listed in the config but missing: an error with `--strict` (P4). A `part*.md` in `web-content/` that the config does not list (an old copy): an error (P5); parts are edited in place, and any copy lives outside `web-content/`.
- Course plan rules CP0 to CP6 (section 8.7) and S9 (section 8.4).
- Pin marker rules FP1 to FP8 (section 8.8).
- Graph rules G1 to G17 (section 7.10; the table with levels is in `MECHANICAL_CHECKS.md`, "Graphs"): G1 to G9 are errors, G10 to G14 and G17 warnings, G15 and G16 read items. Printed as `web-content/<file>:<line>: <message> (Gn)`; dormant while no part file has a `:::graph`; the summary line adds `N graph(s) (M own)`. A graph is also a figure for the existing rules: it needs its `:::explain` (F1, F2, F4), its `{{fig:id}}` (F3, D1), S5, FP1 to FP8, P1 on its id, and KaTeX on its rule and labels.
- Writing warnings (never errors): navigation wording ("the table below", "the figure above", "next section"); colour words in figure notes; a figure note over 110 words; a formula of some substance written four or more times in one `##` section outside questions. See section 19 for the two that conflict with the spec.
- `node web-app/scripts/explain-checks.ts web-content/partN.md --claims` (from the project folder) runs the explanation checks of `references/MECHANICAL_CHECKS.md` on one file and prints the claim, names and long-sentence work lists of spec section 12. `check-content.ts` runs the same rules on every part (without the work lists). On a brief (`node web-app/scripts/explain-checks.ts WRITING_BRIEF.md`) it runs rule B1, the banned brief phrases.

## 19. Points where older briefs said something else

This format was developed on an Operating Systems notes project, whose earlier writing briefs said some things differently. A writer or orchestrator who has seen such a brief should know that this file follows the code:

1. **Table separators.** The briefs allow ordinary GFM tables. The checker treats `---` and `--` outside code as dashes, so `|---|` and `:--` separators are errors; use single hyphens (`| :- |`).
2. **`--` in code.** The briefs ban `--` everywhere except TikZ paths. The checker allows `--` and `---` inside code fences and inline code (`count--`); em and en dashes stay banned everywhere.
3. **`:::overview` and `:::related`.** PLAN section 2.1 defines them as used blocks (chapter opener, chip strip, fixed labels). The renderer draws nothing for either and projects forbid them; they are not used.
4. **Cross-file links.** The briefs say links into another part must use registry ids. In the code that applies only to plain `#id` links. `#fig:`, `#q:`, `{{fig:}}` and `{{q:}}` resolve across files with no registry entry. Registry ids still carry the owning file's prefix.
5. **`:::steps` body.** The briefs say the body is "one ordered list" after an optional lead. The code takes the first ordered list as the stepper and shows any blocks after it under the stepper; a leading bold span names the step.
6. **Slide key spelling.** The parser accepts lower case, spaces, zero padding and `L2-14..L2-16`; the checker rejects each of these (S1). Write the exact grammar of section 8.1.
7. **Quick Revision and S6.** The briefs mark Quick Revision sections `{slides:none}`; the checker then warns S6 ("notes only section") for every one of them. The warning is expected.
8. **Trace marks.** `**F**:5` and `**H**:5` cells parse in any table; the legend under the table comes from `config.ui.traceFault` and `config.ui.traceHit` (defaults "F: marked change" and "H: unchanged"; an empty string hides it). Set both in `notes.config.ts` when a subject uses the marks.
9. **Diagram captions.** The briefs require the md caption to equal the TikZ caption. Nothing compares them: the page uses the md caption, and the TikZ caption only reaches `diagrams/index.json`. Keep them equal by hand.
10. **LaTeX notes.** The older briefs have a "Deliverable 1" LaTeX part with prose and `\term`, boxes and `lstlisting`. Part files are now diagrams only; the md file is the only notes text.
11. **Lettered parts.** An older brief said lettered sub-parts are an ordered list whose items start with `(a) ` (that is `1. (a)`); the renderer supports it. The spec forbids `1. (a)` and uses `**(a)**` labels (section 7.4).
12. **Marker density.** An older brief placed a lone marker "wherever the slide changes (usually every one to four paragraphs)". The code accepts that, but the spec (section 6) puts markers on headings and keeps lone markers for headingless blocks.

Two checker warnings conflict with the spec, which wins for writing: the figure note warning above 110 words ("aim for 70"), since the spec sets no length limit on figure notes; and the formula repeat warning, which `MECHANICAL_CHECKS.md` says should count only formulas without digits outside worked blocks. Treat both as hints for the once test, not as limits.
