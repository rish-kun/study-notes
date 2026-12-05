# AGENTS.md: study-notes repo

Rules for every agent working in this repo (Claude reads this through `CLAUDE.md`). The skill's own procedure is `skill/SKILL.md`; each subject's project has its own `subjects/<slug>/AGENTS.md`. Keep this file current: an agent that changes a rule or a convention of the repo updates it in the same task.

## Layout

- `skill/`: the `study-notes-site` skill, the only copy. `~/.agents/skills/study-notes-site` and `.claude/skills/study-notes-site` are symlinks to it; edit it here.
- `subjects/<slug>/`: one project per subject, made by `skill/scripts/new-project.ts --out subjects/<slug>`.
- `.github/workflows/build-site.yml`: the Build site workflow (`skill/scripts/site-build.ts`), the CI alternative to a local publish.
- `docs/`: the GitHub Pages site (`main`, `/docs`): `index.html`, `<slug>/index.html`, `subjects.json`, `.nojekyll`. Written only by `skill/scripts/site.ts`.

## Rules

1. No installs of any kind without the user's explicit permission. The one approved install is `pnpm install --frozen-lockfile` in `skill/template/web-app` (pnpm only, no other package manager, nothing global). Versions stay pinned exactly in `package.json`; commit `pnpm-lock.yaml`, never `node_modules`. No LibreOffice.
2. No em dashes (U+2013 is the en dash, U+2014 the em dash) anywhere: notes, code, comments, commit messages, reports, the site. No `--` in prose.
3. All student-facing wording is written only by the Gemini 4 Neon writers, as `skill/SKILL.md` ("Who does what") says. Engineers and orchestrators send changes back to the writer of that part.
4. Every published subject is committed and pushed: after `publish.ts` prints `published ... sha256 <hex>`, run `node skill/scripts/site.ts add <slug> <published html> --title ... --subtitle ... --expect <hex>`, then `git add docs subjects/<slug>`, `git commit -m "notes: <subject> <what changed>"`, `git push`. Commit the home page with the subject page. Never edit `docs/` by hand; `site.ts check` must pass before the push. The alternative is the Build site workflow: commit only `subjects/<slug>/` (with `qa.sha256`, the hash browser QA passed) and push; the workflow builds with the same gates and commits `docs/`. Pull before local work after a workflow run.
5. Never commit course PDFs, slides, handouts or other raw course files (`.gitignore` drops `*.pdf`, `*.pptx`, `*.docx` and the like); deck paths in `notes.config.ts` point at the user's local course folders, which are read only.
6. Each subject keeps its own storage prefix (one origin for the whole site). `site.ts`, `intake.ts plan` and `new-project.ts` refuse a prefix another subject uses; a new edition of a subject keeps its slug and its prefix.
7. No secrets in the repo. No file over 50 MB without a reason (GitHub refuses 100 MB).
8. Scratch and build output goes under `/tmp/<project>-*`, never into the repo.
9. Browser work follows `skill/SKILL.md` (a Codex agent through the Helium extension); no shell Chrome, CDP, Playwright or Puppeteer.
10. Questions to the user go through the question tool, recommended option first.

## Checks

```sh
node skill/scripts/site.check.ts
node skill/scripts/site.ts check
node skill/scripts/intake.check.ts
```

The template's self-checks and the Operating Systems regression build are in `skill/template/README.md`.
