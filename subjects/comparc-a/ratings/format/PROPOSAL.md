# Proposal: format 2 and the `pnpm notes` workflow (final revision)

Merged from `FEATURES.md` (inventory and pain points), `PROPOSAL-B.md` (writer side), `ARCH-A.md` (compiler) and `PROPOSAL-C.md` (structured first test), then revised after three reviews: `REVIEW-NEON.md` (an AI writer), `REVIEW-SOL1.md` (engineering) and `REVIEW-SOL2.md` (workflow). Every review point and what became of it is in `RESPONSES.md`. Design only: nothing in the skill, the template or a project was changed, and nothing was installed. A claim I tested myself is marked **checked** with the result; the probes ran on the working tree of 2026-12-09 with the page's own `parser.ts`.

## 0. Summary

**What a writer fills in.** One strict Markdown file per part, `parts/partN.md`. Prose, maths, tables and worked numericals are written exactly as today. What changes is everything around the prose:

- The grammar is closed and flat. Anything not in the schema is an error with file, line, column and a fix. No aliases, no silent fallbacks.
- One attribute group replaces the three markers: `## Title {#id slides=L2-7 pin=fig topics=t03}`. The `#id` may stand anywhere in the group.
- The writer declares the records it knows, in the part file: `topics=` on a heading, `source=` on a question, and small tables at the end (`:::terms`, `:::skips`, `:::drops`, `:::conflicts`, `:::errata`, `:::titles`). The orchestrator's hand kept ledgers become generated files.
- A figure is declared once. The caption lives only in the part file; the TikZ file holds only the picture.
- JSON is used only where there is no prose: `plan.json` (what the course is), `course.json` (how it is built and shown) and a graph's spec.

**What the tool does.** One compiler, kept in the skill and never copied into a project. It parses the sources into a typed model that keeps positions and the original text of every prose span, checks the model against a schema that is plain data, and writes Markdown in today's dialect plus the side files into a staging folder, one per page. Today's page app builds from that folder unchanged. For a migrated part the emitted Markdown equals the old part file byte for byte except for lines the tool lists, so the reader's page, every id and every saved grade stay as they are.

**The workflow.** Eleven fixed stages, each one `pnpm notes <stage>` command with a gate that is an exit code. A stage that passes writes a **stamp**: a small generated file that names the stage and the sha256 of everything it ran on. Every later stage, and `publish` above all, verifies the whole chain of stamps and refuses a missing or stale one. A course therefore cannot reach publish with the plan approval, the slide stage, a part's outline or a writer's own final pass skipped, whatever the agent remembers. The machine checks are also run again by the later stages, so a stamp never stands in for a check. There is no reviewer agent anywhere.

**What can never block a writer.** No rule that measures length, counts repeats or judges wording is an error. Every such rule is a `read` item for the writer's own pass, and a test on the rule registry keeps it so (section 5.2).

**What it costs to read.** `SKILL.md` falls from 13.9 KB to 4.4 KB (full draft in section 7), about 2.4 thousand tokens less on every load. Sol 2's estimate for one course: a writer reads about 24 to 27 thousand tokens of fixed text in place of 42 to 47 thousand; the orchestrator about 16 to 19 thousand in place of 21 thousand. These count files that do not exist yet, so the pilot logs the real bytes.

**Migration.** A converter moves comparc-a and comparc-b to format 2, each in its own folder first; the two folders are joined later as a separate step. Nothing is retired before six proofs pass, and they are anchored to the two published files (sha256 `8c7b94c5...` and `bf2bd406...`), not to one new build compared with another (section 8).

**What it does not do.** No format makes an explanation good. The recorded failures of the first comparc-a writers were explanation quality, not syntax (`PROPOSAL-C.md` section 0). `EXPLANATION_SPEC.md` stays binding and unchanged; this design removes the structural noise around it. A stamp proves that a stage ran and on which bytes. It cannot prove that the user was really asked or that a writer really reread its part.

**Decisions that need you** (detail, alternatives and where the reviewers disagreed in section 10):

| # | Decision | Recommended |
| :- | :- | :- |
| D1 | One folder for the Comparc course, or one per page as now | One folder, `subjects/comparc/`, as the last and separate step |
| D2 | The new attribute spelling `{#id slides=L2-7}` | Adopt it, with the three writer side changes of section 3.2 |
| D3 | The outline stage before prose | Required, in the same file, a skeleton only, enforced by a stamp |
| D4 | The 20 published captions that begin with the stray word "Caption:" | Fix them in one commit right after migration |
| D5 | Automatic term cards from bold text | Keep through migration; decide from the printed list right after |
| D6 | Order against the themes, Ask AI and graphs work | Compiler work now, beside themes and Ask AI; graphs last, on format 2 only |
| D7 | The 9 published lines that begin with a stray `>` | Fix them in the same commit as D4 |
| D8 | Republishing pages whose bytes change only in 4 heading lines | Do not republish at the cutover; the next content change carries it |
| D9 | The old route (`notes.config.ts`, `publish.ts`, the merged Operating Systems page) | Keep it runnable and frozen; remove nothing |
| D10 | Size of the pilot before the skill is switched | A vertical slice, then one fixture course end to end with one real part |

## 1. Where the inputs disagreed, and what I chose

| Question | The inputs | Chosen | Why |
| :- | :- | :- | :- |
| Where structure and records live | B: attributes and record tables in the part file. C: a typed `outline/partN.json` written first, a generated Markdown skeleton, a lock check, `--pull` and `--restore`. A: neutral, ledgers stay separate orchestrator files | In the part file (B). C's best idea, coverage known before prose, is kept as a stage on the same file (section 3.6) | A second file per part is pain point 1 again: id, caption and order typed in two files drifted in 23 of 208 figures. C needs three repair commands to keep two files equal; one file needs none. **Checked:** outlines were written for 9 of the 19 parts (part9, part11, part13 to part19) by an Opus subagent after your decision of 2026-12-06, so outline first is a practice you chose |
| Terms | C: a JSON list. B: the `:::terms` table | The table | **Checked:** 15 of 598 terms rows contain a TeX backslash. In JSON those hit the silent corruption C itself measured (`"\times"` becomes a tab). A card is prose |
| Side files | B and C: generated from what the writer declares. A: read as inputs | Generated | Pain point 3: 337 section ids were retyped by hand; the conflict entries were typed as prose so their check tested nothing |
| What the compiler emits | A: Markdown in today's dialect, the page parses it as now. B: the page receives the parsed document | A | **Checked:** the parsed model of comparc-a is 1,618,517 bytes of JSON against 717,088 bytes of Markdown (2.26 times), and the published page is 20.9 MB under a 22 MB cap. A's route also leaves all of `src/` untouched, which is what makes byte proofs possible |
| Attribute spelling | B: new, `{#id slides=L2-7 pin=x}`. C: keep `{slides:L2-7} {pin:x} {#id}` | New in the source, old in the emitted Markdown | The records need two new keys (`topics`, `source`). In the old spelling those would be a fourth and fifth marker with their own order and placement rules. The cost is bounded because the page and the old checks only ever see emitted Markdown. D2 |
| Where the compiler lives | A: in `web-app/compiler/`, copied into each project with the app. B: in the skill; a project holds no code | In the skill | Pain point 9. **Checked again on 2026-12-09:** `diff -rq` of `web-app/src` gives 0 differing files between comparc-a, comparc-b and the template's working tree (the earlier count of 47 is out of date; the template's changes are not committed yet). Each project copy has three extra scripts (`promote.ts`, `promote.check.ts`, `slide-pixels.bench.ts`). `scripts/project-env.ts` supports `NOTES_PROJECT_FILE` and `NOTES_CONTENT`, so the template app can build a project that has no copy |
| Course folder | B: one folder per course with pages. A: per project as today | One folder per course as the end state, joined last and on its own | It removes the duplicated `course` block and makes links between pages checkable. It also moves the most files. D1 |
| Configuration | B: `plan.json`, `course.json`, `local.json`. A: keep `notes.config.ts`, validate it | B's three JSON files, read through A's schema module and position tracking JSON reader | Pain point 8. The compiler writes the config module the unchanged app loads, so `notes.config.ts` becomes a build product |
| A `:::part` header in each part file | B: yes, with id, unit, prefix, slides, format | Dropped | Every field is already in `plan.json`; a copy in a writer's file is one more thing to resync when the plan changes |
| The caption in the TikZ file | B: removed. A: kept, compared. C: generated into both | Removed from the source. The figure driver supplies it when it writes the temporary file for the extractor | **Checked:** `extract_diagrams.py` needs `\begin{diagram}{id}{caption}` (line 36) but ships only the `tikzpicture`, so the caption never reaches the SVG or the page |
| Worked solutions | A: could be typed fields. B and C: bold labels in Markdown | Bold labels, checked by order as today | C measured 9 to 14 percent more tokens for fields and a broken writing flow, for nothing a label check does not give |
| Proof that a gate passed | C: a stamp file per stage. B: later stages rerun the gates. A: a cache manifest | Both: every stage writes a stamp, and later stages also rerun what a machine can recompute (section 5.3) | The first revision stored only six facts and computed the rest. Sol 2 showed that a course could then pass the final checks with the outline, the slide inspection or the writer's final pass skipped. A rerun proves the files are right now; only a stamp proves a stage happened, in order, on these bytes |
| Rule ids and messages | A: `family/name [old code]`, source line, caret, `fix:`. B: `E-OPEN` style | A's | It ends the `S1` and `P1` collisions between the two checkers and keeps the old codes as aliases |
| How `pnpm notes` runs without an install | A: a `.npmrc` line in the project. B: a `package.json` per course | One `subjects/package.json` and one `subjects/pnpm-workspace.yaml`, written by `doctor`; the real entry point is `node <skill>/cli/notes.ts` | **Checked** in a scratch folder with pnpm 11.18.0, which is both this computer's version and the CI pin: in a folder with a bare `package.json`, `pnpm notes` first writes `node_modules/` and `pnpm-lock.yaml`; `verifyDepsBeforeRun: false` in `pnpm-workspace.yaml` stops that. pnpm walks up to the nearest `package.json` and passes the caller's folder in `INIT_CWD`. **Checked:** `release.ts` line 88 archives `HEAD:skill`, so a downloaded skill has no `subjects/` folder; that is why the direct entry point exists and `doctor` writes the two files |
| The graph review (G18) | B lists it as open | Dropped | Already decided in `../graphs/DECISIONS.md` |
| File extension | A's examples use `.notes` | `.md` | Editors and writers know it |

Two additions that no input had:

- **`slides=` on a block opener.** **Checked:** 115 of the 343 lone slide markers stand directly before a block (106 before a question, 5 before a steps card, 4 before an example). `:::question Title {#id slides=L7-23}` says the same thing with no lone line.
- **A record of published ids:** `publish` writes the binding of every public key of each page; the next check refuses a build that lost or moved one.

### 1.1 What the reviews changed

The reviewers were right on every blocker I could test. The largest changes:

1. **Two id namespaces, not one** (Sol 1). **Checked:** 47 names are both a figure id and an anchor id (23 on page A, 24 on page B), for example `l12-fetch-datapath` in `part5.md` lines 111 and 127. One id space would have refused both projects.
2. **No anchor on existing widget placements** (Sol 1). **Checked:** all 65 placements have none, and `content.ts` line 428 gives a block the id `b.aid` or else the next `bN`; an added anchor would shift every later `bN`, which readers' saved positions use.
3. **Proofs anchored to the published files** (Sol 1). **Checked:** the published page A embeds the four `####` heading lines of `part5.md` as they are; the converter turns them into `###`, so two new builds could agree with each other and both differ from what readers have.
4. **CI can find a migrated course** (Sol 1). **Checked:** `site-build.ts` line 43 lists a subject only when it holds `notes.config.ts`; a format 2 course would be skipped by `--changed` and refused by `--subject`.
5. **Per page artifacts and limits** (Sol 1). **Checked:** each project has its own `slides/index.json`, `notes.json`, `dark.json` and diagram index, and the caps differ (22 MB and 17 MB; slide budgets 10.1 and 9.0).
6. **Stamps for every stage** (Sol 2), section 5.3.
7. **Writer side grammar fixes** (Neon), sections 3.2 to 3.7: `#id` anywhere, block scope for `slides=` on an opener, `topics=` inheritance, bare ids and free order in the records, labelled `{{todo:}}` slots, the Markdown edge cases written down, `white` allowed in TikZ.

Where a reviewer was wrong or out of date, `RESPONSES.md` says so with the evidence. The two cases: Sol 1 reports pnpm 12.26.0 as the installed version (this computer prints 11.18.0, the CI pin), and my own first revision said 47 app files differ (0 today).

## 2. The files

```text
subjects/package.json          the "notes" script, for every course (written by doctor)
subjects/pnpm-workspace.yaml   verifyDepsBeforeRun: false (written by doctor)
subjects/<course>/
  plan.json          what the course is; approved by the user; never edited by a tool
  course.json        how it is built and shown
  local.json         this computer's paths; not committed
  parts/partN.md     the notes of one part; one writer per file
  parts/partN.tex    the TikZ pictures of that part, nothing else
  widgets/<pack>/    widget packs; an engineer
  reports/partN.md   the writer's hand in
  AGENTS.md          a generated head and the dated decisions log
  gen/               generated, committed, never edited:
    plan.approved.json      the plan as the user approved it
    stamps/                 one file per passed stage (section 5.3)
    BRIEF.md, COURSE_PLAN.md, ledgers/, reports/, published/
    <page>/slides/, <page>/text/, <page>/figures/     per page, so two pages never share an index file
  .cache/            not committed: build/<page>/ staging, logs
```

A course with several pages is one folder; its `plan.json` lists the pages. A course of one page is the same layout with one page. The app and the compiler live in the skill. A course folder holds no code except its widget packs.

| File | Owner | Replaces |
| :- | :- | :- |
| `plan.json` | orchestrator, approved by the user | `<course>-plan/course-plan.json`, the project copy, `new-project.ts --sync`, rule CP7 |
| `course.json` | orchestrator | `notes.config.ts`, `site.json`, `qa.sha256`, `tex/diagrams.json`, `notes.json` `dark`, `checks.registry` |
| `local.json` | orchestrator | the absolute OneDrive paths now committed in `notes.config.ts` |
| `parts/partN.md` | one writer | `web-content/partN.md`, and `notes.json` `skip` and `titles`, `topics.json`, `practice.json`, `conflicts.json` |
| `parts/partN.tex` | the same writer; an engineer for geometry | `tex/parts/partN.tex`, without the caption |
| `gen/` | the commands | `web-content/slides/`, `web-content/diagrams/`, `src/`, `scaffold-rows.md`, `WRITING_BRIEF.md`, `ratings/slides`, `ratings/coverage` |

Every file under `gen/` is written to a temporary name and renamed, so an interrupted command leaves the old file. A part's generated files carry the part in their name (`gen/reports/part3.md`, `gen/stamps/part3.outline.json`, `gen/<page>/figures/part3.index.json`), so three writers working at once never write the same file.

## 3. The part file

### 3.1 Five rules

1. **Closed.** Every line is a heading, an attribute line, a block opener, a block closer, a fence line, a display maths line, a table row, a list item, a paragraph line or blank. A block name, attribute key, record column or reference kind that the schema does not list is an error. Gone: the eight aliases (`q`, `sol`, `fig`, ...; **checked:** none is used in the 19 parts), the automatic "Notes" chapter, the "Note" box for an unknown name, `:::overview`, `:::related`, `####`, ids on paragraphs (0 uses) and external links (0 uses; the page is offline).
2. **Flat.** Blocks never nest. While a block is open, an opener, a heading or the end of the file is an error that names the line where the block opened. `:::explain` comes directly after a figure and `:::solution` directly after a question; each pair is one node in the model, so nothing can stand between them.
3. **One attribute group.** The metadata of a heading or a block is one `{...}` group at the end of its line: an optional `#id` and `key=value` pairs, in any order. `pnpm notes fmt` prints the `#id` first. A `{` group at the end of a heading or opener that does not parse is an error, so a misspelt marker can no longer become page text. The two slips a writer will make most have a fix the tool can apply: `{slides:L7-9}` (the old colon) and `{{slide=L7-9}}` (an equals sign in a reference).
4. **Two id namespaces, each unique in the course.** Every id is `[a-z][a-z0-9-]*` and starts with one of its part's prefixes.
   - **Anchors:** every `{#id}`, on a heading, a question, a box or a widget placement. Linked as `[text](#id)`; a question also answers to `#q:id` and `{{q:id}}`.
   - **Figures:** the word after `:::diagram` or `:::graph`. Linked as `{{fig:id}}`, `#fig:id`, `pin=id`.

   A figure and an anchor may share a name, as 47 do today, because no link form can mean both. `{#id}` always means an anchor; the word after a block name always says which figure or which widget.
5. **Say it once.** Whatever the page can print from data is not typed: the text of a slide link, the "From Tutorial 4, Question 3." line, figure and question numbers, the caption in the TikZ file.

### 3.2 Headings and attributes

```md
# Demand and Supply {#p2-demand-supply slides=L2-1 topics=t01}
## The Demand Curve {#p2-demand-curve slides=L2-2}
### Reading the Shift {#p2-shift-read slides=L2-5 pin=p2-demand-shift}
## Quick Revision: Demand and Supply {#p2-rev-demand slides=none role=revision}
```

| Key | Allowed on | Value |
| :- | :- | :- |
| `#id` | every heading (required); every question (required); any box, steps card, recap or widget placement (optional) | an anchor id |
| `slides` | `#` and `##` (required), `###`, a block opener except `:::explain`, `:::solution` and the records, a lone line | today's slide list: `none`, `L2-7`, `L2-14..16`, `L2-14..16,L2-20`, notes pages such as `N3-4` |
| `pin` | `##`, `###`, a lone line | one figure id, or `none` |
| `topics` | any heading | topic ids of the plan, comma separated |
| `role` | `##` | `revision`: the Quick Revision section |
| `source` | `:::question` | the sheet or paper problem it comes from: `T4.3`, a lettered part `T4.3a`, or several `T4.3,T4.4`. Left out for a question the writer made up |
| `layout` | `:::diagram`, `:::graph` | `split` or `stack` |
| preset keys | `:::widget` | checked against the pack's `keys.ts`; a pack may not name a key `slides`, `pin`, `topics`, `role`, `source` or `layout` |

**How far each one reaches.** This is the part of the first revision the writer's review found most likely to go wrong, so it is now three plain rules:

- `slides=` on a **heading** holds for the section, until the next `slides=`. As today.
- A **lone line** `{slides=L2-9}`, `{pin=none}` or both holds from the next block until the next `slides=` or `pin=`. As today. It is legal before any top level block: a paragraph, a list, a table, a fence, display maths, a `{{todo:}}` slot, or a block opener. It is an error directly above a heading (the fix line gives the merged heading), between a figure and its note, between a question and its solution, and inside a block. `fmt` never moves it. **Checked** with the page's parser: a lone pin line before a `:::question` pins that question today, and the section pins spec relies on it, so the first revision's "only before flow content" would have removed a legal case.
- `slides=` on a **block opener** covers that block and its partner (`:::solution`, `:::explain`) and nothing after it. The text after the block is back on the slides it was on before.

A heading takes its first slide only; later slides get a lone line where their content starts. A heading with a range or a list is rule M2, a `read` item, as the reason is the reader's slide panel and the writer decides (the first revision's own example broke it).

`topics=t13` on a heading covers that heading and every subsection under it. Repeating it on a `###` is legal and needless; a `###` names a topic only when it teaches one its `##` does not.

### 3.3 Blocks

Opener: `:::name`, then the figure or widget it names where the block has one, then the title where the block has one, then the attribute group. Closer: `:::` alone.

| Block | After the name | Body | Must be followed by |
| :- | :- | :- | :- |
| `:::keyidea`, `:::pitfall` | optional title | Markdown | |
| `:::formula`, `:::example`, `:::steps`, `:::recap` | required title | Markdown (`:::steps`: one ordered list with optional text around it; `:::recap`: `==cloze==` allowed) | |
| `:::question` | required title; `#id` required | Markdown | `:::solution` |
| `:::solution` | nothing | Markdown with the spec's bold labels | |
| `:::diagram` | the figure id | the caption, one paragraph | `:::explain` |
| `:::graph` | the figure id | the caption, at most one `$$` block, one `graph` fence of JSON (graphs spec 3.2, unchanged) | `:::explain` |
| `:::explain` | nothing | the figure note | |
| `:::widget` | the widget id | an optional short note | |
| the six records | nothing | one table with a fixed header row | |

```md
:::diagram p2-demand-shift {layout=split}
:::widget twos-adder {preset=l7-9b}
:::question Elasticity from two price points {#p2-q-two-points slides=L2-6 source=T1.1}
```

`:::diagram` and `:::widget` now have the same shape, which is also today's shape, so a writer has one habit and the converter changes less. On a widget an anchor is optional: `:::widget twos-adder {#l7-w-adder preset=l7-9b}` gives a placement a link target. The converter never adds one.

A missing title on `:::question`, `:::recap`, `:::formula`, `:::example` or `:::steps` is an error whose fix line moves the first bold phrase of the body onto the opener. **Checked:** 16 of 170 questions and 2 of 47 recaps have no title today, so the converter lists these 18 with its proposed title for the part's writer to confirm.

A diagram and a graph are one concept, a figure, with two kinds. They share the figure namespace, the numbering, `{{fig:id}}`, `pin=`, the note, the large view and search, so a TikZ figure can be replaced by a graph under the same id (the L30 block size chart). `:::graph` is refused with `feature/graphs-off` until `course.json` sets `"graphs": true` and the app can draw one: **checked**, today's parser turns `:::graph` into a "Note" box.

### 3.4 Inline

As today: `**bold**`, `*italic*`, `` `code` ``, `$maths$`, `[text](#id)`, `[text](#fig:id)`, `[text](#q:id)`, `[text](#slide:KEY)`, `[text](#try:widget?key=value)`, `{{fig:id}}`, `{{q:id}}`, `==cloze==` inside `:::recap`, and the backslash escapes. Three changes:

| Write | Gives |
| :- | :- |
| `{{slide:L2-7}}` | "Slide 7" as a link. **Checked:** 516 of the 564 slide links are `[Slide N](#slide:KEY)` with N equal to the number in KEY, and none has a wrong number; those 516 become this form. The long form stays for other wording; "Slide" with a number that differs from its target is an error |
| `{{todo: what goes here}}` | An unwritten slot. Legal at the outline stage, an error at the write stage. The text after the colon is required and unique in the file, so a writer's exact match edit always finds one slot. The scaffold numbers its own (`{{todo: l7-add-1 the carry rule}}`) |
| `[text](#fig:id?name=value)` | Sets a graph's slider (graphs spec 3.6) |

`{{slide:}}`, `{{fig:}}` and `{{q:}}` are legal in running text and in a block title. They are an error in a heading, because a heading feeds the contents list and search.

Each `#try:` link is resolved at compile time by a pure copy of the page's choice: the candidates of `trySlotCandidates`, then the nearest placement after the link in document order, else the first (`LinkLayer.tsx` line 141; `resolveHref` alone returns only the first candidate, as Sol 1 found). The part report lists every link with the placement it opens, and a link that would open a placement in another part is an error. That is the logged comparc-b failure (a link in part 17 opened part 19's widget), which passed every check and failed in the browser.

### 3.5 Markdown edge cases, written down

The first revision left these open and real parts already use them. All were probed with the page's parser.

| Case | Rule |
| :- | :- |
| Display maths | `$$` alone on a line opens and closes a block. `$$...$$` on one line is also a block (10 uses today). Everything inside is TeX and nothing else: a leading `-`, `&`, `\\`, `|` never starts a list or a table |
| A list after a paragraph | A list may start on the line after a paragraph with no blank line (85 uses today). A blank line is also fine |
| `|` in a table cell | Inside `` `code` `` or `$maths$` it does not split the cell. Elsewhere write `\|` (`splitRow` in `parser.ts`). An empty cell is legal. A row with too few cells is an error |
| Code fences | Nothing inside is parsed: `:::`, `$`, `|`, `{`, `--`. The language word is optional and free. A fence is three backticks. **Checked:** today's parser closes a fence at the first line of three backticks even when four opened it, so a listing that itself contains such a line cannot be written until the app changes; the check says so in place of letting the page break |
| `$` as a character | Register names such as `$t0` go in code spans. The card lists the escapes |
| A line that starts with `>` | Not part of the format. Today it prints the `>` as text (9 lines: 3 in part 6, 5 in part 8, 1 in part 12). A short side note is a paragraph with a bold lead or a `:::keyidea`. Migration keeps the 9 lines as they are and lists them (D7); in a new part it is an error with that fix |
| Trace marks in table cells | Unchanged; one example on the card |

### 3.6 The outline is the same file, earlier

A writer starts from the scaffold's stub and first writes only what is a decision: every heading with its id, slides and topics; every figure opener with its caption; every question opener with its title, and `source=` where it comes from a sheet or paper; the record tables. Everything else is a slot.

`pnpm notes outline <part>` passes only on a **skeleton**: the body of every section, box, solution and figure note is `{{todo:}}` slots and nothing else. That is deliberate. It keeps stage 5 short (Neon's worry was a writer arriving at the prose with its context already spent), and it is what makes the stamp mean something: an outline can only be stamped before the prose exists. Legal in a skeleton and not later:

- a `:::solution` that holds one slot in place of the five labels;
- a `:::graph` with its caption and one slot in place of the `graph` fence;
- a `:::diagram` with no drawing in `partN.tex` yet;
- no `:::terms` table;
- a lone `{slides=L7-5}` line before a slot. This is how a section that walks three slides maps all three without being cut into three small subsections.

The outline checks structure only: grammar, ids and prefixes, every slide of the part's range mapped or skipped (S3), every topic the plan gives this part on a heading (CP1), every sheet problem the plan gives this part a question or a drop (CP3), every slide the slide stage flagged as needing a title in `:::titles`. A unit that spans several parts has each obligation assigned to one part by the plan's part ranges; `outline` checks the part's own share and stage 7 checks that the shares add up to the unit. Rules that need prose or pictures wait for stage 6: the pin rules that need the text (FP5 to FP8), the graph rules G1 to G17, the drawing checks.

The writer then fills the slots in place. There is no second file, so nothing to lock, pull or restore. A writer may add a heading or a box while writing: stage 6 runs the same structure rules again, and prints what changed since the stamped outline (headings, figures and questions added or removed) in the part report. A change is never an error by itself.

### 3.7 Records

At most one of each per part, after the last chapter, in any order. None is drawn on the page. An empty one is left out. An id cell is written bare (`p2-demand-curve`); a leading `#` is accepted too and nothing rewrites it, because the terms table is passed to the page as written.

| Block | Header row (fixed) | Feeds |
| :- | :- | :- |
| `:::terms` | `Term`, `Also written as`, `Defined at`, `Card text` | hover cards, as today |
| `:::skips` | `Slide`, `Kind`, `Note`. Kind: `title`, `agenda`, `divider`, `blank`, `closing`, `references`, `cover`, `contents`, or `other` with a note of ten words or more | slide coverage; replaces `notes.json` `skip` |
| `:::drops` | `Problem`, `Kind`, `Note`. Kind: `lab`, `out-of-scope`, `duplicate`, or `other` with a note of ten words or more | the practice ledger; replaces drop entries of `practice.json` |
| `:::conflicts` | `Id`, `Section`, `A`, `B`, `Sources`, `Follows`, `Exam`, `Note` | `gen/ledgers/conflicts.json`; a row with `Exam` `yes` stops the course check until `course.json` `decided` lists it, which the orchestrator adds after asking you |
| `:::errata` | `Section`, `Source`, `Shows`, `Correction` | the errata list. Today one erratum exists only in a decision log |
| `:::titles` | `Slide`, `Title` | the title of a slide that is a picture with no usable text; replaces `notes.json` `titles` |

A wrong header word gets a fix line with the right one (`Reason` to `Note`). `other` rows are counted for the orchestrator.

**Conflicts, corrected.** The first revision required cells A and B to start with a slide key. **Checked:** that cannot hold the four real entries. Page A's `c2` cites five slides on one side; page B's `c1` sets a slide against the textbook's complete rule, which has no slide; and both pages have an entry called `c1`. So: A and B are prose, kept as written. `Sources` lists every source either side cites: slide keys and ranges, sheet problems, or the word `standard` for a textbook fact (`L14-5, L14-23..32, L14-33, L14-34` or `L21-13, standard`). The check reads `Sources`: every key exists, and at least one is given. `Id` is `c` and a number, unique in the page; the ledger and `decided` write it as `<page>:c1`. `Follows` is prose.

**Titles belong to the writer.** Your rule gives all student facing wording to the writers. A title the tool can read off the deck is generated and accepted. A title that has to be made up is written by the writer of that part, here. Page and lecture titles come from the plan you approve. Widget strings stay in the pack's `strings.ts`, and the brief names the writer.

### 3.8 The TikZ file

```tex
\begin{diagram}{p2-demand-shift}
\begin{tikzpicture}[font=\sffamily\small, >=Stealth]
  \draw[->, ink, line width=0.7pt] (0,0) -- (6,0) node[below left] {Quantity};
\end{tikzpicture}
\end{diagram}
```

One environment per `:::diagram` of the part, in any order (today the order differs in 2 of 19 parts and nothing notices). The check reads this file too: ids match the part file one to one; colours are the 17 preamble colours and `white` (**checked:** `white` is used 101 times in the 19 files and is the only colour outside the preamble; a rule without it would refuse real figures); no dash characters outside TikZ paths. A colour error names the preamble colour to use. The format card carries the preamble's colour table with the hue word for each, taken from `preamble.tex`, so retiring `CONTENT_FORMAT.md` section 16 loses nothing.

`pnpm notes figures <part>` builds the SVGs. Each figure is compiled in its own TeX run with the same preamble, so a TeX error names one figure and its line in `partN.tex` (the driver maps the temporary file's line back), and a figure's result cannot depend on its neighbours. That differs from today's extractor, which compiles a whole part in one document (**checked**, `extract_diagrams.py` line 16 and lines 164 to 170), so a migrated SVG is copied and never rebuilt until its drawing changes. The command also writes a contact sheet and one full size PNG per figure under `.cache/`, and prints their paths, because small labels cannot be judged on a contact sheet. `gen/<page>/figures/<part>.index.json` records the sha256 of each SVG's drawing, caption and preamble; a drawing edited after its SVG was built is then an error. Today no check can tell.

### 3.9 A short part, complete

This is the part after its outline was filled, with two slots left open to show them.

````md
# Demand and Supply {#p2-demand-supply slides=L2-1 topics=t01}

Buyers and sellers meet in a market. This chapter explains how much buyers want at each price.

## The Demand Curve {#p2-demand-curve slides=L2-2}

A **demand curve** shows how much of a good buyers want at each price. {{slide:L2-2}} gives the same information as a table, and {{fig:p2-demand-shift}} draws it.

{slides=L2-3}

A rise in income moves the whole curve to the right: at every price, buyers now want more.

:::diagram p2-demand-shift {layout=split}
The demand curve before (blue) and after (green) a rise in income.
:::

:::explain
Price runs up the side and quantity along the bottom. Find the solid blue line $D_1$ first, then follow the green dashed line $D_2$.
:::

:::question Elasticity from two price points {#p2-q-two-points slides=L2-6 source=T1.1}
The price of a ticket rises from 20 to 24 and sales fall from 300 to 260. Find the price elasticity of demand by the midpoint method.
:::

:::solution
**Given.** $P_1 = 20$, $P_2 = 24$, $Q_1 = 300$, $Q_2 = 260$.

**Find.** $E_d$ by the midpoint method.

**Method.** {{todo: q-two-points method: averages, the two percentage changes, the ratio}}

**Check.** {{todo: q-two-points check: revenue before and after}}

**Answer.** $E_d$ is about $0.79$, so demand is inelastic over this range.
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
| demand curve | | p2-demand-curve | How much of a good buyers want at each price, with everything else held fixed. |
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

The question's `slides=L2-6` covers the question and its solution only; the Quick Revision heading sets its own. The two slots are the two findings stage 6 would print. `REVIEW-NEON.md` holds a real section of `part3.md` rewritten in the first revision's spelling; read it with three changes (`:::diagram l7-overflow-flow`, `:::widget twos-adder {preset=l7-9b}` with no anchor, and `topics=t13` on the `##` only). `PROPOSAL-B.md` section 7 has a longer example; its `:::example` at line 470 lacks the worked labels and would fail rule S1, so do not copy that one.

### 3.10 The course files

`plan.json` is today's `course-plan.json`, in the course folder from the first stage. No tool ever writes to it after you approve it: the cross part link list and the required figures, which the first revision added to the plan, are in `course.json` so that the approved bytes never change.

`course.json` (shortened):

```json
{
  "format": 2,
  "ui": { "brand": "Computer Architecture Notes", "subject": "Computer Architecture", "unit": "Lecture", "units": "Lectures" },
  "icon": { "badge": "CA" },
  "site": { "home": "../" },
  "graphs": false,
  "pages": {
    "comparc-a": {
      "storagePrefix": "comparcanotes",
      "limits": { "htmlMB": 22, "slidesMB": 10.1, "minFigures": 0, "minQuestions": 0, "maxOwnGraphs": 3 },
      "packs": ["widgets/perf-isa", "widgets/datapath"],
      "refs": [],
      "site": { "slug": "comparc-a", "subtitle": "Lectures 1 to 43" }
    }
  },
  "parts": { "part5": { "exports": ["l12-complete-datapath"], "must": [] } },
  "widgets": { "planned": {} },
  "slides": { "dark": { "default": "match", "decks": {}, "slides": {} } },
  "verified": {},
  "decided": [],
  "retired": []
}
```

- **Per page:** the storage prefix, both size caps, the figure and question minimums (and `exactFigures`, `sourceMB` where a course has them), the widget packs, the links to other pages (`refs`; page B has one to page A's pipeline hazards) and the site entry. A page's label, title and range come from the plan; `site.title` is given only when the public title differs on purpose.
- **`slides.dark`** is either `false` (no dark slide data; today's `slideDark: false`) or an object whose `default` is one of the eight looks the app has: `match`, `original`, `paper`, `sepia`, `dark`, `dusk`, `night`, `contrast`. It is the course's starting look. What a reader then picks is the reader's saved choice and is never in a source file. `slides.dark.slides` holds a disposition for every slide the slide stage flags.
- **`widgets.planned`** maps a planned widget id to the preset keys and values its engineer promised, so the brief can print them and a writer's preset is checked before the pack exists.
- **Output folder:** `setup.json` `outputDir` is the default; `local.json` may override it for one course. `local.json` otherwise holds only `courseFolder`.

Unknown fields in any of the three files are refused, with a line and a column. A duplicate key is an error before the second value can replace the first.

Gone, with the reason: `parts[]`, `lectures[]`, `sources[]` (the plan has them); `forbiddenDirectives` (the grammar is closed); `selfChecks`, `dashScan` (the skill's business); `widgetKeys` (each pack's `keys.ts`); `paths` (the layout is fixed); the `course` block typed into every page (the plan's `pages`). Not carried into format 2, and kept working on the old route (D9): `merge`, `lectureGroups`, `readOnlyContent` and `sync-sources.ts`, which only the merged Operating Systems page uses.

## 4. Every feature, and where it lives

W writer, O orchestrator, E engineer, G generated, U the user.

| Feature (section of `FEATURES.md`) | In format 2 | Who | Checked by |
| :- | :- | :- | :- |
| Part file (3.1) | `parts/partN.md`; the list of parts is the plan's | W; O | `part/missing`, `part/stray` |
| Chapter, section, subsection | `#`, `##`, `###` with an attribute group; `####` is an error; text before the first `#` is an error | W | grammar, `id/heading`, `slides/heading-unmarked` |
| Paragraphs, lists, tables, code | unchanged Markdown subset; the edge cases of section 3.5 | W | grammar |
| Maths | `$...$`, `$$` blocks on one line or several, KaTeX | W | `math/katex`, keyed by formula text, display mode, options and KaTeX version |
| Emphasis and code | unchanged | W | none |
| Dashes | unchanged rule, in every source file and both JSON files | all | `text/dash` |
| Explicit ids | `#id` in the attribute group; the figure id after the block name | W | `id/format`, `id/prefix`, `id/duplicate` per namespace, `id/removed` against the published bindings |
| Quick Revision | `role=revision` on the `##` | W | role and title agree |
| Cloze | `==x==` in `:::recap` | W | `inline/cloze-outside-recap` |
| Boxes (3.2) | `:::keyidea`, `:::formula`, `:::pitfall`, `:::example` | W | block table; the writing standard |
| Question and solution | `:::question Title {#id}` then `:::solution`; one node | W | pairing is grammar; `std/S1`, `std/Q2` on the labels |
| Steps | `:::steps`; exactly one ordered list | W | grammar |
| Figure (diagram) | `:::diagram id` with the caption, then `:::explain`; the picture in `partN.tex` | W | pairing is grammar; `art/diagram-missing`, `art/diagram-stale`, `tikz/...` |
| Widget placement | `:::widget <id> {key=value}`, anchor optional | W | `widget/param` from the pack's `keys.ts` or from `widgets.planned`; a planned id is `pending` |
| Terms table | `:::terms`, a record | W | typed columns; `terms/target`, `terms/duplicate` |
| Recap | `:::recap` | W | cloze rules |
| Dead directives | gone | | unknown block is an error |
| Trace marks | unchanged cell marks; legends in `course.json` `ui` | W; O | none |
| Link to a heading or block (3.3) | `[text](#id)`; across parts only to the ids in `course.json` `parts.<part>.exports`; across pages only through a page's `refs` | W; O | `ref/unknown`, `id/export` |
| Figure and question numbers | `{{fig:id}}`, `{{q:id}}`; `#fig:id`, `#q:id`. Numbered per page, as today | W | `ref/unknown-fig`, `ref/unknown-q` with the nearest id in the fix |
| Slide link | `{{slide:KEY}}`; long form for other wording | W | `ref/unknown-slide` |
| Widget link with presets | `[text](#try:widget?key=value)` | W | `ref/try`; placement resolved at compile time |
| External link | not allowed | | error |
| Wording that points | unchanged | W | a `read` item |
| Decks (3.4) | the plan's units and sources; paths in `local.json` | O | schema; `art/slides` |
| Slide images, index, text | `gen/<page>/slides/`, `gen/<page>/text/`, built by stage 4 | G | sha256 per deck, of the ordered index and of the image bytes |
| Slide marker | `slides=` on headings, openers and lone lines (scope in section 3.2) | W | `slides/grammar`, `slides/unknown`, `slides/uncovered` |
| Slides mapped nowhere | `:::skips` with a closed kind list | W | `slides/uncovered`; `other` skips are counted for the orchestrator |
| Titles of picture slides | generated from the deck where it has text; else a `:::titles` row | G; W | every flagged slide has a title |
| Dark slides (pdf-dark) | `course.json` `slides.dark`: `false`, or the course default and, per flagged slide, `ok`, `keep`, `fold` or rectangles; `gen/<page>/slides/dark.json` | O; G | `art/dark` [S10]. Today's stamp is slide count and total bytes (**checked**, `slide-dark.ts` line 716), which a same size replacement passes; the new stamp hashes the index, the images, the overrides and the output. The emitted `dark.json` keeps today's stamp field for the unchanged app |
| Instructor notes pages | the plan's `also`; keys such as `N3-4` in `slides=` and `{{slide:}}`; `limits.sourceMB` | O; W | `slides/unit-first` [CP5], CP6 |
| Panel, window, sync, search over slides | nothing | | derived |
| The drawing (3.5) | `parts/partN.tex`, no caption | W; E | one to one ids; TikZ lint; one TeX run per figure |
| The SVG | `gen/<page>/figures/`, built by `pnpm notes figures <part>` | G | source hash per figure |
| Prefix table for the extractor | gone; the driver reads the plan | | |
| Layout beside or under the note | `layout=` | W | value list |
| Colours in the dark theme | hue words in captions and notes; preamble colours and `white` in TikZ | W | `fig/hue-word` (a `read` item), `tikz/colour` |
| Section pins | `pin=` on `##`, `###` and lone lines, a lone line legal before a block opener | W | `pins/...` [FP1 to FP8]; fixtures: a pin starting at a question, nested `none`, a figure of an earlier part of the same page, a graph as target, a target on another page refused. Comparc has no pin markers, so its migration proves nothing here |
| Reader's pins, large view, hover card | nothing | | derived from figure ids |
| The widget (3.6) | `widgets/<pack>/`; listed in `pages.<id>.packs` | E; O | each pack's `*.check.ts` |
| Widget strings | `widgets/<pack>/strings.ts`, unchanged; the brief names its writer | W | `text/dash` |
| Playground, saved inputs | nothing | | derived |
| Curated term (3.7) | a `:::terms` row | W | as today |
| Automatic term, and hiding one | unchanged behaviour. New: the part report and `migrate --dry` list every automatic card | W | D5 |
| Contents, scrollspy, search, Practice, Revise, landmarks, storage (3.8) | nothing; they read the linked model | | the model is made by the page's own linker code, once per page |
| The course plan (3.9) | `plan.json` | O; U | `pnpm notes plan`; the approval stamp |
| Topic to section map | `topics=` on headings; `gen/ledgers/topics.json` | W; G | `plan/topic` [CP1] |
| Practice sheet ledger | `source=` on questions, `:::drops`; `gen/ledgers/practice.json`; the source line is printed from `source=` | W; G | `plan/sheet` [CP3] |
| Source conflicts | `:::conflicts`; `gen/ledgers/conflicts.json` | W; G | `plan/conflict` [CP4] reads `Sources` |
| Errata | `:::errata` | W; G | section exists and links the source |
| Verified numbers | `course.json` `verified`; each entry has an owner in the brief | O | `verified/missing` |
| Minimum and exact figure and question counts | `pages.<id>.limits` | O | `total/...` |
| Identity and saved state (3.10) | `pages.<id>.storagePrefix`, written once | G | `gen/published/<page>.json`; `plan`, `init` and `site` refuse a prefix clash and the reserved `study-notes` |
| A course over several pages | the order of `pages` in the plan | O | derived: part switch, Continue, Back, shared settings; the shared keys (`<course>:course-prefs`, `<course>:course-deck`) are in the published bindings |
| Page icon (subject icons) | `course.json` `icon.badge`, once per course | O | badge grammar; the same badge in every built page |
| Size budgets | `pages.<id>.limits` | O | build |
| QA build and release (3.11) | stages 8 and 9; one manifest for the whole page set | O | the QA stamp names a page and a sha256 |
| Site entry | `pages.<id>.site`; `continues` derived from page order | O | stage 10 |
| Setup, update check, skill release | `node <skill>/cli/notes.ts doctor`: finds or asks for the setup, runs `update-check.ts --max-age 24` (once a day, continues offline), writes the two shim files; a missing tool prints a repair instruction and installs nothing. `release.ts` and the zip are unchanged | O | stage 0 |
| Project instructions and log | `pnpm notes status` is the state; `AGENTS.md` is five generated lines and a dated log | G; O | |
| Writer brief | `gen/BRIEF.md`, generated at the end of stage 4, so it has the slide titles and dark data | G | no holes to fill |
| Writer report | `gen/reports/partN.md` (generated) and `reports/partN.md` (the hand in, section 5.3) | G; W | the hand in stamp |
| The app | the skill's one copy | E | the self checks |
| Reader features (3.12): themes, text size, Focus, panels, Solutions switch, Diagram style, Slide colours, shortcuts, Help, print, review queue | nothing | | |
| Graphs (4, designed) | `:::graph id`: caption, at most one `$$` rule, a `graph` fence of JSON as specified; `limits.maxOwnGraphs`; behind `"graphs": true` | W; O | G1 to G17 as `graph/...`, each given a level in the registry; no G18. Positions inside the fence map to file, line, column; a control character in a JSON string is an error that shows the doubled backslash. A page without graphs ships no graph code (build fixture). An own graph does not count toward `minFigures`. The hand in has one line per own graph and one per slide chart kept as TikZ |
| Ask AI (4, designed) | no content. `course.json` `site.home`. The path of a block is an output of the linker | O | `askCore.check.ts`, plus fixtures the first revision lacked: the selection's start in Notes, Practice and Revise; no notes page keys in the slide context; the title rules for one and several slides; the built file makes no request by itself and allows only the two destinations the reader opens |
| Themes and slide colour pickers (4) | no content. One default, `slides.dark.default` | O | a saved choice survives a rebuild (fixture) |

A fixture course carries what Comparc cannot test: instructor notes, a practice sheet, a unit split over two parts, a pin that starts at a question, and dark slides switched off.

## 5. The stages

### 5.1 The table

Stage 0 runs anywhere; the others run from `subjects/<course>` (stage 1 from `subjects/`). The stage registry is one data table in the CLI: each stage names its command, what it needs, what it writes and what makes its stamp stale. `status`, `help`, the table in `SKILL.md` and the chain check are all printed from it.

| # | Stage and command | Who | Needs | Writes | Gate, and the stamp |
| -: | :- | :- | :- | :- | :- |
| 0 | Ready: `node <skill>/cli/notes.ts doctor` | O | `setup.json`, the tools on the PATH, the app's install | the two shim files when absent | exit 0; on "update available" the user was asked. No stamp: it is about the computer |
| 1 | Inventory: `pnpm notes inventory "<folder>" --course <slug>` | O | the course folder, read only | `subjects/<slug>/` with `local.json`, `gen/intake/` | exit 0. Stamp `inventory`: sha256 of the inventory |
| 2 | Plan: `pnpm notes plan`, then `pnpm notes plan --approve <sha> --answer "<the user's words>"` | O, then U | `plan.json`, the inventory stamp | `gen/COURSE_PLAN.md`; on approval `gen/plan.approved.json` | exit 0: every inventory file is a source or ignored with a reason (today's rule). Stamp `plan`: the plan's sha256 and the answer |
| 3 | Scaffold: `pnpm notes init` | O | the plan stamp | `course.json`, part stubs with numbered `{{todo:}}` slots, `AGENTS.md` | exit 0. Stamp `init` |
| 4 | Slides: `pnpm notes slides` | O | the decks, `course.json` | `gen/<page>/slides/`, `text/`, `dark.json`, contact sheets, the list of flagged slides, then `gen/BRIEF.md` | exit 0: every flagged slide has a disposition in `course.json`; S9 and S10 clean. Stamp `slides`: sha256 of every deck, index and image set |
| 5 | Outline: `pnpm notes outline <part>` | W | the slides stamp, the part | `gen/reports/<part>.outline.md` | exit 0 on a skeleton (section 3.6). Stamp `<part>.outline`: the structure's fingerprint |
| 6 | Write: `pnpm notes figures <part>`, `pnpm notes check <part>`, then `pnpm notes handin <part>` | W | the outline stamp | the part's SVGs and PNGs, `gen/reports/<part>.md`, the work lists | `check`: 0 errors, 0 `todo`; `pending` allowed. `handin`: the hand in is complete. Stamp `<part>.handin` |
| 7 | Course check: `pnpm notes check` | O | every part's hand in stamp | `gen/ledgers/` | exit 0: 0 errors, 0 `pending`, the chain so far whole. Stamp `check`: one sha256 over every input |
| 8 | Build: `pnpm notes build`, then `pnpm notes qa <page> --passed` where QA applies | O | the check stamp | one HTML per affected page in `/tmp`; the page set manifest | exit 0. Stamp `build`: per page the HTML's sha256 and size, the inputs' sha256, the skill version, and the QA entry |
| 9 | Publish: `pnpm notes publish` | O | the whole chain | every page of the set into `outputDir` after a backup; `gen/published/<page>.json` | the `published` lines. It rebuilds nothing: it copies the files the build stamp names and refuses if one changed |
| 10 | Site: `pnpm notes site` | O | the publish record | by route, below | the route's own end |

**Three ways to finish**, chosen by `setup.json` and shown by `status` as separate facts (published, on the site, pushed):

- **Local only** (`"github": null`): stage 10 does not apply. Publish is the end.
- **Local site:** `site` updates `docs/` and prints the git lines; `pnpm notes site --confirm` then checks that the remote holds that commit. A failed push leaves the state "published, not pushed" and the same command is tried again.
- **CI:** the sources are pushed and CI builds. CI has no decks and no TeX, so it verifies the committed artifacts against their stamps and does not regenerate them. On this route a build whose sha256 differs from the QA entry fails; today's CI only warns (**checked**, `publish.ts` lines 428 to 434). CI builds every page of the set and checks every hash before it changes any site entry.

Helpers, not stages: `status` (the stage of every part and page, what is missing or stale, open findings, the next command; it writes nothing), `verify` (the stamp chain alone), `help <stage>`, `card`, `explain <rule>`, `fmt` (canonical print; `fmt --fix` applies the fixes the tool can decide), `migrate`, `test`, `schema`.

What stops being a stage because it stops being work: entering skips, topics, the sheet ledger and conflicts after each part; syncing the plan copy; filling the brief template and scanning it for `<<`; running the extractor by hand; the widget gate (it is the `pending` count of stage 7); carrying a hash from one command to the next.

**Changes after the fact.** The student's feedback goes to the writer thread of that part and re-enters at stage 6; if that thread is gone, a new writer gets the generated brief, the part and its report. A change of scope edits `plan.json` and re-enters at stage 2: `plan` prints the difference from `gen/plan.approved.json` and the parts, decks and pages it touches. After the new approval, `init` adds stubs for new parts and never writes into an existing part file; the stamps of the touched parts go stale, the others stay.

Browser QA at stage 8 is the existing test of the app on the maintainer's computer. It is not a review of anyone's writing.

### 5.2 Levels, and the rule that protects explanation

A finding has one of four levels. There is no warning level and no strict flag.

| Level | Meaning | Fails |
| :- | :- | :- |
| `error` | wrong | every gate |
| `todo` | an unwritten slot | stage 6 and later |
| `pending` | waits on something this part declared: a planned widget it places, an exported id of a part not yet written that it links | stage 7 and later |
| `read` | a work item of the writing standard for the writer's own pass | nothing |

**No prose heuristic may block.** A rule that measures length, counts repeats, matches wording or judges the shape of a sentence has the class `prose` in the registry, and a test fails if a `prose` rule has any level but `read`. This is the answer to the writer's strongest warning: with the warning level gone, a length or style rule promoted to an error would push writers to shorten figure notes and trim steps to reach exit 0. None is promoted. A rule that is an error today stays one (the solution labels S1, the eight word section opener H1, and the others); those set minimums and are part of the binding standard.

What today's warnings become. I read the level table of `explain-checks.ts` (line 73) and the 18 warning sites of `check-content.ts`; the warnings of `slide-audit.ts` are sorted the same way in phase 4 and I did not list them.

| Today's warning | Becomes | Why |
| :- | :- | :- |
| N5, N6, N7, S2, S3, S4, Q1, Q3, H2, T1, L1, L2, L3, L4, P1, P3, F2, F3, D1, C1 (the writing standard's warnings) | `read` | class `prose` |
| Figure note over 110 words; term card over its word limit; a formula repeated in a section; navigation wording; `white`, `black`, `darker`, `lighter` in a figure note | `read` | class `prose`; the first three are the old maximums that `MECHANICAL_CHECKS.md` itself says pushed toward shorter text |
| M1, M2 (the shape of a slide marker on a heading) | `read` | the writer decides; a range above one block that walks several slides is right |
| FP5 to FP8 (a pin that keeps too little, too much, or a figure the text never names) | `read` | judgement; the writer already answers them in the hand in today |
| Slides mapped but never linked | `read` | a link is owed only where the text uses the slide |
| Unknown directive; text after `:::terms`; `:::overview` rows; a `{#id}` not at the end | `error` | structure, with one fix; most cannot be written in the closed grammar |
| A link or a "Defined at" that uses an automatic heading id | cannot happen | every heading has an id |
| A term in two `:::terms` tables | `error` | structure, one fix |
| SVGs that wait for their part file | `pending` | |
| The approved plan is missing | cannot happen | the plan is in the folder |
| Quick Revision sections flagged by S6 | nothing | declared with `role=revision` |

### 5.3 Stamps: how a stage cannot be skipped

A stamp is a generated JSON file in `gen/stamps/`: the stage, the sha256 of each input, the skill version and the date. It is committed, so another session and CI see it. Nobody edits one by hand; `verify` recomputes each stamp's own hash from its fields.

| Stamp | Written when | It binds | Goes stale when |
| :- | :- | :- | :- |
| `inventory` | stage 1 passes | the inventory | the course folder's file list or sizes change |
| `plan` | the orchestrator records your approval | `plan.json`, your answer | `plan.json` changes by one byte |
| `init` | stage 3 passes | the plan stamp | the plan stamp changes |
| `slides` | stage 4 passes with every flagged slide given a disposition | each deck, the slide index, the images, the titles and dark data | a deck or a disposition changes |
| `<part>.outline` | `outline` passes on a skeleton | the part's structure: headings, ids, slides, topics, figure and question openers, records; the plan's share for this part | never by prose. A later change of structure is reported, not refused |
| `<part>.handin` | `handin` passes | `partN.md`, `partN.tex`, `reports/partN.md`, the part's figure index | any of the four changes; the writer runs `handin` again |
| `check` | stage 7 passes | every part, the plan, `course.json`, the packs, the generated artifacts | any input changes |
| `build` | stage 8 passes; `qa --passed` adds the QA entry | per page: the HTML's sha256, the inputs, the skill version; QA: who, when, which sha256, or `not required` where `setup.json` has no browser QA | the inputs or the file change |
| `published` | stage 9 | every public key and its target, the storage keys, the page's sha256 | it is a record, not a gate; the next check compares against it |

**The final gate.** `publish` runs `verify` first and prints one line per stamp: present, hashes equal to the files now, and each stamp naming the one before it. One missing or stale line and nothing is copied. Stages 7 and 8 do the same for the chain up to them, and CI does it for the committed artifacts. So the three gaps Sol 2 found are closed by a file, not by memory:

- **The outline.** `check <part>` refuses to run without `<part>.outline`, and that stamp can only be written while the part is still a skeleton. A writer who writes the whole part first cannot get one. For the 19 parts that already exist, the converter writes the stamp from their structure and marks it `migrated`.
- **The slide stage.** A flagged slide needs a disposition in `course.json` even when the answer is `ok`, and the brief is generated only after the slides stamp, so no writer can be briefed before it.
- **The writer's final pass.** `handin` checks that `check <part>` is clean and that `reports/partN.md` is complete, then writes the stamp. The course check refuses a part with no hand in stamp or with one older than the part.

Four failing cases are fixtures of the stage registry, so the chain is tested and not only described: a part checked before its outline, a plan changed after approval, an `init` interrupted half way, and a built file changed after QA.

**The hand in** is the writer's own statement, checked for being there and being current. Nobody else judges the prose, so this is not a review step. `check <part>` generates its skeleton when the part is clean, and the writer fills:

1. the hand in item of each of the eight steps of the final pass (section 12 of the standard, unchanged): the count line, the claims, the repeats, the two path tables, the names table, the sentences split, the numbers recomputed with one "fails if" line per check, and the cold read with the slide to heading map;
2. for every rule that has open `read` items, at least one line: the count the checker printed and what the writer did. "Kept as written" is a complete answer. The tool asks for one line per rule and never one per item, so a long explanation costs no extra bookkeeping; what more the writer says is the standard's business, not the tool's;
3. one line per own graph and per slide chart kept as TikZ; the numbers that need the orchestrator (`verified`); anything the writer could not settle.

**What a stamp cannot do.** It records your approval as the orchestrator typed it, and a writer's statement as the writer wrote it. It cannot tell a true statement from a false one. It can make sure the step was not forgotten, was done in order, and was done on the bytes that are being published.

Every check run also appends one line (stage, part, rule ids, counts, bytes of fixed text printed) to `.cache/notes/log.jsonl`. `FEATURES.md` could not rank pain points by measured frequency because no such record exists; the next ranking can.

### 5.4 Checking, generating and publishing are separate

- `outline`, `check` and `status` read sources and generated artifacts. A check writes only its own report and stamp, each one file per part, written and then renamed. With `--dry` it writes nothing; `status` and CI use that.
- `figures`, `slides` and `init` generate. Nothing is generated as a side effect of a check, so a check in CI, where there is no TeX and no deck, gives the same answer as on the writer's computer.
- `publish` copies bytes that `build` made and `verify` approved. It never rebuilds.

### 5.5 What a finding looks like

```text
ERROR parts/part3.md:142:52-74 ref/unknown-fig [P2]: {{fig:l7-twos-wheell}} names no figure
  142 | Think of two's complement like a car odometer ... {{fig:l7-twos-wheell}} shows all 16 patterns
      |                                                   ^^^^^^^^^^^^^^^^^^^^^^^
  fix: write {{fig:l7-twos-wheel}} (the nearest figure id, defined at parts/part3.md:150)
part3: 1 error, 0 todo, 0 pending, 3 read.
```

Always what was found, what was expected and where, with the start and the end. The line shown is always the line of the source the writer edits (`partN.md` or `partN.tex`), never a line of the emitted Markdown, a temporary TeX file or an offset inside a `graph` fence. A `fix:` line appears only when the tool can decide the correction; otherwise the message says what to look at. One finding per root cause. Sorted, at most 20 per rule on screen. `--json` gives every finding, uncapped, one record a line, with a format version; the orchestrator sends a writer exactly its own lines, and the migration proofs compare these records. Exit 0 clean, 1 findings that fail the gate, 2 the tool itself failed.

## 6. The compiler

`ARCH-A.md` is adopted as the implementers' reference for the model (its section 3), the schema module (4), caching (8), diagnostics (9), determinism and tests (10), with these changes:

| ARCH-A says | Changed to | Why |
| :- | :- | :- |
| The model holds `Loc` and a parsed inline tree | The model also keeps the span and the original text of every prose paragraph, fence, maths block, table and marker | Sol 1: the inline tree alone cannot reprint escapes, fence spelling or padding. Emitting the original text is what makes the byte proof of section 8 possible |
| The front end reads whatever surface is chosen | The format 2 front end is the only one writers use. A front end for today's dialect exists for the converter and the proofs | Two readable grammars is the problem being removed |
| Linking | Once per published page for numbering, widget slots, slides and anchors; a separate course index for exports and links between pages | Sol 1: numbering across the course would renumber page B |
| Slides on a node | `inherited`, `none` or a list, kept apart; the same for pins | An explicit `none` and "says nothing" lower differently |
| Ledgers are inputs owned by the orchestrator | Ledgers are outputs, derived from the parts | Section 1 |
| New code in `web-app/compiler/`, copied with the app | `skill/compiler/` and `skill/cli/notes.ts`; nothing is copied | Pain point 9 |
| `notes.config.ts` stays, validated | `plan.json` and `course.json`; the back end writes the config module the app loads | Pain point 8 |
| Stale figures of a part compile in one TeX document | One TeX run per figure | Section 3.8 |
| Severity `warn`, upgraded by `--strict` | The four levels of section 5.2 | Pain point 6 |
| Caches for slides, figures, KaTeX from the start | Caches come after measurement. The first version recomputes | Sol 1: a cache key that misses one input serves a wrong result; ARCH-A measured the whole check at 0.49 s |

### 6.1 The pipeline

```text
parts/*.md, parts/*.tex, plan.json, course.json, widget keys, facts about gen/ artifacts
   -> front end (strict, positions, original text)   part model
   -> schema (data)                                  findings
   -> link, per page (docCore, the page's own code)  page model: numbering, anchors, slide runs, pin stretches
   -> course index                                   exports, links between pages
   -> passes (structure, artifacts, writing standard)   findings
   -> lower, per page: Markdown in today's dialect, side JSON, the config module
        into .cache/build/<page>/ in today's layout (web-content/, slides/, diagrams/)
   -> vite build with the unchanged app, one process per page    one HTML per page, sha256
   -> the release gates of publish.ts                unchanged
```

### 6.2 The boundary with the unchanged app

Sol 1 traced what the app assumes, and I confirmed each point in `project-env.ts`:

- The generated config is a real module with a default export. Its relative paths resolve from its own folder (line 155), so the adapter writes absolute paths for the widget packs, the self checks and the slide text.
- `loadProject()` keeps the first project it loads (line 119). Each page is built in its own process with `NOTES_PROJECT_FILE` and `NOTES_CONTENT` set.
- The staging folder is a copy in today's layout, not a link. A linked folder may resolve an SVG outside the prefix the optimizer tests, or change how the content globs behave. Links are an optimisation to try only after a test proves both.

### 6.3 Lowering, construct by construct

| Format 2 | Emitted for the app | Note |
| :- | :- | :- |
| `## T {#id slides=L2-7 pin=x topics=t1 role=revision}` | `## T {slides:L2-7} {pin:x} {#id}` | today's fixed order; `topics` and `role` go to the ledgers and the checks only |
| `:::question T {#id slides=L2-6 source=T1.1}` | a lone `{slides:L2-6}` line, a blank line, then `:::question T {#id}` | **Checked:** a slide marker on an opener is read and dropped by today's parser (`parser.ts` line 1031), so it must be a lone line before the pair |
| the end of an opener's `slides=` scope | when the next block has no `slides=` of its own, a lone marker that restores the surrounding set | new parts only; not built or tested yet |
| a lone `{slides=...}` or `{pin=...}` line | the same line in the old spelling | |
| `:::diagram id {layout=split}` | `:::diagram id layout=split` | |
| `:::widget id {key=value}` | `:::widget id key=value` | no anchor unless the writer gave one |
| `{{slide:L2-7}}` | `[Slide 7](#slide:L2-7)` | |
| `source=T1.1` | a first line of the question body, "From Tutorial 1, Question 1.", the sentence today's format asks the writer to type | printed from the plan's sheet names; no Comparc question has one, so the proofs do not cover it |
| `:::terms` | as written | |
| the other five records | nothing in the Markdown; the generated side files | |
| paragraphs, lists, tables, maths, fences | the original text | |
| `:::graph` | refused until the app draws graphs | |

For a migrated part, where the converter went from the old spelling to the new and this table goes back, the emitted file must equal the old file byte for byte except the lines the tool lists. **Checked:** the 19 parts have no alias, no trailing space, no carriage return and no heading without a `{#id}` at its end, so the only expected differences are the four `####` lines.

### 6.4 The schema

One module of plain data: the block table, the attribute table, the record columns, the reference kinds, the shapes of `plan.json`, `course.json` and the graph spec, the stage registry, and the rule registry (id, old alias, level, class, owner, message, fix, examples). The parser's tables, the checker's messages, `FORMAT_CARD.md`, `RULES.md`, the tables of the generated brief, `pnpm notes explain` and the stage table of `SKILL.md` are all printed from it. A test fails when a printed file is stale. Adding a feature such as section pins then touches the schema and its fixtures, not eight documents.

It stays small, as Sol 1 asks: closed object shapes and attribute tables in data, and everything that crosses files (links between pages, widget slots, a pack's `check` callback) in named passes. The exported JSON Schema says which rules it does not carry. The positioned JSON reader is tested against the native parser on every accepted input and defines what it does with a duplicate key (error), a non finite number (error) and nesting past a limit (error).

**The format card** is not only tables. It carries one short, valid example of every construct that composes: a heading with attributes, a lone `slides` and `pin` line, a figure with its note and its TikZ entry, a graph with a doubled backslash in a label, a widget and a `#try:` link, a question with `source=` and its solution, a Quick Revision with a recap, and all six records. It also carries the colour table of section 3.8, the escapes, and the list of things a writer must not type because the page prints them (the question number, the "From Tutorial" line, the figure number). It stays under 10 KB; a test measures it.

### 6.5 Determinism, and what is promised

- Promised: on one computer, the same inputs give the same HTML, cold or warm, in any folder, with any `TZ` and `LANG`. A test runs each pair.
- Not promised until a test shows it: the same bytes on macOS and on the Linux CI runner. The CI route compares its build with the QA entry and fails on a difference, so a difference between the two systems would show at once as a failed build, never as an untested page.
- The build stamp lists what went in: sources, generated files, the config, the Vite config and `index.html`, the app and pack files, the lockfile, and for figures the TeX preamble. Dates and logs are not in the HTML hash. The site's "updated" date can change on a repeat publish and is outside it.
- A course records the skill version of its last publish in `gen/published/<page>.json`. `doctor` says when the skill has moved since, so a different rebuild is expected and explained. The old release zip stays downloadable for an exact rebuild.

Sizes: ARCH-A's estimate of about 4,000 new lines and 1,500 moved was for a narrower design. It does not include the adapter of 6.2, the stamps and the stage registry, the CI route or the converter's proofs, which I have not sized. The page (`src/`, about 39,000 lines), `publish.ts`, the slide and dark slide tools, the extractor and `site.ts` are reused.

## 7. The skill

### 7.1 `SKILL.md`, in full

Measured: 3.9 KB as printed here, so 4.4 KB with today's description line (0.5 KB) in place of the word "unchanged", against 13.9 KB today. The stage table is printed from the stage registry, and a test fails when it differs.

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
- A change to `<repo>/skill` is committed, pushed and released as `setup.json` says; a failed push is reported, never forced.

## How to work

1. Run `node <skill>/cli/notes.ts doctor`. It finds the setup or sends you to `references/SETUP.md`, looks for a newer skill at most once a day, and makes `pnpm notes` work. On "update available", ask the user; after an update, read this file again.
2. In `<repo>/subjects/<course>`, run `pnpm notes status`. It prints the stage of every part and page, what is missing or stale, and the next command.
3. Before a stage you have not done in this session, run `pnpm notes help <stage>` and follow it.
4. A stage that passes writes a stamp. Later stages and `publish` refuse a missing or stale stamp, so no stage can be skipped or done from memory. Never edit a stamp or any file under `gen/`.

| # | Stage | Who | Command | Gate |
| -: | :- | :- | :- | :- |
| 0 | Ready | orchestrator | `node <skill>/cli/notes.ts doctor` | exit 0 |
| 1 | Inventory | orchestrator | `pnpm notes inventory "<folder>" --course <slug>` | exit 0 |
| 2 | Plan | orchestrator | `pnpm notes plan`, then `plan --approve` | the user approved this plan |
| 3 | Scaffold | orchestrator | `pnpm notes init` | exit 0 |
| 4 | Slides | orchestrator | `pnpm notes slides` | exit 0 |
| 5 | Outline | writer | `pnpm notes outline <part>` | exit 0 |
| 6 | Write | writer | `pnpm notes check <part>`, then `handin <part>` | both exit 0 |
| 7 | Course check | orchestrator | `pnpm notes check` | exit 0 |
| 8 | Build | orchestrator | `pnpm notes build` | exit 0; app QA where `setup.json` names it |
| 9 | Publish | orchestrator | `pnpm notes publish` | `published` lines |
| 10 | Site | orchestrator | `pnpm notes site` | the route `status` names is finished |

Who writes: `doctor` prints the roles from `setup.json`. One writer per part file, at most three at a time; fixes and later waves reuse the same thread.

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
| `model-explanation/` | | **stays**; its README is converted. The brief keeps the instruction to read the model answer |
| `SETUP.md` | 4.6 KB | **stays**; gains the two shim files and the direct entry point |
| `COURSE_INTAKE.md` | 45.4 KB | **stays** for the judgement parts (roles, what to ask, the coverage model). The plan schema text is **generated**. The stage 2 help states the recommended precedence once (**checked:** `SKILL.md` line 40, `COURSE_INTAKE.md` line 161 and `intake.ts` line 1381 all recommend `slides-unless-notes-fuller` today) |
| `UI_DECISIONS.md`, `UI_ACCEPTANCE.md` | 35.1, 64.3 KB | **stay**; read only on the maintainer's computer |
| `CONTENT_FORMAT.md` | 47.4 KB | **goes**. Replaced by the **generated** `FORMAT_CARD.md`, under 10 KB, printed by `pnpm notes card` |
| `MECHANICAL_CHECKS.md` | 40.9 KB | **goes** from the reading path. The rule tables become the **generated** `RULES.md` and `pnpm notes explain`; the trials and history move to `skill/dev/` |
| `WRITER_BRIEF_TEMPLATE.md` | 23.0 KB | **goes** as a template. Its fixed text moves into the brief generator; a writer reads `gen/BRIEF.md` |
| `UI_PROPOSAL.md`, `template/README.md` | 41.9 KB and more | developer documents, moved to `skill/dev/`, out of the reading path |
| `references/stages/0-ready.md` to `10-site.md` | new | eleven short files of 1.5 to 3 KB, printed by `pnpm notes help <stage>`. Each gives the decisions and commands of its stage and points into `COURSE_INTAKE.md` by section, never repeats it |
| `FORMAT_CARD.md`, `RULES.md`, `schema/*.json` | new | **generated** from the schema module and committed; a test fails when one is stale |

### 7.3 Reading cost for one course

Sol 2's estimate, at four bytes a token, for one pass through the workflow. The format 2 column counts files that do not exist yet, so it is a budget and the pilot logs the real bytes.

| Role | Today | Format 2 |
| :- | :- | :- |
| Orchestrator | about 20.6 thousand tokens: `SKILL.md`, `COURSE_INTAKE.md`, the brief template | about 15.8 to 19.2 thousand: `SKILL.md`, the intake reference in full as a cautious allowance, nine stage helps |
| One writer | about 42.5 to 47.1 thousand: `SKILL.md`, the standard, `CONTENT_FORMAT.md`, one filled brief of 34 to 53 KB | about 24.4 to 26.7 thousand: `SKILL.md`, the standard, the card, a brief of 6 to 12 KB for its own parts, two stage helps |

`status` and `help` print only what is open or can be acted on, with a command to see the rest, because the variable output (inventory, plan, findings) can be larger than all the fixed text.

## 8. Migration

### 8.1 What moves where

`pnpm notes migrate subjects/comparc-a --into /tmp/...` (and the same for comparc-b) writes only into the new folder. The old folders are not touched.

| Old | New | How |
| :- | :- | :- |
| `subjects/comparc-plan/course-plan.json` | `plan.json` | copied, byte for byte |
| `notes.config.ts`, `site.json`, `notes.json` `dark`, `checks.registry` | `course.json`, `local.json` | field by field; the registry becomes `parts.<part>.exports`. When the two pages are joined, the shared fields of the two `course` blocks must agree and the fields that differ on purpose (page B's `refs`, `index`) go to their page |
| `web-content/part1.md` to `part19.md` | `parts/` | parsed by the old front end, printed in format 2: marker groups merged into one attribute group on the same line; `:::diagram id opts` to `:::diagram id {opts}`; `####` to `###` (4 in part 5, which already parse as level 3); `[Slide N](#slide:KEY)` to `{{slide:KEY}}` where N is the number in KEY (516 of 564); `role=revision` on Quick Revision sections; a lone slide marker moves onto the opener below it only where the emitted Markdown stays identical (**checked:** 97 of the 115; in the other 18 the old marker also covers what follows the block, so the lone line stays and is listed) |
| `notes.json` `skip` (18 entries) | `:::skips` in the part whose range holds the slide | "closing slide" and "title slide" map to `closing` and `title`; anything else becomes `other` and is listed |
| `topics.json` (337 links) | `topics=` on exactly the headings it names | a section id that no longer exists is listed; nothing is merged upward, so the ledger regenerates as it was |
| `conflicts.json` (3 and 1 entries) | `:::conflicts` | A, B, follows and note kept as written; `Sources` filled from the keys in the prose, with `standard` for page B's textbook side, and listed for the orchestrator to confirm |
| `practice.json` | `source=`, `:::drops` | both are empty |
| `tex/parts/partN.tex` | `parts/partN.tex` | the caption argument removed. Where it differs from the caption in the part (23 of 208) the part's caption stays, as the page already prints it, and the pair is listed |
| `web-content/slides/`, `diagrams/`, `src/` | `gen/<page>/` | copied, never rebuilt; their stamps say `migrated` and carry the sha256 of what was copied |
| `widgets/` | `widgets/` | **checked:** comparc-b's five packs are a superset of comparc-a's three, and the shared packs are identical |
| the outline, hand in and check of each existing part | stamps marked `migrated` | written from the converted structure, so the chain is whole and honest about its origin |
| `ratings/`, `outlines/`, `drafts/` | moved as they are | design records |

The template: the fixtures (`slides-markers.md`, `pin-markers.md`, `section-pins/`, `explain/`) are converted by the same converter, with their rule annotations; `widget-packs/example` and `tex/` are unchanged.

### 8.2 The proofs

All six are required before an old folder is retired. The tool prints the first difference with both line numbers.

0. **The baseline is what readers have.** Rebuild both pages from today's sources with today's scripts and compare with the published files: `docs/comparc-a/index.html` sha256 `8c7b94c5...af7e` and `docs/comparc-b/index.html` `bf2bd406...9775` (**checked:** both equal `docs/subjects.json`). I have not run this rebuild. If it does not reproduce the published bytes, that difference is explained first, and the baseline becomes the rebuild at a named revision with its list of inputs.
1. **Same source bytes.** For each of the 19 parts, the Markdown emitted from the migrated part equals the old part file byte for byte, except lines the tool lists with a reason. Expected: the four `####` lines. Every JSON side file the app or the old checker reads is equal value for value with order kept; each page's config object is equal after the paths are rebased; every copied asset is equal by sha256.
2. **Same linked page.** For each page, the parser's output before linking and the whole linked model after it are equal: numbering in order, anchor targets, slide and pin associations, widget slots with their targets and presets, the glossary and the search inputs. Field presence and array order count.
3. **Same bindings, not only the same ids.** A set of ids can be equal while two of them have swapped. The proof compares, in order, every public key with what it points to: anchor to element, `fig:` to figure number, `q:` to question key, the unnamed reading position ids (`b1`, `b2`, ...), each widget's element id with its preset, the storage prefix and key endings, the shared course keys, the HTML names, slugs and the links between the two pages. A fixture of saved state made with the old build (grades, pins, reading position, widget inputs) must restore in the new one. This becomes the first `gen/published/<page>.json`, seeded from the baseline.
4. **Same page bytes, outside what is listed.** The new build against the baseline rebuild, same computer and app revision: the two HTML files differ only inside the embedded Markdown at the listed lines. The tool proves it by putting the old text of those lines back and getting an equal sha256. Then the repeat tests of section 6.5.
5. **The checkers agree.** The old checker on the old sources and `pnpm notes check` on the new give the same collection of (rule, level, file, span), compared from the uncapped `--json` output, counting repeats. Every intended difference is one row of a committed exceptions file: rule, place, why. There is no blanket exception for "the grammar is stricter now".
6. **Both routes build.** Locally, `check` ends with 0 errors and `build` gives both pages under their old names, each within its own caps. On the CI route, a scratch run of the site build finds both pages, verifies their stamps, builds them and leaves the site entries, including page B's `continues`, as they are.

**Nothing is republished by the migration.** If proof 4 shows equal bytes, there is nothing to publish. If it shows only the listed heading lines, the published files stay as they are until you decide (D8).

### 8.3 Phases

The order follows Sol 1: a thin working slice before the full port, the CI route before any cutover, and three separate cutovers (the app, the sources, the folders), each with its own gate and its own way back. Nothing under `subjects/comparc-a` or `subjects/comparc-b` changes before phase 6. Sessions are estimates for one focused engineer agent and are rougher than the first revision's, because the adapter, the stamps and the CI route are now in.

| Phase | Work | Gate | Sessions |
| -: | :- | :- | -: |
| 0 | `skill/cli/notes.ts` as a thin front over today's scripts; the two shim files; proof 0; the list of inputs of both baselines | the wrapper's output equals the direct scripts'; baselines stored | 0.5 to 1 |
| 1 | The adapter of 6.2: a scratch build of each page from copied artifacts through a generated config, one process per page; dumps of the parser output and the linked model; the binding list | proofs 2 and 3 of the old sources against themselves through the adapter; both projects read only | 2 to 3 |
| 2 | A vertical slice of format 2: one real section with a slide attribute, a figure and its note, a worked question, a terms row and a widget link; the front end, the lowering and one family of findings with source positions, for that slice only. The old checker stays the authority. Then the first writer test: one section written from the card alone, first check findings counted | the slice's emitted Markdown builds in the unchanged app; proof 1 on that section | 2 to 3 |
| 3 | The CI route: the site build finds a subject by `notes.config.ts` or by `course.json`; the workflow also triggers on the compiler and CLI paths; verify only mode for committed artifacts; the QA hash enforced on the new route; every page checked before any site entry changes; a scratch site test | proof 6's CI half on a fixture course; the old route's output unchanged | 1 to 1.5 |
| 4 | The rest: the whole grammar, the records and ledgers, `outline`, the stage registry and stamps, `handin`, the figure driver, `fmt`, the generated card, rules, brief and stage helps, every pass ported, `migrate` into `/tmp` | all six proofs on a `/tmp` conversion of both projects | 5 to 7 |
| 5 | The pilot (D10) | its measures are recorded; the findings change the card or the schema before phase 6 | 1 to 2, plus the writer |
| 6 | Cutover of the sources: comparc-a, then comparc-b, each to format 2 in its own folder as a course of one page. The old folders stay in git until the CI route has built both | the six proofs on the real conversion; the site unchanged | 1 |
| 7 | Cutover of the folders (D1): the two courses joined into `subjects/comparc/` | proofs 2 to 4 before and after the join: the same two HTML files | 0.5 to 1 |
| 8 | Switch the skill: the new `SKILL.md`, the stage files, the generated references; release | a scaffold from the fixture plan passes stages 3 to 5 with only `todo` findings; the CI build of both pages equals the local sha256 or the difference is explained | 1 to 1.5 |

The cutover of the app needs no phase of its own any more: the three copies of `src/` are identical today. It is one small step inside phase 1 (build both projects with the skill's app and compare with proof 0), after the template's uncommitted changes are committed.

Phases 0 to 3 are worth doing whatever is decided on D1 and D2: one command surface, positions on every finding, one linker for the page and the checker, and a CI route that fails on an untested build. Graphs are then built on format 2 only.

## 9. Which pain points each part removes

Numbers are the ranks of `FEATURES.md` section 5.

| Part of the design | Removes |
| :- | :- |
| One declaration per figure: caption once, picture only in the `.tex`, SVG built by one command and keyed by its source hash, order free | 1; the extractor step of 4 |
| Closed and flat grammar, one strict parser, no aliases, no fallbacks, `####` and stray text as errors, `#try:` links resolved at compile time, the part report listing automatic term cards | 2 (all but the automatic cards themselves: D5) |
| Records in the part (`topics=`, `source=`, skips, drops, conflicts, errata, titles) with generated ledgers and reports | 3 |
| One command per stage, a stamp per stage, the chain verified before publish, hashes passed by the tool | 4 |
| One attribute group; `slides=` on openers with block scope; three scope rules | 5 |
| Four levels with no warning level; no prose rule can block; expected cases declared (`role=revision`) | 6 |
| `plan.json` and `course.json` with nothing copied between them; the brief and the stub generated | 7 |
| JSON validated against the schema, unknown fields and duplicate keys refused with a position; `local.json` for machine paths | 8 |
| One compiler and one app, in the skill | 9 |
| The schema as data, from which parser tables, messages, card, rule list, brief and the stage table are printed | 10 |
| Declared roles where a check depended on a magic word: `role=revision`, `source=`, `{{todo:}}`, `exports` | 11, in part. Solution labels stay bold text on purpose |
| Page and lecture titles from the plan; picture slide titles in the part; one named wording file per widget pack | 12, in part. Widget strings stay in a code file |
| TeX never inside JSON except graph labels, where a control character is an error with the fix | 13, in part. The dash rule and its `| :- |` tables stay |
| `gen/published/<page>.json` with bindings, and `id/removed`; links between pages checked | 14 |
| `pnpm notes status` computes the state from the files and the stamps; `AGENTS.md` is a log only | 15 |

## 10. Decisions for you

Each has the recommended option, one line of reason, and where the reviewers stood.

**D1. One folder for the Comparc course, or one per page as now.**
Recommended: one folder, `subjects/comparc/`, as the last and separate step (phase 7). Reason: it removes the duplicated `course` block and the copied widget packs and lets links between pages be checked, and as its own step it can be undone without touching the format. Reviewers: Sol 2 approves after the proofs; Sol 1 asked that it be separate from the source migration, which this revision does. Alternative: keep two folders for good; everything else still works.

**D2. The new attribute spelling.**
Recommended: adopt `{#id slides=L2-7 pin=x topics=t03}`, with the `#id` allowed anywhere, `slides=` on an opener covering only that block, and a lone line legal before any block. Reason: one group and three scope rules replace three markers with fixed order, and `topics` and `source` need a home. Reviewers: all three agree; the three conditions are Neon's and Sol 2's. Honest limit: no record shows how often writers trip on today's markers. Alternative: keep `{slides:...} {pin:...} {#id}` and add two more markers.

**D3. The outline stage.**
Recommended: required, in the same file, a skeleton only, enforced by a stamp. Reason: slide, topic and sheet gaps are found before the prose, and the stamp is what stops a writer from skipping it. Reviewers: Sol 2 asked for the enforcement; Neon agrees it helps and warned that it could push writers to cut sections into small pieces or spend their context early, which is why the outline is a skeleton and a lone slide line is legal before a slot. Alternative: optional, with stage 6 catching the same gaps later.

**D4. The 20 published captions that begin "Caption:"** (12 on page A, 8 on page B).
Recommended: fix them in one separate commit right after migration, by the writers of those parts. Reason: the proofs then compare unchanged text and you can read the fix by itself. Reviewers: Sol 2 agrees and adds that it is the writers' change. Alternative: leave them.

**D5. Automatic term cards.**
Today any bold phrase may get a card, and 254 of 598 terms rows exist only to cancel one (50 in part 3 alone). Recommended: keep the behaviour through the migration so the proofs compare the same page; `migrate` prints every automatic card of both pages; right after, you decide from that list, and new courses use declared cards only unless the list shows the automatic ones are mostly useful. Reason: switching now changes the published pages with no count of what readers would lose. Reviewers disagree: Neon, as the writer, wants declared cards only straight after the proofs, because the cancel rows are 42 percent of the table and make writers avoid bold; Sol 2 wants the count first. Alternative: switch now.

**D6. Order against the other work.**
Recommended: phases 0 to 4 now, beside the themes and Ask AI work; graphs last, on format 2 only, and the L30 chart converted after that as its own content change. Reason: the compiler touches neither the app's look nor a project, and the app copies are identical today, so the app is no longer in the way. Reviewers: Sol 2 recommends exactly this order; Sol 1 asks that each proof name the app revision it ran on, which the build stamp does. Alternative: wait until themes and Ask AI have shipped.

**D7. The 9 published lines that begin with a stray `>`** (new; found from Neon's review).
Today's parser has no quote block, so the page prints the `>` as text. Recommended: fix them in the same commit as D4, each as a paragraph with its bold lead. Reason: same kind of slip as D4, same commit, same reviewability. Alternative: add a quote block to the format, which needs a change to the app.

**D8. Republishing when only four heading lines changed** (new; Sol 1 asked for an explicit decision).
The converter turns four `####` lines into `###`. The page looks the same, but the HTML bytes differ. Recommended: do not republish at the cutover; the published files stay, and the first real content change (D4 and D7) publishes the new bytes after its browser QA. Reason: no reader gets a new file whose only purpose is a spelling inside the source. Alternative: republish at once, after proof 4 and browser QA.

**D9. The old route** (new; Sol 1).
The Operating Systems page is on the site, is built from a project outside this repo, and uses `merge`, which format 2 does not carry. Recommended: keep `notes.config.ts`, `publish.ts` and the old checker runnable and frozen (no new features), and remove nothing in phase 8. Reason: the app itself still reads today's dialect in this design, so keeping the old route costs almost nothing, and removing it would strand a published page. Alternative: migrate the Operating Systems page too, as its own project, and then remove the old route.

**D10. The pilot** (new; the reviewers differ on size).
Recommended: the vertical slice with one section written from the card (phase 2), then one small fixture course run from intake to publish in `/tmp` with one real writer on one dense part (phase 5). Measured: first check findings by rule, fixes needed to pass, bytes read, a resume after an interrupted write. Reason: it tests the workflow and the stamps, not only the syntax, without writing any part twice. Reviewers: Sol 1 wants the slice first; Sol 2 wants two contrasting parts through publish and a comparison of old and new guidance on the same work, which is the stronger measurement and costs a second full part and a second writing of each. Alternative: Sol 2's full pilot.

## 11. Risks, and what is not verified

1. **No first pass error rate was measured**, for today's format or this one. The slice in phase 2 is the first measurement; `.cache/notes/log.jsonl` keeps it going. Neon's own estimate is 85 to 90 percent of a part right on the first pass with the first revision's grammar.
2. **The writing checks read Markdown text by pattern** (`explain-checks.ts`, 1,623 lines). They run on the emitted Markdown with a line map back to the source until they are ported to read the model. A missing map entry is a test failure, not a wrong line.
3. **Writers own the records, and stamps record statements.** A heading can claim a topic it does not teach, and a hand in can say a cold read was done when it was not. The checks see that every topic is claimed and every statement is present and current. That is the same trust as today's prose report, without the retyping and without the forgetting.
4. **The closed kind lists may be too narrow.** `other` with a note is the release for skips and now for drops.
5. **Strictness cuts both ways.** A typo the page used to survive is now an error. Whether that lowers the error rate depends on the fix lines, so a test holds every rule to a fixture, a position and, where one is claimed, a fix.
6. **Not tested:**
   - proof 0, the rebuild of today's sources against the published files;
   - the byte equality of proof 1 as a whole (I checked the properties it depends on, not the converter, which does not exist);
   - the lowering of an opener's `slides=` scope with a restoring marker;
   - one TeX run per figure giving the same SVG as today's batch;
   - `pnpm install` in `skill/template/web-app` with a workspace file in the sibling `subjects/` (Sol 1's probe saw no effect on the template's config);
   - the same HTML bytes on macOS and on the CI runner.
7. **The app's working tree is ahead of its last commit.** The template has uncommitted changes that make it equal to both project copies. Phase 0 names the revision it measures; until those changes are committed there is no revision to name.
8. **The examples in sections 3.2 to 3.9 were written by hand.** No format 2 parser exists yet.
