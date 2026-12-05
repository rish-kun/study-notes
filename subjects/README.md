# subjects

One folder per subject, `subjects/<slug>/`, made by `skill/scripts/new-project.ts --out subjects/<slug>`: `notes.config.ts`, `AGENTS.md`, `web-content/` (notes, diagrams, slide images), `tex/`, `src/` (extracted slide text), `ratings/` (with `promotions.jsonl` and the accepted packets), `site.json` (slug, title and subtitle on the site), `qa.sha256` when browser QA passed (for the Build site workflow), and a copy of the app in `web-app/` whose `node_modules` is a symlink to `skill/template/web-app/node_modules` (not committed).

Course PDFs and other raw course files stay in the user's course folders and are never committed; `.gitignore` drops them.

The Operating Systems subject (`docs/os/`) was made before this repo existed; its project stays in the user's OS course folder, and only its released page is here.
