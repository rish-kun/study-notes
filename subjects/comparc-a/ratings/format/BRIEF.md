# Brief: a formal, workflow-based study-notes skill

## The user's request (verbatim)

"update the skill to be something which works something like this: the agent creats a md or a text file in a specific format as specified by the skill, then it used the pnpm command and template to convert it into this page which is dynamic. such a fixed based approach will be good. try ideating on something like this, it is a more formal and hence a better and more standard approach to things. Check how, in such an approach, all of the things of the platform can be implemented (by all the things, I mean all the features, etc.). Find a way to implement it, a format in which it can be represented. It doesn't have to be a Markdown or text file and can be a JSON file or anything. I hope you get the point: make it into a workflow-based skill so that there is more uniformity in the work done."

Earlier standing wishes of the same user that the design must respect:
- The skill must not be token heavy: SKILL.md is read on every use, so it stays short; long procedures live in reference files read only when needed.
- No write-then-review loops between agents ("Getting an agent to write, getting another to review it, that should not be there. The framework should be there and it should have a good execution rate and a low error rate"). Quality comes from the format, the schema, the compiler's checks and the writer's own checks.
- No installs without permission (the one approved install is `pnpm install` in the template's web-app). Everything is offline: one self-contained HTML file per page.
- No em dashes or en dashes anywhere.

## Where things are

- Repo: /Users/rishit/Coding/study-notes. Skill: `skill/` (SKILL.md, references/: CONTENT_FORMAT.md, EXPLANATION_SPEC.md, WRITER_BRIEF_TEMPLATE.md, MECHANICAL_CHECKS.md, COURSE_INTAKE.md, SETUP.md, UI_DECISIONS.md, UI_ACCEPTANCE.md; scripts/: intake.ts, new-project.ts, site.ts, release.ts, update-check.ts; template/: web-app (React 19 + Vite single-file app with scripts/publish.ts, check-content.ts, build-slides.ts, explain-checks.ts, slide-audit.ts, pin-markers.ts, subject-icon.ts), tex/ (TikZ diagram parts and extract_diagrams.py), widget-packs/).
- Real projects made with it: `subjects/comparc-a`, `subjects/comparc-b` (web-content/*.md part files, notes.json, topics.json, practice.json, conflicts.json, tex/parts/*.tex, notes.config.ts, slides, AGENTS.md).
- Design records of recent features (read the SPEC.md of each for the full feature list): `subjects/comparc-a/ratings/` pdf-dark (dark slides), section-pins, themes, ask-ai, graphs (designed, not built), subject-icons.

## What the skill does today (verify in the files; this is a summary)

Intake of a course folder to an approved `course-plan.json`; `new-project.ts` scaffolds a project from the template; AI writers write Markdown part files with a custom directive syntax (`:::diagram`, `:::explain`, `:::question`, `:::solution`, `:::terms`, `:::steps`, widgets), slide markers `{slides:...}`, ids `{#id}`, section pin markers `{pin:id}`, references `{{fig:id}}`; diagrams in TikZ part files compiled to SVG; slide WebPs and dark slide metadata built from the decks; many JSON side files owned by the orchestrator; `publish.ts` runs the checks and builds one HTML per page; `site.ts` puts pages on the GitHub Pages site.

## The question

Is there a more formal, uniform representation and workflow: the agent fills a specified source format (Markdown with a strict grammar, YAML, JSON, a typed DSL, a mix: decide), validated against a schema, and one pnpm command compiles it with the template into the dynamic page? It must represent every feature of the platform, including the ones designed but not yet built (graphs, Ask AI context, themes need no content, but say so). It must make the work more uniform across agents and courses and lower the error rate, without making writing harder for an AI writer (long prose, maths, worked numericals must stay natural to write).

Deliverables differ per agent (see your task). Write only into `/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/format/` under the file name your task gives. Do not edit the skill, the template or any project. No installs. No browser. Never run git commands that change state.
