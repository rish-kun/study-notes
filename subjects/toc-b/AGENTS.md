# AGENTS.md: Theory of Computation study notes

Made by the study-notes-site skill (`/Users/rishit/Coding/study-notes/skill/scripts/new-project.ts`). Keep this file current: any agent that changes a rule, a decision or a convention of this project updates it in the same task.

## Project facts

- Output: one self-contained offline page `TOC_Notes_B_CFL_PDA.html` written to `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/notes` by `web-app/scripts/publish.ts`. Page title "Theory of Computation Notes: Context-Free Languages and PDAs".
- Config: `notes.config.ts` (contract in `web-app/projects/types.ts`). Storage prefix `tocbnotes` (keys `tocbnotes:*`); keep it for every later edition of this page. Tmp folders `/tmp/tocbnotes-*` only.
- Content: `web-content/partN.md` (notes), `web-content/diagrams/` (SVG from TikZ), `web-content/slides/` (WebP from build-slides). Slide text: `src/<ID>.txt`.
- Binding writing standard: `/Users/rishit/Coding/study-notes/skill/references/EXPLANATION_SPEC.md`. Writer brief: `/Users/rishit/Coding/study-notes/subjects/toc-b/WRITING_BRIEF.md` (filled from `/Users/rishit/Coding/study-notes/skill/references/WRITER_BRIEF_TEMPLATE.md`).
- Course plan: `course-plan.json` (approved; source of the units, sources, topics and sheets below).

## Parts and the writer queue

3 writer(s) at a time. Parts go out in waves in reading order; a writer keeps its thread from one wave to the next, so it knows what its earlier parts taught. Each writer writes its whole part into `web-content/partN.md`, runs `explain-checks.ts --claims` to 0 errors and does the final pass of spec section 12 before it hands in.

| Lecture | Title | Slides | Render | Part | Id prefix | Chapter id | Writer | Wave |
|---|---|---|---|---|---|---|---|---|
| L12 | Context-Free Grammars | 22 | 1280x720 | `part9` | `l12-` | `#l12-context-free-grammars` | 2 | 4 |
| L14 | Grammars: Derivations, Parse Trees and Ambiguity | 11 | 1280x720 | `part10` | `l14-` | `#l14-grammars-derivations-parse-trees-and-amb` | 3 | 4 |
| L15 | Chomsky Normal Form of CFG | 45 | 1280x720 | `part11` | `l15-` | `#l15-chomsky-normal-form-of-cfg` | 1 | 5 |
| L16 | Decision Problems in CFG | 34 | 1280x720 | `part12` | `l16-` | `#l16-decision-problems-in-cfg` | 2 | 5 |
| L17 | Pushdown Automaton | 20 | 1280x720 | `part13` | `l17-` | `#l17-pushdown-automaton` | 3 | 5 |
| L18 | Equivalence of CFG and PDA: CFG to PDA | 19 | 1280x720 | `part14` | `l18-` | `#l18-equivalence-of-cfg-and-pda-cfg-to-pda` | 1 | 6 |
| L19 | Equivalence of CFG and PDA: PDA to CFG | 19 | 1280x720 | `part15` | `l19-` | `#l19-equivalence-of-cfg-and-pda-pda-to-cfg` | 2 | 6 |
| L20 | Closure Properties of CFLs | 13 | 1280x720 | `part16` | `l20-` | `#l20-closure-properties-of-cfls` | 3 | 6 |
| L21 | Determinism in Pushdown Automaton | 26 | 1280x720 | `part17` | `l21-` | `#l21-determinism-in-pushdown-automaton` | 1 | 7 |
| L22 | Non-Context-Free Languages | 25 | 1280x720 | `part18` | `l22-` | `#l22-non-context-free-languages` | 2 | 7 |
| L23 | Closure Properties of DCFLs, Determinism and Parsing | 32 | 1280x720 | `part19` | `l23-` | `#l23-closure-properties-of-dcfls-determinism` | 3 | 7 |

## Unit weights (share of lecture hours, of marks, of slides)

| Lecture | Hours | Marks | Slides |
|---|---|---|---|
| L12 |  |  | 4% |
| L14 |  |  | 2% |
| L15 |  |  | 8% |
| L16 |  |  | 6% |
| L17 |  |  | 4% |
| L18 |  |  | 3% |
| L19 |  |  | 3% |
| L20 |  |  | 2% |
| L21 |  |  | 5% |
| L22 |  |  | 4% |
| L23 |  |  | 6% |

## Decisions from the course plan

- 2026-12-12: Which exam? Whole course (Comprehensive, 15 Dec 2026)
- 2026-12-12: Order of the unnumbered decks From the handout's lecture schedule: Turing Machine, Turing Machine 2, Variants of Turing Machine, Decidability Turing Machine, Closure Properties and Unrestricted Grammar, Undecidability, Reductions, Rices Theorem, Computational Complexity Theory, Np Completeness 1
- 2026-12-12: Missing material User added the course handout; no sheets or past papers; work from the decks and the handout
- 2026-12-12: Output folder TOC/notes (published HTML only)
- 2026-12-12: Slides versus instructor notes No instructor notes in the folder; precedence set to slides
- 2026-12-12: Writers Opus subagents write (user allowed Opus and Sol subagents); Sol does browser QA
- 2026-12-12: Approve the plan? Approved
- 2026-12-12: Pages Three pages by handout module: toc-a regular languages, toc-b CFLs and PDAs, toc-c TMs, computability and complexity
- 2026-12-12: Writing order Page C first, then B, then A (exam on 15 Dec)
- 2026-12-12: Topics with no deck (t45, t46, t47) Short sections marked as not from the slides, written from the standard textbook treatment
- 2026-12-12: Practice questions Normal set; no sheets or past papers exist

## Browser QA

Browser QA runs in a Codex agent through the Helium extension (`cua`), role `general` or `test`, normal speed (never a fast tier). Model: GPT-6.1 Terra at medium or high effort, unless the user names another Codex model for the task (this user named GPT-6.2 Sol for these projects; ask if unsure). A Claude agent drives Helium (`mcp__helium-browser__*`) only with the user's explicit permission. Never T3 preview, shell Chrome, CDP, Playwright or Puppeteer.

## Who may change student-facing wording

All wording a student reads (notes prose, questions, solutions, figure captions and figure notes, term cards, widget descriptions and labels) belongs to the Opus writers (T3 `delegate_task`, provider claudeAgent, model claude-opus-5-5, effort high; user decision 2026-12-12, in place of the Gemini 4 Neon writers): 3 writer thread(s), each writing the part files the queue gives it, wave by wave. Engineers and the orchestrator never write or edit it, not even one sentence: a checker failure or a change the student asks for goes back, with the checker's lines or the student's words, to the writer thread of that part, which fixes the file in place in `web-content/`. Code, TikZ geometry and config are theirs. Widget packs are built by Opus engineers; browser QA runs in a Codex GPT-6.2 Sol agent.

## Course split and writing order

The course is one course over three pages (`course.id` toc in `notes.config.ts`): toc-a (parts 1 to 8), toc-b (parts 9 to 19), toc-c (parts 20 to 29). Pages are written C first, then B, then A (Comprehensive on 15 December 2026). Slide budgets were raised from the scaffold's 3.6 MB (toc-a 7 MB, toc-b 11 MB, toc-c 8 MB; maxHtmlMB 16, 22, 18) because the decks did not fit at q55.

## Rules

1. No em dashes and no en dashes anywhere (notes, LaTeX, UI copy, code comments, reports). No `--` or `---` in prose.
2. No installs of any kind without the user's explicit permission (npm, pnpm, npx downloads, brew, pip). `web-app/node_modules` is a symlink to the approved install (the study-notes repo's `pnpm install` in `skill/template/web-app`) or waits for the user's approval.
3. Every source point (slides) must be present and explained in the notes. Every diagram is followed by `:::explain`. Every question has a fully worked solution.
4. Verified numbers (`checks.verified`) never change once audited.
5. One self-contained offline HTML file; no network requests.
6. Every explicit id, diagram id and question id of a part starts with its prefix; every `#`, `##`, `###` heading has an id; slide keys are `<Lecture id>-<n>` (`L12-1`).
7. `tex/parts/partN.tex` holds diagrams only (same ids and captions as the md); no LaTeX notes or PDFs.
8. A part that still holds "Unwritten scaffold stub" is unwritten; publish refuses it (CP0).
9. Fixes and the student's changes are edits in place to `web-content/partN.md` and `tex/parts/partN.tex`; keep no other `part*.md` in `web-content/` (a stray part file is an error, P5).
10. Every working file (this project, plans, drafts, reports, slide renders, writer folders) lives under the study-notes repo or `/tmp/tocbnotes-*`, never in OneDrive or the course folder. The course folder is read only; the only file written to OneDrive is the published HTML in the output folder.
11. Course PDFs, slides and other raw course files are never committed (the repo's `.gitignore` drops `*.pdf`, `*.pptx`, `*.docx`); deck paths in `notes.config.ts` point at the user's local course folder.

## Commands (from the project folder)

```sh
node web-app/scripts/build-slides.ts                 # slide WebP + index.json (pdfinfo, pdftoppm, pdftotext, pdftohtml, cwebp)
node web-app/scripts/slide-text.ts <deck.pdf> [first [last]]   # cleaned text and unmapped glyphs of a deck's pages
python3 -I tex/extract_diagrams.py [partN]           # TikZ diagrams to web-content/diagrams/*.svg (per part, safe in parallel)
node web-app/scripts/explain-checks.ts web-content/partN.md --claims   # writing standard, no node_modules needed
node web-app/scripts/explain-checks.ts WRITING_BRIEF.md                # rule B1 (also on AGENTS.md)
node web-app/scripts/check-content.ts --strict --slides               # needs web-app/node_modules (KaTeX)
node web-app/scripts/slide-audit.ts                  # coverage audit into ratings/slides/AUDIT.md and ratings/coverage/TOPICS.md
node web-app/scripts/publish.ts --dry-run [--serve-copy /tmp/tocbnotes-qa]   # every check and a build, prints its sha256; the serve copy is for browser QA
node web-app/scripts/publish.ts --qa-facts           # storage keys, decks and figures for the browser checklist
node web-app/scripts/publish.ts --expect <QA sha256>  # writes TOC_Notes_B_CFL_PDA.html only when every check passes and the build is the QA build
```

## Site: after every publish

This page goes on the study-notes site (repo `/Users/rishit/Coding/study-notes`, GitHub Pages from `docs/`) as subject `toc-b`. Right after `publish.ts` prints `published ... sha256 <hex>`:

```sh
node "/Users/rishit/Coding/study-notes/skill/scripts/site.ts" add toc-b "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/notes/TOC_Notes_B_CFL_PDA.html" --title "Theory of Computation, Part 2" --subtitle "Lectures 12 to 23: context-free languages and pushdown automata" --expect <published sha256>
cd "/Users/rishit/Coding/study-notes" && git add docs "subjects/toc-b" && git commit -m "notes: toc-b <what changed>" && git push
```

`site.ts add` is the only way a page reaches `docs/`: it copies the page to `docs/toc-b/index.html`, updates its entry in `docs/subjects.json` (never a second entry) and rewrites the home page `docs/index.html`; commit the home page with the subject page. It refuses a storage prefix another subject uses (every subject shares one origin), a hash other than `--expect`, a page over 100 MB, and a page holding a local path. `node "/Users/rishit/Coding/study-notes/skill/scripts/site.ts" check` verifies the whole site.

Alternative (CI path): after browser QA passed locally, write its hash to `qa.sha256` in this folder, commit this project's sources (`web-content/` with slides and diagrams, `notes.config.ts`, `site.json`, `qa.sha256`; never PDFs) and push: the "Build site" workflow runs the same checks (`publish.ts --ci-out`), adds the page with the slug, title and subtitle of `site.json` and commits `docs/`. It needs no deck PDFs and no LaTeX.

## Orchestrator log

- 2026-12-12: WRITING_BRIEF.md assembled from the page C brief and an Opus auditor's draft of the deck-specific sections (every worked example recomputed twice; drafts in /tmp/toc-briefdraft). Brief section 2 assigns writers by availability and overrides the writer and wave columns of the queue table above (page C finished first).
- 2026-12-12: part9 (Writer 1) and part10 (Writer 3) landed: t14, t15, t16 mapped, registry l12 and l14 ids; brief section 7 L14-9 row corrected; widget packs pda, cyk, cnf landed and brief section 9 updated.
- 2026-12-12: part12 landed (Writer 1): t19, t20 mapped, registry l16 ids. Writer 1 sent to part15.
- 2026-12-12: part13 landed (Writer 3): t21 mapped, registry l17 ids, conflict c1 (z0 initially, L17-10 against L17-13); part10 terms fixed. Part13 had 5 of about 8 questions: Writer 3 asked to add three before part16.
- 2026-12-12: part11 landed (Writer 2): t17, t18 mapped, registry l15 ids; L15-45 stage 4 removes S (the cnf-steps widget already does). Writer 2 sent to part14.
- 2026-12-12: part15 landed (Writer 1): t23 mapped, registry l19 ids. Writer 1 sent to part18.
- 2026-12-12: part14 landed (Writer 2): t22 mapped, registry l18-cfg-to-pda. Writer 2 next: part17.
- 2026-12-12: part16 landed (Writer 3): t24 mapped, registry l20 ids; part13 follow-ups done (CP4 links, 8 questions). Writer 3 next: part19.
- 2026-12-12: part18 landed (Writer 1): t26 mapped, registry l22 ids, L22-2 skipped. Page C QA content fixes done (TeX spaces, part20 heading plain text, aabbb move 13).
- 2026-12-12: part17 landed (Writer 2): t25 mapped, registry l21 ids. Writer 2 sent to page A part3.
- 2026-12-12: part19 landed (Writer 3): t27, t28 mapped, registry l23 ids, conflict c2 (acceptance convention L17-19 against L23-20; CP4 links sent back), brief section 7 L23-17 row corrected. Page B complete: 54 figures, 84 questions, 265 of 266 slides mapped (L22-2 skipped), 15 of 15 topics; explain-checks 0 errors on every part. TOPICS.md flags t20 thin (heuristic; CYK is taught in four sections). Release build after c2 links and the skill fixes.
- 2026-12-12: page B at 0 errors after the part19 CP4 fix. Release candidate sha256 46c3870da6422b206d22a1b85491637fe31caf92990ee812ae61cd4610400214 served at 127.0.0.1:8713 from /tmp/tocbnotes-qa; browser QA (Sol) queued after page C round 2.
- 2026-12-12: web-app copy kept at c36449b (5 files restored after the label fix was copied in by mistake) so the QA build 46c3870d stays reproducible; copy the label fix after publishing. The dark slide timing self-test fails intermittently under heavy load: retry publish.
- 2026-12-12: published (publish now, fix later, as for page C): TOC/notes/TOC_Notes_B_CFL_PDA.html sha256 46c3870da6422b206d22a1b85491637fe31caf92990ee812ae61cd4610400214; site.ts add toc-b. QA: 7 of 9 priority checks and 22 checklist items passed; open: #try link in a fresh tab ignores the preset (app), TeX in aria labels and check 42 wording (both fixed in skill 661830d, go into edition 2).
- 2026-12-12: edition 2 prep: skill fixes 661830d (labels) and the #try: on load fix copied into web-app.
- 2026-12-12: published edition 2: sha256 0e306a2b6d0587ecce24ffc667f7766bb16df662aac1efd591cb62b2d61e7ff0 (accessible labels, check 42, #try: on load; final QA 11 passed, 2 failed: a typed #try: URL lands on the first instance of the widget even when another instance holds that preset; unreachable from the notes' own links). Edition 1 backed up to /tmp/toc-backup.
- 2026-12-12: web-app synced with the template's #try: instance-choice fix (next edition).
- 2026-12-12: review fixes by a Sol writer (Astra review 2): part18 legal pumping splits (|vxy| and |vy| shown), d = max(2, longest right side) as one sufficient bound (erratum to L22-6, L22-18), exponent renamed r, tree path fixed; part15 the first real choice traced both ways and a standalone solution; part13 empty-stack acceptance defined before the build. Brief rows 192 and 221 corrected.
- 2026-12-12: published edition with the Astra review fixes and automatic section pins (template synced); site updated, TOC one card.

- 2026-12-12: the user added the tutorial sheets and practice question banks in `TOC/tut-qns` and asked for them in the notes. Every problem is a question with a full solution in the chapter it practises (user: "Every problem"). The four Word files were exported to PDF beside them with Microsoft Word at the user's request ("export them to pdf yourself"). `Regular Languages Question Bank-2 (1)` is ignored: it repeats the bigger bank. The plan (`subjects/toc-plan/course-plan.json`) lists the sheets per unit; the project was synced (`new-project.ts --sync`), the sheet texts and page images are in `src/` and `src/sheets/`, and WRITING_BRIEF.md section 8 lists the problems. Writers: GPT-6.2 Sol (the user's choice for this course).
- 2026-12-12: sheets edition published: 94 sheet questions (T5 to T10, CP, RQ A13 and A20) by GPT-6.2 Sol; check-content --strict 0 errors; TOC/notes/TOC_Notes_B_CFL_PDA.html sha256 4fa567cfe65cec06998635e61b03cdaaffbdabaefb866474b1ace0ec5610bf49; site.ts add toc-b. Sheet errata in the solutions: T10 1d is context-free (grammar given), CP 11 states only the prefix condition, T9 1c has no final states, T8 4c read at both moments. No browser QA (user: no need to test).
