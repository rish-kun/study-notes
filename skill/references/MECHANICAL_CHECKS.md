# Mechanical checks for the explanation standard (v3)

Rules a content checker script (an extension of `web-app/scripts/check-content.ts`) can enforce on `web-content/*.md` to catch a return of the old failures and of the failures found in early rewrites. Only rules that can be decided from the text are listed. Each rule says what it catches and how likely it is to flag good text. What a script cannot decide is listed at the end; the writer decides it in the final pass of the standard (section 12).

**Levels.** `error` blocks a publish. `warn` is printed with a count per section; the writer fixes it or says in the hand-in why it stands; it never blocks. `read` (R1, R2, F4) is an item the writer resolves by reading and answers in the hand-in; it never blocks. `list` prints material for the writer to go through by hand; it is never a finding.

**These checks set minimums and find repeats.** The old checker had only maximums (figure-note words, term-card words, formula repeats), and every one of them pushed toward shorter text. No rule here limits length.

**New in v3.2 (course plans):** the section "Course plan and source pages" (CP0 to CP6, slide audit S9, P5). These are project checks in `check-content.ts` and `slide-audit.ts`, not writing rules; they are listed here so the checker's whole output has one reference.

**New in v3.3 (dark slides):** rule S10 in the same section, the build metadata of the dark slides (`web-content/slides/dark.json`).

**New in v3.4 (section pins):** rules FP1 to FP8 in the section "Pin markers". They are format checks in `scripts/pin-markers.ts`, run by `check-content.ts`; FP5 to FP8 are warnings the writer answers in the hand-in.

**New in v3.5 (graphs):** rules G1 to G17 in the section "Graphs", for the `:::graph` block (`CONTENT_FORMAT.md` 7.10). Format and guardrail checks in `scripts/graph-checks.ts`, run by `check-content.ts` and by `explain-checks.ts` on one file; G10 to G17 are answered in the hand-in.

**New in v3:** M1 replaced; M2, L5 and Y1 added; the V1 word list widened; notes on N1 and S1. The last section says which of these the checker (`web-app/scripts/explain-checks.ts`) already does. Writers now run the checker before handing in (section 12 of the standard), so every rule here is something a writer sees.

**New in v2:** N6, N7, Q2, Q3, T1, P3, L3, L4, R1, R2, D1, M1, X1, V1; changes to N1, N2, N4, S1, L2 and P1; a third fixture. The rules marked "trialled" were run with a throwaway script on the model and on the six sample files; the counts are in the last table.

## Definitions the rules share

Work on the parsed block tree (the app's `parser.ts`), not on raw lines.

- **Math span:** one inline `$...$` on a single line, or one line of a `$$` display block. Pair the `$` signs per line; pairing across a whole file drifts.
- **Numeric expression:** a side of an `=` that, after removing `\mathbf{}`, `\text{}` and spaces, holds only digits, brackets and the operators `+`, `-`, `\times`, `\cdot`, `/`, `\frac`, `\oplus`. A leading minus sign is a sign, not an operator.
- **Vector expression:** a bracketed list of numeric expressions separated by commas, such as `(0 + 6, 1 + 1, 1 + 2)`, or two bracketed lists of numbers joined by one operator, such as `(0, 1, 1) + (6, 1, 2)`. Spacing commands (`\;`, `\ `, `\,`) are removed first.
- **Computation:** a math span with an `=` in which at least one side is a numeric or vector expression with at least one operator. `$? + 2 + 2 + 7 = 12$` is not a computation (it has an unknown); `$12 - 11 = 1$` is.
- **Operator kinds** in a numeric expression: add, subtract, multiply, divide, XOR. `12 - (2 + 2 + 7)` has two kinds; `3 + 1 + 2 + 3` has one.
- **Worked block:** a `:::solution`, `:::example` or `:::steps` block. A worked example written in the flow (the labels `**Given.**` to `**Answer.**` in running text) counts as a worked block from its `**Given.**` to its `**Answer.**`, or to its `**Check.**` paragraph when no Answer follows.
- **Step line:** one item of an ordered or bulleted list inside a worked block, at any nesting depth. An item that has sub-items is a label line; its sub-items are the step lines.
- **Trace table:** a table of at least three rows whose last column is headed "Why".
- **Prose:** everything except fenced code, inline code spans, math spans, link targets, ids, directive lines and table separator rows.
- **Content words:** the words of a sentence outside math and code, lower-cased, without a short stop list (articles, prepositions, forms of "be" and "have", pronouns).
- **Exempt everywhere:** `:::recap`, `:::terms`, Quick Revision sections, code fences.

## Rules

### Numericals and solutions

| Id | Level | Rule | Catches | False-positive risk |
| :- | :- | :- | :- | :- |
| N1 | error | A step line has at most one bold result (a `= \mathbf{...}` at the end of a chain) and at most two computations. A bold vector counts as one result. Comparisons with no `=` are not computations. A list item under `**Check.**` is a step line. A grid cell with one substituted equation is one item and is N4's business, not N1's. | Several answers on one line, such as "Avg $WT = 22/4 = 5.50$; Avg $TAT = 34/4 = 8.50$; Avg $RT = 12/4 = 3.00$"; a check bullet that packs five sums (8 hits in three later rewrites). | Low. Count bold only after an `=`; bold used to highlight an operand inside an expression is not a result. |
| N2 | error | In any computation, a numeric expression with two or more operator kinds is not followed directly by a bare number. It must pass through an intermediate expression. In the same way, two vectors joined by an operator are not followed directly by a bare vector; the expansion written for each component comes between. | Skipped arithmetic: $(0 + 24 + 27)/3 = 17$, $12 - (2 + 2 + 7) = 1$ and $(0,1,1) + (6,1,2) = (6,2,3)$. Passes $12 - (2 + 2 + 7) = 12 - 11 = 1$ and $(0,1,1) + (6,1,2) = (0 + 6, 1 + 1, 1 + 2) = (6,2,3)$. | Low. Applies only when the whole left side is numeric, so symbolic formulas are untouched. Handle the leading minus sign. Ranges written as `[0..5]` are not expressions. |
| N3 | error | A worked block contains none of: "similarly", "likewise", "the rest follow", "and so on", "continuing the same", "continuing this", "as in the example", "as above", "as before". | Steps replaced by a pointer or a bracketed summary ("Continuing the same chain recovers..."). | Low inside worked blocks. Do not apply to the main flow, where "in the same way" can carry content. |
| N4 | error | Inside a worked block, a table that has two or more all-number columns and is not under **Given.** must show arithmetic by one of three routes. Grid form: every column whose header holds an `=` has a computation in every cell. Trace table: every Why cell that reports a changed value holds a computation or names the rule. Summary: a numbered list earlier in the block has at least as many computation items as the table has rows. | Result tables with bare $CT$, $TAT$, $WT$ values. | Low to medium. A table of counts with one number column is exempt by the two-column condition. |
| N5 | warn | A math span in a worked block with three or more arrows (`\to`, `\rightarrow`) whose elements are bracketed vectors, or which is followed by `=`. | Arrow chains standing in for steps: Work $(3,3,2) \to (5,3,2) \to (7,4,3)$. | Medium, so warn only. A service order or a graph cycle written with arrows is legitimate; the vector condition excludes most of those. |
| N6 | warn | Second collection. In a worked block, a table with no computation in any cell, not under **Given.**, in which every numeric cell already appears as a bold step result of the same block, when the block also holds a collected vector line (a math span of the form `X = [...]`) for the same values. | "Summary of all metrics" tables after the results were already collected as vectors. | Low to medium. The final comparison table of a lettered solution (one row per part) draws its cells from averages, not from one vector, and is not flagged. |
| N7 | warn | Circular check. A `**Check.**` paragraph that contains "total turnaround minus total burst", or more generally one whose only computation is the block's Method formula applied to column totals. | A check that runs the step's own formula backwards. | Medium; the general form needs the Method formula to be parsed. Start with a per-subject phrase list. Not trialled. |
| S1 | error | Every `:::solution` has one of these forms. **Worked:** the labels `**Given.**`, `**Find.**`, `**Method.**`, `**Check.**`, `**Answer.**` in that order, and between Method and Check an ordered list of at least two items, a grid-form table, or a trace table. A two-phase example keeps one `**Check.**` label, with one named line per phase under it. **Conceptual:** `**Answer.**` then `**Why.**` then an ordered list of at least two items. **Lettered:** the worked form with bold part labels `**(a)`, `**(b)` between Method and Check; a part may hold `**Why.**` and `**Common wrong answer.**`. Every `:::example` has the worked form. | One-paragraph solutions, solutions with no check, trace solutions with a table and nothing else, examples with no stated method. | Very low: the labels are fixed by the standard, so absence is a real miss. A lettered solution whose parts have different inputs may repeat the full label set per part; one complete form is enough to pass. |
| S2 | warn | A conceptual-form solution with more than six computations. | A numerical answered in the lighter form to avoid the labels. | Low. |
| S3 | warn | A conceptual-form solution, or a "why" part of a lettered solution, without `**Common wrong answer.**`. | The misconception part being dropped. | Low. Some questions have no typical wrong answer; the writer decides and says so. |
| S4 | warn | Between a `:::steps` card that holds three or more computations and the next heading, a paragraph starts with `**Check.**`. | Worked steps in the main flow with no check. | Low to medium. A steps card that states a general procedure with numbers only as illustration may be flagged. |
| Q1 | warn | A `:::question` contains "first two steps", "first three steps", "first N steps" or "only the first". | Questions that ask for part of the method, which invite partial solutions. | Low. |
| Q2 | error | A list item in a `:::question` starts with a number and then a part letter: `1. (a)`, `2. (b)`. Parts are lettered once. | Parts numbered twice. Trialled: 3, 4 and 8 hits in the three early rewrites, 0 in the model. | Very low. |
| Q3 | warn | Replayed working. Inside a `:::solution`, count the table rows and step lines whose sequence of math spans (at least three spans, bold removed, spaces removed) is identical to that of a row or step line earlier in the file and outside this solution. Flag the solution at four or more. | A question that is the worked example again: 14 identical trace rows in the bounded-buffer rewrite, 15 identical pass lines in the Banker's rewrite. Trialled: 0, 14, 15 in the early rewrites, 0 in the model and in the old versions. | Low. A solution that rightly reuses the lecture's Given grid is not hit, because Given rows have no computation and the working differs. |

### Structure of an explanation

| Id | Level | Rule | Catches | False-positive risk |
| :- | :- | :- | :- | :- |
| H1 | error | The first block after a `##` or `###` heading (slide markers skipped) is a paragraph of at least 8 words outside math. Exempt: a heading followed directly by another heading. | Sections that open with a formula, table, list or callout. | Low. |
| H2 | warn | The first sentence of that paragraph has at most 30 words outside math and at most 3 math spans. | Definition-first openers loaded with symbols ("Consider the lecture's $6$-disk RAID-DP group consisting of four data disks ($D_0, D_1, D_2, D_3$), one row parity disk ($P$)..."). | Medium. A plain opener can name three symbols; hence warn. |
| T1 | warn | In a `:::steps` card, two consecutive numbered items whose bold labels have at least four words and share their first three. | Alternatives written as two numbered steps ("Pick who runs under SPN", "Pick who runs under SRTF"). Trialled: 1 hit in the SJF rewrite, 0 elsewhere. | Medium. Short labels such as "Row 0", "Row 1" are exempt by the four-word condition. The writer decides whether the steps are a real sequence. |
| L1 | warn | A prose sentence outside worked blocks, tables and lists has more than 35 words outside math, or a bracket of 15 words or more. Link targets are not brackets. | Content packed into long sentences and long brackets. | Medium. Report the count per section; a rising count is the signal. |
| L5 | list | Every sentence of more than 25 words outside math, in every block type: question parts, box bullets, Answer lines, list items and figure notes included. A list item that holds a computation is skipped. Printed with its word count. | The long sentences L1 does not look at. In one later rewrite a section had 33 sentences over 30 words, most of them in question parts and box bullets, and L1 reported 2. | A work list for step 6 of the final pass, never a finding: 25 is a soft target. |
| L2 | warn | The first time an all-capitals token of 2 to 6 letters appears in a file, in any block type (a table cell, a box, a steps card and a figure note included), the same sentence or cell holds its expansion in the pattern "Words Words (ABC)" or "ABC (words)". A per-project list exempts tokens the reader already knows. | Abbreviations and short forms used before they are defined ("In CS" in a table cell, `TAT` in a steps card). | Medium; depends on the exempt list. Tokens inside math and code are skipped. |
| L3 | warn | A prose sentence holds more than one prose bracket. Not counted: a bracket that holds only a math span, a code span, a link, an abbreviation or a single letter; brackets inside math and code. | Remarks stacked in brackets. | Low. Trialled: 0 in the model and the rewrites, 2 in one old section. |
| L4 | warn | A bold span of six or more words sits inside a bracket, or inside a sentence of more than 25 words. | A long slide phrase packed into a sentence in place of standing in its own. | Medium. Bold step labels in worked blocks are exempt. Not trialled. |
| P1 | warn | Phrases with no content: "it is important to note", "it is worth noting", "it should be noted", "as mentioned above", "as discussed earlier", "as explained above", "in this section", "plays a crucial role", "plays a vital role", "needless to say", "ingenious", "we return to", "as we will see", "later in this section". The existing navigation check stays. | Useless prose of the kinds in section 8 of the standard, including pointers forward. A pointer to a table that comes many lines later ("Row 1 of the table below") is left to the writer's reading, because the same words are right directly above a table. | Low. |
| P2 | error (self-test) | The checker's own test suite includes a fixture with "Imagine we have", "Now imagine", "Think of it like this", "Notice that", "Easy, right?", "Here is the trick", "This is where X comes in", "So our P column becomes", "Remember the rule:", and it must produce zero findings. | A later checker change that bans explanation scaffolding or references again. | None. It tests the checker, not the notes. |
| P3 | warn | The paragraph directly before a `:::steps` or `:::example` block ends with a sentence that starts with "Here is", "Here are", "The following", "Below is", "Let us" or "Now let us". | Announcing a block that has its own title. Trialled: 3 hits in the SJF rewrite, 0 elsewhere. | Low to medium. "Here is the trick" in the middle of a paragraph is not hit; only the last sentence before a titled block is tested. |

### Repeats

| Id | Level | Rule | Catches | False-positive risk |
| :- | :- | :- | :- | :- |
| R1 | read | Near-duplicate sentences. Within one `##` section, two sentences or list items in different blocks, each with at least eight distinct content words (math spans count as words), where the smaller set shares at least 80 percent of its words with the other. Skipped: `:::question`, `:::explain`, `:::diagram`, `:::widget`, tables, and sentences that start with a recipe label. | A box bullet that repeats a sentence of the flow; a solution that retells a case from the text. Trialled: 12 pairs in the SJF rewrite (the recap bullets and both reused cases among them), 43 in the Banker's rewrite, 0 in the bounded-buffer rewrite, 0 in the model and the old versions. | Medium to high on parallel worked examples, whose lead sentences match by design. Print the pairs as candidates for the repeat scan; the writer decides. It does not catch a repeat in new words ("the symmetry" said four ways). |
| R2 | read | The same computation in two blocks. A computation with at least two operators, bold and spaces removed, appears in two or more different blocks of one `##` section. | A case worked twice with the same numbers. Trialled: 5 in the SJF rewrite (4 are the two reused cases), 7 in the Banker's rewrite (the copied passes), 0 in the bounded-buffer rewrite, the model and the old versions. | Low to medium. A total recomputed in the checks of two examples on the same data is a legitimate hit. |

### Slides and figures

| Id | Level | Rule | Catches | False-positive risk |
| :- | :- | :- | :- | :- |
| C1 | warn | Slide copy. For each slide text line with five or more content words (from `src/L*.txt`), find notes sentences or list items mapped to that slide. Flag one when it holds at least 80 percent of the slide line's content words, adds fewer than 8 content words of its own, and its paragraph or list item has none of: "because", "so", "since", "which means", "for example", "unlike", "otherwise", "that is why". A sentence of the form "The slide writes: **...**." is exempt when the sentence before it carries one of those words. | Slide bullets restated in the slide's words ("Each process must a priori declare its maximum use of every resource type."). | Medium, so warn. Short definitions sit close to the slide by nature. Picture-only slides have no text and are not covered; the writer covers them by looking at each slide. |
| F1 | error | Every `:::explain` has at least two sentences and at least 25 words. There is no maximum. | One-sentence figure notes that only list what is drawn. | Low. |
| F4 | read | A `:::explain` that passes F1 but names nothing the reader can find: no math span, code span, digit or number word ("zero", "first", "top"), no quoted or bold label ("Ready", **Running**), and no drawing feature (a hue or mark word before a drawing element, "the dashed arrow", "the grey cells", or an element "marked", "labelled" or "named" something). Printed as a read item, never a failure. | A note that says what the figure shows and how to look at it, but not one thing to find (spec section 9, part 3). Until v3.1 this was part of F1 and failed a 45-word note whose only fault was "zero" written as a word. | Medium: a diagram of a process or a classification can name its thing to find in words the script does not know. The writer reads the note against the drawing. |
| F2 | warn | Every `:::explain` has a sentence that begins with or contains a reading verb: start, follow, look, read, trace, find, compare, notice, watch, locate, count. | Notes that describe without telling the reader how to read the figure. | Medium (a good note can use another verb), so warn. |
| F3 | warn | Every `:::diagram id` is named by `{{fig:id}}` in a paragraph or worked block of the same `##` section. | Figures dropped in with no sentence saying what they are for. | Low. |
| D1 | warn | A `{{fig:id}}` reference stands before the `:::diagram id` block and is not in the paragraph directly before that block. | A figure cited before it is shown (trace rows that say "box 1 in the figure" when the figure comes after the trace). Trialled: 3 hits in the bounded-buffer rewrite, 0 in the model. | Low. It does not catch a figure that is placed late and never cited early; the writer's cold read covers that. |
| M1 | warn | A `{slides:...}` marker on a line of its own directly above a heading. It belongs on that heading line. A lone marker above a paragraph or a block is right, because a marker sits where its slide's content starts, and is never reported. | A marker that the parser attaches to the heading anyway, written where a reader of the source does not expect it. | Very low. The model has two lone markers, above a steps card and above a question; both pass. |
| M2 | warn | A marker on a heading line that names more than one slide (a range `L5-53..55` or a list `L5-51,L5-52`). | Separate slides merged into one heading range. The slide panel follows the reader marker by marker, so a range shows one passage for several slides and stops following. 2 headings in a later bounded-buffer rewrite. | Low. A range is right only on a lone marker above one block that walks several slides (a steps card with one step per slide), and that is not a heading line. |

### Pin markers

Run by `check-content.ts` through `scripts/pin-markers.ts` (pure: text in, problems out; tests in `scripts/pin-markers.check.ts` on `scripts/fixtures/section-pins/bad-markers.md`). The format is `CONTENT_FORMAT.md` 8.8; when to pin is section 9 of the standard. Dormant while no part file contains `{pin:`. FP1 is found on the raw lines (as the slide audit's S1 is); FP2 to FP8 run on the parsed blocks and the stretches of `buildPinStretches` over every part file at once, so a stretch may keep a figure of an earlier part. A file with an FP1 error skips its other FP rules. `slide-audit.ts` and `explain-checks.ts` read the files through `withoutPinMarkers`, so a pin marker never changes S1, S7, M1, M2 or H1.

| Id | Level | Rule | Catches | False-positive risk |
| :- | :- | :- | :- | :- |
| FP1 | error | Marker grammar and placement: the body is one diagram id or `none`, no spaces, lower case; at most one per line; on a heading it stands after `{slides:...}` and before `{#id}`; alone it has the line to itself with a blank line before and after. Not on a `#` heading, a directive opener, inside a directive body, a list, a table, a paragraph, a code fence or display math; not between a figure and its note or a question and its solution; not directly above a heading or `:::terms`. A marker in inline code or escaped (`\{pin:`) is text and not reported. | A marker that the page would drop or misread | Very low |
| FP2 | error | The id is not the id of a `:::diagram` or `:::graph` of this page. | A pin of a figure that was renamed or never drawn | None |
| FP3 | error | Empty stretch: no block is pinned. The marker is followed at once by a heading or another pin marker, the file ends, or the figure is the last block of its own stretch. A heading alone is not a pinned block. | A marker left behind after its passage was moved | None |
| FP4 | error | Forward pin: the figure's `:::diagram` comes after the end of the stretch (in a later section, or a later part file in the order of `config.parts`). | A passage that reads a figure the reader has not reached | None |
| FP5 | warn | A stretch with fewer than 3 pinned blocks and under 120 words (a question's words include its solution). | A pin that flashes by | Medium: one long question with its solution is a single block; the 120 word floor lets it pass |
| FP6 | warn | A stretch whose figure lies outside it does not name the figure (`{{fig:id}}` or `](#fig:id)`) in its first three blocks. Each stretch of a chain is tested on its own. | An earlier figure appearing beside a section that never says why | Low |
| FP7 | warn | More than 8 stretches in one part file, or one stretch of more than 30 top level blocks. | Pins used as decoration, and a pin left on long after the text moved on | Medium: a long trace may rightly run past 30 blocks; the writer says so in the hand-in |
| FP8 | warn | A marker that changes nothing: `{pin:none}` where no figure is in force, or the id that is already in force. | A stray marker | Very low |

### Graphs

Run by `check-content.ts` through `scripts/graph-checks.ts` (pure: the part files, the slide keys and the config in, findings out; tests in `scripts/graph-checks.check.ts` on `scripts/fixtures/graphs/bad-graphs.md`, one case that fires and one neighbour that must not per rule). `explain-checks.ts` runs the same rules on one file, without the slide index (G5 then checks `from` for its grammar only). The format is `CONTENT_FORMAT.md` 7.10; when a graph is warranted is section 9 of the standard. Dormant while no part file has a `:::graph` (or its aliases `chart`, `plot`). Printed as `web-content/<file>:<line>: <message> (Gn)`; the summary line gains `N graph(s) (M own)`. There is no second reader: an own graph is gated by its `why` and `from`, these rules and the writer's own answer in the hand-in.

| Id | Level | Rule | Catches | False-positive risk |
| :- | :- | :- | :- | :- |
| G1 | error (an alias: warn) | The block: `:::graph <id>` with at most `layout=split` or `layout=stack`; no `{#id}`; the id is `[a-z][a-z0-9-]*`, has the file's prefix and is no other figure's; the body is a caption paragraph, at most one `$$` block and exactly one `graph` fence, in that order, nothing else; the fence is a JSON object of at most 4000 characters. An alias `:::chart` or `:::plot` is a warning. | A block the page would draw as "could not be drawn" | None |
| G2 | error | A field the spec does not define, at any level. | A misspelt field silently ignored ("colour", "lable") | None |
| G3 | error | A missing, malformed or contradictory field: types, ranges, `min` below `max`, a log scale from 0, a value off its step, `fn` and `data` together, bars without categories, a ramp of fewer than 2 series, over categories or with a type other than `line`, `step` or `area`, a `y` range missing on a graph with parameters, a mark that names no series; also a preset value off its parameter's step, `presets` without `params`, `"stack": true` without categories, a `point`, `vline` or `band` mark on a category axis, `ticks` that are not a rising list of at most 12 numbers (above 0 on a log scale), a data x of 0 or less on a log x axis, a `unit` that is not text, a readout `digits` outside 0 to 6. | A spec the page cannot draw as meant | None |
| G4 | error | An expression that does not compile, with the character position; a control character in any string (a single backslash before a TeX command). | A typo in a formula; `"\frac"` | None |
| G5 | error | `from` is neither `own` nor exactly one slide key of `index.json` (a list or a range is an error; without a slide index the key is checked for its grammar only); a `#fig:<id>?name=value` link whose figure is not a graph (or in a project with no graph), whose name is not its parameter, or whose value is out of range or off a step. | A link that sets nothing | None |
| G6 | error | Over a limit: 5 series by hue or 6 in a ramp, 40 points a series, 3 parameters, 6 marks, 3 readouts, 4 presets, 12 categories, 4000 characters. | A data dump; a rainbow | None. A bigger chart is two graphs or TikZ |
| G7 | error | `why` missing, under 12 words, or holding a stock phrase: "visual aid", "to visualise", "to visualize", "for better understanding", "for a better understanding", "to make it clear", "to make it clearer", "to make it interesting", "for completeness", "to break up the text", "as an illustration", "to illustrate the concept". | A graph nobody decided on | Low |
| G8 | error | A parameter that no series, mark or readout uses. | A slider wired to nothing | None |
| G9 | error | At the authored values: a function series with no finite value at more than 5 percent of its positions, or wholly outside the y range; a data point outside a fixed range; a `point` or `vline` mark outside the x range. | An empty frame; a clipped chart | Low |
| G10 | warn | A slider with no visible effect: from its `min` to its `max`, with the others at their values, no series and no mark moves by 2 percent of the y range anywhere. A readout alone does not count. | A slider added because it was possible | Medium: a slider whose effect shows only in a readout is flagged on purpose |
| G11 | warn | Few values: no `fn` series and six data values or fewer in the whole graph. | The three bar chart | Medium: a slide's chart with six values is legitimate; answer it in the hand-in |
| G12 | warn | A straight line: one `fn` series, no parameters, both scales linear, within half a percent of the y range of the line through its ends. Or a constant. | A proportion drawn as a picture | Low. Not raised when the line is one of several series |
| G13 | warn | Density: more than one own graph in a `##` section, or more than `checks.maxOwnGraphs` (default 3) own graphs in a part file. | Graphs as a habit | Low |
| G14 | warn | The note: a graph with parameters whose `:::explain` names none of them (no label, no symbol); a hue word in the caption or note that no series or mark of the graph has; in a ramp graph any hue word but blue. | A note that says nothing to try; "the red line" on a graph without one | Low |
| G15 | read | A data graph of which 80 percent or more of the y values stand in one Markdown table of the same `##` section, with the table's line. | A graph that repeats a table | High: a slide's chart is often rightly beside the table read from it. The writer says which of the two carries the lesson |
| G16 | read | A `why` that names no feature of a shape. Word list: flatten, level, ceiling, limit, floor, peak, minimum, maximum, lowest, highest, dip, rise, fall, climb, steep, knee, bend, cross, gap, widen, narrow, faster than, slower than, share, grows, shrinks, linear, doubles, halves, saturate. | A justification that describes the topic, not the picture | Medium |
| G17 | warn | A graph with a slide in `from` whose block is not mapped to that slide by its slide marker. | A redrawn chart placed away from its slide | Low |

Existing rules that also cover graphs, with no new id: a figure without `:::explain` (error); F1, F2, F4 on the note; F3 and D1 on `{{fig:id}}`; S5; FP1 to FP8; the warning on white, black, darker and lighter in a note; P1 on the id. `checks.minFigures` and `exactFigures` count diagrams and graphs that redraw a slide, **never own graphs**, so no target can be met by adding one.

### Format

| Id | Level | Rule | Catches | False-positive risk |
| :- | :- | :- | :- | :- |
| X1 | error | Prose holds no em dash (U+2014), no en dash (U+2013) and no two hyphens in a row. Fenced code, inline code spans, table separator rows and ids are skipped, so `counter--` in code passes. | Dashes in prose, without flagging C code. | Very low. Trialled: 0 in all seven texts. |

### Course plan and source pages

Run by `check-content.ts` (CP5 and S9 through `slide-audit.ts`). CP1, CP3 and CP4 run only when their file exists in `web-content/`. CP7 runs when `course-plan.json` is in the project folder, and in every project made from a plan (`plan` in `notes.config.ts`, written by `new-project.ts`), where a missing copy is itself an error; a project without a course plan is checked as before. The slide audit's S1 to S9 (`CONTENT_FORMAT.md` 8.4) are not the solution rules S1 to S4 above; this table names its rule "slide audit S9".

| Id | Level | Rule | Catches |
| :- | :- | :- | :- |
| CP0 | error with `--strict`, else warn | A part still holds the scaffold's "Unwritten scaffold stub" paragraph. One line per part. | An unwritten scaffold being published. |
| CP1 | error | `topics.json`: every topic in scope names a section that exists in a part of one of its units (`units`, or the older `unit`), or has an `out` reason. A topic no section claims yet, or one still `open` (waiting for the user), is an error with `--strict`, a warning without. | Syllabus topics the notes never teach, apart from slide coverage. |
| CP3 | error | `practice.json`: every problem of every sheet names a question id that exists, or `{"drop": "<reason>"}`; the question's text names the sheet's label. No question yet: error with `--strict`. | Assigned practice problems dropped silently or not attributed. |
| CP7 | error | `course-plan.json` in the project folder: every topic of this page's units (and every open or out topic with no unit yet) and every sheet problem and selected paper question the plan assigns to them has its record in `topics.json` and `practice.json`, with the plan's units and status. Computed from the plan, never from the ledgers. In a project made from a plan, the copy must exist and have the sha256 recorded in `notes.config.ts` (`plan.sha256`), and the approved plan (`plan.approved`) must still have it; after an edit of the approved plan, run `intake.ts plan` again, get approval, then `new-project.ts --sync`. | A record lost by the scaffold or an edit, which would shrink the CP1 and CP3 totals silently; a plan copy deleted or edited in the project, or an approved plan changed without the plan step. |
| CP4 | error | `conflicts.json`: each entry names a section that exists, sets `follows`, and that section links (`#slide:`) each side that is a key. | A disagreement between sources settled without telling the reader. |
| CP5 | error | A marker that names notes pages lists its unit's slides first, and names notes pages of its own unit only. | Notes pages driving the side panel, or a page mapped under the wrong unit. |
| CP6 | warn | A mapped page of a source shown as `link` that no `#slide:` link opens. | A quoted or contested notes page the reader cannot open. |
| slide audit S9 | error, whenever `index.json` exists | Every page of every configured deck and shown source is in `index.json`, the counts match the config, and the WebP the page will load exists and is not empty. The image of a key is found by the page's own rule (`slideImageKey` in `src/lib/parser.ts`: the file name is the key), and an `index.json` entry that names another file is an error. | A page shipped without its image (a build that skipped the sources, or a renamed image). |
| dark slides S10 | error, whenever `index.json` lists slides and `slideDark` is not `false` | `web-content/slides/dark.json` exists, has the classifier's version (`DARK_VERSION`) and the `stamp` of `index.json` (its slide count and `totalBytes`), else "run node web-app/scripts/build-slides.ts --dark-meta"; every key of it and of `notes.json` `dark` is a slide of `index.json`; every plan is `"keep"` (`"fold"` too in `notes.json`) or an object of `img`, `cut` and `box` lists of four integers whose rectangle touches the slide. The rules live in `scripts/slide-dark.ts` (`checkDarkMeta`). | A dark slide built from old metadata (after the decks were rebuilt), so a photograph is darkened or a dark panel inverted; an override that names no slide. |
| P5 | error | A `part*.md` in `web-content/` that `config.parts` does not list. | An old revision bundled into the page by the Markdown glob. |

### Lists for the writer

| Id | Level | Rule | Use |
| :- | :- | :- | :- |
| V1 | list | Print every prose sentence, box bullet and Answer line that holds a strong word. v2 list: always, never, only, every, any, all, none, both, cannot, must, exactly, at most, at least, the same, still. v3 adds: each, no, whenever, forever, guaranteed, smallest, largest, shortest, longest, minimum, maximum, best, worst, optimal. Print each with the nearest table or trace above it. The list is `CLAIM_WORDS` in `explain-checks.ts`; the spec's final pass step 2 prints the same words and `explain-checks.check.ts` fails if the two differ, so writers never search again for a word the tool lists. | The starting list for the claim check (section 10 of the standard, step 2 of its final pass). Between a quarter and a third of all sentences are listed, so it is a work list, not a finding. The three false sentences of one otherwise correct later rewrite held "smallest", "whenever" and a dropped "may"; the v2 list had none of the three. |
| Y1 | list | Print every distinct single letter, subscripted letter and short identifier used in math or code spans, with the line of its first use and the line of the first sentence of the form "X, the ...", "X is ..." or "(X)" after its name. Mark a name whose first use comes before that line, and a name that has two such sentences. | The starting list for the names table (section 7 of the standard). Later rewrites: `n` as a capacity and as a semaphore; $k$ as a count and as an index; $A$, $C$ and $R$ with two or three meanings each. | A work list. The script cannot tell whether two definitions mean two things; the writer decides. |

### Briefs

| Id | Level | Rule | Catches | False-positive risk |
| :- | :- | :- | :- | :- |
| B1 | error | No writer brief contains a phrase from the spec's "Never in a brief" line ("concise", "compact", "tight", "terse", "succinct", "minimal prose", "drop the narration", "one line is enough", "get to the point", "no repeated numbers"), the old "one line where", or a word limit with a number ("at most about 70 words", "no more than 60 words", "a 50-word limit") on explanations, notes, solutions, answers, steps, paragraphs or sections. A positive instruction is reported however many of these it holds ("Keep every explanation concise and compact" is one error). Skipped: lines under a heading that names the list as banned ("Never in a brief", "Banned phrases", "Phrases to avoid", "Forbidden", "Do not write") up to the next heading of the same or a higher level; lines between `<!-- B1 examples -->` and `<!-- /B1 -->`; fenced code; file names; and a line that says never, do not, must not, banned, forbidden or avoid with every phrase inside quotes or a code span (the spec's own lead-in). Files: `*BRIEF*.md` whole; `AGENTS.md` and `CLAUDE.md` only in sections whose heading is about writing or binds every agent (writer, writing, wording, content, notes text, explanations, rules: the scaffold's `## Rules` binds the writers too); any file whole with `--brief`. | The old rules coming back through a new brief or through the writer section of the project instructions. | Low. Word limits for term cards and widget instructions name neither explanations nor notes and stay allowed. An unquoted "do not be concise" is still reported: quote it. |

## Changes to the existing checker

| Existing rule | Change |
| :- | :- |
| `MAX_EXPLAIN_WORDS` warning (110, "aim for 70") | Remove. Replaced by the floor F1. |
| Formula repeat warning ("state it once", `MIN_FORMULA_REPEATS`) | Count only formulas that contain no digit, and skip worked blocks. A rule written again with numbers in place is a worked step, not a repeat. Repeats of numbers are R2's job. |
| Navigation wording (`RE_CHATTER`) | Keep as it is. It does not match the scaffolding phrases in P2. |
| Question has a solution | Keep, and add S1. |
| Dash check | Replace with X1, so that code is skipped. |

## Regression fixtures

Three fixtures make the rule set itself testable. The first two ship with the template, in `template/web-app/scripts/fixtures/explain/`, and `explain-checks.check.ts` runs them (every publish runs it too):

1. **Must pass:** `model-raiddp.md`, the model RAID-DP section of `EXPLANATION_SPEC.md` section 11 (the v3 text). Expected: zero errors, zero warnings, zero read items.
2. **Must fail:** `old-raiddp.md`, the RAID-DP section of the notes the student could not learn from. Expected at least: N2 (12 hits), N3, S1, Q1, H2, L1.
3. **Must warn on repeats** (developed on the OS project, in its `notes-kit/samples/new/`; not shipped): three early rewrites that passed the v1 rules and still repeated themselves. Expected at least: Q2 in all three; Q3 in two of them; R1, R2, P3 and T1 in the SJF rewrite; D1 in the bounded-buffer rewrite. The unit tests in `explain-checks.check.ts` carry reduced cases of each of these rules.

### Trial of the v1 rules (unchanged from v1)

A rough trial (a throwaway script, per-line math pairing) gave the following, which is also a baseline for what a rewrite must clear. The model row was the v1 model.

| Text | N1 | N2 | N4 | S1 | F1 | H1 | L1 |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Model RAID-DP section | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Old RAID-DP section (full) | 0 | 12 | 0 | 1 | 0 | 0 | 6 |
| L9 part 3, full | 0 | 12 | 0 | 13 | 1 | 3 | 29 |
| L9 part 3, concise | 3 | 14 | 0 | 13 | 13 | 3 | 11 |
| L4 CPU scheduling | 21 | 26 | 6 | 30 | 7 | 0 | 21 |
| L5 synchronization | 0 | 1 | 0 | 25 | 7 | 0 | 14 |
| L6 deadlocks | 0 | 1 | 0 | 22 | 3 | 2 | 0 |

That trial covered N1, N2, N3, N4, N5, S1 (the Method, Check and Answer labels only), Q1, H1, H2, L1 and F1. Two things in it shaped the rules. Counting every bold number as a result flagged a Hamming line that bolds an operand, so N1 counts bold only after an `=`. Flagging every arrow chain caught disk head paths and graph cycles, so N5 is a warning limited to vectors.

### Trial of the v2 rules

A second throwaway script ran the new rules on the v2 model and on six sample files of the OS project (developed on; not shipped). Counts are hits; for R1 they are sentence pairs.

| Text | Q2 | Q3 | R1 | R2 | D1 | P3 | T1 | X1 |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Model RAID-DP section, v2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Early rewrite, SJF and SRTF | 3 | 0 | 12 | 5 | 0 | 3 | 1 | 0 |
| Early rewrite, bounded buffer | 4 | 14 | 0 | 0 | 3 | 0 | 0 | 0 |
| Early rewrite, Banker's | 8 | 15 | 43 | 7 | 0 | 0 | 0 | 0 |
| Old SJF and SRTF | 3 | 0 | 0 | 0 | 2 | 0 | 0 | 0 |
| Old bounded buffer | 4 | 0 | 0 | 0 | 2 | 0 | 0 | 0 |
| Old Banker's | 8 | 0 | 0 | 0 | 6 | 0 | 0 | 0 |

What the trial showed, and what it did not:

- Q3 flagged one solution in the bounded-buffer rewrite (14 rows: the copy a reader had found by hand) and two in the Banker's rewrite (15 lines together): the Stallings solution, also found by hand, and the solution for the refused request of $P_0$, which no reader had listed and which was not read by hand.
- R1 and R2 found the reused cases in the SJF rewrite and the copied passes in the Banker's rewrite. They found nothing in the bounded-buffer rewrite, whose repeats are the same point in new words. That kind stays with the writer's repeat scan (final pass step 3).
- Two earlier versions of R1 each flagged one pair in the model: two short sentences that share topic words, then the stems of the two questions. Requiring eight distinct words on both sides, counting math spans as words and skipping question blocks brought the model to zero.
- Not trialled: N6, N7, L4, M1 as a rule (lone markers were only counted), the changes to N1, N2, N4, S1 and L2. The model was read against them by hand: its two steps cards, its lettered solution and its conceptual solution fit N1, N2, N4 and S1; it has no second collection and no bold phrase of six words.

## Left to the writer's reading on purpose

A script cannot decide these reliably. The writer decides them in the final pass of the standard (section 12); the spec section that sets each rule is named.

- Whether the problem really comes before the definition, and whether the plain statement is plain (section 3).
- Whether the numbered steps of a card are a real sequence, beyond the label test T1 (section 3).
- Whether each step's reason is the right reason, and whether a decision lists all the candidates (sections 4 and 5).
- Whether a question changes the path: which branches the examples fire and which the questions fire, and whether a conceptual question asks for an argument the text has not made. Q3 only catches copies (section 5).
- Whether each number has a visible source (section 4). A script can list numbers that appear for the first time as operands, but slide data, earlier sections and figures make that list noisy.
- Whether a collected result is present after each group of steps, and whether a check could fail (section 4).
- Whether a slide point's added sentence is a real reason or only a longer rewording, and coverage of picture-only slides (section 6).
- Whether every term and symbol is defined before use, whether a label keeps one meaning, and whether a sentence stacks nouns (section 7). L2 covers abbreviations only; L5 and Y1 only print lists.
- Whether a passage is a view, a reference or a repeat when the wording differs (section 8). R1 and R2 catch repeats that keep the words or the numbers.
- The delete test in both directions (sections 1 and 8).
- Whether a strong sentence is true against the section's own tables, and whether a slide hedge was kept (section 10). V1 only prints the list, and it cannot see the slide.
- Whether a check could fail, and whether a two-phase example has one check per phase (section 4).
- Whether a worked solution's trace table narrates its first two rows, and whether a widget's line is said again in the prose above its block (sections 4, 8 and 9).
- Whether a figure sits where its content is built when nothing cites it early, and whether a figure note matches the drawing (section 9).
- Whether a passage really keeps reading its pinned figure, and where it stops (section 9, the cover test). FP5 to FP8 catch only pins that are too short, too many, too long, unnamed or stray.
- Whether the numbers are correct. Verified-number lists in the checker catch known values; new examples need recomputation (section 4).

## v3 changes and their state in the checker

Every v3 rule below is in the checker (v3 update, 2026-12-06; tests in `explain-checks.check.ts`). `node web-app/scripts/explain-checks.ts <file> --claims` (from the project folder) prints the errors and warnings plus the three work lists (V1, Y1, L5); the work lists never change the exit code.

| Rule | v3 change | In the checker now? |
| :- | :- | :- |
| M1 | Only a lone marker directly above a heading is reported | Yes (the ruling was applied when the checker was built) |
| M2 | A range or a list of slides on a heading line | Yes (warning; a lone range above one block that walks several slides is allowed) |
| V1 | Fourteen more strong words | Yes; each line lists every strong word and the nearest table above |
| L5 | List of sentences over 25 words in every block type | Yes (work list) |
| Y1 | List of letters and short names with first use and definition | Yes (work list; marks use before definition, double definition, math and code spellings; cannot tell two meanings apart) |
| N1 | Check bullets are step lines; one equation per grid cell is one item | Yes, unchanged behaviour; the wording now says so |
| S1 | One `**Check.**` label with one line per phase | Yes, unchanged behaviour: a second `**Check.**` label is not needed and not written |
| Fixture 1 | The v3 model | Yes: the fixture holds the v3 text and gives zero findings |
| F1, F4 (v3.1) | A named state, step or feature is a thing to find; a note with none is a read item, not an error | Yes (F4 is a read item; tests: the "arrow marked zero" note, a quoted state, a note with nothing to find) |
| B1 (v3.1) | Spec vocabulary ("tight", plus "terse", "succinct"); quoted prohibitions and named sections exempt, a positive instruction with two phrases is not; numbered word limits; writer sections of AGENTS.md | Yes (tests for each case, and a test that the banned list matches the spec's "Never in a brief" line) |
| Final pass step 2 | The search list is derived from the checker | Yes (the spec prints `CLAIM_WORDS`; a test compares them) |

