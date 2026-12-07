# AGENTS.md: Computer Architecture study notes

Made by the study-notes-site skill (`/Users/rishit/Coding/study-notes/skill/scripts/new-project.ts`). Keep this file current: any agent that changes a rule, a decision or a convention of this project updates it in the same task.

## Project facts

- Output: one self-contained offline page `CompArch_Notes_L1_L20.html` written to `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/notes` by `web-app/scripts/publish.ts`. Page title "Computer Architecture Notes: Lectures 1 to 20".
- Config: `notes.config.ts` (contract in `web-app/projects/types.ts`). Storage prefix `comparcanotes` (keys `comparcanotes:*`); keep it for every later edition of this page. Tmp folders `/tmp/comparcanotes-*` only.
- Content: `web-content/partN.md` (notes), `web-content/diagrams/` (SVG from TikZ), `web-content/slides/` (WebP from build-slides). Slide text: `src/<ID>.txt`.
- Binding writing standard: `/Users/rishit/Coding/study-notes/skill/references/EXPLANATION_SPEC.md`. Writer brief: `/Users/rishit/Coding/study-notes/subjects/comparc-a/WRITING_BRIEF.md` (filled from `/Users/rishit/Coding/study-notes/skill/references/WRITER_BRIEF_TEMPLATE.md`).
- Course plan: `course-plan.json` (approved; source of the units, sources, topics and sheets below).

## Parts and the writer queue

3 writer(s) at a time. Parts go out in waves in reading order; a writer keeps its thread from one wave to the next, so it knows what its earlier parts taught. The pilot section is per writer, in its first part.

| Lecture | Title | Slides | Render | Part | Id prefix | Chapter id | Writer | Wave |
|---|---|---|---|---|---|---|---|---|
| L1 | Introduction and CPU Performance Measurement | 46 | 1280x720 | `part1` | `l1-` | `#l1-introduction-and-cpu-performance-measure` | 1 | 1 |
| L4 | MIPS Instruction Set | 41 | 1280x720 | `part2` | `l4-` | `#l4-mips-instruction-set` | 2 | 1 |
| L7 | Arithmetic for Computers | 51 | 1280x720 | `part3` | `l7-` | `#l7-arithmetic-for-computers` | 3 | 1 |
| L10 | ALU Design | 14 | 1280x720 | `part4` | `l10-` | `#l10-alu-design` | 1 | 2 |
| L12 | Single Cycle Datapath Implementation | 25 | 1280x720 | `part5` | `l12-` | `#l12-single-cycle-datapath-implementation` | 2 | 2 |
| L13 | Single Cycle Control Unit | 31 | 1280x720 | `part6` | `l13-` | `#l13-single-cycle-control-unit` | 3 | 2 |
| L14 | Multicycle Datapath Implementation | 35 | 1280x720 | `part7` | `l14-` | `#l14-multicycle-datapath-implementation` | 1 | 3 |
| L16 | Multicycle Control | 34 | 1280x720 | `part8` | `l16-` | `#l16-multicycle-control` | 2 | 3 |
| L18 | Pipelined Architecture | 1 to 32 of 62 | 1280x720 | `part9` | `l18a-` | `#l18a-pipelined-architecture` | 3 | 3 |
| L18 | Pipelined Architecture | 33 to 62 of 62 | 1280x720 | `part10` | `l18b-` | `#l18b-pipelined-architecture` | 1 | 4 |

## Unit weights (share of lecture hours, of marks, of slides)

| Lecture | Hours | Marks | Slides |
|---|---|---|---|
| L1 |  |  | 8% |
| L4 |  |  | 7% |
| L7 |  |  | 8% |
| L10 |  |  | 2% |
| L12 |  |  | 4% |
| L13 |  |  | 5% |
| L14 |  |  | 6% |
| L16 |  |  | 6% |
| L18 |  |  | 10% |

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

- 2026-12-06: `slideBudgetMB` raised from 6.7 to 10.1 and `maxHtmlMB` from 16 to 19 in `notes.config.ts`. The scaffold's 20 KB per slide budget failed even at q55 (these decks need about 25 to 33 KB a slide); the template forbids lowering the render width, so the budget was set to what build-slides reaches at q68 and near lossless 60. Built file 14.73 MB with no content, under the 25 MB limit.
- 2026-12-06: `web-content/slides/notes.json` skips the closing "Thank You" slide of every deck and the semester title slides L1-2, L4-2, L7-2, L10-2; slide 1 of each deck is mapped by the chapter heading, not skipped.
- 2026-12-06: page A (comparc-a) is written first with writers 1 to 3 (waves 1 to 4); page B (comparc-b) follows with the same three writer threads, so the at most three writers at a time rule holds and the pipelining writer carries on into hazards.
- 2026-12-06: widgets from the Fable proposal `/tmp/comparc-widgets/PROPOSAL.md` (16 widgets; page A packs `widgets/perf-isa` and `widgets/datapath`, built by Opus; `weighted-cpi`, `pipeline-diagram` and `datapath-timing` are shared with page B by copying the pack). Every student-visible widget string lives in the pack's `strings.ts` as a draft; the writer of the part that places the widget rewrites it.
- 2026-12-06: L13-29 erratum (verified twice by the orchestrator): with the slide's own mix the variable clock average is 8.10 ns and the ratio 20 / 8.1 = 2.47, not 7.0 ns and 2.9. Treated as an erratum corrected in place (not a source conflict); `datapath-timing` shows the corrected values.
- 2026-12-06: page B warnings for its brief: the tournament predictor tables on L25-26 to L25-36 change in ways no update rule explains (no widget, warn the part 13 writer); the second load in the Tomasulo loop example (L37-60 to L37-81) completes in cycle 10 instead of 7 with no stated reason; the L42 reorder buffer slides give no cycle numbers.
- 2026-12-06: `widgets/perf-isa` (cpu-time, weighted-cpi, amdahl, mips-encoder, ieee754) added to `widgetPacks`; self-check 192 passed. `weighted-cpi` picks its no-keys preset from the project's decks (`defaults.ts`), so the folder copies to page B unchanged. Its wording is a draft in `strings.ts` for the writers of parts 1 to 3.
- 2026-12-06: `widgets/datapath` (datapath-timing, multicycle-stepper, pipeline-diagram, twos-adder, mul-div-stepper) added to `widgetPacks`; self-check 137 passed. Slide notation (signal names, register transfers, stage names, listings) stays as data in `logic.ts` because the checks test it; only prose is in `strings.ts`. The L13-28 preset shows the corrected 8.1 ns and 2.47 with a draft note (`slideNote`) about the slide's 7.0 and 2.9.
- 2026-12-06: all three round 1 pilots failed (part1 5.0 after a wrong fact cap, part2 7.9, part3 5.0 after a missing condition cap); every one had E and F at 7. Per the skill, several writers failing one criterion means fixing the brief: `WRITING_BRIEF.md` section 4a lists the judges' quoted patterns. Scores are logged in `ratings/SCORES.md`; reports and keys in `ratings/judge-r<N>/<part>/`. Revisions go to `drafts/<part>-r<N>.md`.
- 2026-12-06: after three failing pilot rounds (part1 5.0, 8.4, 8.6; part2 7.9, 8.4, 8.6; part3 5.0, 8.1, 8.1) the user chose one more round for all three pilots before any full part is written (no exception).
- 2026-12-06: after four pilot rounds (part1 8.7, part2 8.7, part3 8.4; none capped, no criterion below 8) the user accepted all three pilots as exceptions and asked for the full parts. The exception covers the pilot gate only: every full part is still judged section by section at 9.0 (step 8) before promotion. Writers start each full part from their round 4 draft (`drafts/partN-r4.md`) with the round 4 fixes applied, and write it to `web-content/partN.md`. Widget `strings.ts` rewrites are deferred to one writer per pack after wave 1, so two writers never edit one file at once.
- 2026-12-06: user decision: no judge rounds for now ("remove the rounds of multiple reviews for now and just get the notes done"). Parts are written wave by wave and gated only by the mechanical checks (`check-content.ts --strict --slides` with 0 errors in the part, `explain-checks.ts --claims` with 0 errors, dash scans, diagram build and extraction). The orchestrator starts the next wave as soon as a writer reports. The release uses `publish.ts --allow-unjudged`, which the skill allows only on the user's decision; this is that decision. Judging can be run later on any part without changing the content files.
- 2026-12-06: paused at the user's request after the Antigravity quota stopped all three writers mid wave 1. `web-content/part1.md` to `part3.md` now hold the round 4 pilot drafts (live drawings: `drafts/part1-r3.tex`, `part2-r4.tex`, `part3-r4.tex`); the writers' unfinished full-part drawing edits are saved as `drafts/partN-wip-full-1034.tex`. A draft page (the three pilot sections; every other lecture still a stub) was built with the same vite command `publish.ts` uses and copied to `Comparc/notes/CompArch_Notes_L1_L20_DRAFT.html`; it is not a release (check-content fails only on unwritten parts, unmapped slides and unclaimed topics). To resume: send each writer its wave 1 full-part brief again; it starts from the live `web-content/partN.md`.
- 2026-12-06: resumed at the user's request ("resume the writers and finish all the notes", no review rounds). Wave 1 full parts resent to writers 1 to 3 (they start from the live round 4 pilot files and their saved `drafts/partN-wip-full-1034.tex`). Page B prep runs in parallel: `widgets/perf-isa` and `widgets/datapath` copied to comparc-b and added to its `widgetPacks` (self-checks 192 and 137 passed there); Opus engineers build comparc-b `widgets/memory-branch` and `widgets/ilp`; an Opus engineer writes comparc-b `WRITING_BRIEF.md` (no pilot, no judges).
- 2026-12-06 15:56 IST: writers 1 and 2 stopped on the Antigravity quota (reset about 20:00 IST); the user chose to wait for the reset (Gemini 4 Neon stays the only writer). State: page A parts 1 to 8 and 10 done (part6 written, 0 errors, report pending), part9 (L18 slides 1 to 32) left; page B part12 done, part11 interrupted (drawings saved in comparc-b/drafts/part11-wip-quota.tex), part15 not started, others stubs. Draft pages rebuilt in Comparc/notes (`*_DRAFT.html`). Page A draft is 20.3 MB, over `maxHtmlMB` 19: raise it (limit 25 MB) or trim before publish. A one-time scheduled task resumes the writers at the reset.
- 2026-12-06 16:05 IST: user decision: the leftover parts (page A part9; page B part11 and part13 to part19) are written now by Claude Opus 5.5 subagents, an exception to the "only Gemini 4 Neon writes student-facing wording" rule for these parts. An Opus subagent first writes an outline per part plus a shared readability guide (`outlines/READABILITY.md`, `outlines/partN.md`), with a focus on readability; Opus writers then write each part from its outline and the brief. When the Neon quota resets, Neon writes comparison copies of some of these parts into `drafts/<part>-neon.md` and a blind Fable judge compares the two, to decide whether waiting for Neon is worth it next time (the scheduled task now does this instead of resuming Neon on live files). part6 (L13) written by Neon: 0 errors, topics t25 to t27 claimed.
- 2026-12-06: page A complete. part9 (L18 slides 1 to 32) written by an Opus writer from `outlines/part9.md` (14 diagrams, 8 questions; also moved two part10 term rows' targets to part9). Whole page: check-content --strict 0 errors, topics 40/40, 3 conflicts (c3: branch decided in ID on L18-9 to 11 versus MEM in the L18-17 datapath). `maxHtmlMB` raised from 19 to 22 (built file 19.81 MB, hard limit 25). Publish dry run with `--allow-unjudged` passed, build sha256 144a7c82798e48d583fba09c4f71dd22ababefc3ab135794929f5658f1346f0c; browser QA by a Codex GPT-6.2 Sol agent through Helium on that build (served from /tmp/comparcanotes-qa on port 8742).
- 2026-12-06: page A published. Browser QA (Codex GPT-6.2 Sol, Helium) passed on build 144a7c82...f0c (report /tmp/comparcanotes-qa/report/REPORT.md; native print preview and system reduced motion were emulated). `publish.ts --expect 144a7c82798e48d583fba09c4f71dd22ababefc3ab135794929f5658f1346f0c --allow-unjudged` wrote CompArch_Notes_L1_L20.html; `site.ts add comparc-a` and commit f74fd37 pushed. The draft page was removed.
- 2026-12-06 evening: the scheduled Neon comparison started (the scheduled run itself timed out at startup; resumed by hand). Gemini 4 Neon writers 1 to 3 write comparison copies with fresh context: writer 1 comparc-a part9, writer 2 comparc-b part13, writer 3 comparc-b part14, each into drafts/<part>-neon.md and .tex only (checked with explain-checks and a promote.ts snapshot into /tmp). Next: snapshot both versions into ratings/candidates/, one blind Claude Fable 5.2 judge per part (promote.ts judge --a --b), report to the user; live files change only if the user agrees.
- 2026-12-07: Neon vs Opus comparison done (three blind Fable 5.2 judges, rubric v3 from git HEAD in /tmp/comparc-judge-ref because the skill's working copy deleted RUBRIC.md and JUDGE_BRIEF.md). Opus won all three clearly: part9 (Opus ahead in all 5 sections; Neon capped at 5.0 for a wrong count in Pipeline Hazards), part13 (Opus ahead in all 6; Neon capped at 5.0 for a false fact in Correlating Predictors), part14 (Opus ahead in all 6, its Cache Performance section passes at 9.1). Every number right in both apart from the capped slips; no slide point missing in either. Live files stay the Opus versions; Neon copies stay in drafts/<part>-neon.*. Reports and keys: ratings/judge-cmp/<part>/.
- 2026-12-07: user decision: on the site home page the two pages show as ONE Computer Architecture card, and page A ends with a "Continue to next section" button that opens page B. Done with a new optional `continueTo` in notes.config.ts (page A only; rendered in the end-of-notes footer by web-app/src/App.tsx, href `../comparc-b/` on the site and `CompArch_Notes_L21_L43.html` when opened from a file) and a new `continues` field in skill/scripts/site.ts (`site.ts add comparc-b ... --continues comparc-a`; the later page gets no card, the first page's card offers "Save part 1" and "Save part 2" under the released file names). Page A subtitle on the site is now "Lectures 1 to 43".
- 2026-12-07: user request: iterate on the reading and studying UX of the page (not responsiveness; review at the current window size). Round 1 review by Codex GPT-6.2 Sol in Helium: /tmp/comparc-ux-review-r1/REPORT.md (11 findings). Two Opus engineers implement it in comparc-a/web-app only (engineer 1: solution restore, header and course parts, section landmarks, Back, search, help; engineer 2: Practice, Revise, glossary, slide panel controls); rules in /tmp/comparc-ux/COMMON.md. The orchestrator then copies the app to comparc-b, rebuilds both pages and runs a round 2 review. Notes text is not changed.
- 2026-12-07: UX rounds 1 to 4 done (Codex GPT-6.2 Sol reviews in /tmp/comparc-ux-review-r1 to r4; Opus engineers 1 and 2; briefs in /tmp/comparc-ux). Changes in web-app (identical on both pages; comparc-b's ilp and memory-branch packs also use useSavedState): solution open state and in-solution reading position survive reload; Practice has its own closed-by-default solutions and reveal-all; header "Part N of 2", `course` config with part switch, Continue and Back to Part links, `course.refs` "Builds on" link; lecture aliases and slide aliases in search, math symbol normaliser (searchNorm.ts); "In this section" and "Worked questions" landmarks; fixed Back chip in the top bar; Help button; glossary common-word rules and keyboard access; Revise Recall then Check with per-blank reveal and echo masking (recapEcho.ts); bounded review queue; widget inputs saved per instance (widgetMemory.ts); slide panel Following notes and Open large; slide shortcuts advertised in Option forms only (plain ] does not reach the page in Helium). Self-checks added to selfChecks. part11 line 5 reworded by its Opus writer. Round 4 release QA passed except a brief-wording nit (slides window lists Left and Right). Published: page A 985681fc..., page B 3dad0517...
- 2026-12-07: user decisions after UX round 4: (1) two-column layout (Focus on, panel open) no longer centres notes and panel with equal outer margins; the notes start at the 28px pad, the panel sits flush right, and the notes take the spare width (`extra` in lib/panelLayout.ts, `--sp-extra`: cards take all of it, prose half up to 44 x the body size). (2) The parts act as one course: a slides window follows the tab to the other part (lib/courseCore.ts, SlideWindow.tsx), and reader settings are shared under localStorage `comparc:course-prefs` (`course.id: "comparc"`); position, solutions, grades, queue, pins and widget inputs stay per part. Browser checks passed (/tmp/comparc-layout-check, /tmp/comparc-r5-check). Published: page A dd49514c..., page B 155725c1...
- 2026-12-07: user rejected a new-features list (/tmp/comparc-ux/FEATURES.md); wants finesse of what exists. Craft capture (Codex, 173 shots, /tmp/comparc-craft) and a Fable finesse spec (/tmp/comparc-ux/FINESSE.md). User decision: build all of it EXCEPT RC1 (card text stays at full card width); Practice filter rows and pin sizing unchanged. Opus engineers A and B build it (rules /tmp/comparc-ux/FINESSE-BUILD.md); widget instruction lines (spec 4.4) and pack strings.ts (4.5) go to Neon writer 3 as wording owner.
- 2026-12-07: finesse spec built (all but RC1) by Opus engineers A and B, widget wording (spec 4.4, 4.5) by Neon writer 3. Design tokens in styles.css (radius, control height, type scale, motion); status messages in the top bar slot instead of toasts (lib/panelHint.ts routes panel messages); review queue chip in the top bar; home page restyled in site.ts. Browser check /tmp/comparc-finesse-check (5 fails), fixes, recheck /tmp/comparc-finesse-recheck: RELEASE PASS. Open nit: the slides window button reads "Held" next to "Held on slide N". Published: page A 61636699..., page B 6a59ddae...
- 2026-12-07: user decision: no Gemini 4 Neon subagents for now; only Claude Opus, Claude Fable or GPT-6.2 Sol subagents (student-facing wording goes to Opus or Fable instead of Neon). User request: the top bar was too crowded. It now keeps title, Part switch, section name, Notes/Practice/Revise, Search, Focus, Slides and Aa; the Solutions switch, the theme choice and Keyboard shortcuts live only in the Aa panel; the ? and theme buttons are gone (keys ?, Cmd /, Option T still work); Focus and Slides drop their key hints and are borderless until on.
- 2026-12-07: user decision (a table was wider with the slides open than without): the notes keep the same widths with or without the side panel (cards 56em, prose 35em); the panel takes what full width cards leave (`fill` in lib/panelLayout.ts is both the automatic width and the drag minimum, still capped by P_CAP and 0.55 W), and `--sp-extra` is gone. Replaces the earlier "notes take the spare width" rule. At 1920 in Focus the panel is 880px. Layout tests updated (333 pass). Browser check /tmp/comparc-width-qa passed every width and top bar item; it failed only on `?` and Option F not reaching the page in Helium (code unchanged; `?` now also matches Shift with the Slash key).
- 2026-12-07: skill template brought up to the published app 19d04be (commit 1624a43, generic; comparc-a/b build byte-identical with it; OS fixture passes). The top bar, width and theme changes after 19d04be go to the template once they pass browser QA.
- 2026-12-07: user request: more reading themes. Theme choices are now System, Light, Paper, Dark, Night. Paper and Night are tones over the light and dark base (html[data-tone], `themeTone` in lib/store.ts; tokens in styles.css; pre-paint in index.html; slides window via the optional `tone` in the slideLink wire state). Option T pairs Light with Dark and Paper with Night. Paper keeps the blue accent of the other themes (#1f5f8b; user: the brown accent was too strong). The Aa panel shows five swatches. Browser check /tmp/comparc-theme-qa: fixes after it (Paper slides get the page colour multiplied over them in .sl-imgbox, Paper violet-soft warmed, Night slides brightness 0.7, Night Paper-style diagrams dimmer, Night border #303338). Recheck /tmp/comparc-theme3-qa passed all but R1, judged by design: selected segmented buttons use the neutral --surface-2 in every theme (tan in Paper), only links and on states use the accent. Print preview unverifiable in Helium (print CSS resets [data-tone]). `?` and Option F did not reach the page through the extension's synthetic keys; same code as before, left for the user to try. Published with the width and top bar changes: page A c2872ee5..., page B 889bf73c...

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
6. Every explicit id, diagram id and question id of a part starts with its prefix; every `#`, `##`, `###` heading has an id; slide keys are `<Lecture id>-<n>` (`L1-1`).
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
node web-app/scripts/promote.ts judge <part> --a <packet> [--b <packet>] --out /tmp/comparcanotes-judge/<part>-r<N>   # the judge's folder, built from course-plan.json
node web-app/scripts/promote.ts accept <packet> --expect <manifest sha256>   # put the judged files in place
node web-app/scripts/publish.ts --dry-run [--serve-copy /tmp/comparcanotes-qa]   # every check and a build, prints its sha256; the serve copy is for browser QA
node web-app/scripts/publish.ts --qa-facts           # storage keys, decks and figures for the browser checklist
node web-app/scripts/publish.ts --expect <QA sha256>  # writes CompArch_Notes_L1_L20.html only when the build is the QA build and every part is its accepted packet
```

## Site: after every publish

This page goes on the study-notes site (repo `/Users/rishit/Coding/study-notes`, GitHub Pages from `docs/`) as subject `comparc-a`. Right after `publish.ts` prints `published ... sha256 <hex>`:

```sh
node "/Users/rishit/Coding/study-notes/skill/scripts/site.ts" add comparc-a "/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/notes/CompArch_Notes_L1_L20.html" --title "Computer Architecture" --subtitle "Lectures 1 to 43" --expect <published sha256>
cd "/Users/rishit/Coding/study-notes" && git add docs "subjects/comparc-a" && git commit -m "notes: comparc-a <what changed>" && git push
```

`site.ts add` is the only way a page reaches `docs/`: it copies the page to `docs/comparc-a/index.html`, updates its entry in `docs/subjects.json` (never a second entry) and rewrites the home page `docs/index.html`; commit the home page with the subject page. It refuses a storage prefix another subject uses (every subject shares one origin), a hash other than `--expect`, a page over 100 MB, and a page holding a local path. `node "/Users/rishit/Coding/study-notes/skill/scripts/site.ts" check` verifies the whole site.

Alternative (CI path): after browser QA passed locally, write its hash to `qa.sha256` in this folder, commit this project's sources (`web-content/` with slides and diagrams, `ratings/` with `promotions.jsonl` and the accepted packets, `notes.config.ts`, `site.json`, `qa.sha256`; never PDFs) and push: the "Build site" workflow runs the same gates (`publish.ts --ci-out`), adds the page with the slug, title and subtitle of `site.json` and commits `docs/`. It needs no deck PDFs and no LaTeX.
