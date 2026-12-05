# study-notes

Offline study pages for university courses, one per subject, and the tools that make them.

Each page is one self-contained HTML file: notes that explain every topic from basics, numericals worked line by line, practice questions with full solutions, and the current lecture slide beside the notes. The pages are published with GitHub Pages at **https://rish-kun.github.io/study-notes/**.

| Path | What it is |
| :- | :- |
| `skill/` | The `study-notes-site` agent skill, the single canonical copy: `SKILL.md` (the procedure), `references/` (writing standard, rubric, briefs, checks), `scripts/` (course intake, project scaffold, `site.ts`), `template/` (the React + Vite single-file app in `template/web-app`, the TikZ diagram tools in `template/tex`, an example widget pack). |
| `subjects/<slug>/` | One project per subject, made by `skill/scripts/new-project.ts`: `notes.config.ts`, `web-content/`, `tex/`, extracted slide text, ratings. |
| `docs/` | The GitHub Pages site: `index.html` (home page), `<slug>/index.html` (one released page per subject), `subjects.json` (manifest), `.nojekyll`. |
| `.claude/skills/study-notes-site` | Link to `skill/`, so agents started in this repo find the skill. |

`~/.agents/skills/study-notes-site` is a symlink to `skill/` (and `~/.claude/skills/study-notes-site` points there), so the skill is available in every project while its only copy lives here.

## Setup after a clone

```sh
cd skill/template/web-app && pnpm install --frozen-lockfile
```

That is the only install the tools need (React, KaTeX, Vite, the single-file plugin; versions pinned exactly in `package.json`, resolved tree in `pnpm-lock.yaml`). The command-line tools used for slides and diagrams (poppler, cwebp, a TeX distribution) must already be on the machine.

## Making a new subject

Ask an agent to use the `study-notes-site` skill on the course folder or syllabus ("make notes for my course from this folder"). `skill/SKILL.md` is the procedure; in short:

1. `node skill/scripts/intake.ts inventory "<course folder>" --out /tmp/<course>-intake`, then a course plan the user approves (`intake.ts plan course-plan.json`).
2. `node skill/scripts/new-project.ts --plan course-plan.json --page <id> --out subjects/<slug> --output-dir <output folder> --build-slides`. The project's `web-app/node_modules` is linked to the repo's install.
3. Writers draft the parts, judges score them, the checks pass, the release build passes browser QA, and `publish.ts --expect <QA sha256>` writes the page.
4. `node skill/scripts/site.ts add <slug> <published html> --title "<subject>" --subtitle "<units>" --expect <published sha256>`, then commit `docs/` and `subjects/<slug>/` (`notes: <subject> <what changed>`) and push.

Course PDFs and other raw course files are never committed: `.gitignore` drops them, and the deck paths in each `notes.config.ts` point at the local course folder. Slide images inside the released pages do become public.

## How the site works

- `site.ts add` is the only way a page reaches `docs/`. It copies the released file byte for byte to `docs/<slug>/index.html`, records title, subtitle, sha256, size, date and storage prefix in `docs/subjects.json` (re-adding a slug updates its entry), and rewrites the home page `docs/index.html`: one card per subject, newest first, with an open link and a save link; self-contained, light and dark.
- Every subject shares one origin (`rish-kun.github.io`), so each page must keep its saved progress under its own storage prefix. `site.ts add`, `intake.ts plan` and `new-project.ts` refuse a prefix that another subject already uses.
- `node skill/scripts/site.ts check` verifies every manifest entry (file present, sha256 and size match), the home page, that nothing else sits in `docs/`, that no file is over GitHub's 100 MB limit (warns over 50 MB) and that no course file is tracked. `node skill/scripts/site.check.ts` tests `site.ts`.
- The pages work offline: "Save for offline" on the home page downloads the single file, which opens in any browser without a connection.

## One time: switch on GitHub Pages

In the repository on GitHub: **Settings, Pages, Build and deployment, Source: Deploy from a branch, Branch: `main`, folder: `/docs`**, then Save. The site appears at https://rish-kun.github.io/study-notes/ a minute or two later. Nothing else needs configuring; `docs/.nojekyll` makes Pages serve the files as they are.

## Tests

```sh
node skill/scripts/site.check.ts                    # the site script
node skill/scripts/intake.check.ts                  # intake, plan rules, scaffold
cd skill/template/web-app && node scripts/explain-checks.check.ts && node scripts/promote.check.ts \
  && node scripts/slide-text.check.ts && node scripts/intake-rules.check.ts && node scripts/test-slide-markers.ts
```

`skill/template/README.md` lists the rest, including the full regression build of the Operating Systems notes.
