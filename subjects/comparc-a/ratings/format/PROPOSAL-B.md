# Proposal B: the source format and the workflow, from the agent's side

Status: design only. Nothing in the skill, the template or any project was changed, nothing was installed, nothing was run except read-only counts over the existing files. Read for this: `BRIEF.md`, `skill/SKILL.md`, `references/CONTENT_FORMAT.md` in full, the headings and rule tables of the other references, `template/README.md` (config and commands), `web-app/projects/types.ts`, `scripts/site.ts` (header), `publish.ts` (step list), the specs under `ratings/` (graphs in detail; section pins, themes, Ask AI and subject icons for what they need from content), and both Comparc projects (config, side files, part files, TikZ files).

## 0. The proposal in one page

1. **Keep Markdown for the notes, and make its grammar closed.** A part stays one Markdown file with `:::` blocks and KaTeX maths, because that is the only form in which long prose, maths and worked numericals are written without escaping. What changes is that the grammar becomes a fixed list: anything not on the list is an error with a file, a line and a column, never a silent fallback.
2. **One attribute group replaces the three marker forms.** `{slides:L2-7} {pin:fig} {#id}` and the positional arguments of `:::diagram` and `:::widget` become one group, `{#id slides=L2-7 pin=fig topics=t03}`, with a per-block table of allowed keys.
3. **Records move into the part file.** The facts a writer reports in prose today and the orchestrator retypes into `notes.json`, `topics.json`, `practice.json` and `conflicts.json` are declared once, where they are true: `topics=` on a heading, `from=` on a question, and four small tables at the end of the part (`:::skips`, `:::drops`, `:::conflicts`, `:::errata`) beside the existing `:::terms`. The ledgers and nine of the thirteen items of the writer's report are then generated.
4. **Text that is typed twice today is generated.** "Slide 7" in a slide link, the "From Tutorial 4, Question 3." line of a sheet problem, the caption in the TikZ file: each has one home and the page prints the rest.
5. **Course level data is JSON, in two files with nothing copied between them:** `plan.json` (what the course is; approved by the user; today's `course-plan.json`) and `course.json` (how it is built and shown; small). `notes.config.ts` and the five side files go away.
6. **The grammar is data.** One schema module lists every block, attribute, record column and JSON field. The parser, the checker, the writer's format card and the rule list are all made from it, so the document can no longer disagree with the code (CONTENT_FORMAT section 19 exists because it does today).
7. **Ten fixed stages, one command each,** all `pnpm notes <stage>`, each with a gate that is an exit code. Later stages run the earlier machine gates again themselves, so a gate cannot be skipped. A writer's gate is "0 errors" with no list of expected errors.
8. **SKILL.md becomes the stage table and the constraints** (a full draft, about 3.3 KB against 13.9 KB today, is in section 9). Procedure text is printed per stage by `pnpm notes help <stage>`.
9. **Migration is a converter with a proof,** not a second reader: the converted source must parse to the same document tree as the old source, with every id unchanged.

## 1. What goes wrong today, counted

Counts over the 19 part files of comparc-a and comparc-b (17,821 lines, 1.41 MB).

| Fact | Count | What it costs |
| :- | -: | :- |
| Marker groups on headings, openers and lone lines (`{slides:}`, `{pin:}`, `{#id}`) | 1,396 | Three grammars, a fixed order (slides, pin, id last), three sets of placement rules (S1, FP1, section 5 of CONTENT_FORMAT) |
| Block openers | 1,010 | A forgotten closer is not an error: the next opener or heading closes the block silently, and an unknown name renders as a "Note" box |
| Slide links written as `[Slide N](#slide:KEY)` | 564 | The slide number is typed twice per link; I found no rule that compares the two |
| Figures with the caption written in the md and again in the TikZ file | 208 | "Nothing compares them" (CONTENT_FORMAT 19.9) |
| Lone slide markers | 343 | Fine as they are; kept |
| Topic to section links typed by the orchestrator into `topics.json` (comparc-a) | 179 in 40 topics, 12 KB | Copied by hand from ten writer reports |
| Side files the orchestrator keeps in step with the notes | 5 (`notes.json`, `topics.json`, `practice.json`, `conflicts.json`, and `graphs.json` once graphs are built) plus `notes.config.ts`, `site.json`, `tex/diagrams.json`, the project copy of `course-plan.json` | Each is a place where the notes and a ledger can disagree, with a rule (CP1, CP3, CP4, CP7, S3) to catch it afterwards |
| Places the grammar is defined | 3: the app's parser (forgiving), the checker (strict), CONTENT_FORMAT (548 lines, with a section listing where briefs and code differ) | Writers read 47 KB to learn it; "when this file and the code disagree, the code wins" |
| Errors a writer is told to ignore | several: unknown widget ids, CP0, cross-file links, totals, other parts' topics and slides (brief sections 9 and 10) | "0 errors" is not the gate; the writer has to judge which lines count |

Two more, not countable: one project per page, so comparc-a and comparc-b each carry a copy of the `course` block and of the whole web-app; and the writer brief is filled by hand from a template with `<<...>>` holes and then scanned for leftover holes.

## 2. The choice of format

### 2.1 What was compared

Five candidates, judged on the four points of the task. The test piece is the smallest real thing a writer produces, a formula box:

```md
:::formula Price elasticity of demand {#p2-elasticity-formula}
$$
E_d = \frac{\%\ \text{change in quantity demanded}}{\%\ \text{change in price}}
$$
:::
```

The same box as JSON:

```json
{ "t": "formula", "id": "p2-elasticity-formula", "title": "Price elasticity of demand",
  "body": [{ "t": "math", "tex": "E_d = \\frac{\\%\\ \\text{change in quantity demanded}}{\\%\\ \\text{change in price}}" }] }
```

| | A. Strict Markdown, `:::` blocks, record tables, JSON only for data (chosen) | B. All JSON (a block tree) | C. All YAML, or YAML front matter with nested records | D. Typed DSL (TSX or MDX components, checked by a compiler) | E. XML style tags in Markdown |
| :- | :- | :- | :- | :- | :- |
| Long prose | Plain paragraphs | Every paragraph is a quoted string; a line break is `\n`; 656 double quotes in the corpus need escaping | Block scalars work, but every line of a 1,300 line part is indented under its key, and one wrong indent moves a block to another parent without an error | Text sits inside JSX; `{`, `}`, `<`, `>` are syntax | Plain paragraphs |
| Maths | `$...$` as in LaTeX | Every backslash is doubled: 4,898 of them in the corpus. A single one before `f`, `t`, `b`, `n`, `r` is a control character and silently eats the command, the trap the graphs spec had to add rule G4 for | Safe only inside block scalars; in a plain or quoted scalar `\`, `: `, ` #`, `{` and `[` all have meaning. 2,391 lines of the corpus contain a colon and a space | `\frac{a}{b}` must be wrapped in a string expression every time | `a < b` and `$x<y$` collide with tags unless escaped |
| Worked numericals | Lists, tables and display maths as a student would write them | A table is an array of arrays of strings | A table is a list of lists | As for prose | As for Markdown |
| How reliably an LLM writes it | 17,821 lines of this surface already written by AI writers; flat blocks need no counting | Reliable for small records, poor for 100 KB documents: one missing quote invalidates the whole file, and in-place edits must keep the escaping right | Indentation depth over hundreds of lines is the classic failure; errors are silent (valid YAML, wrong tree) | Needs a toolchain; the content can execute code | Good (named closers), but only nesting needs named closers, and nesting is forbidden |
| How precisely a validator can point | File, line, column; a rule id; the opener's line for an unclosed block | Schema errors point at a JSON path such as `/body/41/body/2`, not at a sentence; a syntax error makes the rest of the file unreadable | Line numbers, but the error is often far from the cause | Compiler messages about code, not about notes | File, line, column |
| Token cost (my estimates, not measured) | The floor: the content plus a few percent of markup | Clearly more for prose (quotes, keys, braces, escapes) and more again for maths (doubled backslashes) | Somewhat more (indentation on every line), more with quoting | More, plus imports and wrappers | A little more than A (closing tag names) |
| Tooling under "no installs" | The parser is the project's own | `JSON.parse` is built in | No YAML parser is installed; one would have to be written | MDX would be an install | The project's own |

### 2.2 The decision and its reasons

**A, with JSON kept for what is data.** Three kinds of content, three carriers, and no fourth:

| Content | Carrier | Why |
| :- | :- | :- |
| Notes: prose, maths, numericals, questions, figure notes | Markdown with a closed grammar | It is the only carrier with no escaping, and it is what the writers already produce |
| Small records that belong to a part: terms, skipped slides, dropped problems, conflicts, errata | A pipe table with a fixed header row inside a named `:::` block | `:::terms` already works this way; a row is one line, so an error is one line and one cell; no nesting is possible |
| Structured data: the plan, the course settings, a graph's spec | JSON checked against the schema | Machine written or machine shaped, deeply nested, no prose; `JSON.parse` is built in; the plan and the graph spec are JSON already |

**No YAML anywhere,** including front matter. Three reasons: no YAML parser is installed and none may be; the `---` fence of front matter is itself an error under the existing dash rule (CONTENT_FORMAT section 15); and the part header needs five flat values, which the attribute group already expresses (`:::part`, section 4.2).

**Against B (all JSON)** the deciding fact is the 4,898 backslashes and the edit path: a writer who fixes one sentence in a 100 KB JSON string has to re-read and keep valid everything around it, and one slip costs the whole file, not one block. JSON is the right carrier exactly where that cannot happen: files with no prose.

**Against C (YAML)** the deciding fact is silent failure. A closed Markdown grammar can make every malformed line an error. YAML cannot: a mis-indented block is valid YAML with a different meaning.

**Against D (typed DSL)** the deciding fact is that the type checker checks the wrong thing. What needs checking is whether a slide key exists, whether a figure has a note, whether a topic is taught. Those are checks on data, which the schema and the rule list do; a compiler adds an install and brace escaping and removes none of them.

**Against E (tags)**: its one advantage is the named closer. Section 4.1 gets the same detection without it: blocks never nest, an opener inside an open block is an error that names both lines, and a closer with nothing open is an error.

What I did not measure: first-pass error rates of writers in any of these forms. The claims above rest on the structure of each format and on the existing corpus. Section 11 proposes a one part pilot that would measure it.

## 3. Files

One folder per course, holding source only. A course with several pages (comparc-a and comparc-b) is one folder with two pages.

```text
subjects/<course>/
  package.json        five lines: the "notes" script, no dependencies
  plan.json           what the course is: sources, units, parts, topics, sheets, papers, pages (approved by the user)
  course.json         how it is built and shown: titles, icon, site entry, slide titles, dark slide overrides, limits
  local.json          this computer's paths (course folder, output folder); not committed
  parts/part4.md      the notes of one part: one writer per file
  parts/part4.tex     the TikZ pictures of that part, nothing else
  widgets/<pack>/     widget packs, written by an engineer
  brief.md            the orchestrator's course specific notes for writers (short, optional)
  reports/part4.md    the writer's prose hand-in (what cannot be generated)
  AGENTS.md           decisions log
  gen/                generated and committed, never edited: slides/ (WebP, index.json, dark.json),
                      figures/ (SVG), text/ (slide text per deck), BRIEF.md, ledgers/, reports/
```

| File | Owner | Format | Replaces |
| :- | :- | :- | :- |
| `plan.json` | orchestrator, approved by the user | JSON, today's `course-plan.json` schema | the plan in its own `-plan` folder, the project copy, the `--sync` step, rule CP7 |
| `course.json` | orchestrator | JSON, section 5 | `notes.config.ts`, `site.json`, `notes.json` (`titles`, `dark`), `tex/diagrams.json`, `qa.sha256` |
| `local.json` | orchestrator | JSON, two paths | the absolute OneDrive paths now committed inside `notes.config.ts` |
| `parts/partN.md` | one writer | Markdown, section 4 | `web-content/partN.md`, plus `notes.json` `skip`, `topics.json`, `practice.json`, `conflicts.json` |
| `parts/partN.tex` | the same writer; an engineer for geometry fixes | TikZ, section 4.8 | `tex/parts/partN.tex` without the caption |
| `gen/` | the commands | | `web-content/diagrams/`, `web-content/slides/`, `src/`, `ratings/slides`, `ratings/coverage`, `scaffold-rows.md`, `WRITING_BRIEF.md` |

Why two JSON files and not one: `plan.json` is large (36 KB for Comparc) and changes only with the user's approval; `course.json` is about 3 KB and is edited often (a slide title, a dark override). Keeping them apart means the orchestrator re-reads 3 KB, not 36 KB, and an edit to a title can never touch what the user approved. Neither repeats the other: `course.json` refers to pages, parts and decks by the ids the plan defines.

Why TikZ is not inside the part file: in comparc-a the TikZ files are 59 percent of the size of the part files (422 KB against 717 KB). Inline, every later prose edit would re-read that much more, and an engineer fixing geometry would be editing the file a writer owns. The picture source is the one thing kept in a second file; the caption is no longer in it, so the only shared item is the id, and the check requires a one to one match.

Why one folder per course: the two Comparc projects each hold a copy of the `course` block (labels, titles, file names of both pages) that must agree, and a copy of the web-app. With `pages` in one plan, the part switch, Continue and Back, the shared settings and the site's `--continues` all come from one list. The app and the commands live in the skill's template; a project holds no code except its widget packs.

## 4. The part file (format 2)

### 4.1 The five rules of the grammar

1. **Closed.** Every line is one of: a heading, an attribute line, a block opener, a block closer, a fence line, a display maths line, a table row, a list item, a paragraph line, or blank. A block name, an attribute key, a record column or a reference kind that is not in the schema is an error. There are no aliases (`q`, `sol`, `fig`), no automatic chapter, no "Note" box for unknown names, no unused blocks to forbid.
2. **Flat.** Blocks never nest. While a block is open, an opener, a heading or the end of the file is an error that names the line where the block was opened. A closer with nothing open is an error. Pairs are made by position, as today: `:::explain` directly after a figure, `:::solution` directly after a question.
3. **One attribute group.** Metadata of a heading or a block is one `{...}` group at the end of its line: `#id` first when there is one, then `key=value` pairs separated by spaces, in any order. A value is a run of characters without spaces or `}`; lists use commas. A group may stand alone on a line between two blocks; only `slides` and `pin` are allowed there, and they apply from the next block on, as lone markers do today. A `{` group at the end of a heading or opener line that does not parse is an error, so a misspelt marker can no longer become page text.
4. **One id space.** Every id is `[a-z][a-z0-9-]*`, starts with the part's prefix, and is unique in the course, whatever it names. A figure's id is written like any other (`:::diagram {#p2-demand-shift}`); the kind in a reference (`{{fig:...}}`, `{{q:...}}`) is a check on what the id names.
5. **Say it once.** Anything the page can print from data is not typed: slide link text, the source line of a sheet problem, figure and question numbers, the caption inside the TikZ file.

### 4.2 The header

The first block of every part file, written by the scaffold and never edited by the writer. The check compares it with `plan.json` and names any field that differs.

```md
:::part {id=part1 unit=L2 prefix=p2- slides=L2-1..12 format=2}
:::
```

It lets one part file be parsed and checked alone (prefix rule, default unit, slide range), tells the writer its own contract in the file it is writing, and marks the format version so the commands refuse a file of the old format with one clear line.

### 4.3 Headings

```md
# Demand and Supply {#p2-demand-supply slides=L2-1 topics=t01}
## The Demand Curve {#p2-demand-curve slides=L2-2..3 topics=t01}
### Reading the Shift {#p2-shift-read slides=L2-5 pin=p2-demand-shift}
```

| Key | On | Value | Notes |
| :- | :- | :- | :- |
| `#id` | `#`, `##`, `###` | an id | required |
| `slides` | `#`, `##` required; `###` optional; lone line | the slide list grammar of today: `none`, `L2-7`, `L2-14..16`, `L2-14..16,L2-20`, notes pages `N3-4` after the unit's slides | scope and rules S1 to S9 unchanged |
| `pin` | `##`, `###`, lone line | one figure id, or `none` | stretches and rules FP1 to FP8 unchanged |
| `topics` | `#`, `##`, `###` | topic ids of the plan, comma separated | new; makes the topic matrix (section 4.9) |

`####` is an error. A lone line may carry both keys: `{slides=L2-9 pin=none}`.

### 4.4 Blocks

Opener: `:::name`, then the title where the block has one, then the attribute group. Closer: `:::` alone.

| Block | Title | Attributes | Body | Must be followed by |
| :- | :- | :- | :- | :- |
| `:::part` | none | `id unit prefix slides format` | empty | |
| `:::keyidea`, `:::pitfall` | optional | `#id` | Markdown | |
| `:::formula`, `:::example` | required | `#id` | Markdown | |
| `:::steps` | required | `#id` | optional lead, one ordered list, optional text | |
| `:::question` | required | `#id` required; `from=<sheet or paper id>.<problem>` | Markdown | `:::solution` |
| `:::solution` | none | none | Markdown | |
| `:::diagram` | none | `#id` required; `layout=split` or `stack` | the caption, one paragraph | `:::explain` |
| `:::graph` | none | `#id` required; `layout` | the caption, at most one `$$` block, one fenced `graph` block of JSON (graphs spec 3.2, unchanged) | `:::explain` |
| `:::explain` | none | none | the figure note | |
| `:::widget` | the widget id | `#id`; every other key is a preset of that widget, checked against the pack's key table | an optional short note | |
| `:::recap` | required | `#id` | Markdown with `==cloze==` | |
| `:::terms`, `:::skips`, `:::drops`, `:::conflicts`, `:::errata` | none | none | one table with the fixed header of section 4.7 | |

Flow content between blocks is unchanged: paragraphs, lists, tables with single hyphen separators, code fences, display maths. No raw HTML, no images.

### 4.5 Inline

Unchanged, with one addition.

| Write | Gives |
| :- | :- |
| `**term**`, `*word*`, `` `code` ``, `$x^2$` | as today |
| `[text](#id)`, `[text](#fig:id)`, `[text](#q:id)`, `[text](#slide:KEY)` | links, as today |
| `[text](#try:widget?key=value&key=value)` | opens the placed widget with presets, as today |
| `[text](#fig:id?name=value)` | sets a graph's slider (graphs spec 3.6) |
| `{{fig:id}}`, `{{q:id}}` | "Figure 8", "Question 13" |
| `{{slide:L2-7}}` | **new**: "Slide 7" as a link. For a notes page, `{{slide:N3-3}}` prints the source's label and page, "Module 3 notes, page 3" |
| `==answer==` | a cloze, only inside `:::recap` |
| `\*`, `\$`, `\{` and the other escapes | as today |

`[Slide 7](#slide:L2-7)` stays legal for the rare link with other words; a link whose text is "Slide" and a number that differs from its target becomes an error.

### 4.6 Figures, in one place

```md
:::diagram {#p2-demand-shift layout=split}
The demand curve before (blue) and after (green) a rise in income.
:::

:::explain
Price runs up the side and quantity along the bottom. Find the blue line first, then follow the green dashed line.
:::
```

A diagram's picture is the `diagram` environment with the same id in `parts/partN.tex`. A graph's picture is the JSON in its own block. Everything else is shared by both kinds: one numbering, `{{fig:id}}`, `pin=id`, the note, the large view, search.

### 4.7 Records

Each is at most one block per part file, after the last chapter, in this order, with `:::terms` last. None is drawn on the page. An empty record is left out.

| Block | Header row (fixed) | A row says | Feeds |
| :- | :- | :- | :- |
| `:::skips` | `Slide`, `Kind`, `Note` | this slide or notes page of my range is mapped nowhere. `Kind` is one of `title`, `agenda`, `blank`, `closing`, `references`, `cover`, `contents`, or `other` with a note of ten words or more | slide coverage (S3); replaces `notes.json` `skip` |
| `:::drops` | `Problem`, `Kind`, `Note` | this sheet problem or paper question of my units is not a question here. `Kind` is one of `lab`, `out-of-scope`, `duplicate` | the practice ledger (CP3); replaces drop entries of `practice.json` |
| `:::conflicts` | `Id`, `Section`, `A`, `B`, `Follows`, `Exam`, `Note` | two sources disagree; `Exam` is `yes` when an exam answer would change | `gen/ledgers/conflicts.json` and `CONFLICTS.md`; rule CP4 reads the slide keys in cells A and B; replaces `conflicts.json` |
| `:::errata` | `Section`, `Source`, `Shows`, `Correction` | a slip in a source, corrected in that section | the errata list of the final summary; report item 10 |
| `:::terms` | `Term`, `Also written as`, `Defined at`, `Card text` | as today | hover cards |

The closed `Kind` lists turn two judgement rules of today into checks: only slides with no teachable content may be skipped (CONTENT_FORMAT 8.6), and "too easy" is not a reason to drop a sheet problem (brief section 8). `other` skips are counted in the summary line so the orchestrator reads each one.

### 4.8 The TikZ file

```tex
\begin{diagram}{p2-demand-shift}
\begin{tikzpicture}[font=\sffamily\small, >=Stealth]
  \draw[->, ink, line width=0.7pt] (0,0) -- (6,0) node[below left] {Quantity};
\end{tikzpicture}
\end{diagram}
```

One `diagram` environment per `:::diagram` of the part, in the same order, each holding one `tikzpicture`. The caption argument is gone. The check reads this file too: ids match the part file one to one, colours are preamble colours only, no `\tiny`, no package or preamble commands, no dash characters. Each figure is compiled alone and cached by the hash of its source, so a TeX error names one figure and its line, and an unchanged figure is never recompiled.

### 4.9 What is generated from a part file

| Was typed | Now |
| :- | :- |
| `topics.json` sections | every heading that carries `topics=t11` |
| `practice.json` | every question with `from=T4.3`, plus `:::drops` |
| "From Tutorial 4, Question 3." and "(9 marks)" in the question text | printed by the page from `from=`, the sheet's or paper's label and the marks in `plan.json` |
| `conflicts.json`, `CONFLICTS.md` | `:::conflicts` |
| `notes.json` `skip` | `:::skips` |
| The md caption copied into the TikZ file | not copied |
| Writer report items 1 to 8, 10 and 12 (sections, diagrams and pins, questions, widgets, source to section map, topic map, sheet ledger, conflicts, errata, check counts) | `gen/reports/partN.md`, written by `pnpm notes check partN` |
| Writer report items 9, 11 and 13 (unsure points, the hand-ins of spec section 12, requests) | still written by the writer, in `reports/partN.md` |

## 5. The course files

### 5.1 `plan.json`

Today's `course-plan.json` (COURSE_INTAKE 2.1), unchanged except that it lives in the course folder from the first stage, and each part gains two optional fields the brief used to carry: `exports` (ids other parts may link to; the fixed chapter id is always one) and `must` (the diagrams and question kinds that must exist). It already holds everything about units, decks, instructor notes (`also`), textbooks (`reference`), practice sheets, past papers with their questions and marks, topics with status and reasons, pages, writers and waves.

### 5.2 `course.json`

```json
{
  "format": 2,
  "plan": { "sha256": "9c1e..." },
  "ui": { "brand": "Economics Notes", "subject": "Principles of Economics", "traceFault": "", "traceHit": "" },
  "icon": { "badge": "PE" },
  "pages": {
    "econ-a": {
      "label": "Part 1", "range": "Lectures 1 to 6", "summary": "Demand, supply and elasticity",
      "site": { "title": "Principles of Economics", "subtitle": "Lectures 1 to 12" }
    }
  },
  "widgets": { "packs": ["widgets/example"], "planned": ["weighted-average"] },
  "slides": {
    "titles": { "L2-6": "Demand curve picture" },
    "dark": { "default": "match", "decks": {}, "slides": { "L2-7": "keep", "L2-9": "fold", "L2-11": { "img": [[0, 0, 1280, 450]] } } },
    "budgetMB": 3.6
  },
  "limits": { "htmlMB": 8, "minFigures": 0, "minQuestions": 0, "maxOwnGraphs": 3 },
  "verified": { "part1": ["12 \\times 400 = 4800"] },
  "qa": { "econ-a": "sha256 of the build browser QA passed, when there is one" }
}
```

| Key | Holds | Was |
| :- | :- | :- |
| `plan.sha256` | the hash of the plan the user approved | `config.plan` |
| `ui` | brand, subject, legends of trace marks | `config.ui` |
| `icon.badge` | the two letters on the page icon; default the subject's initials | `iconBadge` |
| `pages.<id>` | part label, range, summary line, the site card. Titles, HTML name, units and storage prefix come from the plan's `pages` | `config.course.parts`, `continueTo`, `site.json`, `site.ts --continues` (the first page of the plan owns the card; later pages continue it) |
| `widgets.packs` | pack folders | `widgetPacks` |
| `widgets.planned` | widget ids promised to writers but not built yet: a placement is "pending" in a part check and an error in a build | the "expected errors" paragraph of the brief |
| `slides.titles` | titles for picture slides | `notes.json` `titles` |
| `slides.dark` | reader default, decks that are already dark, the author's override per slide (`keep`, `fold`, or rectangle lists) | `slideDark`, `notes.json` `dark` |
| `limits`, `verified` | size caps, counts, locked numbers | `maxHtmlMB`, `slideBudgetMB`, `checks.*` |
| `qa` | the QA hash per page | `qa.sha256` |

`local.json` is `{ "courseFolder": "...", "outputDir": "..." }`. Deck paths in the plan are relative to `courseFolder`. The repo is public and `publish.ts` already refuses a build that contains a local path; this keeps them out of the committed files as well.

Gone, with the reason: `parts[]`, `lectures[]`, `sources[]` (the plan has them); `checks.registry` (the plan's `exports`); `forbiddenDirectives` (the grammar is closed); `merge` (a page lists its parts); `paths` (the layout is fixed); `selfChecks`, `dashScan` (the template's business); `widgetKeys` (each pack's `keys.ts`, string specs only, so the brief can print the table).

### 5.3 The schema module

One file, `skill/template/format/schema.ts`, plain data: the block table of 4.4, the attribute table, the record columns, the inline reference kinds, the JSON shapes of `plan.json`, `course.json` and the graph spec, and the rule list (id, level, message, fix). Made from it, never written by hand:

- the parser's tables and the checker's messages;
- `references/FORMAT_CARD.md`, the only format text a writer reads (target: under 10 KB, against 47 KB for CONTENT_FORMAT today);
- `references/RULES.md`, one line per rule;
- the tables of the generated brief.

There is one parser. The check and the build both use it, and the page receives the parsed document, not Markdown, so the "parser forgives, checker rejects" pairs of today (CONTENT_FORMAT 8.1, 19.6) cannot exist.

### 5.4 What a finding looks like

```text
parts/part1.md:88:1 E-OPEN question opened at line 74 is still open. Close it with ":::" before this line.
parts/part1.md:31:44 E-ATTR unknown key "slide" on a heading. Keys here: #id, slides, pin, topics.
parts/part1.md:102:19 E-REF {{fig:p2-demand-shif}} names no figure. Nearest id: p2-demand-shift.
parts/part1.md:140:1 E-GRAPH graph p2-revenue-curve, "series[0].fn" character 9: unknown name "q".
parts/part1.tex:12:3 E-TIKZ figure p2-demand-shift: colour "red" is not a preamble colour. Use warnred.
parts/part1.md:201:3 E-REC skips row 2, cell "Kind": "boring" is not one of title, agenda, blank, closing, references, cover, contents, other.
course.json:14:18 E-JSON /slides/dark/slides/L2-70: no such slide. L2 has 12.
part1: 7 errors, 2 warnings, 3 read items, 1 pending.
```

Always `file:line:column`, a rule id, what is wrong, and the fix. Four levels: `error` (fails the gate), `warning` and `read` (work lists, as today), `pending` (waits on another agent's work: a planned widget, an exported id of a part not yet written). With `--json` the same findings come as one JSON array, so the orchestrator can send a writer exactly its own lines.

## 6. Every feature, and where it is written

| Feature | Written as | In | By | Checked by |
| :- | :- | :- | :- | :- |
| Chapters, sections, subsections | `#`, `##`, `###` with `#id` | part | writer | structure rules, H1, P2 |
| Ids and prefixes | `#id` in the attribute group | part | writer | one id space, prefix from `:::part` |
| References and links | `{{fig:}}`, `{{q:}}`, `{{slide:}}`, `#id`, `#fig:`, `#q:`, `#slide:`, `#try:` | part | writer | E-REF; cross part links only to `exports` |
| Slide markers | `slides=` on headings and lone lines | part | writer | S1 to S9 |
| Slide notes: skips | `:::skips` | part | writer | S3, kind list |
| Slide notes: titles | `slides.titles` | `course.json` | orchestrator | key exists, no dashes |
| Dark slides | `slides.dark` (default, decks, per slide override); the plan itself is generated into `gen/slides/dark.json` | `course.json` | orchestrator | S10 |
| Section pins | `pin=` on `##`, `###`, lone lines | part | writer | FP1 to FP8 |
| Boxes, steps | `:::keyidea`, `:::formula`, `:::pitfall`, `:::example`, `:::steps` | part | writer | block table, spec rules |
| Questions and solutions | `:::question {#id}` then `:::solution` | part | writer | pairing, S1 to S4, Q1 to Q3 |
| Practice sheets and past papers | sheets and papers with labels, problems, marks in `plan.json`; `from=T4.3` on the question; `:::drops` | plan, part | orchestrator, writer | CP3: every problem is a question or a drop |
| Diagrams | `:::diagram {#id}` and the `diagram` environment | part, tex | writer | one to one ids, TikZ lint, compile |
| Explain notes | `:::explain` after the figure | part | writer | F1 to F4 |
| Graphs (designed, not built) | `:::graph {#id}` with caption, rule and the JSON spec of graphs spec 3.2 | part | writer | G1 to G17 as designed; see open question 2 on G18 |
| Widgets | pack in `widgets/`, listed in `course.json`; placed with `:::widget <id> {key=value}`; `#try:` links | pack, course, part | engineer, orchestrator, writer | pack key tables; `planned` ids pending |
| Quick revision and cloze | `:::recap` with `==x==` under a `## Quick Revision: ...` heading | part | writer | cloze rules |
| Terms | `:::terms` | part | writer | as today |
| Topics | topic list in `plan.json`; `topics=` on headings | plan, part | orchestrator, writer | CP1: every topic in scope is on a heading of its unit |
| Conflicts | prose in the section with a link to each side; a row of `:::conflicts` | part | writer | CP4; an `Exam` `yes` row stops the build until `AGENTS.md` records the decision id |
| Errata | prose in place; a row of `:::errata` | part | writer | the section exists and links the source |
| Instructor notes pages | `also` in the plan; keys such as `N3-4` in `slides=` and `{{slide:}}` | plan, part | orchestrator, writer | CP5, CP6 |
| Course and page config | `plan.json` `pages`, `course.json` `pages`, `ui`, `limits` | course files | orchestrator | schema |
| A course split over pages | the order of `pages` in the plan | plan | orchestrator | derived: switch, Continue, Back, shared settings |
| Icons | `icon.badge`, default from the subject | `course.json` | orchestrator | badge grammar |
| Site entry | `pages.<id>.site` | `course.json` | orchestrator | `pnpm notes site` |
| Verified numbers | `verified` | `course.json` | orchestrator | substring must stay |
| Themes, slide colours, graph colours | nothing: reader settings in the app. One default, `slides.dark.default` | | | |
| Ask AI | nothing: the prompt's subject, part, lecture, section and slide come from `ui.subject`, the plan's pages and units, the heading path and the slide titles, all of which exist for other reasons | | | |
| No dashes | the rule, unchanged | every file | everyone | X1, in every source file and both JSON files |

## 7. A complete short course

One unit (deck `L2`, 12 slides), instructor notes `N2` (3 pages), one tutorial sheet `T1` (3 problems), one past paper question, one part. The example is constructed, not run.

### 7.1 `plan.json` (shortened to what the example uses)

```json
{
  "version": 1,
  "course": { "code": "ECON F211", "title": "Principles of Economics", "unitWord": "Lecture" },
  "sources": [
    { "id": "s01", "file": "Lec 2 Demand and Supply.pdf", "md5": "2d17...", "role": "slides", "pages": 12, "size": [1280, 720] },
    { "id": "s02", "file": "Lec 2 notes.pdf", "md5": "77aa...", "role": "notes", "pages": 3 },
    { "id": "s03", "file": "Tutorial 1.pdf", "md5": "0b31...", "role": "practice", "pages": 1 },
    { "id": "s04", "file": "Midsem 2025.pdf", "md5": "c400...", "role": "paper", "pages": 2 }
  ],
  "topics": [
    { "id": "t01", "text": "Demand, the law of demand, shifts of the curve", "units": ["L2"], "status": "in" },
    { "id": "t02", "text": "Price elasticity of demand and revenue", "units": ["L2"], "status": "in" }
  ],
  "units": [
    { "id": "L2", "n": 2, "label": "Lecture 2", "title": "Demand and Supply",
      "deck": [{ "source": "s01", "pages": [1, 12] }],
      "also": [{ "deck": "N2", "source": "s02", "pages": [1, 3], "kind": "notes", "cover": "all", "show": "link", "label": "Lecture 2 notes" }],
      "practice": [{ "id": "T1", "source": "s03", "label": "Tutorial 1", "problems": ["1", "2", "3"] }],
      "topics": ["t01", "t02"],
      "parts": [{ "file": "part1", "slides": [1, 12], "prefix": "p2-", "writer": 1, "wave": 1,
                  "exports": ["p2-demand-supply", "p2-elasticity"] }] }
  ],
  "papers": [{ "id": "PP1", "source": "s04", "label": "Mid-Semester Test 2025", "useAsQuestions": true,
               "questions": [{ "q": "2", "unit": "L2", "marks": 6, "page": 1, "topic": "t02" }] }],
  "pages": [{ "id": "econ-a", "title": "Economics Notes: Lecture 2", "html": "Econ_Notes_L2.html", "units": ["L2"], "estimateMB": 1.4 }],
  "writers": 1,
  "precedence": "slides-unless-notes-fuller"
}
```

`course.json` is the file shown in 5.2.

### 7.2 `parts/part1.md`

````md
:::part {id=part1 unit=L2 prefix=p2- slides=L2-1..12 format=2}
:::

# Demand and Supply {#p2-demand-supply slides=L2-1 topics=t01}

Buyers and sellers meet in a market. This chapter explains how much buyers want at each price and how strongly that amount reacts when the price moves.

## The Demand Curve {#p2-demand-curve slides=L2-2..3 topics=t01}

A **demand curve** shows how much of a good buyers want at each price, with everything else held fixed. {{slide:L2-2}} gives the same information as a table, called a demand schedule, and {{fig:p2-demand-shift}} draws it.

| Price | Quantity | Revenue |
| -: | -: | -: |
| 10 | 500 | $10 \times 500 = 5000$ |
| 12 | 400 | $12 \times 400 = 4800$ |

:::keyidea The law of demand {#p2-law-idea}
When the price rises and nothing else changes, the quantity demanded falls.
:::

:::diagram {#p2-demand-shift layout=split}
The demand curve before (blue) and after (green) a rise in income.
:::

:::explain
Price runs up the side and quantity along the bottom. Find the solid blue line $D_1$ first. Then follow the green dashed line $D_2$: at every price it lies further right, so buyers want more at each price.
:::

{slides=L2-4,N2-2}

Two things can change the quantity, and they must not be confused:

- a change in the price moves the buyer **along** the curve;
- a change in income, tastes or the price of another good moves the **whole** curve.

The lecture notes use the word "schedule" for the table and the curve alike ({{slide:N2-2}}).

### Reading the Shift {#p2-shift-read slides=L2-5 pin=p2-demand-shift}

Take the price 10 on {{fig:p2-demand-shift}}. On $D_1$ the quantity is 500. On $D_2$ the quantity at the same price is 650, so the rise in income added $650 - 500 = 150$ units at that price. A shift is read at one fixed price, never along the curve.

{pin=none}

The blue line $D_1$ is one rule, and a spreadsheet computes it in one line:

```python
quantity = 1000 - 50 * price   # the demand line D1 of slide 5
```

## Price Elasticity of Demand {#p2-elasticity slides=L2-6..7,N2-3 topics=t02}

How strongly does the quantity react to the price? **Price elasticity of demand** measures that reaction as a ratio of two percentage changes. {{slide:L2-6}} quotes it with its minus sign, and the lecture notes quote its size only ({{slide:N2-3}}). These notes keep the sign, because the sign is what says that price and quantity move in opposite directions.

:::formula Price elasticity of demand {#p2-elasticity-formula}
$$
E_d = \frac{\%\ \text{change in quantity demanded}}{\%\ \text{change in price}}
$$
:::

:::steps Computing a midpoint elasticity {#p2-midpoint-steps}
The midpoint method divides each change by the average of the old and the new value.

1. **Find the percentage change in quantity.** Divide the change in quantity by the average quantity.
2. **Find the percentage change in price.** Divide the change in price by the average price.
3. **Divide.** The first result over the second is $E_d$.
:::

:::example Tickets from 10 to 12 {#p2-ex-tickets}
The price rises from 10 to 12 and sales fall from 500 to 400.

$$
\%\Delta Q = \frac{400 - 500}{450} = \frac{-100}{450} = -0.222
$$

$$
\%\Delta P = \frac{12 - 10}{11} = \frac{2}{11} = 0.182
$$

$$
E_d = \frac{-0.222}{0.182} = \mathbf{-1.22}
$$
:::

{{slide:L2-7}} prints the revenue at price 12 as 5400. That is a slip on the slide: $12 \times 400 = 4800$.

:::pitfall Elastic does not mean large sales {#p2-elastic-pitfall}
Demand is elastic when $\lvert E_d \rvert$ is greater than 1. It says how sales react, not how big they are.
:::

:::widget weighted-average {#p2-try-average items=500:1,400:1 digits=0}
The old and the new quantity carry equal weights, so the result, 450, is the average the midpoint method divides by.
:::

To see the average price alone, [load 10 and 12](#try:weighted-average?items=10:1,12:1&digits=1).

{slides=L2-8}

Revenue is price times quantity, so along the line $Q = 1000 - sP$ it first rises and then falls. {{fig:p2-revenue-curve}} draws that.

:::graph {#p2-revenue-curve}
Revenue against price along the demand line $Q = 1000 - sP$.

$$
R = P \times (1000 - sP)
$$

```graph
{
  "why": "Revenue rises to a peak and then falls along one demand line; the two rows of the schedule give two values and do not show that there is a peak or where it sits.",
  "from": "own",
  "x": { "var": "P", "label": "Price $P$", "min": 0, "max": 20 },
  "y": { "label": "Revenue", "min": 0, "max": 7000 },
  "params": [{ "name": "s", "label": "Slope $s$", "min": 40, "max": 60, "step": 5, "value": 50 }],
  "series": [{ "id": "r", "label": "Revenue", "fn": "P * (1000 - s * P)" }],
  "marks": [{ "kind": "point", "series": "r", "x": 10, "label": "P = 10" }],
  "readouts": [{ "label": "Peak at P", "expr": "1000 / (2 * s)", "digits": 1 }]
}
```
:::

:::explain
Price runs along the bottom and revenue up the side. Find the ringed point at $P = 10$: it is the top of the curve when the slope $s$ is 50. Then [raise $s$ to 60](#fig:p2-revenue-curve?s=60) and watch the peak move left.
:::

:::question Elasticity from two price points {#p2-q-two-points from=T1.1}
The price of a ticket rises from 20 to 24 and sales fall from 300 to 260. Find the price elasticity of demand by the midpoint method.
:::

:::solution
**Given.** $P_1 = 20$, $P_2 = 24$, $Q_1 = 300$, $Q_2 = 260$.

**Find.** $E_d$ by the midpoint method.

**Method.** Average quantity $\frac{300 + 260}{2} = 280$; average price $\frac{20 + 24}{2} = 22$.

$$
\%\Delta Q = \frac{-40}{280} = -0.143 \qquad \%\Delta P = \frac{4}{22} = 0.182
$$

$$
E_d = \frac{-0.143}{0.182} = \mathbf{-0.79}
$$

**Check.** The size is below 1, so revenue should rise: $20 \times 300 = 6000$ and $24 \times 260 = 6240$. It does.

**Answer.** $E_d = -0.79$: demand is inelastic over this range.
:::

:::question Revenue and the size of elasticity {#p2-q-revenue from=PP1.2}
Explain why a price rise lowers revenue when demand is elastic. Use {{q:p2-q-two-points}} as the opposite case.
:::

:::solution
**Reason.** Revenue is price times quantity. When $\lvert E_d \rvert$ is greater than 1, the percentage fall in quantity is larger than the percentage rise in price, so the product falls.

**Common wrong answer.** "A higher price always brings in more money." That holds only where demand is inelastic, as in {{q:p2-q-two-points}}.

**Answer.** Revenue falls because quantity falls by a larger share than the price rises.
:::

## Quick Revision: Demand and Supply {#p2-rev-demand slides=none}

:::recap Elasticity at a glance {#p2-rev-elasticity}
| Case | Size of $E_d$ | Revenue when price rises | Where |
| :- | :-: | :- | :- |
| elastic | ==greater than 1== | ==falls== | [Elasticity](#p2-elasticity) |
| inelastic | ==less than 1== | ==rises== | [Elasticity](#p2-elasticity) |
:::

:::skips
| Slide | Kind | Note |
| :- | :- | :- |
| L2-9..11 | references | sources of the charts |
| L2-12 | closing | |
| N2-1 | cover | |
:::

:::drops
| Problem | Kind | Note |
| :- | :- | :- |
| T1.2 | duplicate | word for word T1.1 with the prices swapped back |
| T1.3 | lab | needs the spreadsheet of the lab session |
:::

:::conflicts
| Id | Section | A | B | Follows | Exam | Note |
| :- | :- | :- | :- | :- | :- | :- |
| p2-c1 | p2-elasticity | L2-6: elasticity with its minus sign | N2-3: elasticity as a size only | L2-6 | no | The notes keep the sign and say so once. |
:::

:::errata
| Section | Source | Shows | Correction |
| :- | :- | :- | :- |
| p2-elasticity | L2-7 | revenue 5400 at price 12 | 4800, since $12 \times 400 = 4800$ |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| price elasticity of demand | elasticity of demand; PED | #p2-elasticity | How strongly the quantity buyers want reacts to a price change: the percentage change in quantity divided by the percentage change in price. |
| whole | | | hide |
:::
````

### 7.3 `parts/part1.tex`

```tex
\begin{diagram}{p2-demand-shift}
\begin{tikzpicture}[font=\sffamily\small, >=Stealth]
  \draw[->, ink, line width=0.7pt] (0,0) -- (6,0) node[below left] {Quantity};
  \draw[->, ink, line width=0.7pt] (0,0) -- (0,4) node[above right] {Price};
  \draw[accent, line width=0.8pt] (0.5,3.5) -- (4.5,0.5) node[right] {$D_1$};
  \draw[okgreen, line width=0.8pt, dashed] (1.5,3.5) -- (5.5,0.5) node[right] {$D_2$};
\end{tikzpicture}
\end{diagram}
```

### 7.4 What the example covers

Header; chapter, section, subsection; ids; `slides=` on headings and on lone lines, a range, a list with a notes page, `none`; `pin=` and `pin=none`; `topics=`; paragraph, list, table, code fence, display maths; key idea, formula, steps, example, pitfall; diagram with layout and its note; graph with rule, spec, slider link and its note; widget with presets and a `#try:` link; a sheet question and a paper question with solutions in two forms; `{{fig:}}`, `{{q:}}`, `{{slide:}}` for a slide and a notes page; `#id` links; recap with cloze; skips, drops, a conflict, an erratum, terms with a hide row. From `course.json`: page labels, site entry, icon, slide titles, dark overrides, planned widgets, limits, verified numbers.

## 8. The workflow

All commands are `pnpm notes <stage>`, run from the course folder (stage 1 from the repo, since it creates the folder). The script is one line in a `package.json` with no dependencies, so it needs no install; it runs the commands of the skill's template, which uses the one approved install. Stages 6 to 9 run the checks of the stages before them again, so their gates hold whatever the agent did in between.

| # | Stage | Command | Reads | Writes | Gate |
| -: | :- | :- | :- | :- | :- |
| 0 | Ready | `pnpm notes doctor` | `setup.json`, the tools on the PATH, the template's install, the skill version | nothing | exit 0: every tool present, skill current or the user asked about the update |
| 1 | Inventory | `pnpm notes inventory "<course folder>" --course <slug>` | the course folder, read only | `subjects/<slug>/` with `package.json`, `local.json`, `gen/intake/INVENTORY.md` and `inventory.json` | exit 0; the orchestrator read "Needs a decision" and asked question call 1 |
| 2 | Plan | `pnpm notes plan` | `plan.json`, the inventory | `gen/COURSE_PLAN.md`; prints the plan's sha256 | exit 0 and the user approved that plan (question call 2) |
| 3 | Scaffold | `pnpm notes init --plan <sha256 from stage 2>` | `plan.json`, the decks | `course.json`; `parts/partN.md` and `.tex` stubs (header, chapter heading, known skips); `gen/slides/`, `gen/text/`; `gen/BRIEF.md`; `AGENTS.md` | exit 0; refuses a plan whose hash is not the approved one; `pnpm notes check` reports only "unwritten" findings |
| 4 | Slides | `pnpm notes slides` | `gen/slides/`, `course.json` | contact sheets and the short text list in `gen/slides/review/`; `gen/slides/dark.json` | exit 0 after the orchestrator filled `slides.titles` and `slides.dark`: every listed slide has a title or will be skipped, S9 and S10 clean |
| 5 | Write | `pnpm notes check <part>` | `parts/<part>.md` and `.tex`, the plan, `course.json`, slide text | `gen/figures/` for that part, a figure contact sheet, `gen/reports/<part>.md`, the work lists of spec section 12 | exit 0 (0 errors in the part; pending findings allowed) and `reports/<part>.md` handed in |
| 6 | Course check | `pnpm notes check` | every part, the plan, `course.json`, the widget packs | `gen/ledgers/` (slide coverage, topic matrix, practice ledger, conflicts, errata) | exit 0: 0 errors and 0 pending across the course |
| 7 | Build | `pnpm notes build [--page <id>]` | everything stage 6 reads | one HTML per page in `/tmp/<prefix>-build-*`; prints each build's sha256 | exit 0. On the maintainer's computer only: browser QA passed on that hash, recorded in `course.json` `qa` |
| 8 | Publish | `pnpm notes publish --page <id> --expect <sha256 from stage 7>` | the build | the HTML in `local.json` `outputDir`, after backing up the previous one | prints `published ... sha256`; refuses another hash or a build that contains a local path |
| 9 | Site | `pnpm notes site --expect <sha256>` | the published HTML, `course.json` `pages.*.site` | `docs/<slug>/index.html`, `docs/subjects.json`, the home page; prints the `git add`, `git commit`, `git push` lines | `site ok`; the orchestrator ran the printed lines and the push succeeded |

Three helpers that are not stages: `pnpm notes status` (which stage each part and page is at, the open findings, and the next command), `pnpm notes help <stage>` (the procedure text of one stage), `pnpm notes card` (the format card).

What is no longer a stage, because it is no longer work: entering skips, topics, the sheet ledger and conflicts after each part (step 4 of today's procedure), syncing the plan copy, filling the brief template and scanning it for `<<`, extracting diagrams by a separate command, and the widget gate (it is the pending count of stage 6).

Changes after publishing: the student's feedback goes to the writer thread of that part, which edits the part file in place; the work re-enters at stage 5 for that part and runs 6 to 9 again. A change to scope or topics edits `plan.json` and re-enters at stage 2; stage 3 with the new hash rewrites only headers and the brief.

No write then review loop is in this table. Every gate is a command's exit code, a user's approval of a plan, or (maintainer only) the existing browser checklist.

## 9. What SKILL.md becomes

Today it is 13.9 KB read on every use, most of it the procedure with flags, file names and exceptions inline. The draft below is the whole file apart from its front matter (name and description, unchanged): constraints, roles by reference, the stage table, the content rules. It is 2.6 KB, about 3.3 KB with the front matter.

```md
# Study notes site from a course folder

Turns a course folder into offline HTML study pages: notes written from basics, every topic and slide point explained, numericals worked line by line, the slide beside the notes, questions with full solutions.

**Core principle:** the test is whether a student new to the topic can learn from the notes. "Concise" means cutting filler, never explanation.

## Constraints (every agent; the generated brief repeats them)

- No install, upgrade or uninstall without the user's permission. No LibreOffice.
- No em dashes or en dashes anywhere; no `--` in prose.
- Work only under `<repo>` or `/tmp`; the course folder is read only; nothing but the published HTML goes to cloud storage.
- Questions to the user go through the question tool, recommended option first.
- The orchestrator never blocks on a subagent. Who does what: `pnpm notes doctor` prints the roles from `setup.json`.
- Nobody reviews another agent's writing. Quality comes from the format, the checks and the writer's own pass.

## Stages

Run `pnpm notes status` first: it names the stage and the next command. Before a stage you have not done in this session, read `pnpm notes help <stage>`. Do not start a stage before the gate of the one before it.

| # | Stage | Command | Gate |
| -: | :- | :- | :- |
| 0 | Ready | `pnpm notes doctor` | exit 0 |
| 1 | Inventory | `pnpm notes inventory "<folder>" --course <slug>` | exit 0; call 1 asked |
| 2 | Plan | `pnpm notes plan` | exit 0; the user approved the plan |
| 3 | Scaffold | `pnpm notes init --plan <sha>` | exit 0 |
| 4 | Slides | `pnpm notes slides` | exit 0 |
| 5 | Write (writers) | `pnpm notes check <part>` | exit 0; hand-in received |
| 6 | Course check | `pnpm notes check` | exit 0 |
| 7 | Build | `pnpm notes build` | exit 0; QA hash where `setup.json` names browser QA |
| 8 | Publish | `pnpm notes publish --page <id> --expect <sha>` | `published` line |
| 9 | Site | `pnpm notes site --expect <sha>` | `site ok`; pushed |

A failed check goes back to the same writer thread as the checker's own lines. Record every decision in the course's `AGENTS.md` in the same task.

## Content rules

- Every topic in scope, slide point and instructor notes point present and explained; every number recomputed twice; errata kept with the correction.
- A printed solution of a sheet or paper is never copied; it is only the known value of a check.
- One self-contained offline HTML file per page.

Writing standard: `references/EXPLANATION_SPEC.md`. Format: `pnpm notes card`. First use on a computer: `references/SETUP.md`.
```

### References after the change

| File | Fate |
| :- | :- |
| `EXPLANATION_SPEC.md` | stays, binding, unchanged except that its syntax examples are converted. Still the largest thing a writer reads; it is about writing, not format |
| `CONTENT_FORMAT.md` | retired. Replaced by the generated `FORMAT_CARD.md` |
| `MECHANICAL_CHECKS.md` | the rule tables become the generated `RULES.md`; the trials and the history move to a developer folder nobody reads in normal use |
| `WRITER_BRIEF_TEMPLATE.md` | becomes the fixed text of the brief generator; a writer reads `gen/BRIEF.md`, which has no holes because the plan filled it |
| `COURSE_INTAKE.md` | stays for the judgement parts (roles, what to ask, coverage model); the plan schema text is generated |
| `stages/0-ready.md` to `stages/9-site.md` | new, one short file per stage, printed by `pnpm notes help`; they hold what SKILL.md's long steps hold today |
| `SETUP.md`, `UI_DECISIONS.md`, `UI_ACCEPTANCE.md` | stay; the two UI files are read only on the maintainer's computer |
| `UI_PROPOSAL.md`, `template/README.md` | developer documents, out of the reading path |

Reading cost per role, in bytes of fixed text: the orchestrator reads about 3.3 KB on every use (13.9 KB today) plus one stage file when it reaches a stage; a writer reads the format card of under 10 KB (47 KB today), the spec, and a generated brief that no longer repeats format rules.

## 10. Migration of comparc-a and comparc-b

**A converter, not a second reader.** Keeping the old grammar readable beside the new one would bring back the thing this proposal removes: two definitions of the format. The old projects are not stranded meanwhile, because each holds its own copy of the web-app and builds as it does today until it is converted.

`pnpm notes migrate subjects/comparc-a subjects/comparc-b --into subjects/comparc` does this, writing only into the new folder:

| Old | New | How |
| :- | :- | :- |
| `subjects/comparc-plan/course-plan.json` | `plan.json` | copied; `exports` filled from `checks.registry` |
| the two `notes.config.ts`, the two `site.json`, `notes.json` `titles` and `dark` | `course.json`, `local.json` | field by field (table of 5.2); the two `course` blocks must agree or the converter stops and prints the difference |
| `web-content/partN.md` | `parts/partN.md` | parsed with the old parser, printed in the new grammar: the `:::part` header from the config; marker groups merged into one attribute group; `:::diagram id opts` to `:::diagram {#id opts}`; widget lines likewise; `[Slide N](#slide:KEY)` to `{{slide:KEY}}` only where N is the number in KEY; aliases to full names |
| `notes.json` `skip` | `:::skips` of the part whose range holds the slide | the 13 reasons in comparc-a are two phrases ("closing slide", "title slide"), which map to `closing` and `title`; an unmapped reason becomes `other` and is listed |
| `topics.json` | `topics=` on the named headings | 179 links in comparc-a; a section id that no longer exists is listed |
| `conflicts.json` | `:::conflicts` in the part that holds the section | three rows in comparc-a |
| `practice.json` | `from=` on questions, `:::drops` | both Comparc ledgers are empty |
| `tex/parts/partN.tex` | `parts/partN.tex` | caption argument removed; where it differs from the md caption the md wins and the pair is listed |
| `web-content/slides/`, `diagrams/`, `src/` | `gen/` | copied, not rebuilt |

The proof, all three required before the old folders are retired:

1. **Same document.** The old source through the old parser and the new source through the new parser give the same tree, compared after the documented normalisations (attribute order, the generated slide link text). The converter prints the first difference with both line numbers.
2. **Same ids.** The list of every id, question key, figure id and storage prefix is identical, so no reader loses grades, pins or reading positions. A figure id that equals a block id (one namespace now) stops the conversion with both lines.
3. **Clean check.** `pnpm notes check` ends with 0 errors on the converted course, and `pnpm notes build` produces both pages under their old file names and site slugs, so the published addresses do not change.

What will need a human look: any closed-grammar error the old checker let through as a warning (unknown block names, ids on earlier lines of a paragraph, links to automatic heading ids). I did not run the old checker to count them.

## 11. Risks, and what is not verified

1. **The explanation checks read Markdown text with patterns.** `explain-checks.ts`, `slide-audit.ts` and `pin-markers.ts` match the old spellings (`{slides:`, `:::diagram id`). They must be ported to read the parsed document, with their fixtures converted. This is the largest piece of work behind the format and I did not size it.
2. **No error rate was measured.** That format 2 lowers a writer's first-pass errors is an argument from structure. A cheap test before committing: convert one part, have one writer write one new section from the format card alone, and count the findings of the first `pnpm notes check`.
3. **Writers now own the ledgers.** A heading can claim a topic it does not teach; the check sees that every topic is claimed, not that the claim is true. That is the same trust as today's report, without the retyping.
4. **The closed kind lists may be too narrow** for a real course. `other` with a note is the release valve for skips; drops have none on purpose, and a fourth legitimate reason would need a schema change.
5. **One folder per course changes the site workflow.** The Build site workflow builds per `subjects/<slug>` today; it would build per page of a course. Published paths stay the same.
6. **`pnpm notes` without an install** rests on a script entry needing no `node_modules`. I did not run it. If it fails, the same commands run as `node <skill>/cli/notes.ts <stage>` with no other change.
7. **`{{slide:KEY}}` for notes pages** prints the source label from the plan; the wording for a range of pages is not designed here.
8. **The example in section 7 was written by hand and not parsed by anything,** because no format 2 parser exists.

## 12. Decisions for the user

1. **One course folder with several pages, or one folder per page as today?** Recommended: one folder. It removes the duplicated `course` block and the web-app copies; the cost is risk 5 and a larger migration.
2. **The graph review (rule G18 of the graphs spec).** The spec publishes a writer's own graph only after a second reader's "keep" verdict, stored in `graphs.json`. That is a write then review loop, which the standing wishes rule out. Recommended: drop G18 and `graphs.json`; keep `why`, `from` and rules G1 to G17, and list own graphs in the generated report for the orchestrator to read. The alternative keeps the verdicts in `course.json`.
3. **The new spelling of markers** (`{#id slides=L2-7}` in place of `{slides:L2-7} {#id}`). Recommended: adopt it; the converter rewrites all 1,396 groups and the proof of section 10 covers them. The alternative keeps the old spelling inside the closed grammar, which gives up one attribute table but changes no line of the existing notes.
