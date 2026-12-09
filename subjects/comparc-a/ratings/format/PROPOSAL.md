# Proposal: format 2 and the `pnpm notes` workflow

Merged from `FEATURES.md` (inventory and pain points), `PROPOSAL-B.md` (writer side), `ARCH-A.md` (compiler) and `PROPOSAL-C.md` (structured first test). Design only: nothing in the skill, the template or a project was changed, and nothing was installed. Where the inputs disagreed I checked the code; what I checked is marked **checked** with the result.

## 0. Summary

**What a writer fills in.** One strict Markdown file per part, `parts/partN.md`. Prose, maths, tables and worked numericals are written exactly as today. What changes is everything around the prose:

- The grammar is closed and flat. Anything not in the schema is an error with file, line, column and a fix. No aliases, no silent fallbacks.
- One attribute group replaces the three markers: `## Title {#id slides=L2-7 pin=fig topics=t03}`.
- The writer declares the records it knows, in the part file: `topics=` on a heading, `from=` on a question, and small tables at the end (`:::terms`, `:::skips`, `:::drops`, `:::conflicts`, `:::errata`). The orchestrator's hand kept ledgers become generated files.
- A figure is declared once. The caption lives only in the part file; the TikZ file holds only the picture.
- JSON is used only where there is no prose: `plan.json` (what the course is), `course.json` (how it is built and shown) and a graph's spec.

**What the tool does.** One compiler, kept in the skill and never copied into a project. It parses the sources into a typed model with positions, checks the model against a schema that is plain data, and writes canonical Markdown in today's dialect plus the side files into a build folder. Today's page app builds from that folder unchanged. So the reader's page, every id and every saved grade stay as they are.

**The workflow.** Eleven fixed stages, each one `pnpm notes <stage>` command with a gate that is an exit code. Later stages run the earlier machine gates again, so a gate cannot be skipped. The orchestrator does stages 0 to 4 and 7 to 10; a writer does 5 (outline) and 6 (write). There is no reviewer agent anywhere.

**What it costs to read.** `SKILL.md` falls from 13.9 KB to 4.2 KB (full draft in section 7). A writer reads a generated format card of under 10 KB in place of the 47 KB `CONTENT_FORMAT.md`, and `pnpm notes explain <rule>` in place of the 41 KB `MECHANICAL_CHECKS.md`.

**Migration.** A converter moves comparc-a and comparc-b to format 2. The old folders are retired only after three proofs: the same parsed document part by part, the same ids and storage prefixes, and page builds that are byte identical or differ only in ways the tool lists and explains (section 8).

**What it does not do.** No format makes an explanation good. The recorded failures of the first comparc-a writers were explanation quality, not syntax (`PROPOSAL-C.md` section 0). `EXPLANATION_SPEC.md` stays binding and unchanged; this design removes the structural noise around it.

**Decisions that need you** (detail and alternatives in section 10):

| # | Decision | Recommended |
| :- | :- | :- |
| D1 | One folder for the Comparc course, or one per page as now | One folder, `subjects/comparc/`, done in the last migration phase |
| D2 | The new attribute spelling `{#id slides=L2-7}` | Adopt it |
| D3 | The outline stage before prose | Required, in the same file |
| D4 | The 20 published captions that begin with the stray word "Caption:" | Fix them in one commit right after migration |
| D5 | Automatic term cards from bold text | Keep for now; the part report will list them; decide with numbers later |
| D6 | Order against the themes, Ask AI and graphs work | Compiler work now; app merge after themes reach the template; graphs built on format 2 only |

## 1. Where the inputs disagreed, and what I chose

| Question | The inputs | Chosen | Why |
| :- | :- | :- | :- |
| Where structure and records live | B: attributes and record tables in the part file. C: a typed `outline/partN.json` written first, a generated Markdown skeleton, a lock check, `--pull` and `--restore`. A: neutral, ledgers stay separate orchestrator files | In the part file (B). C's best idea, coverage known before prose, is kept as a stage on the same file (section 3.5) | A second file per part is pain point 1 again: id, caption and order typed in two files drifted in 23 of 208 figures. C needs three repair commands to keep two files equal; one file needs none. **Checked:** outlines were written for 9 of the 19 parts (part9, part11, part13 to part19) by an Opus subagent after your decision of 2026-12-06, so outline first is a practice you chose, which supports the stage, not the second file |
| Terms | C: a JSON list. B: the `:::terms` table | The table | **Checked:** 15 of 598 terms rows contain a TeX backslash. In JSON those hit the silent corruption C itself measured (`"\times"` becomes a tab). A card is prose |
| Side files | B and C: generated from what the writer declares. A: read as inputs | Generated | Pain point 3: 337 section ids were retyped by hand; 4 of 4 conflict entries were typed as prose so their check tested nothing |
| What the compiler emits | A: canonical Markdown in today's dialect, the page parses it as now. B: the page receives the parsed document | A | **Checked:** the parsed model of comparc-a is 1,618,517 bytes of JSON against 717,088 bytes of Markdown (2.26 times), and the published page is 20.9 MB under a 22 MB cap. A's route also leaves all of `src/` untouched, which is what makes byte identical proofs possible |
| Attribute spelling | B: new, `{#id slides=L2-7 pin=x}`. C: keep `{slides:L2-7} {pin:x} {#id}` | New in the source, old in the emitted Markdown | The records need two new keys (`topics`, `from`). In the old spelling those would be a fourth and fifth marker with their own order and placement rules. The cost is bounded because the page and the old checks only ever see emitted Markdown. D2 |
| Where the compiler lives | A: in `web-app/compiler/`, copied into each project with the app. B: in the skill; a project holds no code | In the skill | Pain point 9. **Checked:** 47 files of `src/` differ between the template and comparc-a, and `scripts/project-env.ts` already supports `NOTES_PROJECT_FILE`, so the template app can build a project that has no copy |
| Course folder | B: one folder per course with pages. A: per project as today | One folder per course as the end state, moved last | It removes the duplicated `course` block and makes links between pages checkable. It also moves the most files, so it goes last. D1 |
| Configuration | B: `plan.json`, `course.json`, `local.json`. A: keep `notes.config.ts`, validate it | B's three JSON files, read through A's schema module and position tracking JSON reader | Pain point 8. The compiler writes the config object the unchanged app expects, so `notes.config.ts` becomes a build product |
| A `:::part` header in each part file | B: yes, with id, unit, prefix, slides, format | Dropped | Every field is already in `plan.json`; a copy in a writer's file is one more thing to resync when the plan changes. The format number is in `course.json` |
| The caption in the TikZ file | B: removed. A: kept, compared. C: generated into both | Removed from the source. The figure driver supplies it when it writes the temporary file for the extractor | **Checked:** `extract_diagrams.py` needs `\begin{diagram}{id}{caption}` (line 36) but ships only the `tikzpicture`, so the caption never reaches the SVG or the page. The extractor and the preamble stay unchanged |
| Worked solutions | A: could be typed fields. B and C: bold labels in Markdown | Bold labels, checked by order as today | C measured 9 to 14 percent more tokens for fields and a broken writing flow, for nothing a label check does not give. `FEATURES.md` says to be "careful, not zealous" here |
| Proof that a gate passed | C: a stamp file per stage. B: later stages rerun the gates. A: a cache manifest | Rerun what a machine can recompute (ARCH-A measured the whole check of comparc-a at 0.49 s; I did not time it again). Store a stamp only for the six facts a machine cannot recompute (section 5.2) | A stored "passed" can go stale; a rerun cannot |
| Rule ids and messages | A: `family/name [old code]`, source line, caret, `fix:`. B: `E-OPEN` style | A's | It ends the `S1` and `P1` collisions between the two checkers and keeps the old codes as aliases |
| How `pnpm notes` runs without an install | A: a `.npmrc` line in the project. B: a `package.json` per course | One `subjects/package.json` and one `subjects/pnpm-workspace.yaml` | **Checked** in a scratch folder with pnpm 11.18.0: in a folder with a bare `package.json`, `pnpm notes` first writes `node_modules/` and `pnpm-lock.yaml`. A's `.npmrc` line does not stop that. `verifyDepsBeforeRun: false` in `pnpm-workspace.yaml` does. pnpm walks up to the nearest `package.json` and passes the caller's folder in `INIT_CWD`, so one script serves every course. Not at the repo root, because a workspace file there would sit above `skill/template/web-app`, where the approved install and the CI install run |
| The graph review (G18) | B lists it as open | Dropped | Already decided in `../graphs/DECISIONS.md` |
| File extension | A's examples use `.notes` | `.md` | Editors and writers know it |

Two additions that no input had:

- **`slides=` on a block opener.** **Checked:** 106 of the 343 lone slide markers stand directly before a question. `:::question Title {#id slides=L7-23}` says the same thing with no lone line and none of its placement rules.
- **A record of published ids** (from the note under pain point 14): `publish` writes the id list of each page; the next check refuses a build that lost one.

## 2. The files

```text
subjects/package.json          the "notes" script, for every course
subjects/pnpm-workspace.yaml   verifyDepsBeforeRun: false
subjects/<course>/
  plan.json          what the course is; approved by the user
  course.json        how it is built and shown
  local.json         this computer's paths; not committed
  parts/partN.md     the notes of one part; one writer per file
  parts/partN.tex    the TikZ pictures of that part, nothing else
  widgets/<pack>/    widget packs; an engineer
  reports/partN.md   the writer's short hand in
  AGENTS.md          a generated head and the dated decisions log
  gen/               generated, committed, never edited:
                     BRIEF.md, COURSE_PLAN.md, slides/, text/, figures/,
                     ledgers/, reports/, published/
  .cache/            not committed
```

A course with several pages is one folder; its `plan.json` lists the pages. The app and the compiler live in the skill. A course folder holds no code except its widget packs.

| File | Owner | Replaces |
| :- | :- | :- |
| `plan.json` | orchestrator, approved by the user | `<course>-plan/course-plan.json`, the project copy, `new-project.ts --sync`, rule CP7 |
| `course.json` | orchestrator | `notes.config.ts`, `site.json`, `qa.sha256`, `tex/diagrams.json`, `notes.json` `titles` and `dark` |
| `local.json` | orchestrator | the absolute OneDrive paths now committed in `notes.config.ts` |
| `parts/partN.md` | one writer | `web-content/partN.md`, and `notes.json` `skip`, `topics.json`, `practice.json`, `conflicts.json` |
| `parts/partN.tex` | the same writer; an engineer for geometry | `tex/parts/partN.tex`, without the caption |
| `gen/` | the commands | `web-content/slides/`, `web-content/diagrams/`, `src/`, `scaffold-rows.md`, `WRITING_BRIEF.md`, `ratings/slides`, `ratings/coverage` |

## 3. The part file

### 3.1 Five rules

1. **Closed.** Every line is a heading, an attribute line, a block opener, a block closer, a fence line, a display maths line, a table row, a list item, a paragraph line or blank. A block name, attribute key, record column or reference kind that the schema does not list is an error. Gone: the eight aliases (`q`, `sol`, `fig`, ...), the automatic "Notes" chapter, the "Note" box for an unknown name, `:::overview`, `:::related`, `####`, ids on paragraphs (0 uses) and external links (0 uses; the page is offline).
2. **Flat.** Blocks never nest. While a block is open, an opener, a heading or the end of the file is an error that names the line where the block opened. `:::explain` comes directly after a figure and `:::solution` directly after a question; each pair is one node in the model, so nothing can stand between them.
3. **One attribute group.** The metadata of a heading or a block is one `{...}` group at the end of its line: `#id` first, then `key=value` pairs in any order. A `{` group at the end of a heading or opener that does not parse is an error, so a misspelt marker can no longer become page text.
4. **One id space.** Every id is `[a-z][a-z0-9-]*`, starts with the part's prefix and is unique in the course, whatever it names.
5. **Say it once.** Whatever the page can print from data is not typed: the text of a slide link, the "From Tutorial 4, Question 3." line, figure and question numbers, the caption in the TikZ file.

### 3.2 Headings and attributes

```md
# Demand and Supply {#p2-demand-supply slides=L2-1 topics=t01}
## The Demand Curve {#p2-demand-curve slides=L2-2..3 topics=t01}
### Reading the Shift {#p2-shift-read slides=L2-5 pin=p2-demand-shift}
## Quick Revision: Demand and Supply {#p2-rev-demand slides=none role=revision}
```

| Key | Allowed on | Value |
| :- | :- | :- |
| `#id` | every heading (required); every block that can be linked, saved or counted | an id |
| `slides` | `#` and `##` (required), `###`, any block opener except `:::explain`, `:::solution` and the records, a lone line | today's slide list: `none`, `L2-7`, `L2-14..16`, `L2-14..16,L2-20`, notes pages such as `N3-4` |
| `pin` | `##`, `###`, a lone line | one figure id, or `none` |
| `topics` | any heading | topic ids of the plan, comma separated |
| `role` | `##` | `revision`: the Quick Revision section. Rule S6, which today warns on every one of them, then has nothing to say |
| `from` | `:::question` | `<sheet or paper id>.<problem>`, for example `T4.3` |
| `layout` | `:::diagram`, `:::graph` | `split` or `stack` |
| preset keys | `:::widget` | checked against the pack's `keys.ts` |

A lone attribute line (`{slides=L2-9}`, `{pin=none}` or both) is legal only before flow content: a paragraph, a list, a table, a code fence or display maths. Before a block with an opener, `pnpm notes fmt` moves `slides=` onto the opener. Directly above a heading it is an error whose fix line gives the merged heading. Scope is unchanged: `slides` holds until the next `slides`; `pin` covers a stretch (rules FP1 to FP8).

### 3.3 Blocks

Opener: `:::name`, the title where the block has one, the attribute group. Closer: `:::` alone.

| Block | Title | Body | Must be followed by |
| :- | :- | :- | :- |
| `:::keyidea`, `:::pitfall` | optional | Markdown | |
| `:::formula`, `:::example` | required | Markdown | |
| `:::steps` | required | optional lead, one ordered list, optional text | |
| `:::question` | required; `#id` required | Markdown | `:::solution` |
| `:::solution` | none | Markdown with the spec's bold labels | |
| `:::diagram` | none; `#id` required | the caption, one paragraph | `:::explain` |
| `:::graph` | none; `#id` required | the caption, at most one `$$` block, one `graph` fence of JSON (graphs spec 3.2, unchanged) | `:::explain` |
| `:::explain` | none | the figure note | |
| `:::widget` | the widget id | an optional short note | |
| `:::recap` | required | Markdown with `==cloze==` | |
| `:::terms`, `:::skips`, `:::drops`, `:::conflicts`, `:::errata` | none | one table with a fixed header row | |

A diagram and a graph are one concept, a figure, with two kinds. They share the id space, the numbering, `{{fig:id}}`, `pin=`, the note, the large view and search, so a TikZ figure can be replaced by a graph under the same id (the L30 block size chart).

### 3.4 Inline

As today: `**bold**`, `*italic*`, `` `code` ``, `$maths$`, `[text](#id)`, `[text](#fig:id)`, `[text](#q:id)`, `[text](#slide:KEY)`, `[text](#try:widget?key=value)`, `{{fig:id}}`, `{{q:id}}`, `==cloze==` inside `:::recap`, and the backslash escapes. Three changes:

| Write | Gives |
| :- | :- |
| `{{slide:L2-7}}` | "Slide 7" as a link. It replaces 564 hand typed `[Slide 7](#slide:L2-7)` links whose number nothing compares with the key. The long form stays legal for other wording; "Slide" with a number that differs from its target becomes an error |
| `{{todo: what goes here}}` | An unwritten slot. Legal at the outline stage, an error at the write stage. It replaces the stub that is recognised by the words "Unwritten scaffold stub" |
| `[text](#fig:id?name=value)` | Sets a graph's slider (graphs spec 3.6) |

Each `#try:` link is resolved by the same linker code the page uses. The part report lists link and placement, and a link that would open a placement in another part is an error. That is the logged comparc-b failure (a link in part 17 opened part 19's widget), which passed every check and failed in the browser.

### 3.5 The outline is the same file, earlier

A writer starts from the scaffold's stub and first writes only what is a decision: every heading with its id, slides and topics; every figure opener with its caption; every question opener, with `from=` where it comes from a sheet or paper; the record tables. Each body holds one `{{todo: ...}}`.

`pnpm notes outline <part>` then checks structure only: grammar, ids and prefix, every slide of the part's range mapped or skipped (S3), every topic of the part on a heading (CP1), every sheet problem a question or a drop (CP3), pins legal by order. Slide, topic and sheet coverage are therefore known before 100 KB of prose exists. The writer then fills the slots in place. There is no second file, so nothing to lock, pull or restore. A writer may add a heading or a box while writing; the write stage runs the same structure rules again.

### 3.6 Records

At most one of each per part, after the last chapter, in this order. None is drawn on the page. An empty one is left out.

| Block | Header row (fixed) | Feeds |
| :- | :- | :- |
| `:::terms` | `Term`, `Also written as`, `Defined at`, `Card text` | hover cards, as today |
| `:::skips` | `Slide`, `Kind`, `Note`. Kind: `title`, `agenda`, `blank`, `closing`, `references`, `cover`, `contents`, or `other` with a note of ten words or more | slide coverage; replaces `notes.json` `skip` |
| `:::drops` | `Problem`, `Kind`, `Note`. Kind: `lab`, `out-of-scope`, `duplicate` | the practice ledger; replaces drop entries of `practice.json` |
| `:::conflicts` | `Id`, `Section`, `A`, `B`, `Follows`, `Exam`, `Note`. Cells A and B start with a slide key | `gen/ledgers/conflicts.json`; a row with `Exam` `yes` stops the course check until `course.json` `decided` lists its id, which the orchestrator adds after asking you |
| `:::errata` | `Section`, `Source`, `Shows`, `Correction` | the errata list. Today one erratum exists only in a decision log |

`:::terms` comes first of the five so that the converter never adds or removes a line above the new records: every old line number still holds, which keeps the old and new checkers comparable line by line.

### 3.7 The TikZ file

```tex
\begin{diagram}{p2-demand-shift}
\begin{tikzpicture}[font=\sffamily\small, >=Stealth]
  \draw[->, ink, line width=0.7pt] (0,0) -- (6,0) node[below left] {Quantity};
\end{tikzpicture}
\end{diagram}
```

One environment per `:::diagram` of the part, in any order (today the order differs in 2 of 19 parts and nothing notices). The check reads this file too: ids match the part file one to one, colours are preamble colours only, no dash characters outside TikZ paths. Each figure is compiled alone and cached by the hash of its source, so a TeX error names one figure and its line, and `gen/figures/index.json` records the source hash of every SVG. A drawing edited after its SVG was built is then an error; today no check can tell.

### 3.8 A short part, complete

````md
# Demand and Supply {#p2-demand-supply slides=L2-1 topics=t01}

Buyers and sellers meet in a market. This chapter explains how much buyers want at each price.

## The Demand Curve {#p2-demand-curve slides=L2-2..3 topics=t01}

A **demand curve** shows how much of a good buyers want at each price. {{slide:L2-2}} gives the same information as a table, and {{fig:p2-demand-shift}} draws it.

:::diagram {#p2-demand-shift layout=split}
The demand curve before (blue) and after (green) a rise in income.
:::

:::explain
Price runs up the side and quantity along the bottom. Find the solid blue line $D_1$ first, then follow the green dashed line $D_2$.
:::

:::question Elasticity from two price points {#p2-q-two-points slides=L2-6 from=T1.1}
The price of a ticket rises from 20 to 24 and sales fall from 300 to 260. Find the price elasticity of demand by the midpoint method.
:::

:::solution
**Given.** $P_1 = 20$, $P_2 = 24$, $Q_1 = 300$, $Q_2 = 260$.

**Find.** $E_d$ by the midpoint method.

**Method.** {{todo: averages, the two percentage changes, the ratio}}

**Check.** {{todo: revenue before and after}}

**Answer.** {{todo}}
:::

## Quick Revision: Demand and Supply {#p2-rev-demand slides=none role=revision}

:::recap Elasticity at a glance {#p2-rev-elasticity}
| Case | Size of $E_d$ | Revenue when price rises |
| :- | :-: | :- |
| elastic | ==greater than 1== | ==falls== |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| demand curve | | #p2-demand-curve | How much of a good buyers want at each price, with everything else held fixed. |
:::

:::skips
| Slide | Kind | Note |
| :- | :- | :- |
| L2-12 | closing | |
:::

:::drops
| Problem | Kind | Note |
| :- | :- | :- |
| T1.3 | lab | needs the spreadsheet of the lab session |
:::
````

The three `{{todo:}}` slots are legal at stage 5 (given that the rest of the deck is mapped or skipped) and are the three findings stage 6 would print. `PROPOSAL-B.md` section 7 has a longer example that covers every construct; read it with the changes of section 1 (no `:::part` header, `:::terms` first of the records, `role=revision`).

### 3.9 The course files

`plan.json` is today's `course-plan.json` in the course folder from the first stage. Each part gains two optional fields the brief used to carry: `exports` (ids other parts may link to) and `must` (diagrams and question kinds that must exist).

`course.json` (shortened):

```json
{
  "format": 2,
  "plan": { "sha256": "4b07..." },
  "ui": { "brand": "Computer Architecture Notes", "subject": "Computer Architecture", "unit": "Lecture", "units": "Lectures" },
  "icon": { "badge": "CA" },
  "site": { "home": "../" },
  "pages": {
    "comparc-a": { "storagePrefix": "comparcanotes", "label": "Part 1", "range": "Lectures 1 to 20",
                   "summary": "Performance, the MIPS instruction set, arithmetic, datapaths and pipelining",
                   "site": { "slug": "comparc-a", "title": "Computer Architecture", "subtitle": "Lectures 1 to 43" } }
  },
  "widgets": { "packs": ["widgets/perf-isa", "widgets/datapath"], "planned": [] },
  "slides": { "titles": {}, "dark": { "default": "match", "decks": {}, "slides": {} }, "budgetMB": 10.1 },
  "limits": { "htmlMB": 22, "minFigures": 0, "minQuestions": 0, "maxOwnGraphs": 3 },
  "verified": {},
  "decided": [],
  "retired": [],
  "qa": {}
}
```

`local.json` is `{ "courseFolder": "...", "outputDir": "..." }`; deck paths in the plan are relative to `courseFolder`. Unknown fields in any of the three are refused, with a line and a column.

Gone, with the reason: `parts[]`, `lectures[]`, `sources[]` (the plan has them); `checks.registry` (the plan's `exports`); `forbiddenDirectives` (the grammar is closed); `selfChecks`, `dashScan` (the skill's business); `widgetKeys` (each pack's `keys.ts`); `paths` (the layout is fixed); the `course` block typed into every page (the plan's `pages`); `merge`, `lectureGroups`, `readOnlyContent` and `sync-sources.ts` (a page is a list of units; only the old Operating Systems project, which lives outside this repo, used them).

## 4. Every feature, and where it lives

W writer, O orchestrator, E engineer, G generated, U the user.

| Feature (section of `FEATURES.md`) | In format 2 | Who | Checked by |
| :- | :- | :- | :- |
| Part file (3.1) | `parts/partN.md`; the list of parts is the plan's | W; O | `part/missing`, `part/stray` (the build reads only planned parts) |
| Chapter, section, subsection | `#`, `##`, `###` with an attribute group; `####` is an error; text before the first `#` is an error | W | grammar, `id/heading`, `slides/heading-unmarked` |
| Paragraphs, lists, tables, code | unchanged Markdown subset | W | grammar; a table row with too few cells is an error |
| Maths | `$...$`, `$$` blocks, KaTeX | W | `math/katex`, cached per formula |
| Emphasis and code | unchanged | W | none |
| Dashes | unchanged rule, in every source file and both JSON files | all | `text/dash` |
| Explicit ids | `#id` in the attribute group; required on headings, questions and figures | W | `id/format`, `id/prefix`, `id/duplicate`, `id/removed` against the published list |
| Quick Revision | `role=revision` on the `##` | W | role and title agree |
| Cloze | `==x==` in `:::recap` | W | `inline/cloze-outside-recap` |
| Boxes (3.2) | `:::keyidea`, `:::formula`, `:::pitfall`, `:::example` | W | block table; the writing standard |
| Question and solution | `:::question {#id}` then `:::solution`; one node | W | pairing is grammar; `std/S1`, `std/Q2` on the labels |
| Steps | `:::steps`; exactly one ordered list | W | grammar |
| Figure (diagram) | `:::diagram {#id}` with the caption, then `:::explain`; the picture in `partN.tex` | W | pairing is grammar; `art/diagram-missing`, `art/diagram-stale`, `tikz/...` |
| Widget placement | `:::widget <id> {#inst key=value}` | W | `widget/param` from the pack's `keys.ts`; a planned id is `pending` |
| Terms table | `:::terms`, a record | W | typed columns; `terms/target`, `terms/duplicate` |
| Recap | `:::recap` | W | cloze rules |
| Dead directives | gone | | unknown block is an error |
| Trace marks | unchanged cell marks; legends in `course.json` `ui` | W; O | none |
| Link to a heading or block (3.3) | `[text](#id)`; across parts only to the plan's `exports` | W | `ref/unknown`, `id/registry` |
| Figure and question numbers | `{{fig:id}}`, `{{q:id}}`; `#fig:id`, `#q:id` | W | `ref/unknown-fig`, `ref/unknown-q` with the nearest id in the fix |
| Slide link | `{{slide:KEY}}`; long form for other wording | W | `ref/unknown-slide` |
| Widget link with presets | `[text](#try:widget?key=value)` | W | `ref/try`; placement resolved at compile time |
| External link | not allowed | | error |
| Wording that points | unchanged | W | a `read` item |
| Decks (3.4) | the plan's units and sources; paths in `local.json` | O | schema; `art/slides` |
| Slide images, index, text | `gen/slides/`, `gen/text/` | G | deck hash per deck in `index.json` |
| Slide marker | `slides=` on headings, openers and lone lines | W | `slides/grammar`, `slides/unknown`, `slides/uncovered` |
| Slides mapped nowhere | `:::skips` with a closed kind list | W | `slides/uncovered`; `other` skips are counted for the orchestrator |
| Titles of picture slides | `course.json` `slides.titles`; stage 4 lists every slide that needs one | O | every listed slide has an entry |
| Dark slides (pdf-dark) | `course.json` `slides.dark`: reader default, decks already dark, per slide `keep`, `fold` or rectangles; `gen/slides/dark.json` | O; G | `art/dark` [S10] by stamp |
| Instructor notes pages | the plan's `also`; keys such as `N3-4` in `slides=` and `{{slide:}}` | O; W | `slides/unit-first` [CP5], CP6 |
| Panel, window, sync, search over slides | nothing | | derived |
| The drawing (3.5) | `parts/partN.tex`, no caption | W; E | one to one ids; TikZ lint; compiled per figure |
| The SVG | `gen/figures/`, built by `check <part>` | G | source hash per figure |
| Prefix table for the extractor | gone; the driver reads the plan | | |
| Figure numbering | derived | | |
| Layout beside or under the note | `layout=` | W | value list |
| Colours in the dark theme | hue words in captions and notes; preamble colours in TikZ | W | `fig/hue-word`, `tikz/colour` |
| Section pins | `pin=` on `##`, `###` and lone lines | W | `pins/...` [FP1 to FP8] |
| Reader's pins, large view, hover card | nothing | | derived from figure ids |
| The widget (3.6) | `widgets/<pack>/`; listed in `course.json` `widgets.packs` | E; O | each pack's `*.check.ts` |
| Preset checks | the pack's `keys.ts`; the brief's table is printed from it | E | `widget/param` |
| Widget strings | `widgets/<pack>/strings.ts`, unchanged; the brief names it as the one wording file of a pack and names its writer | W | `text/dash` |
| Playground, saved inputs | nothing | | derived |
| Curated term (3.7) | a `:::terms` row | W | as today |
| Automatic term, and hiding one | unchanged behaviour: bold text may get a card, a `hide` row cancels it. New: the part report lists every automatic card | W | D5 |
| Term groups on a merged page | gone with `merge` | | |
| Contents, scrollspy, search, Practice, Revise, landmarks, storage (3.8) | nothing; they read the linked model (headings, ids, question keys, figure ids, the storage prefix) | | the model is made by the page's own linker code |
| The course plan (3.9) | `plan.json` | O; U | `pnpm notes plan`; approved hash in `course.json` |
| Plan copy in the project | gone | | |
| Topic to section map | `topics=` on headings; `gen/ledgers/topics.json` | W; G | `plan/topic` [CP1] |
| Practice sheet ledger | `from=` on questions, `:::drops`; `gen/ledgers/practice.json`; the source line is printed from `from=` | W; G | `plan/sheet` [CP3]: every problem is a question or a drop |
| Source conflicts | `:::conflicts`; `gen/ledgers/conflicts.json` | W; G | `plan/conflict` [CP4] reads the keys in cells A and B |
| Errata | `:::errata` | W; G | section exists and links the source |
| Verified numbers | `course.json` `verified` | O | `verified/missing` |
| Minimum figures and questions | `course.json` `limits` | O | `total/...` |
| Known abbreviations | not needed inside one course folder: a term defined on an earlier page is known | | |
| Audit reports | `gen/reports/`, `gen/ledgers/` | G | |
| Identity and saved state (3.10) | `pages.<id>.storagePrefix`, written once | G | `gen/published/<page>.json`; `site` refuses a prefix clash and the reserved `study-notes` |
| Titles | the plan's `pages`; `course.json` `ui` and `pages` | O | schema; built title |
| Output | the plan's `pages[].html`; `local.json` `outputDir` | O | no local path in a committed file or a built page |
| A course over several pages | the order of `pages` in the plan | O | derived: part switch, Continue, Back, shared settings; links between pages checked |
| Page icon (subject icons) | `course.json` `icon.badge`, once per course; default the subject's initials | O | badge grammar; badge present in the build |
| Size budgets | `slides.budgetMB`, `limits.htmlMB` | O | build |
| Plan record | `course.json` `plan.sha256` | G | every stage refuses another plan |
| QA build and release (3.11) | stages 8 and 9; the hash is passed by the tool | O | hash gate |
| Site entry | `pages.<id>.site` | O | stage 10 |
| Project instructions and log | `pnpm notes status` is the state; `AGENTS.md` is five generated lines and a dated log | G; O | |
| Writer brief | `gen/BRIEF.md`, generated from the plan; no holes to fill | G | |
| Writer report | `gen/reports/partN.md` (items 1 to 8, 10, 12, generated); `reports/partN.md` (items 9, 11, 13 and one line per own graph) | G; W | |
| The app | the skill's one copy | E | the self checks |
| Reader features (3.12): themes, text size, Focus, panels, Solutions switch, Diagram style, Slide colours, shortcuts, Help, print, review queue | nothing | | |
| Graphs (4, designed) | `:::graph {#id}`: caption, at most one `$$` rule, a `graph` fence of JSON as specified; `limits.maxOwnGraphs` | W; O | G1 to G17 as `graph/...`; a position inside the fence maps to file, line, column; a control character in a JSON string is an error that shows the doubled backslash |
| Ask AI (4, designed) | no content. `course.json` `site.home`. The path of a block (subject, part, lecture, chapter, section, figure or question number, mapped slides and their titles) is an output of the linker | O | `askCore.check.ts` |
| Themes and slide colour pickers (4) | no content. One default, `slides.dark.default`. They rely on two rules kept above: hue words in notes, preamble colours in drawings | O | |

## 5. The stages

### 5.1 The table

All commands run from `subjects/<course>` (stages 0 and 1 from `subjects/`). Stages 7 to 10 run every earlier machine check again.

| # | Stage and command | Who | Reads | Writes | Gate |
| -: | :- | :- | :- | :- | :- |
| 0 | Ready: `pnpm notes doctor` | O | `setup.json`, the tools on the PATH, the app's install, the skill version | nothing | exit 0; on "update available" the user was asked |
| 1 | Inventory: `pnpm notes inventory "<folder>" --course <slug>` | O | the course folder, read only | `subjects/<slug>/` with `local.json`, `gen/intake/` | exit 0; question call 1 asked |
| 2 | Plan: `pnpm notes plan` | O, then U | `plan.json`, the inventory | `gen/COURSE_PLAN.md`; prints the plan's sha256 | exit 0 and the user approved (call 2) |
| 3 | Scaffold: `pnpm notes init --plan <sha>` | O | the plan, the decks | `course.json`, part stubs with `{{todo:}}`, `gen/slides/`, `gen/text/`, `gen/BRIEF.md`, `AGENTS.md` | exit 0; refuses a plan with another hash |
| 4 | Slides: `pnpm notes slides` | O | `gen/slides/`, `course.json` | contact sheets, the list of slides that need a title, `gen/slides/dark.json` | exit 0: every listed slide has a title; S9 and S10 clean |
| 5 | Outline: `pnpm notes outline <part>` | W | the part, the plan, `course.json`, slide text | `gen/reports/<part>.outline.md` | exit 0: structure and coverage; `todo` allowed |
| 6 | Write: `pnpm notes check <part>` | W | the part and its `.tex`, the plan, `course.json` | `gen/figures/` of the part, a figure contact sheet, `gen/reports/<part>.md`, the work lists of spec section 12 | exit 0: 0 errors, 0 `todo`; `pending` allowed; `reports/<part>.md` handed in |
| 7 | Course check: `pnpm notes check` | O | every part, the plan, `course.json`, the packs | `gen/ledgers/` | exit 0: 0 errors, 0 `pending` |
| 8 | Build: `pnpm notes build [--page <id>]` | O | all of stage 7 | one HTML per page in `/tmp`; prints each sha256 | exit 0. Where `setup.json` names `browserQA`: the app checklist passed on that hash, recorded with `pnpm notes build --qa-passed <page>` |
| 9 | Publish: `pnpm notes publish --page <id>` | O | the build | the HTML in `outputDir` after a backup; `gen/published/<page>.json` | the `published ... sha256` line; refuses a build that is not the stage 8 build |
| 10 | Site: `pnpm notes site` | O | the published HTML, `pages.<id>.site` | `docs/<slug>/`, `docs/subjects.json`, the home page; prints the git lines | `site ok`; the printed git lines ran and the push succeeded |

Helpers, not stages: `status` (the stage of every part and page, open findings, the next command), `help <stage>` (the procedure of one stage), `card` (the format card), `explain <rule>` (one rule: what it checks, a failing and a passing example, the fix), `fmt` (canonical print), `figures [part]`, `migrate`, `test`, `schema`.

What stops being a stage because it stops being work: entering skips, topics, the sheet ledger and conflicts after each part; syncing the plan copy; filling the brief template and scanning it for `<<`; running the extractor by hand; the widget gate (it is the `pending` count of stage 7); carrying a hash from one command to the next.

After publishing: the student's feedback goes to the writer thread of that part and re-enters at stage 6. A change of scope edits `plan.json` and re-enters at stage 2.

Browser QA at stage 8 is the existing test of the app on the maintainer's computer. It is not a review of anyone's writing.

### 5.2 Gates, levels and stamps

A finding has one of four levels. There is no warning level and no strict flag.

| Level | Meaning | Fails |
| :- | :- | :- |
| `error` | wrong | every gate |
| `todo` | an unwritten slot | stage 6 and later |
| `pending` | waits on another agent: a planned widget, an exported id of a part not yet written | stage 7 and later |
| `read` | a work item of the writing standard that the writer answers in its own pass | nothing; it is listed in the part report |

Each of today's warnings becomes one of these or is removed in the rule registry; an expected case is declared in the source (`role=revision`) so it prints nothing.

State is computed, not stored: `status` runs the check and reads the files. Stamps exist only for what a machine cannot recompute:

| Stamp | Where | Written by | Refused by |
| :- | :- | :- | :- |
| The plan the user approved | `course.json` `plan.sha256` | stage 3 | every later stage (`plan/changed`) |
| Decks the slide images came from | `gen/slides/index.json`, sha256 per deck | stages 3 and 4 | check (`art/slides`) |
| Dark slide data | `gen/slides/dark.json`, as today | stage 4 | check (`art/dark`) |
| Source of each SVG | `gen/figures/index.json`, sha256 of the drawing, caption and preamble | stage 6 | check and build (`art/diagram-stale`) |
| The build QA passed | `course.json` `qa.<page>` | stage 8 | stage 9 |
| What readers have saved state under | `gen/published/<page>.json`: every id, question key, figure id, the storage prefix, the page's sha256 | stage 9 | check (`id/removed`), unless `course.json` `retired` lists the id |

Every check run also appends one line (stage, part, rule ids, counts) to `.cache/notes/log.jsonl`. `FEATURES.md` could not rank pain points by measured frequency because no such record exists; the next ranking can.

### 5.3 What a finding looks like

```text
ERROR parts/part3.md:142:17 ref/unknown-fig: {{fig:l7-twos-wheell}} names no figure
  142 | Think of two's complement like a car odometer ... {{fig:l7-twos-wheell}} shows all 16 patterns
      |                                                   ^^^^^^^^^^^^^^^^^^^^^^^
  fix: write {{fig:l7-twos-wheel}} (the nearest figure id, defined at parts/part3.md:150)
part3: 1 error, 0 todo, 0 pending, 3 read.
```

Always what was found, what was expected and a fix that is an edit or a command. One finding per root cause. Sorted, at most 20 per rule. `--json` gives the same records, so the orchestrator sends a writer exactly its own lines. Exit 0 clean, 1 findings that fail the gate, 2 the tool itself failed.

## 6. The compiler

`ARCH-A.md` is adopted as the implementers' reference for the model (its section 3), the schema module (4), caching (8), diagnostics (9), determinism and tests (10), with these changes:

| ARCH-A says | Changed to | Why |
| :- | :- | :- |
| The front end reads whatever surface is chosen | The format 2 front end is the only one. A front end for today's dialect exists for the converter and the proofs, and is deleted in phase 6 | B's point: two readable grammars is the problem being removed |
| Ledgers are inputs owned by the orchestrator | Ledgers are outputs, derived from the parts | Section 1 |
| New code in `web-app/compiler/`, copied with the app | `skill/compiler/` and `skill/cli/notes.ts`; nothing is copied | Pain point 9 |
| `notes.config.ts` stays, validated | `plan.json` and `course.json`; the back end writes the config object the app reads | Pain point 8 |
| `.npmrc` with `verify-deps-before-run=false` | `subjects/pnpm-workspace.yaml` with `verifyDepsBeforeRun: false` | Tested; section 1 |
| Step 3 gate: the build sha256 is unchanged after `docCore.ts` is taken out of `content.ts` | The linked model is unchanged; the bytes may differ | Moving code between modules can change the bundle. Not tested, so not promised |
| Severity `warn`, upgraded by `--strict` | The four levels of section 5.2 | Pain point 6 |

The pipeline, for reference:

```text
parts/*.md, parts/*.tex, plan.json, course.json, widget keys, facts about gen/ artifacts
   -> front end (strict, positions)        part model
   -> schema (data, per project)           findings
   -> link (docCore, the page's own code)  course model: numbering, anchors, slide runs, pin stretches
   -> passes (structure, artifacts, writing standard)   findings
   -> lower: canonical Markdown in today's dialect, side JSON, the app's config   build folder
   -> vite build with the unchanged app    one HTML per page, sha256
   -> the release gates of publish.ts      unchanged
```

The schema is one module of plain data: the block table, the attribute table, the record columns, the reference kinds, the shapes of `plan.json`, `course.json` and the graph spec, and the rule registry (id, old alias, level, owner, message, fix, examples). The parser's tables, the checker's messages, `FORMAT_CARD.md`, `RULES.md`, the tables of the generated brief and `pnpm notes explain` are all printed from it. A test fails when a printed file is stale. Adding a feature such as section pins then touches the schema and its fixtures, not eight documents.

Sizes, from ARCH-A: about 4,000 new lines and 1,500 moved. The page (`src/`, about 39,000 lines), `publish.ts`, the slide and dark slide tools, the extractor and `site.ts` are reused.

## 7. The skill

### 7.1 `SKILL.md`, in full

Measured: 4.2 KB with today's front matter (the description line alone is 0.5 KB), against 13.9 KB today.

````md
---
name: study-notes-site
description: (unchanged)
---

# Study notes site from a course folder

Turns a course folder (decks, instructor notes, handout, sheets, past papers) into offline HTML pages a student studies from: notes written from basics, every topic and source point explained, numericals worked line by line, the slide beside the notes, questions with full solutions.

**Core principle:** the test of the notes is whether a student new to the topic can learn from them. "Concise" means cutting filler, never explanation.

## Constraints (every agent; the generated brief repeats them)

- No install, upgrade or uninstall without the user's explicit permission (the one approved install is `pnpm install` in `<repo>/skill/template/web-app`). No LibreOffice.
- No em dashes or en dashes anywhere; no `--` in prose.
- Work only under `<repo>` (named in `setup.json`) or `/tmp`. The course folder is read only. Nothing but the published HTML goes to OneDrive or any cloud folder.
- Questions to the user go through the question tool, recommended option first.
- The orchestrator never blocks waiting on a subagent.
- Nobody reviews another agent's writing. Quality comes from the format, the compiler's checks and the writer's own checks.
- A change to `<repo>/skill` is committed, pushed and released as `setup.json` says (`pushSkill`, `skillRelease`); a failed push is reported, never forced.

## How to work

First use on a computer: `references/SETUP.md`. Every command is `pnpm notes <stage>`, run from `<repo>/subjects/<course>` (stages 0 and 1 from `<repo>/subjects`).

1. Run `pnpm notes status`. It names the stage of every part and page and the next command.
2. Before a stage you have not done in this session, run `pnpm notes help <stage>` and follow it.
3. A stage is done when its gate holds. Never start a stage before the gate of the one before it.

| # | Stage | Who | Command | Gate |
| -: | :- | :- | :- | :- |
| 0 | Ready | orchestrator | `pnpm notes doctor` | exit 0 |
| 1 | Inventory | orchestrator | `pnpm notes inventory "<folder>" --course <slug>` | exit 0; call 1 asked |
| 2 | Plan | orchestrator | `pnpm notes plan` | exit 0; the user approved the plan |
| 3 | Scaffold | orchestrator | `pnpm notes init --plan <sha>` | exit 0 |
| 4 | Slides | orchestrator | `pnpm notes slides` | exit 0 |
| 5 | Outline | writer | `pnpm notes outline <part>` | exit 0 |
| 6 | Write | writer | `pnpm notes check <part>` | exit 0; hand in written |
| 7 | Course check | orchestrator | `pnpm notes check` | exit 0 |
| 8 | Build | orchestrator | `pnpm notes build` | exit 0; app QA where `setup.json` names it |
| 9 | Publish | orchestrator | `pnpm notes publish --page <id>` | `published` line |
| 10 | Site | orchestrator | `pnpm notes site` | `site ok`; pushed |

Who the writers and engineers are: `pnpm notes doctor` prints the roles from `setup.json`. One writer per part file, at most three at a time; fixes and the next wave reuse the same thread.

A failed check goes back to the same writer thread as the checker's own lines (`--json`). The student's feedback goes, in the user's words, to the writer thread of that part and re-enters at stage 6. A change of scope edits `plan.json` and re-enters at stage 2. Record every decision in the course's `AGENTS.md` log in the same task.

## Content rules

- Every topic in scope, slide point and instructor notes point present and explained; every number recomputed twice; errata kept with the correction.
- A printed solution of a sheet or paper is never copied; it is only the known value of a check.
- One self-contained offline HTML file per page.

Writing standard (binding): `references/EXPLANATION_SPEC.md`. Format: `pnpm notes card`. One rule: `pnpm notes explain <rule>`.
````

### 7.2 References: stay, go, generated

| File | Size today | Fate |
| :- | -: | :- |
| `SKILL.md` | 13.9 KB | rewritten as above |
| `EXPLANATION_SPEC.md` | 74.4 KB | **stays**, binding. Only its syntax examples are converted, by the converter |
| `model-explanation/` | | **stays**; its README is converted |
| `SETUP.md` | 4.6 KB | **stays** |
| `COURSE_INTAKE.md` | 45.4 KB | **stays** for the judgement parts (roles, what to ask, the coverage model). The plan schema text is **generated** |
| `UI_DECISIONS.md`, `UI_ACCEPTANCE.md` | 26.7, 48.1 KB | **stay**; read only on the maintainer's computer |
| `CONTENT_FORMAT.md` | 47.4 KB | **goes**. Replaced by the **generated** `FORMAT_CARD.md`, under 10 KB, printed by `pnpm notes card` |
| `MECHANICAL_CHECKS.md` | 40.9 KB | **goes** from the reading path. The rule tables become the **generated** `RULES.md` and `pnpm notes explain`; the trials and history move to `skill/dev/` |
| `WRITER_BRIEF_TEMPLATE.md` | 23.0 KB | **goes** as a template. Its fixed text moves into the brief generator; a writer reads `gen/BRIEF.md` |
| `UI_PROPOSAL.md`, `template/README.md` | 41.9 KB | developer documents, moved to `skill/dev/`, out of the reading path |
| `references/stages/0-ready.md` to `10-site.md` | new | eleven short files, printed by `pnpm notes help <stage>`. They hold what the long steps of `SKILL.md` hold today |
| `FORMAT_CARD.md`, `RULES.md`, `schema/*.json` | new | **generated** from the schema module and committed; a test fails when one is stale |

Fixed text read per role: the orchestrator 4.2 KB on every use plus one stage file when it reaches a stage (13.9 KB today); a writer the card, the spec and a generated brief that no longer repeats format rules (47 KB of format text today).

## 8. Migration

### 8.1 What moves where

`pnpm notes migrate subjects/comparc-a subjects/comparc-b --into subjects/comparc` writes only into the new folder (or into `/tmp` with `--dry`). The old folders are not touched.

| Old | New | How |
| :- | :- | :- |
| `subjects/comparc-plan/course-plan.json` | `plan.json` | copied; `exports` filled from the two `checks.registry` tables |
| the two `notes.config.ts`, the two `site.json`, `notes.json` `titles` and `dark` | `course.json`, `local.json` | field by field. The two `course` blocks must agree or the converter stops and prints the difference |
| `web-content/part1.md` to `part19.md` | `parts/` | parsed by the old front end, printed in format 2: marker groups merged into one attribute group on the same line; `:::diagram id opts` to `:::diagram {#id opts}`; aliases to full names; `####` to `###` (4 in comparc-a part 5, which today already parse as level 3); `[Slide N](#slide:KEY)` to `{{slide:KEY}}` only where N is the number in KEY; `role=revision` on Quick Revision sections. Part file names and id prefixes do not clash between the two pages (part1 to part10 and part11 to part19) |
| `notes.json` `skip` (18 entries) | `:::skips` in the part whose range holds the slide | "closing slide" and "title slide" map to `closing` and `title`; anything else becomes `other` and is listed |
| `topics.json` (337 links) | `topics=` on the named headings | a section id that no longer exists is listed |
| `conflicts.json` (4 entries) | `:::conflicts` | the prose in A and B is kept; the leading slide key is made the first word |
| `practice.json` | `from=`, `:::drops` | both are empty |
| `tex/parts/partN.tex` | `parts/partN.tex` | the caption argument removed. Where it differs from the caption in the part (23 of 208) the part's caption stays, as the page already prints it, and the pair is listed |
| `web-content/slides/`, `diagrams/`, `src/` | `gen/` | copied, never rebuilt |
| `widgets/` | `widgets/` | comparc-b's five packs are a superset of comparc-a's three; any file that differs between the two copies is listed for an engineer |
| `ratings/`, `outlines/`, `drafts/` | moved as they are | design records |

The template: the fixtures (`slides-markers.md`, `pin-markers.md`, `section-pins/`, `explain/`) are converted by the same converter, with their rule annotations; `widget-packs/example` and `tex/` are unchanged; `new-project.ts` becomes stage 3.

### 8.2 The proofs

All five are required before an old folder is retired. The tool prints the first difference with both line numbers.

1. **Same parsed document.** For each of the 19 parts, the page's own `parseMarkdown` gives the same block tree for the old file as for the Markdown lowered from the new file. No normalisation is expected; any the converter needs is printed and counted.
2. **Same ids and storage prefixes.** The list of every heading id, block id, question key, figure id and widget instance id, the two storage prefixes (`comparcanotes`, `comparcbnotes`), the two HTML file names and the two site slugs are identical. This becomes the first `gen/published/<page>.json`.
3. **Page builds, in three comparisons with the same app:**
   - old sources, read as today, against old sources through the old front end and the new back end: the HTML differs only inside the embedded Markdown strings (canonical print). Proof 1 explains every such byte.
   - old sources through the old front end against migrated sources through the format 2 front end: the build folders and the two HTML files are **byte identical** (equal sha256).
   - a cold build against a warm build, and two builds in different folders with different `TZ` and `LANG`: equal sha256.
4. **The checkers agree.** The old checker on the old sources and `pnpm notes check` on the new give the same set of (old rule code, file, line), apart from the rules section 7 of ARCH-A marks as impossible to break, and apart from constructs the closed grammar now refuses. Those are printed as a list to fix by hand. I did not count them.
5. **Clean run.** `pnpm notes check` ends with 0 errors and `pnpm notes build` produces both pages under their old names and slugs.

One more comparison belongs to the app, not the format: the template's app against each project's own copy (47 files differ from comparc-a's; themes are in comparc-a only, section pins and the icon badge in the template only). That difference is explained file by file and tested with the browser checklist, because it changes what the reader sees.

### 8.3 Phases

Every phase leaves both projects building exactly as today, because nothing under `subjects/comparc-a` or `subjects/comparc-b` changes before phase 5 and nothing is deleted before its proofs pass. Sessions are estimates for one focused engineer agent.

| Phase | Work | Gate | Sessions |
| -: | :- | :- | -: |
| 0 | `subjects/package.json` and `pnpm-workspace.yaml`; `pnpm notes` as a thin front over today's scripts; baselines of both projects recorded (build sha256, model dump, id list) | the wrapper's output equals the direct scripts'; baselines stored | 0.5 |
| 1 | Schema module, position tracking JSON reader, diagnostics, rule registry with the old codes as aliases; the model; the old dialect front end with positions; `docCore.ts` out of `content.ts`; the back end | proof 1 and the first comparison of proof 3, on both projects, read only | 4 |
| 2 | The passes ported; `pnpm notes check` runs beside the old checker | proof 4 on both projects and every fixture | 2 to 3 |
| 3 | Format 2: front end, printer, `fmt`, the records and generated ledgers, `outline`, `{{slide:}}`, `{{todo:}}`, the figure driver, `course.json` and `plan.json` schemas, the generated card, rules and brief, `migrate --dry` | round trips; all five proofs on a `/tmp` conversion of both projects; **pilot:** one writer writes one new section from the card alone in a `/tmp` copy, and the findings of its first check are counted | 4 to 5 |
| 4 | One app: the template's app brought level with the project copies (needs the themes work in the template) | the app comparison of 8.2; browser checklist on the maintainer's computer | 1 to 2, plus the themes port |
| 5 | Migrate Comparc into `subjects/comparc/` (D1); publish both pages from it; retire the old folders | the five proofs on the real conversion; the site shows both pages at their old addresses | 1 |
| 6 | Switch the skill: new `SKILL.md`, stage files, generated references; old checker, old dialect front end and `new-project.ts` scaffolding removed; `site-build.ts` builds per page of a course; release | a scaffold from the fixture plan passes stages 3 to 5 with only `todo` findings; the CI build of both pages equals the local sha256 | 1.5 |

Phases 0 to 2 are worth doing whatever is decided on D1 and D2: one command surface, positions and fix lines on every finding, one linker for the page and the checker, the rule codes untangled. Graphs are then built on format 2 only, so no old dialect support is written for them.

## 9. Which pain points each part removes

Numbers are the ranks of `FEATURES.md` section 5.

| Part of the design | Removes |
| :- | :- |
| One declaration per figure: caption once, picture only in the `.tex`, SVG built by the check and keyed by its source hash, order free | 1; the extractor step of 4 |
| Closed and flat grammar, one strict parser, no aliases, no fallbacks, `####` and stray text as errors, `#try:` links resolved at compile time, the part report listing automatic term cards | 2 (all but the automatic cards themselves: D5) |
| Records in the part (`topics=`, `from=`, skips, drops, conflicts, errata) with generated ledgers and reports | 3 |
| One command per stage, later stages rerunning earlier gates, six stamps, hashes passed by the tool | 4 |
| One attribute group; `slides=` on openers; lone lines only before flow content | 5 |
| Four levels with no warning level; expected cases declared (`role=revision`) | 6 |
| `plan.json` and `course.json` with nothing copied between them; one course folder; the brief and the stub generated | 7 |
| JSON validated against the schema, unknown fields refused with a position; `local.json` for machine paths | 8 |
| One compiler and one app, in the skill | 9 |
| The schema as data, from which parser tables, messages, card, rule list and brief are printed | 10 |
| Declared roles where a check depended on a magic word: `role=revision`, `from=`, `{{todo:}}`, `exports` | 11, in part. Solution labels stay bold text on purpose (section 1) |
| Page, lecture and slide titles in `course.json`; one named wording file per widget pack | 12, in part. Widget strings stay in a code file |
| TeX never inside JSON except graph labels, where a control character is an error with the fix | 13, in part. The dash rule and its `| :- |` tables stay |
| `gen/published/<page>.json` and `id/removed`; links between pages checked in one folder | 14 |
| `pnpm notes status` computes the state; `AGENTS.md` is a log only | 15 |

## 10. Decisions for you

**D1. One folder for the Comparc course, or one per page as now.**
Recommended: one folder, `subjects/comparc/`, in phase 5. It removes the duplicated `course` block, the copied widget packs and the unchecked links between pages. Cost: the largest file move of the plan, and the Build site workflow must build per page. Alternative: keep two folders, each a course of one page with a hand kept link block as today; everything else in this proposal still works.

**D2. The new attribute spelling.**
Recommended: adopt `{#id slides=L2-7 pin=x topics=t03}`. The converter rewrites all 1,396 groups (B's count) and proofs 1 to 3 cover them. Honest limit: no record shows how often writers trip on today's markers, so this rests on structure, plus the fact that `topics` and `from` need a home. Alternative: keep `{slides:...} {pin:...} {#id}` and add `{topics:...}` and `{from:...}` in the same style; less to convert, two more marker rules.

**D3. The outline stage.**
Recommended: required, in the same file (section 3.5). You already chose outlines for the last nine parts; this makes it a gate that catches slide, topic and sheet gaps before the prose. Alternative: optional, in which case stage 6 alone catches the same gaps, later.

**D4. The 20 published captions that begin "Caption:"** (12 on page A, 8 on page B).
Recommended: fix them in one separate commit right after migration, so the proofs compare unchanged text and the fix is visible on its own. Alternative: leave them.

**D5. Automatic term cards.**
Today any bold phrase may get a card, and 254 of 598 terms rows exist only to cancel one. Recommended: keep the behaviour for now, so migration changes nothing a reader sees; the part report will list every automatic card, and after one part is written with that list you can decide with numbers whether cards should come only from `:::terms`. Alternative: switch to declared cards now, which changes the published pages.

**D6. Order against the other work.**
Recommended: phases 0 to 3 now (they touch neither the app's look nor a project); phase 4 after the themes work reaches the template; phases 5 and 6 next; graphs last, on format 2 only. Alternative: migrate before the apps are merged, building the migrated sources with each project's own app copy for a while; it works because the back end emits today's dialect, but it keeps the drifting copies alive longer.

## 11. Risks, and what is not verified

1. **No first pass error rate was measured**, for today's format or this one. The pilot in phase 3 is the first measurement; `.cache/notes/log.jsonl` keeps it going.
2. **The writing checks read Markdown text by pattern** (`explain-checks.ts`, 1,623 lines). They run on the emitted Markdown with a line map back to the source until they are ported to read the model. The map is built by the back end; a missing entry is a test failure, not a wrong line.
3. **Writers own the records.** A heading can claim a topic it does not teach. The check sees that every topic is claimed, not that the claim is true. That is the same trust as today's prose report, without the retyping.
4. **The closed kind lists may be too narrow.** `other` with a note is the release for skips. Drops have none on purpose; a fourth honest reason needs a schema change.
5. **Strictness cuts both ways.** A typo the page used to survive is now an error. Whether that lowers the error rate depends on the fix lines, so a test holds every rule to a fixture, a position and a fix.
6. **Not tested:** `pnpm install` in `skill/template/web-app` with a workspace file in `subjects/` (it is in a sibling folder, so no effect is expected); the content globs through a linked `gen/` folder (ARCH-A's fallback is a copy); the byte identical second comparison of proof 3, which is the design's target and is only known once phase 3 runs it.
7. **The example in section 3.8 was written by hand.** No format 2 parser exists yet.
