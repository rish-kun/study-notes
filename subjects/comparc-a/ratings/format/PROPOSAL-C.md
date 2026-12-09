# Proposal C: structured first, tested honestly, and the hybrid I would ship

Angle given to this proposal: an independent, deliberately different design. The course is typed data (one YAML or JSON document per part or section, Markdown only at the leaves), made from templates the skill ships, filled stage by stage (plan, outline, write, figures, questions), each stage a file a validator accepts before the next starts. Then test it against long explanations with maths, against how reliably LLMs emit large YAML or JSON, and against error recovery, and say where it beats and where it loses to a strict Markdown design.

Nothing in the skill, the template or any project was edited. Measurements were made by two scratch scripts in `/tmp/propc/tools/` (`encode.py`, `skeleton.py`) on copies of real comparc-a text; every number below comes from them or from a one-line `node`/`python3` check quoted with it.

## 0. The answer in one page

1. **Pure structured first (every part a YAML or JSON tree) is not worth it for the prose.** On a real 9,464 character section with maths and three numericals it adds only 3 to 14 percent in tokens, so size is not the problem. The problems are elsewhere: JSON silently corrupts LaTeX when a writer forgets to double one backslash (75 percent of the 3,633 LaTeX commands in comparc-a start with `t`, `f`, `b`, `n` or `r`, which JSON reads as tab, form feed, backspace, newline, carriage return, and KaTeX then renders without an error); YAML needs a parser the template does not have (no install without permission) and turns indentation drift into lost or moved text; and one syntax error makes a whole 100 KB part unreadable to the compiler, where today the forgiving parser loses one block.
2. **It also does not touch the failure that actually happened.** The recorded failures in comparc-a were explanation quality (all three round 1 pilots failed on judge criteria E and F, `AGENTS.md` line 67), not syntax. A schema cannot make a step-by-step explanation good. It can only make the structure around it impossible to get wrong.
3. **Structure is worth a lot one level up.** About 10 percent of a part's characters and 21 to 24 percent of its lines are structure (heading lines with ids and slide markers, directive openers and closers, the terms table). That is exactly where the S, FP, P and CP rules fire. And the orchestrator already writes this structure by hand before the prose: `outlines/part9.md` is a 38,875 character Markdown table of headings, ids, slides and topics, written so the Opus writer had a plan.
4. **The hybrid I would choose: typed skeleton, Markdown flesh.** Each part gets `outline/partN.json`: typed data for everything that is a decision rather than prose (headings, ids, slide map, skips, topics, figure and graph slots, question slots tied to sheet problems, widget placements, pins, curated terms, conflicts). A validator accepts it before any prose is written, which moves slide coverage (S3), topic coverage (CP1) and sheet coverage (CP3) from the end of the job to its start. A generator then writes the Markdown skeleton and the TikZ skeleton from it, with every structural line pre-written and a `{{write: ...}}` slot where prose goes. The writer fills slots in the strict Markdown of today. A lock check proves the skeleton is intact and repairs it if not. The side files the orchestrator keeps by hand today (`topics.json`, `practice.json`, `conflicts.json`, `notes.json` `skip`, `checks.registry`) are generated from the outlines.
5. **Typed leaves only where the content is data**: the terms table (5.2 percent of all text, a pipe table with maths in cells) becomes a JSON list in the outline; graph specs stay the JSON fence `ratings/graphs/SPEC.md` already chose; widget presets and figure layout options become outline fields. Worked solutions keep their bold labels in Markdown, checked by order, because splitting them into fields costs 9 to 14 percent and breaks the writer's flow for no gain a label check does not already give.

## 1. The pure design under test (C-pure)

### 1.1 Files and stages

```text
course-plan.json            stage 1  plan       (exists; intake.ts plan validates it)
outline/partN.yaml          stage 2  outline    headings, slides, slots
content/partN/<section>.yaml stage 3 write      one document per ## section, prose leaves
tex/parts/partN.tex         stage 4  figures    diagram bodies
content/partN/<section>.yaml stage 5 questions  question and solution leaves filled
pnpm notes build            stage 6  compile    schema, checks, publish
```

Each stage writes a stamp (`.stage/partN.json`: stage name, input hashes); the next stage refuses to start on a stale or missing stamp. Every document is generated from a template with empty leaves first, so the writer only replaces `""` or `|-` blocks.

### 1.2 A section document (YAML), deep typing

```yaml
type: subsection
title: Encoding a Decimal Number into IEEE 754
id: l7-ieee754-encoding-example
slides: [L7-23]
blocks:
  - md: |-
      Some fractions split into powers of $2$ by eye ($0.75 = 0.5 + 0.25$), ...
  - type: steps
    title: Encoding a binary fraction that fits in the field
    id: l7-ieee754-encode-steps
    lead: |-
      This procedure covers non-zero numbers whose normalized form ...
    steps:
      - label: Set the sign bit $S$.
        body: Write $S = 0$ if positive, or $S = 1$ if negative.
  - type: example
    title: Representing -0.75 in single and double precision
    id: l7-ex-neg-075
    given: |-
      Decimal value $x = -0.75$ from [Slide 23](#slide:L7-23), ...
    find: The IEEE 754 single-precision and double-precision bit patterns ...
    method: Follow the five encoding steps in order: ...
    steps:
      - label: Compute `Exponent`.
        branches:
          - |-
            Single: $\text{Exponent} = -1 + 127 = 126$. Subtracting $1$ from $127 = 0111\,1111_2$ gives $\mathbf{0111\,1110_2}$.
          - |-
            Double: $\text{Exponent} = -1 + 1023 = 1022$. ...
    check:
      lead: Expand `0xBF40 0000` back into ...
      points:
        - |-
          Single `Exponent`: $64 + 32 + 16 + 8 + 4 + 2 = 126$, so $e = 126 - 127 = -1$.
    answer: |-
      Single precision: **`1 01111110 1000...00`** (`0xBF40 0000`). ...
  - type: widget
    widget: ieee754
    presets: {preset: l7-23}
    note: Inspect the bit fields of `-0.75`, then enter `+1.5` and `-13.625` ...
```

This is the real section "Encoding a Decimal Number into IEEE 754" of `subjects/comparc-a/web-content/part3.md` (lines 584 to 674), converted by `encode.py` with no words changed. The full conversions are in `/tmp/propc/out/`.

### 1.3 What it would buy, on paper

- Every block kind, id and pairing is a schema fact: a question without a solution, a diagram without a note, an id without its prefix, a slide marker in the wrong place cannot be written at all, because there is no place to write them wrong.
- Worked solutions are forced into the spec's form (Given, Find, Method, steps, Check, Answer) by field names.
- The compiler reads data, not a grammar: the 1,436 line `parser.ts` would shrink to inline Markdown only.

## 2. The tests

### 2.1 Size and tokens on a real section with maths and numericals

Section: part3.md lines 584 to 674 (91 lines, 9,464 characters, 59 backslashes, two worked encodings, one steps card, one example, one widget, one pitfall, one rounding walk-through). Token counts use a BPE-style pre-split proxy (no tokenizer is installed and none was installed), so read the ratios, not the absolute numbers.

| Form | Characters | Added | Tokens (proxy) | Added | JSON escapes |
| :- | -: | -: | -: | -: | -: |
| Markdown, today | 9,464 | | 3,061 | | |
| C1 shallow YAML (types for directives, Markdown leaves) | 9,962 | 5.3% | 3,158 | 3.2% | |
| C1 shallow JSON | 9,912 | 4.7% | 3,212 | 4.9% | 128 |
| C2 deep YAML (steps, example parts, bullets as fields) | 10,728 | 13.4% | 3,347 | 9.3% | |
| C2 deep JSON | 11,013 | 16.4% | 3,481 | 13.7% | 95 |

The YAML emitter used a block literal for any string with `$`, a backtick or a backslash, so the YAML rows are an upper bound for a careful writer. Size is not the argument against structure: 3 to 14 percent is less than one explanatory paragraph per section.

What the numbers hide is where the text goes. Across all ten comparc-a parts (717,088 characters), **40 percent of the text is free prose outside any directive**, solutions are 25 percent, figure notes 7.6, examples 6.0, questions 5.6, terms 5.2, recaps 2.9. Deep typing reaches the 6 percent in examples and the 1.9 percent in steps cards; the 40 percent of running prose, and the inside of every solution, stay Markdown leaves in any design. In this very section the +0.1 rounding walk-through (a numbered list with nested bullets, then a Check paragraph, then edge cases) has no directive around it, so even C2 stores it as one `md:` leaf. A structured-first design is Markdown with a typed wrapper; the wrapper is the part that can be typed.

### 2.2 JSON and LaTeX: silent corruption

In JSON every backslash in a leaf must be doubled. A forgotten doubling is not always a parse error:

```text
$ node -e 'const s=JSON.parse("{\"m\":\"$3 \\times 4$\"}").m; console.log(JSON.stringify(s), /[\t\f\b\r]/.test(s))'
"$3 \times 4$" true
```

The parsed string is `$3 <TAB>imes 4$`: valid JSON, and KaTeX renders it as "3 imes 4" without an error, so today's KaTeX check would not catch it either. Of the 3,633 LaTeX commands in comparc-a, 2,708 (75 percent) start with one of these letters: `\text` 1,701, `\times` 769, `\texttt` 85, `\frac` 69, `\to` 56, `\neq` 16, `\right`, `\bar`, `\begin`, `\ne`, `\rceil`. A validator can flag control characters inside leaves, so it is recoverable, but it is a whole error class Markdown does not have. JSON is out for prose leaves.

### 2.3 YAML: no parser, and indentation is meaning

- The template's dependencies are `katex`, `react`, `react-dom`, `vite`, `@vitejs/plugin-react` and `vite-plugin-singlefile`. There is no YAML parser in `node_modules` and none in the system Python. YAML needs either an install (needs the user's permission, and becomes a dependency of every project) or a hand-written strict subset parser (block maps, block lists, `|-` literals, quoted and plain strings: about 300 lines, plus its own tests and its own bugs).
- Every leaf line carries 6 to 10 spaces of indentation. A Markdown list nested inside a leaf needs indentation relative to that. A line that drifts left ends the block literal early: the rest of the paragraph becomes a parse error in the best case and a new key or list item in the worst. Edits by string replacement (the writers' Edit tool) have to reproduce that indentation exactly.
- Plain scalars carry YAML's traps (`: ` and ` #` inside text, `no` and `on` as booleans, `08` as a number). A schema that types every scalar as a string removes the boolean trap, not the other two.

### 2.4 How reliably LLMs emit large YAML or JSON

- Short structured output (an outline, a list of slots, a terms list) is reliable: the structure is shallow, the strings are short, and the file is mostly written by a script anyway.
- Long documents with long string leaves are where models slip: escapes in JSON, indentation in YAML, and an unclosed bracket when the writer stops at an output limit (the comparc-a writers did stop mid-part on quota, `AGENTS.md` lines 71 and 73: a half-written Markdown part is still a readable file; a half-written JSON part is not). Tam et al. 2024 ("Let Me Speak Freely?", arXiv 2408.02442) report lower reasoning scores when models must answer inside a JSON or YAML format than in free text; worked numericals are reasoning written down.
- The writers here use file tools, not constrained decoding, so no grammar guarantees validity while they type.

### 2.5 Error recovery

| Event | Strict Markdown (today) | C-pure (YAML or JSON tree) |
| :- | :- | :- |
| One syntax slip | The forgiving parser keeps going; the checker names `file:line` and the rule | The document does not parse; nothing after the error is checked. V8 does give a place (`Bad control character in string literal in JSON at position 21 (line 3 column 9)`), but the cause is often lines earlier (an unclosed quote) |
| Writer stops mid-file | A readable, buildable partial part | An invalid file until someone closes every bracket |
| A slip that still parses | A forgotten `:::` closer swallows blocks up to the next opener (CONTENT_FORMAT 7.1) | An undoubled backslash (2.2) or a drifted indent silently changes text |
| Fix by Edit | Match one line of plain text | Match text with escapes or exact indentation |

Recovery favours Markdown for prose. It favours data for structure: an outline is small, generated, and a missing field is a precise schema error.

### 2.6 Effect on the writer

The writer's own checks (spec section 12's eight steps) mean rereading the part as a student would. A Markdown part reads like the page; a tree of `blocks:` and `branches:` does not. Splitting an example into `given:`, `find:`, `steps:` fields also takes away the writer's chance to write one connective sentence across a boundary, which the explanation spec values.

## 3. Scorecard: C-pure against a strict Markdown design

| Criterion | Strict Markdown | C-pure | Why |
| :- | :- | :- | :- |
| Structural errors (ids, markers, pairing, terms table) | loses | **wins** | The schema leaves no place to write them wrong |
| Coverage known early (slides, topics, sheets) | loses | **wins** | Needs a typed plan before prose; Markdown discovers gaps at the final check |
| Side files kept in step | loses | **wins** | `topics.json`, `practice.json` derive from data |
| Graph specs, widget presets, terms | loses | **wins** | They are data already |
| Long prose, maths, numericals | **wins** | loses | 2.2, 2.3, 2.6 |
| Partial files and recovery | **wins** | loses | 2.5 |
| Toolchain | **wins** | loses | YAML needs a parser; JSON corrupts LaTeX |
| Explanation quality (the recorded failure) | tie | tie | No format writes a good explanation |
| Migration of 717 KB of notes | **wins** | loses | Every leaf re-indented or re-escaped |

So structure wins exactly on decisions and loses exactly on prose. The hybrid puts each where it wins.

## 4. The hybrid I would choose: typed skeleton, Markdown flesh

### 4.1 Stages and their files

| Stage | Who | Writes | Validator (gate) |
| :- | :- | :- | :- |
| 1 plan | orchestrator | `course-plan.json` (as today) | `intake.ts plan` (as today) |
| 2 outline | the writer of the part, from a generated stub | `outline/partN.json` | `pnpm notes outline partN`: schema, ids and prefix (P1, P2), slide map complete (S3), topics claimed (CP1), sheet problems assigned (CP3), pins legal by order (FP2, FP4), figure slots each with `from` and `purpose`, graph slots with `why` |
| 3 scaffold | script | `web-content/partN.md` and `tex/parts/partN.tex` skeletons | none needed: deterministic; `--check` proves an existing file still matches |
| 4 write | the writer | prose in the slots | `pnpm notes check partN --stage write`: no open slot in the prose, skeleton lock, `explain-checks.ts --claims` |
| 5 figures | the writer (TikZ) | diagram bodies in the skeleton's `diagram` environments | `build-part.sh`, `extract_diagrams.py`, captions equal (now generated into both files from one field, fixing CONTENT_FORMAT 19.9 "nothing compares them") |
| 6 questions | the writer | question and solution slots | same command with `--stage questions`: no open question slot, solution labels in order (worked, conceptual, lettered forms of spec section 5) |
| 7 build | orchestrator | the page | `pnpm notes build` = all of the above for every part, `check-content.ts --strict --slides`, `publish.ts --dry-run` |

Each gate writes `.stage/partN.json` (stage, input hashes, tool version). A stage refuses a stale stamp, so "the next stage starts only when the last one passed" is enforced by the tool, not remembered by the agent. Stages 4 to 6 are one file and may be done in one sitting; the stamps only say which gates passed.

This is the workflow the user asked for: fixed files in a fixed order, one command per gate, and no reviewer agent anywhere.

### 4.2 The outline (JSON: native parser, small, mostly generated, no prose)

```json
{
  "part": "part3", "prefix": "l7-", "lecture": "L7",
  "chapters": [{
    "id": "l7-arithmetic-for-computers", "title": "Arithmetic for Computers", "slides": "L7-1",
    "sections": [{
      "id": "l7-ieee754-representation", "title": "IEEE 754 Floating-Point Representation", "slides": "L7-18",
      "topics": ["t14"],
      "subsections": [{
        "id": "l7-ieee754-encoding-example", "title": "Encoding a Decimal Number into IEEE 754", "slides": "L7-23",
        "slots": [
          { "write": "repeated doubling, hex nibbles, +1.5 worked inline" },
          { "widget": "ieee754", "presets": { "preset": "l7-23" } },
          { "question": "l7-q-encode-0625", "from": "T2.4", "form": "worked", "slides": "L7-23" }
        ]
      }]
    }]
  }],
  "figures": [{ "id": "l7-ieee754-format", "caption": "The sign, exponent and fraction fields of a single precision word.", "from": "L7-19", "purpose": "field widths and order", "layout": null }],
  "graphs": [],
  "pins": [{ "on": "l7-ieee754-range", "figure": "l7-ieee754-format" }],
  "skip": { "L7-51": "closing slide" },
  "terms": [{ "term": "hexadecimal", "aliases": ["hex"], "at": "l7-ieee754-encoding-example", "card": "Base 16: each digit stands for four bits, written 0 to 9 and A to F." }],
  "conflicts": []
}
```

(`l7-q-encode-0625`, `T2.4` and the term card are illustrative, not taken from the project.) An outline extracted from today's part3 by `skeleton.py` (ids, titles, slides, pins and block slots, without terms) is 8,237 characters for a 117,042 character part, 7 percent; part7 gives 3,872 for 53,001. That is smaller than the hand-written Markdown outline the orchestrator already produced for part9 (38,875 characters), and a validator can read it.

Boxes (`keyidea`, `formula`, `pitfall`, `example`, `steps`, `recap`) are not slots: they are writing choices made while writing, and stay in Markdown. The outline holds only what another file or rule depends on.

### 4.3 The generated Markdown skeleton

```md
### Encoding a Decimal Number into IEEE 754 {slides:L7-23} {#l7-ieee754-encoding-example}

{{write: repeated doubling, hex nibbles, +1.5 worked inline}}

:::widget ieee754 preset=l7-23
{{write: one line, what to try and what to watch}}
:::

{slides:L7-23}

:::question {{write: short title}} {#l7-q-encode-0625}
From Tutorial 2, Question 4. {{write: the question}}
:::

:::solution
**Given.** {{write}}

**Find.** {{write}}

**Method.** {{write}}

**Check.** {{write}}

**Answer.** {{write}}
:::
```

- The slot reuses the existing `{{...}}` syntax, so an unfilled slot is already an error in today's checker ("a malformed `{{...}}` is an error"); the new code only gives it a clearer message.
- Every line the writer did not type is a line the writer cannot get wrong: heading syntax, slide marker grammar, id placement and prefix, the question and solution pair, the diagram and explain pair, the solution's labels, the sheet provenance sentence (CP3), the Quick Revision heading, the terms block (now not in the file at all, see 4.4).
- On today's parts that is 10 percent of the characters and 21 to 24 percent of the lines (part3: 304 of 1,435 lines, 11,541 of 117,042 characters; part7: 168 of 705 lines, 6,116 of 53,001 characters).

### 4.4 Where typed data replaces Markdown

| Content | Today | Hybrid | Why |
| :- | :- | :- | :- |
| Terms | `:::terms` pipe table at the end of each part | `terms[]` in the outline | 5.2 percent of all text; four cells per row with `$...$` in cells, an exact header row, `;` separated aliases: all of it is data |
| Graphs (designed) | `:::graph` with a JSON fence in the part | the same fence; the outline holds the slot with `why` and `from` | The graph spec already chose JSON; G1 to G18 run on it as designed |
| Widget placements | `:::widget id key=value` | outline slot; the skeleton writes the opener | Preset tables are already checked data |
| Figure options | `layout=split` on the opener | outline `figures[].layout` | One place for QA to change it |
| Slide skips | `notes.json` `skip`, filled from writer reports | outline `skip`; `notes.json` `skip` generated | The writer who maps the slides records the skip; the orchestrator stops copying reports |
| Topics, sheet ledger, conflicts | `topics.json`, `practice.json`, `conflicts.json`, hand kept | generated from all outlines | Step 4 of today's procedure ("enter the topic to section map ...") disappears |
| Registry | `checks.registry`, hand kept | generated: every chapter id plus every id another outline links | |
| Slide titles, dark overrides | `notes.json` `titles`, `dark` | unchanged (orchestrator) | They are about decks, not parts |
| Prose, solutions, figure notes, recaps with cloze | Markdown | Markdown | 2.2 to 2.6 |

### 4.5 The skeleton lock and repair

- `pnpm notes scaffold partN --check` re-derives the skeleton from the outline and compares it, line kind by line kind, with the part: every outline line must appear, in order, unchanged. Writer additions between them are free (paragraphs, boxes, lists, lone slide markers before headingless blocks).
- A writer may add a `###` heading inside an outline section. `--check` reports it, and `pnpm notes outline partN --pull` adds it to the outline (with the slide marker and id the writer gave it, after the usual grammar checks). Nothing else flows from Markdown back to the outline, so the outline stays the single source for every decision.
- `--restore` puts back structural lines the writer damaged or deleted (a mangled heading, a lost `:::solution` opener) without touching prose. This is the recovery path C-pure lacks: a broken structure is repaired by the tool from data, and the writer never hand-repairs grammar.

### 4.6 Every platform feature, in the hybrid

| Feature | Lives in | Notes |
| :- | :- | :- |
| Chapters, sections, subsections, ids, prefixes | outline, generated into md | P1, P2 checked on the outline |
| Slide markers on headings | outline `slides`, generated | S1 grammar checked once, on data |
| Lone slide markers (headingless blocks) | outline slot `slides` for questions; writer-typed elsewhere | the writer-typed ones keep today's S1 check |
| Slide coverage and skips | outline `slides`, `skip` | S3 at stage 2, before prose |
| Instructor notes pages as keys, source links | outline keys (`N3-4`); links in prose | CP5 on the outline, CP6 on md |
| Section pins `{pin:id}` | outline `pins[]`, generated onto heading lines or lone lines | FP1 to FP4 on data; FP5 to FP8 still need the prose (word counts) |
| Boxes: keyidea, formula, pitfall, example, steps | md, writer's choice | unchanged |
| Questions and solutions, Practice keys | outline slot (id, `from`, `form`), skeleton pair | grades stay keyed by id; ids never renamed (outline makes renames visible as a diff) |
| Sheet ledger (CP3) and provenance sentence | outline `from`, generated sentence | |
| Diagrams, captions, figure notes, layout | outline `figures[]`; caption generated into md and TikZ; note in md | caption equality now true by construction |
| Graphs (designed, not built) | outline slot with `why`, `from`; JSON fence in md | as `ratings/graphs/SPEC.md`; "own" graphs still need its keep verdict |
| Widgets, `#try:` links | outline slot; links in prose | |
| Recaps and cloze, Quick Revision | skeleton writes the heading and `:::recap` openers per outline; md for content | |
| Terms and hover cards | outline `terms[]`; the compiler feeds them to the app in place of the parsed table | automatic terms unchanged |
| Topics, conflicts, registry, verified | generated (verified stays orchestrator-owned in config) | |
| Course split over pages, icon badge, page config | `notes.config.ts` | unchanged; no content |
| Ask AI | no content | it reads section titles and slide keys the page already has |
| Themes, slide colours, graph colours | no content | reader settings |
| Dark slides | `notes.json` `dark` and generated `dark.json` | unchanged |
| Errata and conflicts | outline `conflicts[]`; the `#slide:` links in prose | CP4 checks both |

### 4.7 Cost to the skill's token budget

- SKILL.md gets shorter, not longer: steps 3 and 4 lose the side-file bookkeeping, and gain one line per gate command.
- CONTENT_FORMAT.md (47 KB today) splits: the writer needs only the prose part (inline syntax, boxes, maths, tables, lists, slots, dashes); the heading, marker, id, pairing, terms and pin grammar moves to the generator and to an `OUTLINE_FORMAT.md` the outline stage reads (the schema plus one example, a few KB). A writer filling slots never reads the marker grammar.
- The outline schema ships as a TypeScript type in the template (`projects/outline.ts`), validated by hand-written checks like the rest of the template: no new dependency.

### 4.8 Migration

`pnpm notes outline partN --from-md` extracts the outline from an existing part (the 52 line `skeleton.py` prototype already gets ids, titles, slides, pins and block slots out of part3 and part7), `--pull` merges the terms table and the side files, and `scaffold --check` must then pass on the unchanged part. Existing parts keep their text byte for byte; only the terms table moves.

### 4.9 Risks and what I am unsure of

- The outline stage adds a gate before writing. For the writer it replaces reading a 39 KB Markdown outline with filling a smaller JSON one, but it is a real step; parts already written skip it through `--from-md`.
- Writers can still damage the skeleton in ways `--restore` cannot guess (a heading moved to another section). The lock reports it; the writer moves it back or edits the outline.
- The slot syntax must never appear in published text; the build refuses any `{{write` left over (today's checker already fails on it).
- None of this raises explanation quality. That stays the job of EXPLANATION_SPEC, the writer brief and the explanation checks, which this design leaves untouched and frees from structural noise.

## 5. Reproducing the numbers

```text
sed -n 584,674p subjects/comparc-a/web-content/part3.md > /tmp/propc/section.md
python3 -I /tmp/propc/tools/encode.py /tmp/propc/section.md /tmp/propc/out
python3 -I /tmp/propc/tools/skeleton.py subjects/comparc-a/web-content/part3.md /tmp/propc/out/part3.outline.json
```

The corpus counts (40 percent prose outside directives, 3,633 LaTeX commands of which 2,708 start with `t f b n r`, 3,904 backslashes) were made by short `python3 -I` loops over `subjects/comparc-a/web-content/part*.md`.
