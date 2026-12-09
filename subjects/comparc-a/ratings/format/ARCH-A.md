# ARCH-A: the compiler architecture of a formal notes pipeline

Angle: the engineering of the pipeline. This document says how the source a writer fills in becomes the page, what the compiler needs from the surface syntax (which another agent proposes), and what stays as it is. It is neutral on the surface syntax. Where a choice of syntax changes the compiler, it says so.

Everything below was read from `skill/template/web-app` and `skill/scripts` on 2026-12-09, and measured on `subjects/comparc-a`.

## 0. The design in one page

1. **One typed intermediate representation (IR) of a course**, in two levels. The *part IR* is what the front end makes from one source file: a tree of chapters, sections and blocks, and every node has a `loc` (file, line, column). The *course IR* is what the linker makes from all part IRs, the config and the ledgers: numbering, anchors, resolved references, slide runs and pin stretches. Every check reads the IR. No check reads source text again, except the lexical ones (dashes).
2. **The schema is data, in house.** `node_modules` has no validator (no ajv, zod, valibot, typebox, yaml or remark; only vite, rolldown, oxc types, lightningcss, react and katex), and there is no `typescript` either, so nothing type checks the code today: Node 26 strips the types and runs. So the schema must be checked at run time anyway. A small combinator module (`schema.ts`, about 350 lines) defines it once. The same definition gives the validator, the TypeScript types (`Infer<typeof X>`, for editors only) and a generated JSON Schema file (`pnpm notes schema`) that a writer or an editor can read.
3. **The back end emits today's Markdown dialect.** The page keeps parsing Markdown in the browser (22 ms for all ten parts of comparc-a). The compiler lowers the course IR to canonical `part*.md` files and the side JSON files in a build folder, and the existing Vite build runs on that folder through `NOTES_CONTENT`, which `project-env.ts` already supports. Shipping the IR as JSON instead was measured and rejected: the block model of comparc-a is 1.62 MB of JSON against 0.72 MB of Markdown (2.26 times), and the page is already at 21 MB of its 22 MB cap. With this back end the whole runtime (`src/`, about 39,000 lines with styles) is unchanged, and the old checker can still run on the emitted Markdown as a safety net while the new passes are proven.
4. **One command surface.** `pnpm notes <stage>`: `check`, `diagrams`, `slides`, `build`, `qa`, `publish`, `fmt`, `migrate`, `explain <rule>`, `status`, `schema`, `test`. Each stage is a function of its inputs. A stage reruns only when its input key (a sha256) changes.
5. **Caching where time goes.** The content checks already take 0.5 s for comparc-a, so they are not cached. TikZ is cached per diagram (today a part's whole file recompiles), slides per deck page and encode setting, KaTeX per formula, and the Vite build by the hash of all its inputs. A cache can only skip work: a cold build and a warm build must give the same sha256, and a test checks that.
6. **Diagnostics written for an LLM to act on.** `ERROR part3.notes:142:17 refs/unknown-fig` with the source line, a caret, what was found, what was expected, and a `fix:` line that is a concrete edit or a command, never "see the docs". One diagnostic per root cause. Stable rule ids. Sorted output. `--json` gives the same diagnostics as records.
7. **Determinism.** Same inputs, same bytes, same sha256: canonical JSON and Markdown printers, sorted directory listings, no time, no locale and no absolute path in any output, and parallel work that is merged in a fixed order.
8. **The rules move to the layer that can decide them.** Of today's rules, a few become impossible to break (a figure and its note are one node, so S5 is gone), many become schema constraints (ids, required parts, widget keys, forbidden directives), and the rest are named passes over the course IR. The mapping is in section 7.
9. **Migration by converter.** `pnpm notes migrate` reads today's `part*.md` and side JSON files through a Markdown front end (today's parser with positions added), builds the IR, and prints the new source. Round trip tests prove that nothing is lost.
10. **About 9 steps, each with a gate that keeps the page identical.** About 4,000 new lines; publish, the slide and dark slide tooling, the TikZ extractor, the site script and the whole runtime are reused unchanged (section 11).

## 1. What there is today

| Stage | Today | Notes for the design |
|---|---|---|
| Entry points | `node web-app/scripts/<x>.ts`; `package.json` has only `dev`, `build`, `preview` | No uniform command surface |
| Parse | `src/lib/parser.ts` (1,436 lines, no imports), run **in the browser** by `content.ts`; no positions on blocks | Forgiving on purpose: a malformed directive becomes text, so the page never breaks |
| Second grammar | `explain-checks.ts` (1,623 lines) re-implements the block grammar to keep line numbers | Two grammars can drift |
| Document model | `content.ts` `build()` at module load: chapters, sections, numbering, anchors, slide runs, pin stretches | Not pure (imports the config and Vite globs), so the node checks cannot reuse it |
| Checks | `check-content.ts` (1,359 lines) on raw text and on the parsed blocks; `slide-audit.ts` (S1 to S9, CP5), `pin-markers.ts` (FP1 to FP8), `slide-dark.ts` (S10), `explain-checks.ts` (writing standard), `project-checks.ts` (widget key validators) | Messages are mostly `file:line: what`; some have a fix, some do not. No columns. Rule codes collide: `S1` and `P1` mean different things in `explain-checks.ts` and in `slide-audit.ts`/`check-content.ts` |
| Side data | `topics.json`, `practice.json`, `conflicts.json`, `slides/notes.json` (orchestrator), `slides/index.json`, `slides/dark.json`, `diagrams/index.json` (generated) | Read with `JSON.parse`: a shape error has no line |
| Diagrams | `tex/parts/partN.tex`, `extract_diagrams.py` compiles the whole part in one pdflatex run, `pdftocairo` per page, index under a lock | No cache: one changed diagram recompiles the part. `--tex FILE --out DIR` already renders a copy without touching the project |
| Slides | `build-slides.ts`: pdftoppm, cwebp twice per page, a budget loop that re-encodes, slide text, `--dark-meta` | Slowest stage (3 minutes for 246 pages). `dark.json` already carries a stamp of `index.json` |
| Build and gates | `publish.ts`: self checks, `check-content --strict --slides`, the dash scan, `vite build --configLoader native` into a fresh `/tmp` folder, built file checks, sha256, `--expect` | Deterministic already; it is the release gate and stays |
| Config | `notes.config.ts`, typed by `projects/types.ts` | Types only; checked in pieces by `publish.ts` and the checker |

Measured on comparc-a: `check-content --strict --slides` takes 0.49 s for 10 parts, 8,843 lines of Markdown, 115 figures, 87 questions, 4,101 formulas, 405 slide markers.

## 2. Pipeline

```
 source files            ledgers (JSON)     notes.config.ts     artifacts (SVG, WebP, index.json, dark.json)
      |                        |                   |                         |
  [front end] lex + parse      |                   |                         |
      |  part IR (+loc)        |                   |                         |
  [schema] per part  <---------+---- config slice -+ (prefix, forbidden, widget keys)
      |                        |
  [link] docCore: chapters, numbering, anchors, refs, slide runs, pins
      |  course IR
  [passes] semantic -> artifact -> style (writing standard)
      |  diagnostics (sorted, deduplicated)
  [lower] canonical part*.md + side JSON into build/content/  (links to diagrams/ and slides/)
      |
  [vite build] NOTES_CONTENT=build/content  ->  one HTML  ->  sha256
      |
  [publish.ts gates]  (unchanged)
```

The same front end, schema and linker run in three places: the CLI, the publish gate, and a Vite plugin in `vite dev` (the plugin compiles on load and calls `addWatchFile` on the sources, so live reload keeps working; in dev a diagnostic is a console warning and the page still builds, as today).

## 3. The IR

### 3.1 Part IR

Shown as TypeScript for reading; the source of truth is the schema value in `ir.ts` (section 4).

```ts
type Loc = { f: number; l: number; c: number }      // index into course.files, 1-based line and column

interface PartIR {
  file: string;              // 'part3' (config.parts[i].file)
  lecture: string;           // default unit of its chapters
  prefix: string;            // 'l7-' ('' for legacy)
  stub?: true;               // the scaffold's unwritten stub (CP0)
  chapters: Chapter[];       // content before the first chapter is an error, not a "Notes" chapter
  terms: TermRow[];          // a part level table, not a block (so "last block of the file" cannot be broken)
  loc: Loc;
}
interface Chapter { id: string; title: Inline[]; slides?: SlideSet; intro: Block[]; sections: Section[]; loc: Loc }
interface Section { id: string; title: Inline[]; slides?: SlideSet; pin?: PinMark; blocks: Block[]; loc: Loc }

type Block = Common & (
  | { t: 'p'; inl: Inline[] }
  | { t: 'sub'; text: Inline[] }                                    // "###", an anchor of kind 'sub'
  | { t: 'math'; tex: string }
  | { t: 'code'; lang: string; v: string }
  | { t: 'list'; ordered: boolean; start: number; items: ListItem[] }
  | { t: 'table'; align: Align[]; head: Cell[]; rows: Cell[][]; trace: boolean }
  | { t: 'callout'; kind: 'keyidea' | 'formula' | 'pitfall' | 'example' | 'note'; title: Inline[]; body: Block[] }
  | { t: 'figure'; kind: 'diagram'; id: string; caption: Inline[]; explain: Block[]; layout?: 'split' | 'stack' }
  | { t: 'figure'; kind: 'graph'; id: string; caption: Inline[]; explain: Block[]; layout?: 'split' | 'stack';
      rule?: string; graph: GraphSpec }                             // graphs/SPEC.md 3.1, designed, not built
  | { t: 'question'; title: Inline[]; body: Block[]; solution: Block[] }
  | { t: 'steps'; title: Inline[]; body: Block[] }
  | { t: 'recap'; title: Inline[]; body: Block[] }                  // the only place an Inline 'cloze' may appear
  | { t: 'overview' | 'related'; rows: { label: string; inl: Inline[] }[] }
  | { t: 'widget'; widget: string; params: Record<string, string>; note: Block[] }
  | { t: 'hr' }
);
interface Common { id?: string; slides?: SlideSet; pin?: PinMark; loc: Loc }
```

`Inline` is today's union (`text`, `code`, `math`, `strong`, `em`, `link`, `ref`, `cloze`) with a `loc` on the nodes a rule can point at (`link`, `ref`, `math`, `cloze`) and none on plain text, to keep the IR small.

Differences from today's `Block` type, all on purpose:

- **Figure and explain are one node, question and solution are one node**, and `explain` and `solution` are required. Rule S5 (a marker between them) and check 3's "every figure has its explain" can no longer fail.
- **Slide sets, pins and ids are fields**, never text. A marker cannot sit in the wrong place, because there is no text for it to sit in. The surface syntax decides how a writer writes them; the compiler only needs them attached to a node (section 5).
- **Chapters and sections are a tree.** Today a `##` before any `#` silently gets a chapter called "Notes".
- **`terms` is a part field.** Today it is a block that `content.ts` lifts out, with three rules about where it may stand.
- **No derived fields.** `n`, `qid`, `key`, `bid`, `domId` are made by the linker, never written.

### 3.2 Course IR

```ts
interface CourseIR {
  irVersion: 1;
  files: string[];                       // project relative, sorted; Loc.f indexes this
  config: ConfigSlice;                   // lectures, sources, parts, checks: the parts of notes.config.ts the passes read
  parts: PartIR[];                       // in config.parts order
  ledgers: {
    topics?: Record<string, Topic>;      // topics.json
    practice?: Sheet[];                  // practice.json
    conflicts?: Conflict[];              // conflicts.json
    slideNotes?: { titles: Record<string, string>; skip: Record<string, string>; dark: Record<string, DarkOverride> };
    plan?: { sha256: string; items: PlanItem[] };   // course-plan.json, CP7
  };
  artifacts: {                           // facts about generated files, never their bytes
    diagrams: Record<string, { w: number; h: number; part: string; key: string }>;
    slides: Record<string, { w: number; h: number; title: string; hasImage: boolean }>;
    darkStamp?: string;
  };
  // made by the linker:
  figures: { n: number; id: string; part: number; secId: string }[];
  questions: { n: number; key: string; secId: string }[];
  anchors: Record<string, { kind: AnchorKind; secId: string; loc: Loc }>;
  slideRuns: SlideMapRun[];              // parser.ts buildSlideMap, unchanged
  pinStretches: PinStretch[];            // parser.ts buildPinStretches, unchanged
}
```

The linker is `docCore.ts`: the pure half of `content.ts` `build()` and its anchor, slide map and pin code, taken out so the browser and the node passes run the same function. The repo already uses that pattern (`courseCore.ts`, `sectionPinsCore.ts`, `slideToneCore.ts`, `widgetMemoryCore.ts`). This removes the largest drift risk of any checker: the checker and the page numbering figures differently.

### 3.3 What each feature needs from the IR

| Feature | In the IR | Notes |
|---|---|---|
| Notes, callouts, steps, recap, worked numericals | blocks | prose stays inline Markdown with `$...$` |
| Figures (TikZ) | `figure kind diagram`; `artifacts.diagrams` | TikZ source stays in `tex/parts/*.tex` (section 8.2) |
| Graphs (designed) | `figure kind graph` with `graph: GraphSpec` | the spec's G2 (unknown field) is schema; expression errors carry a position inside the fence, mapped to file line and column |
| Questions, Practice, Revise | `question` | `key` from `id`, else from the title slug, as today |
| Slides panel, slide links | `slides` fields, `artifacts.slides`, `slideRuns` | |
| Source pages (`config.sources`) | slide keys of a source deck | CP5, CP6 |
| Dark slides | `ledgers.slideNotes.dark`, `artifacts.darkStamp` | `dark.json` stays a generated artifact |
| Section pins | `pin` fields, `pinStretches` | |
| Hover terms | `terms` per part | |
| Widgets and `#try:` links | `widget` blocks; link `href` | param schema generated from each pack's `keys.ts` |
| Course parts, continue and back | `config.course` | config, not content |
| Topics, practice sheets, conflicts, plan | `ledgers` | orchestrator owned |
| Themes, slide colours, graph colours | nothing | reader settings; no content |
| Ask AI (designed) | nothing new | it reads TeX from math nodes, lecture, section and slide run, all already in the model |
| Subject icon | `config.iconBadge` | config |
| Merged projects (`config.merge`) | an import of another project's part IR with its ids renamed | a linker feature instead of a file copy (`sync-sources.ts`) |

## 4. The schema

### 4.1 In house, as data

`schema.ts` exports combinators: `str({ re, min, max, enum })`, `int({ min, max })`, `num`, `bool`, `lit`, `arr(item, { min, max })`, `obj(fields, { strict: true })` with `opt(...)`, `rec(key, value)`, `union('t', { ...variants })` (discriminated, so an error names the variant that was meant), `ref('Block')` for recursion, and `check(base, fn)` for a constraint one field cannot express. Each combinator has three methods: `validate(value, path, ctx) -> Diag[]`, `toJsonSchema()` and `example()` (a minimal valid value, used by the fuzz tests and by `notes explain`).

The rules for writing it under Node's type stripping: no `enum`, no `namespace`, no parameter properties, `import type` for types. The `Infer<typeof Block>` types help an editor; nothing in the toolchain checks them, so the run time validator is the guarantee.

### 4.2 Parametrised by the project

`courseSchema(ctx)` takes the config slice and the widget packs. That makes these rules schema constraints instead of passes:

- the id prefix of the part (P1) and required heading ids in prefixed projects (P2);
- forbidden directives (P3): the variant is removed from the union, so the error is "`overview` is not used in this project";
- widget ids and parameter values: each pack's `KEYS` (today `project-checks.ts` validators such as `INT_LIST`, `oneOf`, `hex(8)`) become the `params` schema of that widget's variant;
- the unit deck's keys first in a slide set (CP5), and slide set grammar (S1 grammar part);
- the slide set on a heading names one slide (writing standard M2, a warning level constraint).

### 4.3 What gets a schema

Part IR, course IR, every ledger, `notes.config.ts` (today only typed), the generated `slides/index.json`, `slides/dark.json` and `diagrams/index.json` (checked when read, so a stale or hand edited artifact names itself), `course-plan.json` (later: `intake.ts plan` has its own validator that can move onto this module).

### 4.4 Positions in JSON

`JSON.parse` gives no positions. A position tracking JSON reader (`json-pos.ts`, about 150 lines, strict JSON only) returns the value and a map from JSON path to `Loc`. The ledgers, the graph spec fences and the config dump all go through it, so a schema error in `topics.json` reads `web-content/topics.json:41:7` and not "topics.t07.units".

## 5. What the compiler needs from the surface syntax

Whatever the format agent proposes, the front end needs these properties. Each one is a reason the current dialect costs checker rules today.

1. **Strict, never forgiving.** An unknown or malformed construct is an error with a position, never text. (Today's parser turns a bad directive into a paragraph so the page survives; the page keeps its own forgiving parser of the emitted Markdown, so the source can be strict.)
2. **Every construct maps to exactly one IR node kind**, and every IR node kind has exactly one way to be written. No aliases in the source (the graph spec's `chart` and `plot` aliases would be rejected with a fix to write `graph`).
3. **Positions for everything**: each node and each metadata value (an id, a slide key, a widget parameter) has a line and a column, including values inside a fenced JSON block.
4. **Metadata separated from prose.** Ids, slide sets, pins, figure options and widget parameters sit in a header position of their node, so the compiler (and `fmt`, and the converter) can rewrite them without touching prose.
5. **Explicit nesting and closing** (or indentation that is checked), so a block's extent never depends on blank lines.
6. **Prose stays inline Markdown** with `$...$` and `$$...$$`: bold, italic, code, links, `{{fig:id}}` and `{{q:id}}`. The inline parser of `parser.ts` (`parseInline`) is reused with positions added. This keeps long prose, maths and worked numericals natural to write.
7. **One canonical print.** `pnpm notes fmt` prints the source back in one way; `parse(print(x))` equals `x`. The converter and the round trip tests depend on it.
8. **One file per part**, so parallel writers never share a file, and ledgers in files of their own, so the orchestrator's records and the writers' prose never share a file either (the owner of a file is named in every diagnostic about it).
9. **A literal escape** for the syntax's own markers in prose and code (for example a line that starts with `:::` inside a code fence).
10. **No includes and no macros.** A writer can see everything a node means in the node.

If the surface is a strict Markdown dialect, the front end is today's parser made strict, with positions; the converter is then mostly a formatter. If the surface is YAML or JSON, the compiler needs a position tracking reader for it (YAML would need a parser written in house, which is a reason against YAML; `json-pos.ts` covers JSON). If it is a typed DSL, the front end is a new recursive descent parser of perhaps 600 lines.

## 6. Commands

`package.json` gets one script: `"notes": "node scripts/notes.ts"`. Every stage below is `pnpm notes <stage> [options]`, and also runs as `node scripts/notes.ts <stage>` for an environment without pnpm. The project's `.npmrc` sets `verify-deps-before-run=false` (today unset on this machine) so that `pnpm notes` can never start an install through the shared `node_modules` link.

| Stage | Does | Reads | Writes | Time on comparc-a |
|---|---|---|---|---|
| `check [part...] [--strict] [--json]` | front end, schema, link, passes | sources, ledgers, config, artifact facts | nothing | about 0.5 s (no cache needed) |
| `fmt [part...] [--check]` | canonical print of sources | sources | sources (in place) or nothing | under 0.2 s |
| `diagrams [part...]` | TikZ to SVG, cached per diagram | `tex/parts`, `tex/preamble.tex` | `web-content/diagrams/` | seconds when one diagram changed |
| `slides [--dark-meta] [--previews]` | `build-slides.ts`, cached per page | deck PDFs, config | `web-content/slides/` | seconds when nothing changed |
| `build` | lower, then `vite build` to `/tmp`; prints `build ... sha256` | course IR, artifacts, app | `/tmp/<tmpPrefix>-build-*` | as today; skipped when the input key is unchanged |
| `qa` | `build`, then `publish.ts --dry-run --serve-copy` | | `/tmp/<dir>` | |
| `publish --expect <sha>` | `publish.ts` (gates unchanged; step 2 runs `notes check --strict`) | | output folder | |
| `migrate [part...] [--write]` | today's Markdown and JSON to the new source | `web-content/part*.md`, side JSON | new sources, or a dry diff | |
| `explain <rule>` | the rule's doc, a failing and a passing example, the fix | rule registry | nothing | |
| `status` | what is stale, what is unwritten (CP0, CP1, CP3 counts) | cache manifest | nothing | |
| `schema` | JSON Schema of the source and ledgers | `ir.ts` | `schema/*.json` | |
| `test` | every self check (publish step 1), golden and round trip tests | fixtures | nothing | |

`check` takes part names to scope the *report*: the whole course is still linked (a reference can cross parts), but only diagnostics located in the named parts print. A writer runs `pnpm notes check part3` in its loop.

`explain` replaces reading `MECHANICAL_CHECKS.md` and `CONTENT_FORMAT.md` for a single failed rule: a writer pays tokens only for the rule it broke. SKILL.md needs no rule list.

## 7. The rules: schema, link, pass or gone

Layers: **L** lexical (front end, on source text), **G** gone (cannot be written), **S** schema, **S/p** schema parametrised by the project, **K** link (resolution while building the course IR), **C** course pass (semantic, whole course), **A** artifact pass (needs generated files or an external tool), **W** writing standard lint (over IR text with positions), **R** release gate (`publish.ts`, unchanged).

New ids are namespaced, `family/name`; the old code stays as an alias in the registry, is printed in brackets and is accepted by `notes explain`, so briefs and habits keep working and the `S1` and `P1` collisions end.

| Today | What it checks | Layer | New id |
|---|---|---|---|
| check 1, X1 | em dash, en dash, `--`, `---` in prose | L (sources); R (app files, the wider scan) | `text/dash` [X1] |
| check 2 anchors | id format | S | `id/format` |
| | id placement | G (ids are fields of nodes that may have one) | |
| | id unique | K | `id/duplicate` |
| | registry ownership, cross file links only via registry ids | C | `id/registry` |
| | links, `{{fig:}}`, `{{q:}}`, `#slide:` (S4), `#try:` | K (and S/p for `#try` params) | `ref/unknown-fig`, `ref/unknown-q`, `ref/unknown-slide` [S4], `ref/try` |
| | unmatched `{{` or `](#` | L | `syntax/unclosed` |
| | widget ids and keys | S/p | `widget/param` |
| | `:::related` labels | S (enum) | `related/label` |
| | cloze only in recap | S (the inline union of a recap body is the only one with `cloze`) | `inline/cloze-outside-recap` |
| check 3 | figure has explain, question has solution | G (required fields) | |
| | diagram id has an SVG, every SVG used once | A | `art/diagram-missing`, `art/diagram-unused` |
| | minimum figures and questions | C | `total/figures`, `total/questions` |
| check 4 | every formula renders in KaTeX | A (cached per formula) | `math/katex` |
| check 5 | verified numbers present | C | `verified/missing` |
| P1, P2, P3 | prefix, heading ids, forbidden directives | S/p | `id/prefix` [P1], `id/heading` [P2], `kind/forbidden` [P3] |
| P4, P5 | part file missing, stray part file | L (the loader) | `part/missing` [P4], `part/stray` [P5] |
| check 6 | explain length, navigation chatter, colour words | W | `style/...` |
| check 7 terms | one per file, last block, header | G (a part field with typed columns) | |
| | "Defined at" resolves | K | `terms/target` |
| | no links in a row | S | `terms/link` |
| | card over 35 words, a term curated twice | W, C | `terms/long`, `terms/duplicate` |
| check 8 | formula repeated four times | W | `style/repeat-formula` |
| S1 | marker grammar | S (slide set type) | `slides/grammar` [S1] |
| | marker placement, two markers on a heading | G | |
| | unknown slide | A | `slides/unknown` [S1] |
| S2 | `#` or `##` without a marker | S/p (required when the project has slides, under strict) | `slides/heading-unmarked` [S2] |
| S3 | slide mapped nowhere and not skipped | A + C | `slides/uncovered` [S3] |
| S5 | figure and explain, question and solution split by a marker | G | |
| S6, S7, S8 | notes only section, long notes only run, slide in more than 3 places | C (warnings) | `slides/notes-only` and so on |
| S9 | every configured page in `index.json` with a WebP | A | `art/slides` [S9] |
| S10 | `dark.json` stamp, version, shape | A (shape is S on the artifact) | `art/dark` [S10] |
| CP0 | scaffold stub | C (`stub: true` in the part) | `plan/stub` [CP0] |
| CP1, CP3, CP4, CP6, CP7 | topics claimed, sheet problems placed, conflicts, source links, plan records | C over ledgers (ledger shape is S) | `plan/topic` [CP1] and so on |
| CP5 | unit deck's keys first | S/p | `slides/unit-first` [CP5] |
| FP1 | pin grammar and placement | S, G | `pins/grammar` [FP1] |
| FP2 | unknown diagram | K | `pins/unknown` [FP2] |
| FP3, FP4 | empty stretch, figure after the stretch | C (`buildPinStretches`) | `pins/empty` [FP3], `pins/forward` [FP4] |
| FP5 to FP8 | warnings | C | `pins/...` |
| writing standard N1 to N7, H1, H2, T1, L1 to L4, P1, P3, Q1, Q3, F1 to F3, D1 | prose and worked numericals | W | `std/N1` and so on |
| std S1, Q2 | solution has the labelled worked, conceptual or lettered form; parts lettered once | W today; **S if the surface makes a worked solution a typed record** (given, find, method, check, answer) | `std/S1`, `std/Q2` |
| std M1 | lone marker above a heading | G | |
| std M2 | range on a heading marker | S/p (warning) | `std/M2` |
| R1, R2, F4 | read items | W (level `read`) | |
| V1, L5, Y1 | work lists | W (level `list`, on request) | |
| B1 | banned phrases in briefs | stays on brief files (not part of the course) | `std/B1` |
| graphs G1 to G18 (designed) | spec shape, expressions, sliders, crowding | G2 and shape: S; expressions: front end; the rest: C | `graph/...` |
| `publish.ts` built file checks | one file, size, title, icon, storage keys, no external script, no local path, `--expect` | R | unchanged |

Counting: of about 60 rules and rule parts, 9 become impossible to break, about 20 move into the schema, and the rest stay passes, now over one shared model with positions.

Severity is a property of the rule in the registry, with the strict upgrade as today (`warn` without `--strict`, `error` with it, for S2, S3, CP0, CP1, CP3, P4 and the writing standard's reliable rules). The levels `read` and `list` of the writing standard stay.

## 8. Incremental builds and caching

### 8.1 The cache

`<project>/.cache/notes/` (git ignored; projects live outside OneDrive, and the work folders that `pdflatex` writes stay under `/tmp`, as `build-part.sh` and `extract_diagrams.py` already insist). Each entry is content addressed: `key = sha256(stage version, tool versions, the relevant config slice, the input bytes)`. A `manifest.json` maps each output file to the key it was made from, so `status` can say what is stale without doing the work. Writes are a temporary file and a rename; concurrent runs (parallel writers) take the same directory lock `extract_diagrams.py` uses (`mkdir` as the lock, a stale lock time out).

The rule that makes caching safe: **a cache can only skip work, never change bytes.** The test in section 10.5 builds cold and warm and compares sha256.

### 8.2 TikZ, per diagram

Today one changed diagram recompiles every diagram of the part. New: the driver splits `tex/parts/partN.tex` with the same regular expression `extract_diagrams.py` uses (`\begin{diagram}{id}{caption}...\end{diagram}`), hashes each body with `preamble.tex` and the pdflatex and pdftocairo versions, and writes the stale ones only into a temporary `.tex`, which it passes to the unchanged extractor with `--tex <tmp> --out <staging>`. Cache hits are copied from the cache. The driver then writes `diagrams/index.json` itself, in sorted order. One pdflatex run still covers all the stale diagrams of a part, so a cold build is no slower than today.

The compiler also checks the TikZ side against the IR: every `:::diagram` id has a `\begin{diagram}` (and the reverse), and the caption in the `.tex` equals the plain text of the IR caption (CONTENT_FORMAT 19.9 says the two drift today).

### 8.3 Slides, per page

The deck PDF's sha256, the page number, the render size and the poppler version key the rendered PNG; the PNG's hash and the cwebp arguments key each WebP. The budget loop of `build-slides.ts` stays as it is; it asks the cache before calling cwebp, so a second build with an unchanged deck and budget encodes nothing, and a budget step that was tried before is free. Slide text keys on the PDF hash and the `slide-text.ts` version. `--dark-meta` already has its stamp; it gets a cache key of `index.json`, the WebPs, `notes.json` `dark` and the `slide-dark.ts` version.

This is the one change inside `build-slides.ts`: a `cachedEncode(args, input)` wrapper around its two `cwebp` calls and its `pdftoppm` call (about 60 lines). Its output files are unchanged.

### 8.4 KaTeX and the Vite build

KaTeX: 4,101 formulas, keyed by the TeX and the KaTeX version, cache value ok or the error text. Small but free.

Vite: the build is not incremental, but its input key (the lowered content folder, the SVGs, the WebPs, `src/`, the packs, the config slice, the lockfile) is cheap to hash. `pnpm notes build` prints the cached build and its sha256 when the key matches. `publish` always builds fresh: it is the release gate, and determinism means the hashes agree.

## 9. Diagnostics

### 9.1 Shape

```
ERROR web-content/part3.notes:142:17 ref/unknown-fig: {{fig:l7-twos-wheell}} names no figure
  142 | Think of two's complement like a car odometer ... {{fig:l7-twos-wheell}} displays all 16 patterns
      |                                                   ^^^^^^^^^^^^^^^^^^^^^^^
  fix: write {{fig:l7-twos-wheel}} (the nearest figure id, defined at part3.notes:150)
```

```
ERROR web-content/topics.json:41:7 plan/topic [CP1]: topic t07 names section "l4-r-format" in units ["L4"], and no part of L4 has it
  fix: orchestrator: set the section id of t07 to one of l4-r-type-format (part2.notes:212), l4-r-format-fields (part2.notes:240)
  owner: orchestrator (writers report this, they do not edit topics.json)
```

`--json` prints one record per line: `{ "sev", "rule", "alias", "file", "line", "col", "endCol", "msg", "fix": { "kind": "replace" | "insert" | "delete" | "run" | "ask", "text"?, "command"? }, "owner", "related": [{ "file", "line", "what" }] }`.

### 9.2 Rules for writing a message

1. **What was found, what was expected, in that order**, with the values: the id as written, the ids that exist.
2. **A fix that is an edit or a command.** `replace` with the text, `insert` with the text and where, `run` with the exact command (`pnpm notes diagrams part3`), or `ask` with who decides (the orchestrator, the user). Never "see CONTENT_FORMAT.md". Nearest match suggestions use edit distance over the right namespace (figure ids for `fig:`, slide keys of the unit for `#slide:`).
3. **One diagnostic per root cause.** A pass that depends on a failed pass is skipped for the nodes involved: an unknown figure id does not also produce "SVG unused" and "pin names unknown figure". A file with a syntax error gets only its syntax errors and the lexical ones (as FP1 already skips the other FP rules today).
4. **The owner of the file is named** when it is not the writer's.
5. **Sorted and capped.** Order by file (config order), line, column, rule. At most 20 per rule, then `... and 37 more of ref/unknown-fig (pnpm notes check --all)`. A last summary line with counts per rule.
6. **Stable ids**, documented by `notes explain`, with the old code as an alias.
7. **Exit codes**: 0 clean (warnings allowed), 1 errors, 2 the tool failed (a missing pdflatex, a broken `node_modules` link: the current message of `check-content.ts` for KaTeX is the model).

A meta test (section 10.6) holds every rule to these.

## 10. Determinism and tests

### 10.1 Determinism

Same inputs, same sha256, on any machine with the same tool versions. What makes it so:

- Canonical printers: JSON with keys in schema order, two space indent, LF, a final newline; Markdown in one canonical form (the back end and `fmt`).
- Every directory listing goes through one helper that sorts by code unit (never `localeCompare`). `import.meta.glob` results are already put into config order by `content.ts`.
- No time, date, random value, absolute path, user name or environment value in any output. The IR's `files` are project relative.
- Parallel work (decks render in parallel today) is merged in config order.
- `NOTES_SVG_RAW` and similar switches are part of the build input key, so they cannot change a build silently.
- Tool versions (pdflatex, pdftocairo, poppler, cwebp, KaTeX, Vite) are part of every cache key and are printed by `status`.

### 10.2 Golden IR files

`fixtures/golden/<case>/` holds sources, ledgers and a config, and `expected.ir.json`. `pnpm notes test` compares; `pnpm notes test --update-golden` rewrites them, and the diff is the review. Cases: a minimal part, every block kind, every inline kind, a graph, a merged project, a source deck, a split course part, each ledger. An optional corpus test runs over `../../subjects/*` when those folders exist (comparc-a and comparc-b), so the real projects are checked without being copied into the template.

### 10.3 Rule fixtures

The convention of `pin-markers.check.ts` generalises: `fixtures/rules/<family>.src` files with `%%part <file>` lines and a trailing `%%<rule>[,<rule>]` on each line that must raise a diagnostic; the annotations are stripped before the check, and the diagnostics found must be exactly the annotated ones (rule, file, line). The existing fixtures (`slides-markers.md`, `pin-markers.md`, `section-pins/`, `explain/`) are converted once by the converter and kept.

### 10.4 Round trips

1. **Source**: `parse(print(ir)) == ir` (without `loc`), and `print(parse(s)) == s` for any source that `fmt --check` accepts (the formatter is a fixed point).
2. **Back end**: for every golden and corpus case, `parseMarkdown(lower(ir))` equals the block model the page would get. During migration the stronger check is: for comparc-a and comparc-b, `parseMarkdown(lower(migrate(md)))` deep equals `parseMarkdown(md)` part by part, after the fields the linker makes are removed. That proves the page gets the same document.
3. **Ledgers**: JSON to IR to JSON is byte identical for files already in canonical form.
4. **Converter**: `migrate(md)` then `parse` equals the Markdown front end's IR of `md`.

### 10.5 Build tests

- Determinism: build twice in different `/tmp` folders, different working directories, `TZ` and `LANG` set differently, and with `NOTES_TEST_SHUFFLE=1` (the listing helper shuffles before it sorts, so a missing sort shows up): one sha256.
- Cache: cold build and warm build, one sha256; delete one cache entry, one sha256.
- Old and new checkers agree: while both exist, `check-content.ts` on the original Markdown and `notes check` give the same set of (old rule code, file, line) on both real projects and on every fixture, apart from the rules section 7 marks as gone.

### 10.6 Schema and diagnostic tests

- Fuzz from the schema: `example()` and random valid values of every node kind, printed and parsed back.
- Mutation: remove one required field, or break one constraint, in a valid value: exactly one diagnostic, with a position inside that node.
- Registry meta test: every rule has a fixture that raises it, a message with file, line and column, a non empty fix, an owner and an `explain` entry.
- Budget: `notes check` on comparc-a under 1.5 s.

## 11. Reuse

| File | Fate |
|---|---|
| `src/**` except `content.ts` (about 39,000 lines with styles: the whole page) | unchanged |
| `src/lib/parser.ts` | unchanged for the page; the compiler imports `parseInline`, `parseSlideSet`, `normSlideKey`, `buildSlideMap`, `notesOnlyFallbacks`, `buildPinStretches`, `slugify`, `texToPlain`. One addition: an optional position callback, off by default, so the page's output is the same object |
| `src/lib/content.ts` | its pure part moves to `docCore.ts`; it keeps the Vite globs and calls `docCore` |
| `vite.config.js` | unchanged for builds (`NOTES_CONTENT` points at the lowered folder); one new plugin for `vite dev` |
| `scripts/publish.ts` | gates unchanged; step 2 calls `notes check --strict --slides`; `--qa-facts` reads the course IR instead of grepping Markdown |
| `scripts/build-slides.ts`, `slide-text.ts`, `slide-dark.ts`, `svg-optimize.ts`, `subject-icon.ts`, `project-env.ts`, `active-project.ts` | unchanged, except the cache wrapper of 8.3 in `build-slides.ts` |
| `tex/extract_diagrams.py`, `build-part.sh`, `preamble.tex` | unchanged; driven with `--tex` and `--out` |
| `scripts/slide-audit.ts`, `pin-markers.ts`, `project-checks.ts` | their rule logic becomes passes over the IR; the validators of `project-checks.ts` become schema leaves unchanged |
| `scripts/explain-checks.ts` | step 1: unchanged, run on the emitted Markdown with a line map back to the source; step 2 (only if the surface is not Markdown like): an adapter that feeds it IR blocks with positions instead of its own grammar |
| `scripts/check-content.ts` | kept as the safety net on emitted Markdown until the agreement test (10.5) has held on both projects; then retired |
| `scripts/sync-sources.ts` | replaced by the linker's import of another project's parts |
| `skill/scripts/intake.ts` | unchanged; its plan validator can move onto `schema.ts` later |
| `skill/scripts/new-project.ts` | scaffolds new format stubs (`stub: true`) and the `notes` script; the rest unchanged |
| `skill/scripts/site.ts`, `release.ts`, `update-check.ts` | unchanged |

New files, all in `web-app/compiler/` (so a scaffolded project's copy of the web-app carries them, as it carries the scripts today):

| File | Lines (estimate) |
|---|---|
| `scripts/notes.ts` (CLI, stage graph, status) | 300 |
| `compiler/schema.ts` (combinators, JSON Schema export, examples) | 350 |
| `compiler/json-pos.ts` | 150 |
| `compiler/diag.ts` (format, sort, cap, JSON, suppress cascades) | 200 |
| `compiler/rules.ts` (registry: id, alias, layer, level, owner, fix, doc) | 400 |
| `compiler/ir.ts` (schemas of part IR, course IR, ledgers, config, artifacts) | 450 |
| `compiler/front-md.ts` (today's dialect with positions, for migration and the transition) | 300 |
| `compiler/front-<new>.ts` and `compiler/print-<new>.ts` | 600 to 900, by the surface chosen |
| `src/lib/docCore.ts` (taken out of `content.ts`) | 400 moved, 50 new |
| `compiler/passes/*.ts` (ported from check-content, slide-audit, pin-markers) | 1,000, much of it moved |
| `compiler/lower.ts` (canonical Markdown and JSON) | 250 |
| `compiler/cache.ts`, `compiler/tikz.ts` | 300 |
| `compiler/migrate.ts` | 150 (front-md plus the new printer do the work) |
| tests and fixtures | 800 |

About 4,000 new lines, plus about 1,500 moved.

## 12. Steps

Each step ends with a gate that keeps the published page byte identical (or proves the document identical) on comparc-a and comparc-b. Effort in agent sessions of one focused writer with this document.

| Step | Work | Gate | Effort |
|---|---|---|---|
| 0 | `pnpm notes` as a thin front over today's scripts (`check` runs `check-content`, `slides` runs `build-slides`, `diagrams` runs `extract_diagrams.py`, `build`, `qa`, `publish`), `.npmrc` with `verify-deps-before-run=false`. Record baselines: block models and build sha256 of both projects | the sha256 of both builds unchanged | 0.5 |
| 1 | `schema.ts`, `json-pos.ts`, `diag.ts`, `rules.ts` with the aliases; their tests | self tests | 1 |
| 2 | `ir.ts`; `front-md.ts` (parser with positions); ledgers and config through the schema | the Markdown front end's IR, lowered, equals `parseMarkdown` on both projects | 1.5 |
| 3 | `docCore.ts` out of `content.ts` | build sha256 of both projects unchanged | 1 |
| 4 | passes ported; `notes check` runs beside `check-content` | the agreement test of 10.5 on both projects and every fixture; then `publish.ts` step 2 switches | 2 to 3 |
| 5 | the new surface: front end, printer, `fmt`, `migrate` | round trips of 10.4; `migrate` of both projects lowers to the same block models | 2 to 3 |
| 6 | `lower.ts`, the build on `NOTES_CONTENT`, the dev plugin | build of migrated sources: same document as the baseline; determinism tests | 1 |
| 7 | caches: TikZ per diagram, slides per page, KaTeX, build key | cold and warm builds identical; timings recorded | 1.5 |
| 8 | `explain-checks` adapter, if the surface needs it | its own self check and the agreement test | 1 |
| 9 | skill: SKILL.md (the commands, short), the writer brief points at `pnpm notes check <part>` and `pnpm notes explain <rule>`, CONTENT_FORMAT replaced by the format reference plus the generated schema, `new-project.ts` scaffolds the new format | a scaffold from the fixture plan passes `notes check` with only the "not written yet" errors | 1 |

Steps 0 to 4 are worth doing whatever surface is chosen: they give one command surface, positions on every diagnostic, a schema for the side files, one linker for page and checker, and the old rule codes untangled. Steps 5 and 6 are where the surface syntax lands. Migrating comparc-a and comparc-b is a separate decision for the user after step 6 (the brief forbids editing projects now); the converter makes it one command per project, and the old Markdown front end keeps unmigrated projects building.

## 13. Risks

- **Two parsers for one dialect during the transition** (the page's forgiving parser and the strict front end). The back end emits only the canonical form, and test 10.4 (2) holds the two to one block model.
- **Line maps for the writing standard.** While `explain-checks.ts` runs on emitted Markdown, its line numbers must map back to the source. `lower.ts` writes a line map beside each emitted part; a missing map entry is a test failure, not a wrong line.
- **Hardlinks or symlinks for `slides/` and `diagrams/` in the lowered folder.** The content globs (`import.meta.glob` on `@content`) have not been tried through a symlinked folder. Step 6 tries a symlink first and falls back to hardlinks (same volume) or copies (`/tmp` build folder).
- **pnpm's behaviour before `run`.** On this machine `verify-deps-before-run` is unset; the `.npmrc` line pins it. Without pnpm, `node scripts/notes.ts` does the same.
- **Over strictness against writers.** Strict parsing makes a writer's typo an error where the page used to survive it. That is the point, but the messages of section 9 decide whether it lowers or raises the error rate; the registry meta test holds every rule to a fix line.
