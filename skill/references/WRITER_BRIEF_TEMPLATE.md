# Writer brief template

How to use this file (orchestrator; delete this block in the copy):

1. Copy it to `<project>/WRITING_BRIEF.md` and replace every `<<...>>` placeholder. Delete rows and examples that do not apply (a project made without a course plan has no instructor notes, sheets or topic matrix: drop those rows and items).
2. Do not paraphrase, shorten or extend `EXPLANATION_SPEC.md` in the brief, and do not add any rule about length or brevity: the "Never in a brief" line at the top of the spec (line 9) lists the phrases that must never appear in a brief. Project facts (conventions, verified numbers, errata) are fine.
3. Sections 2, 3 and 8 start from `<project>/scaffold-rows.md`, which `new-project.ts` writes: one row per part file with its writer and wave, every source with its keys and text file, the practice sheets and past paper questions. Its tables have the same columns, in the same order and with the same headers, as the tables below: replace each example table with the scaffold's table as it is (header included); a split deck has one row per slide range, each with its own prefix and fixed chapter id. Then add what the scaffold cannot know (the textbook topic line, picture-only slides). Delete `scaffold-rows.md` once pasted.
4. Writers and parts are separate. At most three writers work at a time; parts go out in waves in reading order, and a writer keeps its thread from one wave to the next (it then knows what its earlier parts taught). Each writer writes its whole part, checks it (section 10) and hands in the report of section 11.
5. Widgets in section 9 are the ids and keys proposed in step 3 of the procedure; the packs are built in parallel with the writing.
6. Check the filled brief from the project folder: `node web-app/scripts/explain-checks.ts WRITING_BRIEF.md` and `node web-app/scripts/explain-checks.ts AGENTS.md` print 0 errors (rule B1, banned brief phrases) and `rg -n '<<' WRITING_BRIEF.md` prints nothing.
7. Give each writer the brief with the absolute paths filled in, and start its thread with the project folder (`ROOT`, under `<repo>/subjects/<slug>`) as its working folder. Writers reply in their own thread; reuse that thread for checker failures, the student's feedback, the next wave and later edits.

(End of the block to delete. The brief starts below.)

# Writing brief: <<SUBJECT>> study notes, <<UNIT RANGE, for example "Modules 0 to 5">>

For the <<WRITERS (how many writer threads, 1 to 3)>> Gemini 4 Neon writers. Parts go out in waves (section 2); the number of writers and the number of parts are independent.

```text
ROOT  = <<absolute path of the project folder, for example /Users/<user>/Coding/study-notes/subjects/<slug>>>
SKILL = <<absolute path of the study-notes-site skill, for example /Users/<user>/Coding/study-notes/skill>>
```

This project produces `<<OUTPUT HTML FILE NAME>>` in `<<OUTPUT FOLDER>>`: one offline HTML page built from `ROOT/web-content/part1.md` to `part<<LAST PART NUMBER>>.md` and the diagrams in `ROOT/tex/parts/part1.tex` to `part<<LAST PART NUMBER>>.tex` (every part file of the page, in reading order, as `AGENTS.md` lists them). A student who has never seen the subject reads it top to bottom on a laptop, with the current slide in a panel beside the notes.

## 1. What is binding, in this order

1. **`SKILL/references/EXPLANATION_SPEC.md` is binding for everything you write.** Read it in full before you write a single line: every recipe, the model answer in section 11 and the hand-in lists of section 12. Then read the model answer again. Nothing in this brief changes the spec; if something here seems to, the spec wins and you say so in your report.
2. **The style to match: <<`SKILL/references/model-explanation/`, or the student's own model and then that folder>>.** Read its `README.md`, then the four screenshots in order. It is an explanation the student asked for: problem first, every slide element named and explained, every numerical step on its own line. The spec says how to write to that standard.
3. **`SKILL/references/CONTENT_FORMAT.md` is the format**: headings, ids, directives, links, slide markers (including instructor notes page keys, section 8.7), Quick Revision, the terms block, math, code, tables, the TikZ part file. Follow it exactly; the checker enforces it.
4. `ROOT/AGENTS.md`: project facts, the writer queue and commands. `ROOT/course-plan.json` when it exists: the approved course plan (topics, sources, sheets).
5. This brief: who writes what, sources, targets, widgets, commands and the report.

## 2. Who writes what

| Part file (and its `.tex`) | Writer | Wave | Unit and slides | Sources you cover | Id prefix | Fixed first chapter id |
| :- | :- | :- | :- | :- | :- | :- |
| `part1` | 1 | 1 | <<M3>> slides <<1 to 40>> | <<N3-1 to N3-11 (Module 3 notes)>> | `<<m3->>` | `<<m3-chapter-slug>>` |
| `part2` | 2 | 1 | <<M4>> slides <<1 to 23>> | <<the slides only>> | `<<m4->>` | `<<m4-chapter-slug>>` |
| `part3` | 1 | 2 | <<M5>> slides <<1 to 19>> | <<...>> | `<<m5->>` | `<<m5-chapter-slug>>` |

- You own `ROOT/web-content/partN.md` and `ROOT/tex/parts/partN.tex` of your current part, and nothing else. Your next part arrives in this thread when its wave starts.
- Your first `#` heading carries your fixed first chapter id. Every explicit id, diagram id and question id in your files starts with your prefix.
- Links into another part use only the registry ids in section 6. Links to figures and questions (`#fig:`, `#q:`, `{{fig:}}`, `{{q:}}`) work across files, but name another part's figure or question only when the orchestrator confirms its id.
- Slide keys are `<<M3>>-<n>` (no zero padding). Instructor notes pages have keys of their own, `<<N3>>-<page>` (section 3).

## 3. Sources

| Unit | Source | Role | Keys | Extracted text (form feed between pages; page N is slide or page N) |
| :- | :- | :- | :- | :- |
| <<M3>> | `<<absolute path of the deck PDF>>` | slides | `<<M3>>-1` to `<<M3>>-<<40>>` | `ROOT/src/<<M3>>.txt` |
| <<M3>> | <<Module 3 notes>> | instructor notes | `<<N3>>-1` to `<<N3>>-<<11>>` | `ROOT/src/<<N3>>.txt` |
| <<M3>> | <<Sethi, Chapter 3, pages 80 to 121>> | textbook (reference) | none | `ROOT/src/ref-<<M3>>-1.txt` |

**What you cover.** Every point of your slides AND of the instructor notes pages listed for your part is present and explained (spec section 6, read "source point" for "slide point"). A point from the instructor notes is course content: no "this is an addition" clause. A notes document listed as "cited in words" with a coverage duty (section 2, "Sources you cover") has no page keys: every point of its listed pages is still present and explained, named in words ("the Module 4 notes"); its text is in the file listed in section 3. Map notes pages with the same markers as slides, the unit's slides first: `{slides:<<M3>>-12,<<N3>>-3}`; a passage that exists only in the notes carries `{slides:<<N3>>-4}`. Where the notes quote the source's wording, at a conflict or erratum, and in the lead sentence of a code listing or figure taken from the notes, link the page: `[Module 3 notes, page 3](#slide:<<N3>>-3)`; nowhere else.

**When two sources disagree** (a definition, formula, convention or number), state both with their links, say which one these notes follow and why. The rule is the course plan's `precedence`: <<slides-unless-notes-fuller: the slides win unless the instructor notes are clearly the fuller source for that point | slides | notes | ask>>; a slip in either is an erratum corrected in place, and you say so. A difference that would change an exam answer goes into your report's conflicts table; the orchestrator takes it to the student.

**The textbook** is reference only: use the listed chapter text where it helps understanding (numbers for an algorithm the sources give without any, a clearer derivation). Say in the notes that it is a textbook example, and mark it `{slides:none}` unless it explains a source point. Nothing on the slides or in the instructor notes may be left out for it. <<If a topic is taught from the textbook because no slide or notes page covers it, name the topic and chapter here: it then carries a coverage duty for that topic only.>>

**Look at every slide and page in your range, not only the text file.** Pictures, charts, tables, code screenshots, formulas set as images and handwriting are missing or garbled in the text. Render into your own folder under `/tmp`, never into the deck's folder or anywhere in OneDrive (Writer 1 uses `/tmp/<<tmpPrefix>>-w1`, Writer 2 `/tmp/<<tmpPrefix>>-w2`, Writer 3 `/tmp/<<tmpPrefix>>-w3`; `tmpPrefix` is in `ROOT/notes.config.ts`):

```sh
mkdir -p /tmp/<<tmpPrefix>>-wN
pdftoppm -r 60 -png -f A -l B "<deck pdf>" /tmp/<<tmpPrefix>>-wN/s     # slides A to B
pdftoppm -r 110 -png -f N -l N "<deck pdf>" /tmp/<<tmpPrefix>>-wN/hi   # one dense slide or notes page (tables, code, small print)
awk 'BEGIN{RS="\f"} {print "=== page " NR " ==="; print}' ROOT/src/<ID>.txt   # the text one page at a time
```

(Do not split the text file with `sed 's/\f//'`: macOS sed reads `\f` as the letter f.)

Slides that are pictures only or nearly so: <<list per unit, or "none known"; start from the "slides with under 40 characters of text" line of build-slides and check by eye>>. Formulas and pictures that are not in `src/<ID>.txt`: <<slides, or "none known">>.

**What you may assume the reader knows:** <<part1>>: <<prior knowledge, for example "school algebra only">>. <<part2>>: everything in part 1 (<<key ideas of part 1>>). <<part3>>: parts 1 and 2 (<<key ideas>>). Link to what was taught earlier instead of teaching it again; anything else is taught from zero.

## 4. Hard rules

1. **Read `SKILL/references/EXPLANATION_SPEC.md` in full first**; it is binding (section 1).
2. **Every slide point and every instructor notes point of your range is present and explained** (spec section 6), picture-only slides included. After any rewrite, check your range again page by page.
3. **Every number is recomputed twice**, the second time by a different route where one exists: every example, table, trace, chart, solution and check. Where a source's own number is wrong, give its value, then the correction and why, next to that content (an erratum). The verified numbers in section 7 never change.
4. **No em dashes (U+2014), no en dashes (U+2013)**, and no `--` or `---` in prose, captions, tables, figure notes or term cards. Ranges are written "0 to 199". Table separator rows use single hyphens (`| :- |`). `--` is fine inside code and inside TikZ paths.
5. **Never install software** of any kind (brew, pip, npm, npx downloads, LaTeX packages, apps). Use what is there: `pdftoppm`, `pdftotext`, `pdflatex` with the packages `ROOT/tex/preamble.tex` already loads, `node`, `python3`, `rg`. If something seems missing, say so in your report and carry on without it.
6. **Write only your own files** (section 2). Every file you write lives in `ROOT` (under the study-notes repo) or your `/tmp` folder, never in OneDrive or the course folder, which is read only. Never edit `preamble.tex`, `extract_diagrams.py`, `build-part.sh`, `test-part.tex`, `diagrams.json`, `notes.config.ts`, `web-content/slides/notes.json`, `web-content/topics.json`, `practice.json`, `conflicts.json`, anything under `web-app/` or `widgets/`, or another part's files. Anything you need changed there goes into your report.
7. **Write the whole part, then check it.** Write every section of your part into `ROOT/web-content/partN.md` (diagrams in `ROOT/tex/parts/partN.tex`). Hand it in only when `explain-checks.ts --claims` prints 0 errors on it and you have done the eight steps of spec section 12 (section 10).
8. **Every `#` and `##` heading carries a slide marker**, and every slide and notes page of your range is mapped by a marker or listed in your report as a skip with a reason (only blank, closing, "Questions?", sources-only, contents, reference list or repeated agenda pages qualify). A slide that repeats an earlier content slide is mapped to the same section as the original, not skipped. The orchestrator enters skips and picture-slide titles in `web-content/slides/notes.json`; you never edit it.
9. **Never rename an id once the page is published**: saved grades, pins and reading positions use them.
10. **Fixes are edits in place.** Checker failures and the student's requests for changes come back in this thread. Fix `ROOT/web-content/partN.md` and `ROOT/tex/parts/partN.tex` in place, run the checks of section 10 again, and say what you changed. Never keep a copy of a part beside it: a stray `part*.md` in `web-content/` is a checker error (P5).

## 5. Format reminders for this project

All of `SKILL/references/CONTENT_FORMAT.md` applies. Project specifics:

- Every `#`, `##` and `###` heading has an explicit `{#id}` with your prefix.
- Each chapter ends with `## Quick Revision: <topic> {slides:none} {#<<prefix>>rev-...}` holding `:::recap` cards (CONTENT_FORMAT section 9).
- A figure kept beside the text: where a passage keeps reading one figure (a numerical or a trace worked against it, or a later section that reads it again), mark the passage with `{pin:<diagram id>}` on its `##` or `###` heading, or on a line of its own above its first block (CONTENT_FORMAT section 8.8; when to pin is spec section 9). The figure stays where it is in the text. Answer every FP5 to FP8 warning in your report. <<Passages the orchestrator already knows need one, by heading id and figure id, or "decide per section".>>
- Graphs (`:::graph`, CONTENT_FORMAT section 7.10): none is required and there is no target. Draw one only where spec section 9 says a graph is warranted (a range, a shape your text reasons from, nothing simpler shows it, the reader is sent to it), and never to give a section a picture. Write its `why` first. Charts on your slides, which must be covered: <<slide keys with a one line description each, or "none in your range">>; redraw each as a graph with `"from"` naming the slide and the values read from it, unless it is over the limits (5 series, or 6 steps of an ordered family; 40 points a series), then in TikZ. Answer every G10 to G17 finding in your report.
- Your md file ends with one `:::terms` block. Curate <<15 to 25>> terms; add `hide` rows for bold phrases that are not terms. <<Any project-specific term rules, for example two units defining the same abbreviation differently.>>
- `:::overview` and `:::related` are not used (the checker rejects them).
- Conventions for this subject: <<notation, units, index naming, sign conventions, number format, names of algorithms; or "none beyond the sources">>.

## 6. Registry: ids other parts may link to

The checker requires each id to exist in the named file. You may add any other ids with your prefix.

| Id | File | What it is |
| :- | :- | :- |
| `<<m3-chapter-slug>>` | `part1.md` | first chapter of part 1 |
| `<<m4-chapter-slug>>` | `part2.md` | first chapter of part 2 |
| <<more ids, for example a formula box or a steps card that a later part builds on>> | | |

## 7. Verified facts and source errata (fill when known)

<<Optional. Values read from the slide images and recomputed by the orchestrator or an auditor, per part: the slide, the data, the result, and any erratum with its correction. Leave the heading with "none yet; you verify every number yourself, twice" if there are none.>>

Strings the checker requires in each file (`checks.verified`; spaces ignored): <<`part1.md`: ..., or "none yet">>.

## 8. Diagrams and questions per part

Targets, not caps. Every diagram is TikZ in your `tex/parts/partN.tex` (CONTENT_FORMAT section 16: colours only from the preamble, hue names in figure notes), with a `:::diagram` and its `:::explain` in the md. Every question has a full solution in a form of spec section 5.

| Part | Diagrams (about) | Questions of your own (about) | Diagrams that must exist | Question kinds that must exist (from the past papers when there are any) |
| :- | :-: | :-: | :- | :- |
| 1 | <<20>> | <<10>> | <<every structure, flow, chart and state machine on the slides, named one by one>> | <<numericals, traces, why questions, compare and contrast; "reduce to normal form showing each step">> |
| 2 | <<20>> | <<10>> | <<...>> | <<...>> |

A chart on a slide that you redraw as a graph counts as its diagram. Graphs of your own (`"from": "own"`) are not diagrams and never count toward these numbers.

### Practice sheet problems and past paper questions

Copy the rows of `scaffold-rows.md` section 8: every sheet problem and every past paper question the approved plan assigns, by unit (a sheet split across units appears once per unit with its own problems).

| Unit | Sheet or paper | Problems | Text |
| :- | :- | :- | :- |
| <<M3>> | <<Tutorial 4 (`T4`)>> | <<1, 2>> | `ROOT/src/<<T4>>.txt` |
| <<M4>> | <<Compre 2024 (`PP1`, past paper)>> | <<1 (6 marks) p1>> | `ROOT/src/<<PP1>>.txt` |

1. **Every problem of your sheets becomes a question**, or gets a drop reason in your report. The only reasons: it needs a tool or a machine (a lab step), it is outside the scope the user set, or it is word for word another problem already taken. "Too easy" and "same path as another" are not reasons.
2. **The problem is kept**: its data, its parts and what it asks for are unchanged. Wording may be tidied; a problem that leans on a figure gets the figure redrawn in TikZ. A long problem with independent parts may become two questions.
3. **Attribution**: the question body starts with one clause naming the source, exactly as the sheet's label: "From <<Tutorial 4>>, Question 3." Past paper questions name the exam and year: "From the Comprehensive Examination 2024, Part A, Question 1 (9 marks)." The checker (CP3) looks for the label.
4. **The solution is written from zero**, at the depth of the worked examples in the notes, whether or not the sheet prints one. A printed answer is never copied: it is used only as the known value of a **Check.** If your result differs, recompute both by a second route; a sheet error is an erratum beside the solution and in your report.
5. **Multiple choice** problems keep their options; the solution gives the answer, the reasoning, and under **Common wrong answer.** why the most tempting other option fails.
6. **Placement**: after every method the problem uses has been taught, in the chapter of the topic it exercises; sheet problems keep their sheet order within a chapter.
7. **The path rule and sheet problems**: enter the sheet problems in path table 2 first. A worked example in the text never uses a sheet problem's data. Your own questions take paths that no sheet problem and no worked example took, until every branch of path table 1 has fired. Two sheet problems with one path both stay; mark the second "from the course's sheet".

If a step would be clearer with a picture you cannot draw well in TikZ, describe it in your report for the diagram maker.

## 9. Widgets you may place

Interactive widgets built by an engineer while you write. Place one right after the concept it exercises (`:::widget <id> key=value ...`, CONTENT_FORMAT section 7.8), with a body that says what to try and what to watch (spec section 9). Use only the ids and keys below; other keys are errors. **Until a widget's pack lands, the checker reports `unknown widget id "<id>"` for every placement of it, and its key errors too: those errors are expected, they do not count against "0 errors in your file", and you list them in your report under Checks.** Every other error must be fixed.

| Id | Part | Keys and allowed values | With no keys it shows |
| :- | :- | :- | :- |
| `<<widget-id>>` | <<1>> | <<`preset` (`slide12`, `textbook`), `step` (`0`, a number, `end`)>> | <<the slide's example>> |

Example placement: `:::widget <<widget-id>> <<key=value>>`. Inline link: `[try the second case](#try:<<widget-id>>?<<key=value&key=value>>)`.

## 10. Validation

Run from `ROOT`. Errors that name your file are yours to fix. Until every part exists, the checker also reports unwritten parts (CP0), cross-file links, total figure and question counts, topics and sheet problems of other parts and the slides of other ranges; those are expected.

```sh
tex/build-part.sh partN                                   # must print OK and no dash warning (NO PDF, exit 1, means the file has no diagram yet)
pdftoppm -r 70 -png tex/build/partN.pdf /tmp/<<tmpPrefix>>-wN/fig   # look at every diagram: nothing clipped, overlapping or unreadable
python3 -I tex/extract_diagrams.py partN                  # SVGs for the page; safe while other parts extract; removes drawings your part no longer has; report a failure, never edit the script
node web-app/scripts/check-content.ts --strict --slides   # structure, ids, links, KaTeX, slides, dashes, the course plan rules and the writing checks: 0 errors in your file (unknown widget ids excepted, section 9)
node web-app/scripts/explain-checks.ts web-content/partN.md --claims   # spec section 12 step 1: 0 errors, then its claim, names and long-sentence work lists (also runs the graph rules G1 to G17 on the file)
node web-app/scripts/graph-checks.ts web-content/partN.md --table <id>   # the data table the page will show for a graph: check every value your text reads off it
rg -n '\x{2014}|\x{2013}|---|(^|[^<-])--([^>-]|$)' web-content/partN.md   # hits inside code are allowed; nothing else may print
rg -n '\x{2014}|\x{2013}' tex/parts/partN.tex             # must print nothing
```

Read every warning the checker prints for your file and decide each one against the spec. Optional: `node web-app/scripts/slide-audit.ts` writes a coverage audit (`ratings/slides/AUDIT.md`, with a block by block table for notes pages) and the topic matrix (`ratings/coverage/TOPICS.md`).

## 11. Your report

Reply with these, in this order, when the whole part is written and checked:

1. **Sections**: every `#`, `##` and `###` heading with its id, in order.
2. **Diagrams**: each id with its caption; say which ones you drew without seeing the slide picture clearly, so the note is checked against the drawing.
   Then each `{pin:}` marker: the figure, the heading or block it starts at, and where it ends.
   Then each graph: its id, its `from` and its `why`, and your answer to "what does the reader see here that the text cannot show"; for a graph of your own, what a table of the same numbers would lose. Then every chart on your slides that you did not draw as a graph, with the reason.
3. **Questions**: each id with its title and the branch it fires that no worked example fired; sheet problems marked with their sheet and number.
4. **Widgets placed**: id, presets and the section it sits in.
5. **Source to section map**: every slide and notes page of your range with the section id that explains it, or "skip" with the reason.
6. **Topic to section map**: every topic of your part (`ROOT/web-content/topics.json`, unit column) with the section ids that teach it, or "not taught" with the reason.
7. **Sheet problem ledger**: every problem of your sheets with its question id, or "drop" with the reason.
8. **Conflicts**: the thing, source A with its key and wording, source B with its key and wording, the version followed, the reason, and whether an exam answer would change.
9. **Unsure points**: every source point or fact you were not sure about, with the slide or page.
10. **Errata**: each source error: where, what it shows, the correction and why.
11. **The hand-ins of spec section 12, steps 1 to 8, in that order**: (1) the checker's last count line and your line for each warning or read item that stands; (2) the claim table; (3) one line per main idea (home; views; repeats cut); (4) path tables 1 and 2; (5) the names table; (6) the number of sentences you split; (7) the numbers recomputed, any erratum, and one "fails if" line per check; (8) the final count line, the slide-to-heading map, and anything in the spec you found unclear.
12. **Checks**: the final summary line of `check-content.ts`, and any error or warning left in your file with the reason it stays (unknown widget ids of packs not yet built are listed here).
13. **Requests**: diagrams for the diagram maker, widget changes, ids you need from other parts, anything outside your files that should change.
