# Graphs: what the implementation does differently from SPEC.md

Written by the implementation agent for the docs, content and fixture agents. The `:::graph` block, its JSON fields and the rule ids G1 to G17 are as SPEC.md 3 and 8.4 define them, with DECISIONS.md applied (no G18, no `web-content/graphs.json`, no REVIEW.md, no `--review`). The points below are the only differences; everything not listed follows the spec.

## Syntax and structure (G1 to G6, lib/graphSpec.ts and scripts/graph-checks.ts)

1. An alias opener (`:::chart`, `:::plot`) is read as a graph and gives a **G1 warning** ("write :::graph"), not an error.
2. **G3 also refuses**: a `preset` value that is not on its parameter's step; `presets` on a graph without `params`; `"stack": true` without `x.categories`; a `point`, `vline` or `band` mark on a category axis; `"colors": "ramp"` with categories, with fewer than 2 series, or with a series type other than `line`, `step` or `area`; `ticks` that are not a rising list of at most 12 numbers (and above 0 on a log scale); a data `x` of 0 or less on a log x axis; a non text `unit`; a readout `digits` outside 0 to 6.
3. **G6** covers every limit of SPEC 3.5: series (5 hues, 6 ramp steps), 40 points a series, 3 parameters, 6 marks, 3 readouts, 4 presets, and 4000 characters of spec text.
4. **G5** `from` must be `"own"` or exactly one slide key (`"L30-27"`); a list or a range is an error. When the project has no slide index the key is checked for its grammar only. A `#fig:<id>?...` link in a project with no graph at all is also G5.
5. **G9** reports the line of the series (or of the `"vline"` / `"point"` mark) at fault; G2, G3 and G4 report the line of the field they name, else the fence's first line.
6. The G13 file total uses `checks.maxOwnGraphs` from the project config (default 3).

## Rule levels (unchanged from the spec)

errors G1 (an alias: warning) G2 G3 G4 G5 G6 G7 G8 G9; warnings G10 G11 G12 G13 G14 G17; read items G15 G16.

## Page (no syntax change)

- `data-view` has one more value, `doc`: a graph shown inside a link peek (Shift click on a `{{fig:}}` link). `inline`, `pin`, `peek` and `card` are as in SPEC 4.4.
- The readout line and the plot's `aria-valuetext` read `Improvement factor P 16. Speedup 4.00` (the x label in full, then each series, joined by ". "). For stacked bars each part is listed and then `Total 3.376`, the top of the bar.
- `publish.ts --qa-facts` prints `qa    graphs: N graph(s), M own; <gfn> <id>; <gdata> <id>; <gbars> <id>; <gpin> <id> under #<heading id>`, picked by: `<gfn>` the first graph with a function series and a slider, `<gdata>` the first data graph (numeric x) with 2 or more series, `<gbars>` the first category graph, `<gpin>` the first `{pin:<graph id>}` marker and the heading above it.

## Fixture

- `scripts/fixtures/graphs/bad-graphs.md` (the checker's cases) is the implementation's; please leave it.
- `part1.md`, `part2.md` and the rest of the fixture are the fixture agent's (they replaced the implementation's first draft). `scripts/graph-checks.check.ts` reads the part files when present and expects (from SPEC 12.2 and 12.3): no graph error; 20 or more graphs; `gx-curve` the Amdahl curve with P = 16 giving 4.00 in its table; `gx-stack` with the first machine 2.000, 0.800, 0.576; facts `<gfn> gx-curve`, `<gdata> gx-data`, `<gbars> gx-bars` or `gx-stack`, `<gpin> gx-curve under #gx-far`; slide keys L1-1 to L1-10 and L2-1 to L2-4; prefixes `gx-` and `gy-`. The fixture passes all of it (47 assertions).
