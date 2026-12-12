# AGENTS.md: Theory of Computation study notes

Made by the study-notes-site skill (`/Users/rishit/Coding/study-notes/skill/scripts/new-project.ts`). Keep this file current: any agent that changes a rule, a decision or a convention of this project updates it in the same task.

## Project facts

- Output: one self-contained offline page `TOC_Notes_C_TM_Computability_Complexity.html` written to `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/notes` by `web-app/scripts/publish.ts`. Page title "Theory of Computation Notes: Turing Machines, Computability and Complexity".
- Config: `notes.config.ts` (contract in `web-app/projects/types.ts`). Storage prefix `toccnotes` (keys `toccnotes:*`); keep it for every later edition of this page. Tmp folders `/tmp/toccnotes-*` only.
- Content: `web-content/partN.md` (notes), `web-content/diagrams/` (SVG from TikZ), `web-content/slides/` (WebP from build-slides). Slide text: `src/<ID>.txt`.
- Binding writing standard: `/Users/rishit/Coding/study-notes/skill/references/EXPLANATION_SPEC.md`. Writer brief: `/Users/rishit/Coding/study-notes/subjects/toc-c/WRITING_BRIEF.md` (filled from `/Users/rishit/Coding/study-notes/skill/references/WRITER_BRIEF_TEMPLATE.md`).
- Course plan: `course-plan.json` (approved; source of the units, sources, topics and sheets below).

## Parts and the writer queue

3 writer(s) at a time. Parts go out in waves in reading order; a writer keeps its thread from one wave to the next, so it knows what its earlier parts taught. Each writer writes its whole part into `web-content/partN.md`, runs `explain-checks.ts --claims` to 0 errors and does the final pass of spec section 12 before it hands in.

| Lecture | Title | Slides | Render | Part | Id prefix | Chapter id | Writer | Wave |
|---|---|---|---|---|---|---|---|---|
| TM1 | Turing Machine: A Mathematical Model | 19 | 1280x720 | `part20` | `tm1-` | `#tm1-turing-machine-a-mathematical-model` | 1 | 1 |
| TM2 | Turing Machine: Configurations and Languages | 11 | 1280x720 | `part21` | `tm2-` | `#tm2-turing-machine-configurations-and-langua` | 2 | 1 |
| TM3 | Multi-tape, Stack, Queue and Non-Deterministic TMs | 32 | 1280x720 | `part22` | `tm3-` | `#tm3-multi-tape-stack-queue-and-non-determini` | 3 | 1 |
| DC1 | Decidability Properties of Regular and Context-Free Languages | 14 | 1280x720 | `part23` | `dc1-` | `#dc1-decidability-properties-of-regular-and-c` | 1 | 2 |
| DC2 | Closure of Decidable and Recognizable Languages; Unrestricted Grammars | 13 | 1280x720 | `part24` | `dc2-` | `#dc2-closure-of-decidable-and-recognizable-la` | 2 | 2 |
| UD1 | Undecidability and the Halting Problem | 15 | 1280x720 | `part25` | `ud1-` | `#ud1-undecidability-and-the-halting-problem` | 3 | 2 |
| UD2 | Reductions | 21 | 1280x720 | `part26` | `ud2-` | `#ud2-reductions` | 1 | 3 |
| UD3 | Property of Languages and Rice's Theorem | 9 | 1280x720 | `part27` | `ud3-` | `#ud3-property-of-languages-and-rices-theorem` | 2 | 3 |
| CX1 | Time and Space Complexity, P, NP and Co-NP | 18 | 1280x720 | `part28` | `cx1-` | `#cx1-time-and-space-complexity-p-np-and-co-np` | 3 | 3 |
| CX2 | NP-Completeness | 15 | 1280x720 | `part29` | `cx2-` | `#cx2-np-completeness` | 1 | 4 |

## Unit weights (share of lecture hours, of marks, of slides)

| Lecture | Hours | Marks | Slides |
|---|---|---|---|
| TM1 |  |  | 3% |
| TM2 |  |  | 2% |
| TM3 |  |  | 6% |
| DC1 |  |  | 3% |
| DC2 |  |  | 2% |
| UD1 |  |  | 3% |
| UD2 |  |  | 4% |
| UD3 |  |  | 2% |
| CX1 |  |  | 3% |
| CX2 |  |  | 3% |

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
6. Every explicit id, diagram id and question id of a part starts with its prefix; every `#`, `##`, `###` heading has an id; slide keys are `<Lecture id>-<n>` (`TM1-1`).
7. `tex/parts/partN.tex` holds diagrams only (same ids and captions as the md); no LaTeX notes or PDFs.
8. A part that still holds "Unwritten scaffold stub" is unwritten; publish refuses it (CP0).
9. Fixes and the student's changes are edits in place to `web-content/partN.md` and `tex/parts/partN.tex`; keep no other `part*.md` in `web-content/` (a stray part file is an error, P5).
10. Every working file (this project, plans, drafts, reports, slide renders, writer folders) lives under the study-notes repo or `/tmp/toccnotes-*`, never in OneDrive or the course folder. The course folder is read only; the only file written to OneDrive is the published HTML in the output folder.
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
node web-app/scripts/publish.ts --dry-run [--serve-copy /tmp/toccnotes-qa]   # every check and a build, prints its sha256; the serve copy is for browser QA
node web-app/scripts/publish.ts --qa-facts           # storage keys, decks and figures for the browser checklist
node web-app/scripts/publish.ts --expect <QA sha256>  # writes TOC_Notes_C_TM_Computability_Complexity.html only when every check passes and the build is the QA build
```

## Site: after every publish

This page goes on the study-notes site (repo `/Users/rishit/Coding/study-notes`, GitHub Pages from `docs/`) as subject `toc-c`. Right after `publish.ts` prints `published ... sha256 <hex>`:

```sh
node "/Users/rishit/Coding/study-notes/skill/scripts/site.ts" add toc-c "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/notes/TOC_Notes_C_TM_Computability_Complexity.html" --title "Theory of Computation, Part 3" --subtitle "Turing machines, decidability, undecidability, reductions, Rice's theorem, P, NP and NP-completeness" --expect <published sha256>
cd "/Users/rishit/Coding/study-notes" && git add docs "subjects/toc-c" && git commit -m "notes: toc-c <what changed>" && git push
```

`site.ts add` is the only way a page reaches `docs/`: it copies the page to `docs/toc-c/index.html`, updates its entry in `docs/subjects.json` (never a second entry) and rewrites the home page `docs/index.html`; commit the home page with the subject page. It refuses a storage prefix another subject uses (every subject shares one origin), a hash other than `--expect`, a page over 100 MB, and a page holding a local path. `node "/Users/rishit/Coding/study-notes/skill/scripts/site.ts" check` verifies the whole site.

Alternative (CI path): after browser QA passed locally, write its hash to `qa.sha256` in this folder, commit this project's sources (`web-content/` with slides and diagrams, `notes.config.ts`, `site.json`, `qa.sha256`; never PDFs) and push: the "Build site" workflow runs the same checks (`publish.ts --ci-out`), adds the page with the slug, title and subtitle of `site.json` and commits `docs/`. It needs no deck PDFs and no LaTeX.

## Orchestrator log

- 2026-12-12: WRITING_BRIEF.md filled for page C (widgets `tm-run` and `sat-clique` fixed in section 9; built by an Opus engineer into `widgets/tm` and `widgets/complexity`). notes.json titles added for the picture slides TM2-11, TM3-20, TM3-21, UD2-9, CX2-15. Dark slides: the contact sheets in `ratings/slides/dark/` were read; the build's plan is right for this page, so `notes.json` has no `dark` overrides.
- 2026-12-12: Wave 1 started: Writer 1 part20, Writer 2 part21, Writer 3 part22 (Opus writer threads). Wave 4 sends Writer 1 to part29 and Writers 2 and 3 to page B (part9, part10).
- 2026-12-12: widget packs tm and complexity landed (engineer report: no slide machine needed a change; two tape models, CX2-12 edge rule erratum); brief sections 7 and 9 updated and sent to the wave 1 writers.
- 2026-12-12: part21 landed (Writer 2): topics t30 mapped, registry tm2-configurations and the part20 fixed ids added, conflict c1 (tape model TM1-5 against TM2-3) entered; to take to the student before publishing.
- 2026-12-12: part20 landed (Writer 1): t29 mapped, notes.json titles TM1-8 to TM1-17. Writer 1 sent to part23.
- 2026-12-12: part22 landed (Writer 3): t31, t32, t46 mapped, registry tm3 ids, titles TM3-7 to TM3-32, conflict c2. t46 instruction set written from the writer's memory of Lewis and Papadimitriou 4.3 (no textbook in the folder); the section says it follows the textbook model. Writer 3 sent to part25. Wave 1 complete.
- 2026-12-12: part24 landed (Writer 2): t35, t36, t47 mapped, registry dc2 ids, conflict c3. DC2-12 grammar does not generate its printed language (brute force): erratum in the notes with a corrected grammar; to take to the student. Writer 2 sent to part27.
- 2026-12-12: part23 landed (Writer 1): t33, t34 mapped, registry dc1 ids, DC1-2 skipped (outline). DC1-6 erratum: the slide's H only recognizes A_TM (it loops when M loops), noted in the text; to tell the student. Writer 1 sent to part26.
- 2026-12-12: part27 landed (Writer 2): t40 mapped, registry ud3-rices-theorem; part24 CP4 fixed. Queue changed: Writer 2 takes part28 then part29 (complexity); Writers 1 and 3 go to page B after part26 and part25.
- 2026-12-12: part26 landed (Writer 1): t39 mapped, registry ud2 ids. Writer 1 waits for the page B brief.
- 2026-12-12: part25 landed (Writer 3): t37, t38 mapped, registry ud1 ids. Parts 20 to 27 done. Writer 3 sent to page B part10. Page B notes.json titles added; page B dark sheets read, no overrides.
- 2026-12-12: part28 landed (Writer 2): t41, t42 mapped, registry cx1 ids. CX1-5 has no machine (brief corrected); CX1-16 verifier lacks the distinct-vertices check (erratum in notes). Writer 2 on part29.
- 2026-12-12: part29 landed (Writer 2); page C complete: check-content --strict --slides 0 errors (70 figures, 82 questions, 166 of 167 slides mapped, 18 of 18 topics), explain-checks 0 errors on every part, slide-audit flags reviewed (title slides and symbol-heavy slides only; t46 and t47 'no source' as agreed). Student kept all five errata as written (tape model, DC2-12, DC1-6 H, DC2-8 iff, CX1-16 distinct vertices). Release candidate sha256 b2c004269c029fcd7ef5754c3a227f76abd111ad1b58c510c6230c6a0d5bb0f6 served at 127.0.0.1:8711 from /tmp/toccnotes-qa; browser QA by GPT-6.2 Sol (Helium, cua). Output folder TOC/notes created.
- 2026-12-12: browser QA (Sol) on b2c00426: widgets and slides fine; student-facing fails: raw TeX from spaces before closing $ (13 spans in parts 20, 22, 23, 24, 27, 28, 29 and toc-b part9; sent to the writers), tm-run reject step count against the notes (widget to show the implicit move into q_R), pin pane Keep/Hide clipped at 1280 for cx2-clause-graph (skill engineer). Checklist mismatches 3, 8, 11, 20 are template level (skill engineer). New QA on a rebuilt hash before publishing.
- 2026-12-12: skill fixes committed and pushed (c36449b: MX1 raw TeX check, pin pane tool row, checklist 3, 8, 11, 16, 20). Rebuilt candidate sha256 5459eb3f4a109f4cc7823a0959e4275a7ff110d201222f9879900c980db0276a served at 127.0.0.1:8712 from /tmp/toccnotes-qa2; second QA round (Sol) started.
- 2026-12-12: published (student chose publish now, fix later): TOC/notes/TOC_Notes_C_TM_Computability_Complexity.html sha256 5459eb3f4a109f4cc7823a0959e4275a7ff110d201222f9879900c980db0276a; site.ts add toc-c, site check passed. QA round 2: 5 of 7 fix scenarios and 20 checklist items passed; open: part20 rejection tables' last-row head cell vs runner, TeX in some aria labels (texToPlain), check 42 toast wording. Follow-up republish after fixes.
- 2026-12-12: part20 follow-up (Writer 1): rejection tables' last rows follow the move-into-q_R convention (aab head on cell 4, abab and abb on cell 3); check-content 0 errors. Goes into the next edition with the label fixes.
- 2026-12-12: skill fix 2 pushed (661830d: accessible names via texToPlain, check 42). The site's CI workflow rebuilt toc-c after the notes commit (f7cccef, 92 bytes off the QA build): notes commits now carry [skip ci]. Edition 2 candidate sha256 1c8646054f6481ee15273d248e119dc2fbe6aa46153aaed4f82edf4d60b376e7 (part20 tables, labels) served at 127.0.0.1:8714 from /tmp/toc-qa3; QA queued after page B.
- 2026-12-12: published edition 2: sha256 1c8646054f6481ee15273d248e119dc2fbe6aa46153aaed4f82edf4d60b376e7 (QA 9 of 9 passed: part20 tables, accessible names, check 42, regression); edition 1 backed up to /tmp/toc-backup. Site entry replaced (also replaces the CI build).
- 2026-12-12: web-app now carries the #try: on-load fix (candidate built and QA'd, not published: it adds only that path, which has the first-instance mismatch; the published edition stays). Republish after the instance-choice fix.
- 2026-12-12: web-app synced with the template's #try: instance-choice fix (next edition).
- 2026-12-12: review fixes by a Sol writer (Astra review 2): part29 full SAT to 3SAT gate encoding, part26 case proof and malformed inputs, part20 six-state TM drawn (B to F to C), part22 textbook attribution removed (supplementary). Brief lines 59, 61, 77 and the part29 row corrected to match.
- 2026-12-12: published edition with the Astra review fixes and automatic section pins (template synced); site updated, TOC one card.

- 2026-12-12: the user added the tutorial sheets and practice question banks in `TOC/tut-qns` and asked for them in the notes. Every problem is a question with a full solution in the chapter it practises (user: "Every problem"). The four Word files were exported to PDF beside them with Microsoft Word at the user's request ("export them to pdf yourself"). `Regular Languages Question Bank-2 (1)` is ignored: it repeats the bigger bank. The plan (`subjects/toc-plan/course-plan.json`) lists the sheets per unit; the project was synced (`new-project.ts --sync`), the sheet texts and page images are in `src/` and `src/sheets/`, and WRITING_BRIEF.md section 8 lists the problems. Writers: GPT-6.2 Sol (the user's choice for this course).
- 2026-12-12: sheets edition published: 21 sheet questions (T11, TS11, T3 Q2, RQ B3b, B12, B14) by GPT-6.2 Sol; part20 teaching fix (a PDA reads only its top symbol; reaching deeper ones pops). check-content --strict 0 errors; TOC/notes/TOC_Notes_C_TM_Computability_Complexity.html sha256 ce88bacd91207c67ea268fac26e82e671d6d727599ce80881535028afc4cf446; site.ts add toc-c. No browser QA.
