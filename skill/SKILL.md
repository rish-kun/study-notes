---
name: study-notes-site
description: Use when a student points at a course folder, syllabus, lecture slides, instructor notes, handouts or practice sheets and asks to "make notes for my course from this folder or syllabus" or for one place to study from, producing one offline HTML study page with the slides beside notes that explain from basics; when writing briefs for AI writers or judges of study notes; or when generated notes restate slides without explaining, or skip steps in numericals.
---

# Study notes site from a course folder

Turns a course folder (decks, instructor notes, handout, sheets, past papers) into offline HTML pages a student studies from: notes written from basics, every topic and source point explained, numericals worked line by line, the current slide beside the notes, questions with full solutions.

**Core principle:** the notes are judged by whether a student new to the topic can learn from them; coverage and correct numbers are necessary, not sufficient. "Concise" means cutting filler, never explanation.

## Constraints (every agent; repeat them in every brief)

- Never install, upgrade or uninstall anything without the user's explicit permission (the one approved install is `pnpm install` in `<repo>/skill/template/web-app`). No LibreOffice. Office files with no PDF twin are exported by the user.
- No em dashes (U+2014) or en dashes (U+2013) anywhere; no `--` in prose.
- The course folder is read only. Scratch output goes under `/tmp/<project>-*`.
- Questions to the user go through the question tool, recommended option first, naming the files they concern.
- The orchestrator never blocks waiting on a subagent.

## Who does what (ask a new user; these are this user's choices)

| Work | Who |
|---|---|
| All student-facing wording (prose, questions, captions, figure notes, term cards, widget text) | Gemini 4 Neon writers (`delegate_task`, provider `antigravity`, model `gemini-4-neon`, thinking high, role `general`, working folder = project), background. At most 3 at a time; later edits and the next wave reuse the same thread. Nobody else edits wording, not even after a cap. |
| App, widgets, scripts, TikZ geometry | Opus, disjoint files, own `/tmp` folders |
| Plans and specs | Fable |
| Judging | a fresh blind Fable judge per score, role `general` (`references/JUDGE_BRIEF.md`) |
| Browser QA | Browser QA runs in a Codex agent through the Helium extension (`cua`), role `general` or `test`, normal speed (never a fast tier). Model: GPT-6.1 Terra at medium or high effort, unless the user names another Codex model for the task (this user named GPT-6.2 Sol for these projects; ask if unsure). A Claude agent drives Helium (`mcp__helium-browser__*`) only with the user's explicit permission. Never T3 preview, shell Chrome, CDP, Playwright or Puppeteer. |
| Orchestrator (you) | intake, plan, briefs, checks, promotion, publish, the site entry with its commit and push, the project `AGENTS.md` |

## Procedure

Each step has a gate; do not start the next before it passes. Commands run from the project folder unless shown with `<skill>`.

1. **Intake and course plan** (`references/COURSE_INTAKE.md`). Run `node <skill>/scripts/intake.ts inventory "<course folder>" --out /tmp/<course>-intake` (or name files instead: only those are read). Read `INVENTORY.md` ("Needs a decision" first; possible duplicates and twins are the user's call), the handout in full, and every low-confidence file. Ask call 1: scope (exam or units), doubtful files, earlier notes, missing material. Write `course-plan.json` outside the course folder (units, sources, topics, sheets, `papers[].questions` with unit and marks, pages, `writers` 1 to 3, `inventory`, `precedence`), then `node <skill>/scripts/intake.ts plan course-plan.json` (exit 1 on any error, such as an inventory file neither used nor ignored). Show `COURSE_PLAN.md` with `send_to_user` and ask call 2: approve; page split if over 25 MB; practice and papers; "When the slides and the instructor notes disagree, which wins?": slides unless the notes are clearly the fuller source (Recommended, `slides-unless-notes-fuller`), `slides`, `notes`, or `ask` each time. A new user is also asked the standing choices above, the output folder and whether they have a model explanation for the judges (default `references/model-explanation/`). **Gate:** the user approved the plan; no brief before that.
2. **Scaffold** each page: `node <skill>/scripts/new-project.ts --plan course-plan.json --page <id> --out <repo>/subjects/<slug> --output-dir <the output folder from step 1> --build-slides` (`<repo>` is the study-notes repo this skill lives in, `<skill>` = `<repo>/skill`; `web-app/node_modules` links to the repo's pnpm install by default; decks by hand: `--lecture`, script header; a failed install check: `template/README.md`). Then `node web-app/scripts/publish.ts --dry-run`. **Gate:** exit 1 and a line that starts `dry run: no content yet.`; the errors it lists are only S3, CP0, CP1, CP3 and totals. Anything else is a scaffold problem to fix now.
3. **Brief and slide notes.** Fill `references/WRITER_BRIEF_TEMPLATE.md` into `WRITING_BRIEF.md` from `scaffold-rows.md` and the plan; it names `references/EXPLANATION_SPEC.md` as binding and never paraphrases it. Fill `web-content/slides/notes.json` (skips with reasons, titles for picture slides from build-slides' "under 40 characters" line, then look). Fable proposes widgets for brief section 9. **Gate:** `node web-app/scripts/explain-checks.ts WRITING_BRIEF.md` and `... AGENTS.md` print 0 errors; `rg -n '<<' WRITING_BRIEF.md` prints nothing.
4. **Pilot, per writer.** Each writer writes one hard section (a numerical or a trace) of its first part and runs `node web-app/scripts/explain-checks.ts web-content/partN.md --claims` to 0 errors; a fresh judge scores it (`references/RUBRIC.md`). **Gate:** 9.0, no criterion below 8, no cap. Several writers failing one criterion means fixing the brief.
5. **Write in waves.** Writers take parts in reading order, wave by wave (the `AGENTS.md` queue). After each part: `python3 -I tex/extract_diagrams.py partN`; enter the reported skips in `notes.json`, the topic to section map in `web-content/topics.json`, the sheet ledger in `practice.json`, conflicts in `conflicts.json`; take any conflict that changes an exam answer to the user. An open topic is decided in the approved `course-plan.json` (never the project copy: CP7 fails on it); then run `intake.ts plan` again, show `COURSE_PLAN.md`, and run `new-project.ts --plan course-plan.json --page <id> --sync <project>`.
6. **Widgets.** Each pack has `keys.ts` matching the brief and a `*.check.ts`; add it to `widgetPacks`. **Gate:** no "unknown widget id" error.
7. **Checks.** `node web-app/scripts/check-content.ts --strict --slides` and `node web-app/scripts/slide-audit.ts`; read `ratings/coverage/TOPICS.md` first, then `ratings/slides/AUDIT.md`. Raise `checks.minFigures`, `minQuestions`, fill `registry` and `verified`. **Gate:** 0 errors.
8. **Editing loop.** Freeze each candidate. Round 1, as soon as the writer reports and before any revision: `node web-app/scripts/promote.ts snapshot <part> --md web-content/<part>.md --tex live --out ratings/candidates/<part>-r1-<label>`. Revision N (2 and up) is written to `drafts/<part>-r<N>.md` and `.tex`: `... snapshot <part> --md drafts/<part>-r<N>.md --tex drafts/<part>-r<N>.tex --out ratings/candidates/<part>-r<N>-<label>` (`--tex live` if the drawings did not change). Each round, a new judge reads only the folder `node web-app/scripts/promote.ts judge <part> --a <packet> [--b <packet>] --out /tmp/<project>-judge/<part>-r<N>` builds from the plan (`references/JUDGE_BRIEF.md`). Findings go back to the same writer thread, which revises into `drafts/`, never `web-content/`. The pass line and caps never relax; every section passes on its own; a fresh judge verifies a cap repair. After three failing rounds on a part, bring the user the scores and unresolved problems and ask (question tool): accept as an exception, or another round. Record every score. **Gate:** passed or user exception; then `node web-app/scripts/promote.ts accept <packet> --expect <manifest sha256>`.
9. **Release build and browser QA** (`references/UI_ACCEPTANCE.md`, `references/UI_DECISIONS.md`). After the last promotion: `node web-app/scripts/publish.ts --dry-run --serve-copy /tmp/<project>-qa`; record its `build ... sha256`. Serve it with a harness background `python3 -I -m http.server <port> --bind 127.0.0.1 --directory /tmp/<project>-qa`. Brief the tester (Who does what) with the hash and `publish.ts --qa-facts` (this project's storage keys and figure ids). **Gate:** checklist passed on that hash.
10. **Publish.** Back up the previous HTML, run `node web-app/scripts/publish.ts --expect <QA sha256>`. It refuses, before touching the published file, a part with no accepted packet (also when `promotions.jsonl` is missing), a part that differs from its accepted packet, or a build whose hash is not the QA hash: repeat step 8 or 9. `--allow-unjudged` publishes unaccepted parts only when the user has decided so. **Gate:** `published ... sha256` printed.
11. **Site.** Publish locally (default) or push sources and let the Build site workflow publish. Locally: `node <skill>/scripts/site.ts add <slug> <published html> --title "<subject>" --subtitle "<units>" --expect <published sha256>` (the project `AGENTS.md` gives the exact line; the only way a page reaches `docs/`, it updates the subject's entry and the home page and refuses a storage prefix another subject uses), then from `<repo>`: `git add docs subjects/<slug>`, `git commit -m "notes: <subject> <what changed>"`, `git push`. CI, only after step 9 recorded the QA hash (or for a rebuild): put that hash in `subjects/<slug>/qa.sha256`, commit `subjects/<slug>` (web-content, ratings with the accepted packets, `notes.config.ts`, `site.json`, `qa.sha256`) and push; the workflow runs the same gates with `publish.ts --ci-out`, warns when the build differs from `qa.sha256`, and commits `docs/`. **Gate:** `site.ts check` passes and the push (or the workflow run) succeeded.
12. **Record** every decision, rule or UI change in the project `AGENTS.md` in the same task.

## Content rules

- Every topic in scope, slide point and instructor-notes point present and explained; every number recomputed twice; errata kept with the correction.
- A sheet's or paper's printed solution is never copied; it is only the known value of a check.
- One self-contained offline HTML file per page, laptop first, Option/Alt shortcut forms shown first.

Machine-checked rules: `references/MECHANICAL_CHECKS.md`; content format: `references/CONTENT_FORMAT.md`; template layout and regression tests: `template/README.md`.
