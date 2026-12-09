# Setup (first use on a computer, before anything else)

Read by the agent only when `<repo>/setup.json` is missing or lacks a field the task needs (SKILL.md, Setup).

The skill needs a home: a local repo `<repo>` that holds the skill at `<repo>/skill`, the projects at `<repo>/subjects/`, and the site at `<repo>/docs/`. Setup is done when `<repo>/setup.json` exists and names it. Look for it first: the folder above this skill when the skill sits at `<repo>/skill`, else `~/Coding/study-notes/setup.json`, else ask. When it is missing, or a field the task needs is empty, ask before any intake, in one question tool call (recommended option first; at most 4 questions a call, so a second call for the rest):

1. **Where the repo lives.** Default `~/Coding/study-notes` (Recommended). Never a OneDrive, iCloud, Dropbox or other cloud storage folder (`~/Library/CloudStorage/`, `~/Library/Mobile Documents/`); offer another local folder or an existing clone.
2. **GitHub.** Create a new repository (ask its name, default `study-notes`, and whether it is public; GitHub Pages on a private repo needs a paid plan, so public is recommended when they want the website), use an existing one (`owner/name`), or none (local only: no website, no pushes).
3. **Website.** Publish the study pages as a GitHub Pages site from `main`, folder `/docs` (Recommended when there is a GitHub repo), or keep the pages only as local files in the output folder.
4. **Keeping the skill in sync.** Push every change to the skill to GitHub (Recommended when there is a repo), and also publish each change as a release so the home page offers "Download the skill"; or neither.
5. **The standing choices:** the output folder for the published HTML (never inside the repo; may be in OneDrive), who writes (the Who does what table in SKILL.md: offer the defaults and take the user's; browser QA is not offered, it is the maintainer's own step and stays `null`), and a model explanation the writers should imitate (default `references/model-explanation/`).

Then set it up, saying each step as you go and stopping at the first failure:

- Tools: `git`, `node` 22 or newer, `pnpm`, `python3`, `pdflatex`, poppler, libwebp, and `gh` when GitHub was chosen. A missing tool is named with its install command and left to the user (no installs without permission). `gh auth status` must pass; otherwise ask the user to run `gh auth login` themselves.
- The repo: create the folder, copy this skill into `<repo>/skill` (when it is not already there; a skill downloaded by the home page's setup prompt sits in `/tmp` until then), `git init -b main`, `mkdir subjects docs`, a `.gitignore` with `node_modules/`, `dist/`, `tmp/`, and the course file types (`*.pdf`, `*.ppt`, `*.pptx`, `*.doc`, `*.docx`, `*.xls`, `*.xlsx`, `*.key`; course files are never committed). Then `node <repo>/skill/scripts/site.ts render` for an empty home page. Make the agent load that one copy: link its skills folder to it (`ln -s <repo>/skill ~/.claude/skills/study-notes-site` for Claude Code; another agent's own skills folder otherwise) and delete any downloaded copy.
- With the user's permission, the one approved install: `pnpm install` in `<repo>/skill/template/web-app`.
- GitHub: `gh repo create <owner>/<name> --public|--private --source <repo> --remote origin`, the first commit and `git push -u origin main`; or `git remote add origin <url>` for an existing one. Website: `gh api -X POST repos/<owner>/<name>/pages -f "source[branch]=main" -f "source[path]=/docs"` (or Settings, Pages); the site is `https://<owner>.github.io/<name>/`; for a public repo, `node <repo>/skill/scripts/site.ts repo-url https://github.com/<owner>/<name>` links the source from the home page. Releases: the first release as in Constraints (`site.ts stats` later shows how many people downloaded the skill), then `node <repo>/skill/scripts/site.ts skill-url https://github.com/<owner>/<name>/releases/latest/download/study-notes-skill.zip`, commit `docs` and push.
- Write `<repo>/setup.json` and commit it:

```json
{ "version": 1, "repo": "~/Coding/study-notes", "github": "owner/name", "site": "https://owner.github.io/name/",
  "pushSkill": true, "skillRelease": true, "outputDir": "<folder>", "writers": "<model and route>",
  "browserQA": null, "modelExplanation": "references/model-explanation/" }
```

Use `null` for a choice the user declined (`"github": null` means no pushes and no website). Change a field only when the user asks; tell them where the file is. **Gate:** `setup.json` written; with GitHub, `git push` worked; with a website, the home page loads at the `site` address.
