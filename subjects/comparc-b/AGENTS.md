# AGENTS.md: Computer Architecture study notes

Made by the study-notes-site skill (`/Users/rishit/Coding/study-notes/skill/scripts/new-project.ts`). Keep this file current: any agent that changes a rule, a decision or a convention of this project updates it in the same task.

## Project facts

- Output: one self-contained offline page `CompArch_Notes_L21_L43.html` written to `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/notes` by `web-app/scripts/publish.ts`. Page title "Computer Architecture Notes: Lectures 21 to 43".
- Config: `notes.config.ts` (contract in `web-app/projects/types.ts`). Storage prefix `comparcbnotes` (keys `comparcbnotes:*`); keep it for every later edition of this page. Tmp folders `/tmp/comparcbnotes-*` only.
- Content: `web-content/partN.md` (notes), `web-content/diagrams/` (SVG from TikZ), `web-content/slides/` (WebP from build-slides). Slide text: `src/<ID>.txt`.
- Binding writing standard: `/Users/rishit/Coding/study-notes/skill/references/EXPLANATION_SPEC.md`. Writer brief: `/Users/rishit/Coding/study-notes/subjects/comparc-b/WRITING_BRIEF.md` (filled from `/Users/rishit/Coding/study-notes/skill/references/WRITER_BRIEF_TEMPLATE.md`).
- Course plan: `course-plan.json` (approved; source of the units, sources, topics and sheets below).

## Parts and the writer queue

3 writer(s) at a time. Parts go out in waves in reading order; a writer keeps its thread from one wave to the next, so it knows what its earlier parts taught. The pilot section is per writer, in its first part.

| Lecture | Title | Slides | Render | Part | Id prefix | Chapter id | Writer | Wave |
|---|---|---|---|---|---|---|---|---|
| L21 | Pipelined Hazards | 1 to 34 of 49 | 1280x720 | `part11` | `l21a-` | `#l21a-pipelined-hazards` | 1 | 1 |
| L21 | Pipelined Hazards | 35 to 49 of 49 | 1280x720 | `part12` | `l21b-` | `#l21b-pipelined-hazards` | 2 | 1 |
| L25 | Branch Predictors | 43 | 1280x720 | `part13` | `l25-` | `#l25-branch-predictors` | 3 | 1 |
| L30 | Memory Hierarchy | 1 to 34 of 69 | 1280x720 | `part14` | `l30a-` | `#l30a-memory-hierarchy` | 1 | 2 |
| L30 | Memory Hierarchy | 35 to 69 of 69 | 1280x720 | `part15` | `l30b-` | `#l30b-memory-hierarchy` | 2 | 2 |
| L37 | Instruction Level Parallelism I | 1 to 24 of 88 | 1280x720 | `part16` | `l37a-` | `#l37a-instruction-level-parallelism-i` | 3 | 2 |
| L37 | Instruction Level Parallelism I | 25 to 59 of 88 | 1280x720 | `part17` | `l37b-` | `#l37b-instruction-level-parallelism-i` | 1 | 3 |
| L37 | Instruction Level Parallelism I | 60 to 88 of 88 | 1280x720 | `part18` | `l37c-` | `#l37c-instruction-level-parallelism-i` | 2 | 3 |
| L42 | Instruction Level Parallelism II | 27 | 1280x720 | `part19` | `l42-` | `#l42-instruction-level-parallelism-ii` | 3 | 3 |

## Unit weights (share of lecture hours, of marks, of slides)

| Lecture | Hours | Marks | Slides |
|---|---|---|---|
| L21 |  |  | 8% |
| L25 |  |  | 7% |
| L30 |  |  | 11% |
| L37 |  |  | 14% |
| L42 |  |  | 4% |

## Decisions from the course plan

- 2026-12-06: Which exam? Whole course
- 2026-12-06: Lec Instruction Level Parallelism-II.pdf (CS G524 title slide)? Course LMS lists it as Lec 42-43, Module 6, after ILP-I: unit L42, placed last
- 2026-12-06: Booklets in lab-exam-prep? Ignore
- 2026-12-06: No handout? Work from the decks in lecture order; topics derived from agendas and slide titles
- 2026-12-06: Lecture numbers Unit ids and labels follow the local file names; LMS numbering (from the course page screenshot) is recorded beside units L14 onward
- 2026-12-06: Approve the plan? Approved
- 2026-12-06: Pages Two pages, split at Lec 20: comparc-a (L1 to L18 decks) and comparc-b (L21 to L42 decks)
- 2026-12-06: Labs? Leave labs out
- 2026-12-06: Output folder Comparc/notes beside lectures/ (published HTML only)
- 2026-12-06: Slides versus instructor notes No instructor notes in the folder; precedence set to slides

## Orchestrator decisions

- 2026-12-06: `slideBudgetMB` raised from 5.4 to 9.0 and `maxHtmlMB` from 14 to 17 in `notes.config.ts`. The scaffold's 20 KB per slide budget failed even at q55 (these decks need about 25 to 33 KB a slide); the template forbids lowering the render width, so the budget was set to what build-slides reaches at q68 and near lossless 60. Built file 13.00 MB with no content, under the 25 MB limit.
- 2026-12-06: `web-content/slides/notes.json` skips the closing "Thank You" slide of every deck and the semester title slides L1-2, L4-2, L7-2, L10-2; slide 1 of each deck is mapped by the chapter heading, not skipped.
- 2026-12-06: page A (comparc-a) is written first with writers 1 to 3 (waves 1 to 4); page B (comparc-b) follows with the same three writer threads, so the at most three writers at a time rule holds and the pipelining writer carries on into hazards.
- 2026-12-06: widgets from the Fable proposal `/tmp/comparc-widgets/PROPOSAL.md` (16 widgets; page A packs `widgets/perf-isa` and `widgets/datapath`, built by Opus; `weighted-cpi`, `pipeline-diagram` and `datapath-timing` are shared with page B by copying the pack). Every student-visible widget string lives in the pack's `strings.ts` as a draft; the writer of the part that places the widget rewrites it.
- 2026-12-06: L13-29 erratum (verified twice by the orchestrator): with the slide's own mix the variable clock average is 8.10 ns and the ratio 20 / 8.1 = 2.47, not 7.0 ns and 2.9. Treated as an erratum corrected in place (not a source conflict); `datapath-timing` shows the corrected values.
- 2026-12-06: page B warnings for its brief: the tournament predictor tables on L25-26 to L25-36 change in ways no update rule explains (no widget, warn the part 13 writer); the second load in the Tomasulo loop example (L37-60 to L37-81) completes in cycle 10 instead of 7 with no stated reason; the L42 reorder buffer slides give no cycle numbers.
- 2026-12-06: user decision: no judge rounds for now ("remove the rounds of multiple reviews for now and just get the notes done"). Parts are written wave by wave and gated only by the mechanical checks (`check-content.ts --strict --slides` with 0 errors in the part, `explain-checks.ts --claims` with 0 errors, dash scans, diagram build and extraction). The orchestrator starts the next wave as soon as a writer reports. The release uses `publish.ts --allow-unjudged`, which the skill allows only on the user's decision; this is that decision. Judging can be run later on any part without changing the content files.

## Browser QA

Browser QA runs in a Codex agent through the Helium extension (`cua`), role `general` or `test`, normal speed (never a fast tier). Model: GPT-6.1 Terra at medium or high effort, unless the user names another Codex model for the task (this user named GPT-6.2 Sol for these projects; ask if unsure). A Claude agent drives Helium (`mcp__helium-browser__*`) only with the user's explicit permission. Never T3 preview, shell Chrome, CDP, Playwright or Puppeteer.

## Who may change student-facing wording

All wording a student reads (notes prose, questions, solutions, figure captions and figure notes, term cards, widget descriptions and labels) belongs to the Gemini 4 Neon writers (T3 provider antigravity, model gemini-4-neon): 3 writer thread(s), each writing the part files the queue below gives it, wave by wave. Engineers and the orchestrator never write or edit it, not even one sentence after a judge's cap: they send the change, with the judge's words, back to the writer of that part, and a fresh judge verifies the repair. Code, TikZ geometry and config are theirs.

## Rules

1. No em dashes and no en dashes anywhere (notes, LaTeX, UI copy, code comments, reports). No `--` or `---` in prose.
2. No installs of any kind without the user's explicit permission (npm, pnpm, npx downloads, brew, pip). `web-app/node_modules` is a symlink to the approved install (the study-notes repo's `pnpm install` in `skill/template/web-app`) or waits for the user's approval.
3. Every source point (slides) must be present and explained in the notes. Every diagram is followed by `:::explain`. Every question has a fully worked solution.
4. Verified numbers (`checks.verified`) never change once audited.
5. One self-contained offline HTML file; no network requests.
6. Every explicit id, diagram id and question id of a part starts with its prefix; every `#`, `##`, `###` heading has an id; slide keys are `<Lecture id>-<n>` (`L21-1`).
7. `tex/parts/partN.tex` holds diagrams only (same ids and captions as the md); no LaTeX notes or PDFs.
8. A part that still holds "Unwritten scaffold stub" is unwritten; publish refuses it (CP0).
9. Revisions are written to `drafts/<part>-r<N>.md`, never into `web-content/` (a stray part file is an error, P5); the judged version is put in place with `promote.ts accept`.
10. Course PDFs, slides and other raw course files are never committed (the repo's `.gitignore` drops `*.pdf`, `*.pptx`, `*.docx`); deck paths in `notes.config.ts` point at the user's local course folder.

## Commands (from the project folder)

```sh
node web-app/scripts/build-slides.ts                 # slide WebP + index.json (pdfinfo, pdftoppm, pdftotext, pdftohtml, cwebp)
node web-app/scripts/slide-text.ts <deck.pdf> [first [last]]   # cleaned text and unmapped glyphs of a deck's pages
python3 -I tex/extract_diagrams.py [partN]           # TikZ diagrams to web-content/diagrams/*.svg (per part, safe in parallel)
node web-app/scripts/explain-checks.ts web-content/partN.md --claims   # writing standard, no node_modules needed
node web-app/scripts/explain-checks.ts WRITING_BRIEF.md                # rule B1 (also on AGENTS.md)
node web-app/scripts/check-content.ts --strict --slides               # needs web-app/node_modules (KaTeX)
node web-app/scripts/slide-audit.ts                  # coverage audit into ratings/slides/AUDIT.md and ratings/coverage/TOPICS.md
node web-app/scripts/promote.ts snapshot <part> --md drafts/<part>-r<N>.md --tex drafts/<part>-r<N>.tex --out ratings/candidates/<part>-r<N>-<label>   # freeze a candidate (--tex live if the drawings did not change)
node web-app/scripts/promote.ts judge <part> --a <packet> [--b <packet>] --out /tmp/comparcbnotes-judge/<part>-r<N>   # the judge's folder, built from course-plan.json
node web-app/scripts/promote.ts accept <packet> --expect <manifest sha256>   # put the judged files in place
node web-app/scripts/publish.ts --dry-run [--serve-copy /tmp/comparcbnotes-qa]   # every check and a build, prints its sha256; the serve copy is for browser QA
node web-app/scripts/publish.ts --qa-facts           # storage keys, decks and figures for the browser checklist
node web-app/scripts/publish.ts --expect <QA sha256>  # writes CompArch_Notes_L21_L43.html only when the build is the QA build and every part is its accepted packet
```

## Site: after every publish

This page goes on the study-notes site (repo `/Users/rishit/Coding/study-notes`, GitHub Pages from `docs/`) as subject `comparc-b`. Right after `publish.ts` prints `published ... sha256 <hex>`:

```sh
node "/Users/rishit/Coding/study-notes/skill/scripts/site.ts" add comparc-b "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/notes/CompArch_Notes_L21_L43.html" --title "Computer Architecture" --subtitle "Lectures 21, 25, 30, 37 and 42" --expect <published sha256>
cd "/Users/rishit/Coding/study-notes" && git add docs "subjects/comparc-b" && git commit -m "notes: comparc-b <what changed>" && git push
```

`site.ts add` is the only way a page reaches `docs/`: it copies the page to `docs/comparc-b/index.html`, updates its entry in `docs/subjects.json` (never a second entry) and rewrites the home page `docs/index.html`; commit the home page with the subject page. It refuses a storage prefix another subject uses (every subject shares one origin), a hash other than `--expect`, a page over 100 MB, and a page holding a local path. `node "/Users/rishit/Coding/study-notes/skill/scripts/site.ts" check` verifies the whole site.

Alternative (CI path): after browser QA passed locally, write its hash to `qa.sha256` in this folder, commit this project's sources (`web-content/` with slides and diagrams, `ratings/` with `promotions.jsonl` and the accepted packets, `notes.config.ts`, `site.json`, `qa.sha256`; never PDFs) and push: the "Build site" workflow runs the same gates (`publish.ts --ci-out`), adds the page with the slug, title and subtitle of `site.json` and commits `docs/`. It needs no deck PDFs and no LaTeX.
