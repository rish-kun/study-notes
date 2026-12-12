# AGENTS.md: Theory of Computation study notes

Made by the study-notes-site skill (`/Users/rishit/Coding/study-notes/skill/scripts/new-project.ts`). Keep this file current: any agent that changes a rule, a decision or a convention of this project updates it in the same task.

## Project facts

- Output: one self-contained offline page `TOC_Notes_A_Regular_Languages.html` written to `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/notes` by `web-app/scripts/publish.ts`. Page title "Theory of Computation Notes: Regular Languages".
- Config: `notes.config.ts` (contract in `web-app/projects/types.ts`). Storage prefix `tocanotes` (keys `tocanotes:*`); keep it for every later edition of this page. Tmp folders `/tmp/tocanotes-*` only.
- Content: `web-content/partN.md` (notes), `web-content/diagrams/` (SVG from TikZ), `web-content/slides/` (WebP from build-slides). Slide text: `src/<ID>.txt`.
- Binding writing standard: `/Users/rishit/Coding/study-notes/skill/references/EXPLANATION_SPEC.md`. Writer brief: `/Users/rishit/Coding/study-notes/subjects/toc-a/WRITING_BRIEF.md` (filled from `/Users/rishit/Coding/study-notes/skill/references/WRITER_BRIEF_TEMPLATE.md`).
- Course plan: `course-plan.json` (approved; source of the units, sources, topics and sheets below).

## Parts and the writer queue

3 writer(s) at a time. Parts go out in waves in reading order; a writer keeps its thread from one wave to the next, so it knows what its earlier parts taught. Each writer writes its whole part into `web-content/partN.md`, runs `explain-checks.ts --claims` to 0 errors and does the final pass of spec section 12 before it hands in.

| Lecture | Title | Slides | Render | Part | Id prefix | Chapter id | Writer | Wave |
|---|---|---|---|---|---|---|---|---|
| L1 | Computation and Finite Automata | 21 | 1280x720 | `part1` | `l1-` | `#l1-computation-and-finite-automata` | 1 | 8 |
| L4 | Non-Determinism in Finite Automata | 11 | 1280x720 | `part2` | `l4-` | `#l4-non-determinism-in-finite-automata` | 2 | 8 |
| L5 | Equivalence of NFA and DFA | 6 | 1280x720 | `part3` | `l5-` | `#l5-equivalence-of-nfa-and-dfa` | 3 | 8 |
| L6 | Regular Expressions | 9 | 1280x720 | `part4` | `l6-` | `#l6-regular-expressions` | 1 | 9 |
| L7 | Regular Expressions and their Equivalence with FA | 34 | 1280x720 | `part5` | `l7-` | `#l7-regular-expressions-and-their-equivalenc` | 2 | 9 |
| L9 | Closure under Regular Operations | 21 | 1280x720 | `part6` | `l9-` | `#l9-closure-under-regular-operations` | 3 | 9 |
| L10 | Minimization of DFA | 23 | 1280x720 | `part7` | `l10-` | `#l10-minimization-of-dfa` | 1 | 10 |
| L11 | Non-Regular Languages | 13 | 1280x720 | `part8` | `l11-` | `#l11-non-regular-languages` | 2 | 10 |

## Unit weights (share of lecture hours, of marks, of slides)

| Lecture | Hours | Marks | Slides |
|---|---|---|---|
| L1 |  |  | 4% |
| L4 |  |  | 2% |
| L5 |  |  | 1% |
| L6 |  |  | 2% |
| L7 |  |  | 6% |
| L9 |  |  | 4% |
| L10 |  |  | 4% |
| L11 |  |  | 2% |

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
6. Every explicit id, diagram id and question id of a part starts with its prefix; every `#`, `##`, `###` heading has an id; slide keys are `<Lecture id>-<n>` (`L1-1`).
7. `tex/parts/partN.tex` holds diagrams only (same ids and captions as the md); no LaTeX notes or PDFs.
8. A part that still holds "Unwritten scaffold stub" is unwritten; publish refuses it (CP0).
9. Fixes and the student's changes are edits in place to `web-content/partN.md` and `tex/parts/partN.tex`; keep no other `part*.md` in `web-content/` (a stray part file is an error, P5).
10. Every working file (this project, plans, drafts, reports, slide renders, writer folders) lives under the study-notes repo or `/tmp/tocanotes-*`, never in OneDrive or the course folder. The course folder is read only; the only file written to OneDrive is the published HTML in the output folder.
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
node web-app/scripts/publish.ts --dry-run [--serve-copy /tmp/tocanotes-qa]   # every check and a build, prints its sha256; the serve copy is for browser QA
node web-app/scripts/publish.ts --qa-facts           # storage keys, decks and figures for the browser checklist
node web-app/scripts/publish.ts --expect <QA sha256>  # writes TOC_Notes_A_Regular_Languages.html only when every check passes and the build is the QA build
```

## Site: after every publish

This page goes on the study-notes site (repo `/Users/rishit/Coding/study-notes`, GitHub Pages from `docs/`) as subject `toc-a`. Right after `publish.ts` prints `published ... sha256 <hex>`:

```sh
node "/Users/rishit/Coding/study-notes/skill/scripts/site.ts" add toc-a "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/notes/TOC_Notes_A_Regular_Languages.html" --title "Theory of Computation, Part 1" --subtitle "Lectures 1 to 11: finite automata and regular languages" --expect <published sha256>
cd "/Users/rishit/Coding/study-notes" && git add docs "subjects/toc-a" && git commit -m "notes: toc-a <what changed>" && git push
```

`site.ts add` is the only way a page reaches `docs/`: it copies the page to `docs/toc-a/index.html`, updates its entry in `docs/subjects.json` (never a second entry) and rewrites the home page `docs/index.html`; commit the home page with the subject page. It refuses a storage prefix another subject uses (every subject shares one origin), a hash other than `--expect`, a page over 100 MB, and a page holding a local path. `node "/Users/rishit/Coding/study-notes/skill/scripts/site.ts" check` verifies the whole site.

Alternative (CI path): after browser QA passed locally, write its hash to `qa.sha256` in this folder, commit this project's sources (`web-content/` with slides and diagrams, `notes.config.ts`, `site.json`, `qa.sha256`; never PDFs) and push: the "Build site" workflow runs the same checks (`publish.ts --ci-out`), adds the page with the slug, title and subtitle of `site.json` and commits `docs/`. It needs no deck PDFs and no LaTeX.

## Orchestrator log

- 2026-12-12: WRITING_BRIEF.md assembled from the page C brief and an Opus auditor's draft of the deck-specific sections (every worked example recomputed twice; drafts in /tmp/toc-briefdraft). Brief section 2 assigns writers by availability and overrides the writer and wave columns of the queue table above (page C finished first).
- 2026-12-12: widget pack fa landed (fa-run, subset-step, dfa-min; subset-step step counts moves, accepted); brief section 9 updated.
- 2026-12-12: notes.json titles for the L7 GNFA picture slides; dark contact sheets read, the build's plan is right (no overrides). Writer 1 on part1, Writer 2 on part3; Writer 3 takes part2 after page B part19.
- 2026-12-12: part1 landed (Writer 1): t01, t02, t03, t45 mapped, registry l1 ids, L1-2 and L1-3 skipped. L1-16 q0 IS accepting (double circle, orchestrator checked at 130 dpi): brief section 7 corrected, fa-run preset l1-same-ends sent back to its engineer. Part18 (toc-b) now 9 questions.
- 2026-12-12: fa-run l1-same-ends now accepts q0 (empty string), matching L1-16 and part1.
- 2026-12-12: part4 landed (Writer 1): t07, t08 mapped, registry l6 ids. Writer 1 sent to part7.
- 2026-12-12: part3 landed (Writer 2): t05, t06 mapped, registry l5 ids. Writer 2 sent to part6.
- 2026-12-12: part2 landed (Writer 3): t04 mapped, registry l4-nfa-formal-definition, titles L4-3, L4-4, L4-9, L4-10. Writer 3 sent to part5.
- 2026-12-12: part7 landed (Writer 1): t12 mapped, registry l10 ids. Part8 reassigned from Writer 3 to Writer 1 (free first).
- 2026-12-12: part6 landed (Writer 2): t11 mapped, registry l9 ids. Writer 2's page A work is done.
- 2026-12-12: part8 landed (Writer 1): t13 mapped, registry l11 ids; L11-11 erratum placed with its own question. Writer 1 doing the part7 term and toc-c part20 table follow-ups.
- 2026-12-12: part7 terms row 'Closure properties' removed (Writer 1).
- 2026-12-12: part5 landed (Writer 3): t09, t10 mapped, registry l7 ids, L7 titles. Page A complete: check-content 0 errors (52 figures, 68 questions, 136 of 138 slides mapped, L1-2 and L1-3 skipped, 14 of 14 topics), explain-checks 0 errors on every part; TOPICS.md flags only t45 'no source' (agreed addition). Release build waits for the skill engineer's texToPlain fix (it changes this web-app copy).
- 2026-12-12: release candidate sha256 13969c5283018f90036125a8db1adc0eefd821b09fcb4d123c824de4247d1967 served at 127.0.0.1:8714 from /tmp/toc-qa3; QA (Sol) queued after page B.
- 2026-12-12: published: TOC/notes/TOC_Notes_A_Regular_Languages.html sha256 13969c5283018f90036125a8db1adc0eefd821b09fcb4d123c824de4247d1967 (QA 8 of 8 priority checks and 12 checklist items passed, 0 failed); site.ts add toc-a.
- 2026-12-12: web-app now carries the #try: on-load fix (candidate built and QA'd, not published: it adds only that path, which has the first-instance mismatch; the published edition stays). Republish after the instance-choice fix.
- 2026-12-12: web-app synced with the template's #try: instance-choice fix (next edition).
- 2026-12-12: the three TOC pages are one card on the home page (title "Theory of Computation", subtitle for the whole course on toc-a; toc-b and toc-c linked as its parts 2 and 3). site.ts add now links a course's later pages itself from the course config, and site.ts check fails on a part with a card of its own.
- 2026-12-12: review fixes by a Sol writer (Astra review 2): part7 minimization card prunes unreachable states first (practice now 2 states), part8 one-a counterexample proved both ways, part5 L7-15 six-stage NFA drawn, part1 string/language/empty string defined at first use, part5 GNFA told once, part3 and part8 slide repeats folded. Brief registry table: l1-div4 row added.
- 2026-12-12: published edition with the Astra review fixes and automatic section pins (template synced); site updated, TOC one card.

- 2026-12-12: the user added the tutorial sheets and practice question banks in `TOC/tut-qns` and asked for them in the notes. Every problem is a question with a full solution in the chapter it practises (user: "Every problem"). The four Word files were exported to PDF beside them with Microsoft Word at the user's request ("export them to pdf yourself"). `Regular Languages Question Bank-2 (1)` is ignored: it repeats the bigger bank. The plan (`subjects/toc-plan/course-plan.json`) lists the sheets per unit; the project was synced (`new-project.ts --sync`), the sheet texts and page images are in `src/` and `src/sheets/`, and WRITING_BRIEF.md section 8 lists the problems. Writers: GPT-6.2 Sol (the user's choice for this course).
- 2026-12-12: sheets edition published: 140 sheet questions (T1 to T4, PP, RQ) by two GPT-6.2 Sol writers (parts 1 to 3: 64; parts 4 to 8: 76); check-content --strict 0 errors; TOC/notes/TOC_Notes_A_Regular_Languages.html sha256 bcab5c61db0bee6ede47a6ff5d0cf04ae292b6c6ef86c62f55ae0ef29b6f1ff8; site.ts add toc-a. Sheet slips handled in the solutions: RQ A3 (alphabet a, b but counts 0s and 1s), A16 (incomplete modulus, read as k mod 3 = 0), B5 (R(M) undefined), B17, B19, C31 to C35 (incomplete DFAs completed with a sink), D14. No browser QA.
