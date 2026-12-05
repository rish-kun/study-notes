# study-notes-site template

The parts a new study notes project is made from. Do not edit a project's copy
back into here by hand; port fixes deliberately and rerun the regression
fixture (see the end of this file).

| Folder | What it is |
|---|---|
| `web-app/` | The React 19 + Vite + vite-plugin-singlefile + KaTeX app and its node scripts. No subject names: every title, label, lecture, storage key, output name, size cap, widget pack and checker table comes from the project config. `node_modules` here is the repo's pnpm install (next section); `new-project.ts` never copies it, it links it. |
| `widget-packs/example/` | A tiny widget pack (weighted average calculator): `index.ts` exports `WIDGETS`, `keys.ts` exports `KEYS` (preset checks), `logic.check.ts` is its self-check. Copied into each new project as `widgets/example/`. |
| `tex/` | `preamble.tex` (diagram colours), `extract_diagrams.py` (TikZ to SVG; whole-line `%` comments are skipped, so a commented example is never extracted), `build-part.sh` (compile one part to check its TikZ; prints OK and exits 0 only when a PDF was produced, "NO PDF" and exit 1 for a part with no diagram yet), `test-part.tex`, and a diagrams-only `parts/part1.tex` skeleton. |

## node_modules: the shared install

Nothing in this skill installs packages, and a new install needs the user's explicit approval.

- The skill lives in the study-notes repo (`<repo>/skill`; `~/.agents/skills/study-notes-site` and `<repo>/.claude/skills/study-notes-site` are symlinks to it). `web-app/node_modules` in this template is the repo's own **pnpm install** (approved by the user for this repo): `cd <repo>/skill/template/web-app && pnpm install --frozen-lockfile`. Versions are pinned exactly in `package.json`; `pnpm-lock.yaml` (made with `pnpm import` from the earlier npm lock, so the resolved tree is the same) is committed; `node_modules` is not. No package needs an install script, so no `allowBuilds` entry is set.
- It holds react, react-dom, katex, vite (with rolldown and lightningcss), @vitejs/plugin-react and vite-plugin-singlefile. pnpm's layout (top level symlinks into `node_modules/.pnpm`) works as is: the scripts import `node_modules/katex/...` and run `node_modules/.bin/vite`, and builds use `vite build --configLoader native`, which writes no temporary file into `node_modules`.
- `new-project.ts` links a new project's `web-app/node_modules` to this install by default (symlinks resolved); `--node-modules <path>` links another install, `--no-node-modules` leaves it for later.
- **What needs the link, and what does not:**

  | Needs `web-app/node_modules` | Runs without it |
  | :- | :- |
  | `publish.ts` (every build), `check-content.ts` (KaTeX), `intake-rules.check.ts` (it runs check-content) | `explain-checks.ts`, `build-slides.ts`, `slide-text.ts`, `slide-audit.ts`, `promote.ts`, `test-slide-markers.ts`, `tex/extract_diagrams.py`, `tex/build-part.sh`, `scripts/intake.ts`, `scripts/new-project.ts`, `scripts/site.ts` |

  With a broken link, `check-content.ts` prints one ERROR line naming the link, its target and the repair below, instead of a bare `ERR_MODULE_NOT_FOUND`; `publish.ts` reports "vite build failed". Writers can keep working with `explain-checks.ts` and the TikZ tools.
- **What breaks it:** the repo is moved or the install is deleted (a fresh clone has none until `pnpm install`). Every project linked to it then fails at the steps above.
- **Before scaffolding:** `new-project.ts` checks the install (`.bin/vite`, KaTeX, React, the single-file plugin) before it writes anything, and stops with the reason, so a bad path never leaves a half made project. Never rerun `new-project.ts` into the same folder (it refuses a folder that is not empty).
- **To repair:** in the template, `pnpm install --frozen-lockfile` in `<repo>/skill/template/web-app` (approved for this repo only); in a project, `ln -sfn "<repo>/skill/template/web-app/node_modules" <project>/web-app/node_modules`. Any other install needs the user's approval first.

## The site (GitHub Pages)

The repo serves `docs/` from `main` (Settings, Pages, Deploy from a branch, `main`, `/docs`). `node <repo>/skill/scripts/site.ts add <slug> <published html> --title ... --subtitle ... --expect <published sha256>` is the only way a page reaches it: it copies the page to `docs/<slug>/index.html`, records title, subtitle, sha256, size, date and storage prefix in `docs/subjects.json` (re-adding a slug updates its one entry) and rewrites the home page `docs/index.html` (one card per subject, newest first, no external request, light and dark). It refuses a storage prefix another subject already uses (every subject shares the origin `rish-kun.github.io`), a hash other than `--expect`, a page over GitHub's 100 MB limit (warns over 50 MB) and a page that contains the home folder path. `site.ts check` verifies every entry, the home page, file sizes and that no course file is tracked. `intake.ts plan` and `new-project.ts` refuse a page whose storage prefix another site subject uses, unless the plan page sets `"site": "<that slug>"` (a new edition). Then commit `docs/` with the subject's folder (`notes: <subject> <what changed>`) and push. Tests: `node <repo>/skill/scripts/site.check.ts`.

The CI path (an alternative; `.github/workflows/build-site.yml`): `node <repo>/skill/scripts/site-build.ts --changed <base> | --subject <folder> | --all | --none` links each subject's `web-app/node_modules` to the repo install, runs `publish.ts --ci-out <dir>` (only with `GITHUB_ACTIONS=true`, or `NOTES_CI=1` to test the steps on a machine: every gate of a real publish including the accepted packets, `--allow-unjudged` refused, no `--expect`; a `qa.sha256` in the project is compared with the build and a mismatch is a WARN), then `site.ts add` with the slug, title and subtitle of the project's `site.json`. Nothing in a build reads the deck PDFs or runs LaTeX (only `build-slides.ts`, `slide-text.ts`, `slide-audit.ts`, the intake and `tex/` need them), so a subject builds from its committed `web-content/` (slides WebP, diagram SVGs), `ratings/` and `notes.config.ts`. `promote.ts accept` writes `ratings/promotions.jsonl` with paths relative to the ratings folder, so the records hold in a checkout at another path (older absolute records still verify where they were made).

## Project config

A `.ts` file whose default export follows `web-app/projects/types.ts`
(`ProjectConfig`). The app and the scripts find it in this order:

1. `NOTES_PROJECT_FILE=<path to config .ts>`
2. `NOTES_PROJECT=<id>`: `web-app/projects/<id>.ts` (`OSNOTES_PROJECT` also works)
3. `<web-app>/../notes.config.ts` (what `new-project.ts` writes)
4. `<web-app>/project.config.ts` (legacy)

Other environment variables: `NOTES_CONTENT=<folder>` replaces the content
folder (`OSNOTES_CONTENT` also works); `NOTES_SVG_RAW=1` bundles the diagram SVGs
without optimisation.

Every relative path in the config resolves against the config file's folder
(deck PDFs against `paths.decks`). The page receives only a plain data copy of
the config: no `checks`, `merge`, `paths`, `slideTitleIgnore` or deck file paths.

## Widget packs

`widgetPacks` lists pack folders (with `index.ts` or `index.tsx` exporting
`WIDGETS`) or pack module files, absolute or relative to the config. Inside a
pack, import the app's shared modules as `@notes/...` (`@notes/widgets/ui`,
`@notes/lib/widgetBus`, `@notes/widgets/packs/types`). A pack written inside
another copy of this app keeps its relative imports (`../ui`,
`../../lib/widgetBus`): the build resolves each to this app's file when the same
file exists here, so the widget bus and the shared controls are one instance.
Preset checks come from the pack's `keys.ts` (`KEYS`) and `checks.widgetKeys`
in the config (config wins). Every `*.check.ts` in a pack folder runs in
`publish.ts`, with `checks.selfChecks`.

## Commands (from the project folder)

```sh
node web-app/scripts/build-slides.ts                 # WebP slides + index.json (pdfinfo, pdftoppm, pdftotext, pdftohtml, cwebp)
node web-app/scripts/build-slides.ts --max-effort    # the same at cwebp -z 9 throughout: about 1.5 percent smaller, many times slower
node web-app/scripts/slide-text.ts <deck.pdf> [first [last]]   # cleaned slide text and unmapped glyphs per page (no project needed)
python3 -I tex/extract_diagrams.py [partN]           # TikZ to web-content/diagrams/*.svg; per part, safe in parallel, prunes dropped ids
node web-app/scripts/check-content.ts --strict --slides
node web-app/scripts/explain-checks.ts web-content/partN.md --claims   # writing standard; on a brief or AGENTS.md: rule B1
node web-app/scripts/test-slide-markers.ts
node web-app/src/lib/jumpSettle.check.ts
node web-app/scripts/slide-audit.ts [--suggest]      # coverage audit into <paths.ratings>/slides/, topic matrix into <ratings>/coverage/TOPICS.md
node web-app/scripts/promote.ts snapshot <part> --md <file> --tex <draft .tex | live | none> --out <ratings>/candidates/<part>-r<N>-<label>   # freeze a candidate (round 1: --md web-content/<part>.md --tex live)
node <skill>/scripts/new-project.ts --plan <approved course-plan.json> --page <id> --sync <project>   # after the approved plan changed and intake.ts plan ran again: plan copy, plan sha256, ledgers
node web-app/scripts/promote.ts accept <packet> --expect <manifest sha256>   # put the judged files in place, archive the old ones
node web-app/scripts/sync-sources.ts [--check]       # only for a config with merge (several projects in one page)
node web-app/scripts/publish.ts [--dry-run] [--serve-copy /tmp/<dir>]   # every check, a build in a new /tmp/<tmpPrefix>-build-publish-XXXXXX, its sha256, then the copy
node web-app/scripts/publish.ts --expect <QA sha256> [--allow-unjudged]   # real publish: refuses a part with no accepted packet (also with no promotions.jsonl) unless the user decided --allow-unjudged
node web-app/scripts/publish.ts --qa-facts           # the storage keys, decks and figures the browser checklist must use
node web-app/scripts/publish.ts --ci-out <dir>       # the Build site workflow's release build (GITHUB_ACTIONS=true or NOTES_CI=1); judged parts only
```

From the skill folder (course intake, `references/COURSE_INTAKE.md`):

```sh
node scripts/intake.ts inventory "<course folder>" --out /tmp/<course>-intake [--estimate]
node scripts/intake.ts plan <course-plan.json>       # check the plan, write COURSE_PLAN.md beside it
node scripts/new-project.ts --plan <course-plan.json> --page <page id> --out <repo>/subjects/<slug> --output-dir <output folder> --build-slides
node scripts/site.ts add <slug> <published html> --title "<subject>" --subtitle "<units>" --expect <published sha256>
node scripts/site.ts check
```

Builds use `vite build --configLoader native` so Vite writes no temporary
config bundle into a shared `node_modules`.

## Regression checks

Always available (no other project needed), from a scratch folder:

```sh
node <skill>/scripts/new-project.ts --subject Test --out /tmp/<name> \
  --lecture "L1|Intro|<any deck.pdf>" --build-slides
cd /tmp/<name> && node web-app/scripts/publish.ts --dry-run
```

It must exit 1 with a line that starts `dry run: no content yet.`: every step
passes except slide coverage (S3) and the unwritten stub (CP0) of the part. A
real `publish.ts` on the same scaffold must refuse (it needs `--expect <QA
sha256>`, and CP0), however few slides the deck has. `node web-app/scripts/explain-checks.check.ts` runs the writing checker's
tests, including the two regression fixtures in `web-app/scripts/fixtures/explain/`;
`node web-app/scripts/intake-rules.check.ts` runs the course plan rules (S3 on
notes pages, CP0, CP1, CP3, CP4, CP5, CP6, CP7, P5, S9 including a renamed image)
on `web-app/scripts/fixtures/intake/`; `node web-app/scripts/promote.check.ts`
covers snapshots (the explicit `--tex`), acceptance, the release check of
accepted packets and the judge folder. These run inside `publish.ts`.
`node <skill>/scripts/intake.check.ts` (the skill's own scripts, not copied into
projects) covers the inventory (single files, possible duplicates and twins,
the font aware preview), the plan check (page collisions, writers, papers, the
inventory reconciliation, precedence), the plan scaffold (merged ledgers, paper
questions, cited sources with a duty, AGENTS.md) and that SKILL.md,
UI_ACCEPTANCE.md and the generated AGENTS.md carry the same browser QA rule.

Developed on: an Operating Systems notes project. Where that project is present,
its fixture `.../OS/notes-kit/fixtures/os-all.config.ts` builds the OS combined
notes (Lectures 3 to 9, real content, decks and widget packs, read only) from
this template, and is the full regression test for template changes. From
`template/web-app`:

```sh
NOTES_PROJECT_FILE=".../OS/notes-kit/fixtures/os-all.config.ts" node scripts/publish.ts --dry-run
```

It must end with `dry run: every check passed`.
