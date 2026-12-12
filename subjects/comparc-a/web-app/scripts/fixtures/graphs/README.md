# Graph fixture

A scratch project for graphs (`:::graph` figures; design record
`subjects/comparc-a/ratings/graphs/SPEC.md` in the study-notes repo, sections
3, 8.4 and 12, with `DECISIONS.md` and `impl/SYNTAX-NOTES.md` beside it). The
published notes are never edited for a test, so the feature is built and
checked on this project. Nothing is installed: the decks are made with the
`pdflatex` the diagrams already need, from the section pin fixture's
`deck.tex`.

There is no second reader (DECISIONS.md, 2026-12-09), so this folder has no
`graphs.json` and no keep verdicts: an own graph is gated by its `why` and
`from` fields and the rules G1 to G17 only.

| File | What |
| :- | :- |
| `part1.md` | lecture L1, prefix `gx-`: one graph per kind and interaction, each under its own `##` with plain numbered filler, so a tester can name the block on the reading line ("Block curve-2"). 13 graphs, 2 TikZ diagrams, one question, one section with no figure |
| `part2.md` | lecture L2, prefix `gy-`: twelve small graphs in a row (cost), a section pin on `gx-curve` of part 1 (across parts), and a graph as the last block of the page |
| `part1.tex` | the two TikZ diagrams, each with its id in large type: `gx-tikz` (four blocks in a square, between the graphs `gx-family` and `gx-data`) and `gx-tikz2` (two boxes and a diamond) |
| `notes.json` | slide titles for `web-content/slides/notes.json` |
| `broken-variant.md` | a section with `gx-broken`, a fence that is not JSON; appended to `part1.md` for the variant build only (step 6), never in the main build |
| `bad-graphs.md` | the checker's cases, one or more per rule G1 to G17, each line that must raise a rule annotated `%%G5` (read by `scripts/graph-checks.check.ts`, never built; owned by the graph code) |

## Build it

From the study-notes repo root (`REPO`), with `F` the folder of this README
and `P` the section pin fixture (for its `deck.tex`). Every path is under
`/tmp`; the storage prefix is `graphsfix`, so a test tab never touches a real
subject's pins or graph colours.

```sh
REPO="$(git rev-parse --show-toplevel)"
F="$REPO/skill/template/web-app/scripts/fixtures/graphs"
P="$REPO/skill/template/web-app/scripts/fixtures/section-pins"

# 1. decks: L1 is 10 pages at 16:9, L2 is 4 pages at 4:3
rm -rf /tmp/graphs-deck && mkdir -p /tmp/graphs-deck && cd /tmp/graphs-deck
cp "$P/deck.tex" .
pdflatex -interaction=nonstopmode -jobname=L1 '\def\deck{L1}\input{deck}'
pdflatex -interaction=nonstopmode -jobname=L2 '\def\deck{L2}\input{deck}'

# 2. project (new-project.ts refuses a folder that is not empty)
cd "$REPO" && rm -rf /tmp/graphs-fixture
node skill/scripts/new-project.ts --subject "Graph fixture" --out /tmp/graphs-fixture \
  --lecture "L1|Graphs|/tmp/graphs-deck/L1.pdf|16:9" --lecture "L2|Graphs across parts|/tmp/graphs-deck/L2.pdf|4:3" \
  --prefixes gx-,gy- --id graphsfix --storage-prefix graphsfix --tmp-prefix graphsfix \
  --output-dir /tmp/graphs-out --html Graphs_Fixture.html --build-slides

# 3. content, diagrams, the explanation checks as warnings (the filler is not written to the standard)
cd /tmp/graphs-fixture
cp "$F/part1.md" "$F/part2.md" web-content/
cp "$F/part1.tex" tex/parts/
cp "$F/notes.json" web-content/slides/notes.json
perl -0pi -e 's/  checks: \{\n/  checks: {\n    explain: "warn",\n/' notes.config.ts
tex/build-part.sh part1
python3 -I tex/extract_diagrams.py part1

# 4. every check, the build, and the copy to serve (--qa-facts needs paths.output to exist)
mkdir -p /tmp/graphs-out && rm -rf /tmp/graphs-fixture-qa
node web-app/scripts/publish.ts --dry-run --serve-copy /tmp/graphs-fixture-qa
node web-app/scripts/publish.ts --qa-facts

# 5. serve it, from its own folder and port
python3 -I -m http.server 8766 --bind 127.0.0.1 --directory /tmp/graphs-fixture-qa
# open http://127.0.0.1:8766/Graphs_Fixture.html
```

Part 2 has no diagram, so its `tex/parts/part2.tex` stays the stub that
`new-project.ts` wrote and is not built.

After a change to the template, step 2 copies the new app; to keep the
project, copy the template's `web-app` over the project's instead (every file
but `node_modules`, which stays a link) and repeat step 4.

Step 4 ends with `dry run: every check passed` and a `serve copy ... sha256`
line equal to the `build ... sha256` line. check-content prints two warnings
on purpose and nothing else but read items:

- **G13** on `part1.md`: 10 own graphs, more than `checks.maxOwnGraphs` (3).
  The fixture keeps the default so the file total is seen to fire; no `##`
  section holds more than one own graph, so the per section half stays quiet.
- **S6** on `#gx-rev`: the Quick Revision section is notes only (expected for
  every Quick Revision).

The read items are R1 (the filler repeats on purpose).

To read one graph's data table as the page shows it (the values below come
from it):

```sh
node web-app/scripts/graph-checks.ts web-content/part1.md --table gx-curve
```

### 6. The broken graph variant (check 206)

The checker refuses `gx-broken` (G1, the fence is not JSON), so `publish.ts`
would not build it. This variant runs vite directly on a copy of part 1 with
the broken section appended, serves it on its own port, and then puts the
good part 1 back.

```sh
cd /tmp/graphs-fixture
cat "$F/part1.md" "$F/broken-variant.md" > web-content/part1.md
node web-app/scripts/graph-checks.ts web-content/part1.md   # ERROR ... the graph fence is not JSON ... (G1)
rm -rf /tmp/graphs-broken-qa
(cd web-app && node_modules/.bin/vite build --configLoader native --outDir /tmp/graphs-broken-qa --emptyOutDir)
cp "$F/part1.md" web-content/part1.md
python3 -I -m http.server 8767 --bind 127.0.0.1 --directory /tmp/graphs-broken-qa
# open http://127.0.0.1:8767/index.html and go to #gx-broken-sec
```

The card of `gx-broken` must read "This graph could not be drawn (gx-broken)",
the rest of the page must work, and the console must hold one warning that
names it.

## What `--qa-facts` prints

```text
qa    graphs: 26 graph(s), 10 own; <gfn> gx-curve; <gdata> gx-data; <gbars> gx-bars; <gpin> gx-curve under #gx-far; Graph colours under graphsfix:graphlook (with a course, the section graph of the course preferences)
qa    section pins: 3 stretches. <ownpin> gx-own under #gx-own-sec (figure in its own section); <farpin> gx-curve under #gx-far (figure from an earlier section); other part: gx-curve under #gy-cross; none for <adjpins>, <chain> (those checks run on the section pin fixture)
```

`<gbars>` is the first category graph, `gx-bars` (grouped bars); the stacked
bars of SPEC 12.3 are `gx-stack`, the next one.

## Figure numbers

Diagrams and graphs share one run of numbers. In `part1.md`: 1 `gx-curve`,
2 `gx-family`, **3 `gx-tikz` (TikZ)**, 4 `gx-data`, 5 `gx-hues`, 6 `gx-log`,
7 `gx-bars`, 8 `gx-stack`, 9 `gx-area`, 10 `gx-step`, 11 `gx-points`,
12 `gx-two`, 13 `gx-break`, **14 `gx-tikz2` (TikZ)**, 15 `gx-own`. Part 2
continues with `gy-g1` to `gy-g12` and `gy-last` if the page numbers across
parts, or restarts if it numbers per part; either way the caption bar and
every `{{fig:}}` link to the same figure must agree.

## What each section exercises

| Heading id | Content | Exercises |
| :- | :- | :- |
| `gx-graphs` | intro block | the chapter (registry id) |
| `gx-curve-sec` | `gx-curve` (own); block curve-2 holds the link `[raise $f$ to 0.95](#fig:gx-curve?f=0.95)` | one function line, `log2` x with `snap` 1, one slider `f`, the `$$` formula, an `hline` with an expression (limit 5.00), a `point` mark at P = 16 (4.00), one readout, two presets, `digits` 2, Reset; a link that sets a slider (and takes the limit off the frame) |
| `gx-family-sec` | `gx-family` (own) | an ordered one hue ramp (`"colors": "ramp"`, five lines, steps r0 r1 r3 r4 r5), end labels, a `domain` (`f = 0.9` stops at 32, "no value" at 64), legend toggles on a ramp |
| `gx-between` | `gx-tikz` (TikZ) | a diagram between graphs in the shared figure numbers |
| `gx-data-sec` | `gx-data` (from `L1-4`) | five data lines from a slide chart, `log2` x with `ticks`, a unit on both axes, the cursor resting on the four data positions; the words "Miss rate" stand only in its y label (search check 201) |
| `gx-hues-sec` | `gx-hues` (own) | five data series in the five hues (blue, red, green, amber, violet) with marker shapes, one `dash` series (Bound), a grey `hline` mark; legend toggles and the contrast checks |
| `gx-log-sec` | `gx-log` (from `L1-5`) | `log10` on both axes with `ticks`, a `points` series over eleven decades, large x values in the readout and table, a `vline` and a `point` mark on a log axis |
| `gx-bars-sec` | `gx-bars` (from `L1-6`) | grouped bars over four categories, two series, a grey series, a `null` (eqntott has no Unlimited bar; "no value" in the table) |
| `gx-stack-sec` | `gx-stack` (own) | stacked bars, three series with named hues; tops 3.376, 2.376, 4.752 |
| `gx-plain` | 14 filler blocks and a small table, no figure | a long stretch with no graph: the graphs above and below are far off screen while reading here (cost and the `content-visibility` units, SPEC 9.3) |
| `gx-area-sec` | `gx-area layout=stack` (own) | an `area` series and a dashed grey constant line over it, a `band` and a `text` mark, `aspect: "wide"`, the stacked layout |
| `gx-step-sec` | `gx-step` (own) | a `step` series on a snap grid, `aspect: "square"`, a `vline` |
| `gx-points-sec` | `gx-points` (own) | a scatter of twelve `points` with a function line through it |
| `gx-two-sec` | `gx-two` (own); block two-1 holds `[a = 2 and b = 0.5](#fig:gx-two?a=2&b=0.5)` | two sliders, three readouts, two presets, a link that sets both; with `a` at its maximum the `hline` leaves the frame and is named "off this scale" |
| `gx-break-sec` | `gx-break` (own), then `gx-tikz2` (TikZ) | a function with a gap (`1 / (x - 2)` on a 0.1 snap grid): the line breaks and x = 2 reads "no value"; the second diagram for pin boards with both kinds |
| `gx-far` | `## ... {pin:gx-curve}`, seven blocks | a section pin on a graph from an earlier section (`<gpin>`): the pane draws the graph with its slider |
| `gx-own-sec` | `## ... {pin:gx-own}`, `gx-own` (own), six blocks | a section pin on the section's own graph (a slider `t`, `log2` x) |
| `gx-practice` | `:::question` `gx-q-speedup` with `{{fig:gx-curve}}` in its body and in its solution | Practice: no graph is drawn in a question; the link opens the large view over Practice (SPEC 6) |
| `gx-rev` | `## Quick Revision ... {slides:none}` with one recap | the page end of part 1, no figure |
| `gy-twelve` | `gy-g1` to `gy-g12` (all from `L2-2`), each with a slider `s` | twelve graphs in a row for the cost check 203 (median first draw, sum for the twelve) |
| `gy-cross` | `## ... {pin:gx-curve}` in part 2 | a graph of another part and lecture in a section pin; the slider state shared with part 1's copy |
| `gy-last` | `gy-last` (from `L2-4`) | a graph as the last block of the page |

## Values the notes ask for (read with the cursor or the table)

| Graph | Where | Value |
| :- | :- | :- |
| `gx-curve` | P = 16 | 4.00; limit readout 5.00 (at f = 0.95: 20.00, off the frame) |
| `gx-family` | `f = 0.8` line at P = 16 | 4 |
| `gx-data` | `8 KB` line, lowest | 7.5 at 64 bytes |
| `gx-hues` | Beta at count 4 | 4.4 |
| `gx-log` | 64 KB (65 536 bytes) | 1 ns |
| `gx-bars` | espresso, 4096 entries | 11 |
| `gx-stack` | As given, CPI 1, Doubled clock | parts 2.000 0.800 0.576; tops 3.376, 2.376, 4.752; stall parts of Doubled clock 2.752 |
| `gx-area` | Demand at hour 12 | 80 |
| `gx-step` | four frames | 3 |
| `gx-points` | Measured at size 12 | 27.9 (Model 25) |
| `gx-two` | a = 2, b = 0.5 | End value 6.32 |
| `gx-break` | x = 3; x = 2 | 1; no value |
| `gx-own` | 128 KB | 2.1 |
| `gy-g1` to `gy-g12` | input 5 | read from the table (each a different rule) |
| `gy-last` | input 5, the peak | 25 |
