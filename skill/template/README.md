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
  | `publish.ts` (every build), `check-content.ts` (KaTeX), `intake-rules.check.ts` (it runs check-content) | `explain-checks.ts`, `build-slides.ts`, `slide-text.ts`, `slide-audit.ts`, `test-slide-markers.ts`, `tex/extract_diagrams.py`, `tex/build-part.sh`, `scripts/intake.ts`, `scripts/new-project.ts`, `scripts/site.ts` |

  With a broken link, `check-content.ts` prints one ERROR line naming the link, its target and the repair below, instead of a bare `ERR_MODULE_NOT_FOUND`; `publish.ts` reports "vite build failed". Writers can keep working with `explain-checks.ts` and the TikZ tools.
- **What breaks it:** the repo is moved or the install is deleted (a fresh clone has none until `pnpm install`). Every project linked to it then fails at the steps above.
- **Before scaffolding:** `new-project.ts` checks the install (`.bin/vite`, KaTeX, React, the single-file plugin) before it writes anything, and stops with the reason, so a bad path never leaves a half made project. Never rerun `new-project.ts` into the same folder (it refuses a folder that is not empty).
- **To repair:** in the template, `pnpm install --frozen-lockfile` in `<repo>/skill/template/web-app` (approved for this repo only); in a project, `ln -sfn "<repo>/skill/template/web-app/node_modules" <project>/web-app/node_modules`. Any other install needs the user's approval first.

## The site (GitHub Pages)

The repo serves `docs/` from `main` (Settings, Pages, Deploy from a branch, `main`, `/docs`). `node <repo>/skill/scripts/site.ts add <slug> <published html> --title ... --subtitle ... --expect <published sha256>` is the only way a page reaches it: it copies the page to `docs/<slug>/index.html`, records title, subtitle, sha256, size, date and storage prefix in `docs/subjects.json` (re-adding a slug updates its one entry) and rewrites the home page `docs/index.html` (one card per subject, newest first, no external request, light and dark; each card shows the subject's page icon, the first `<link rel="icon">` of its page, inline at 28 px, or the site's `favicon.png` for a page built before the badges). A course split over several pages is one card: `site.ts add` reads the `course` config the page carries and links each later page to the page before it (`course.parts[index - 1].site`), so add the pages in reading order; the first page's `--title` must be `course.name` and its subtitle covers the whole course, and `site.ts check` fails on a part with a card of its own. It refuses a storage prefix another subject already uses (every subject shares the origin `rish-kun.github.io`), a hash other than `--expect`, a page over GitHub's 100 MB limit (warns over 50 MB) and a page that contains the home folder path. `site.ts check` verifies every entry, the home page, file sizes and that no course file is tracked. `intake.ts plan` and `new-project.ts` refuse a page whose storage prefix another site subject uses, unless the plan page sets `"site": "<that slug>"` (a new edition). Then commit `docs/` with the subject's folder (`notes: <subject> <what changed>`) and push. Tests: `node <repo>/skill/scripts/site.check.ts`.

The home page also has a Settings panel for Ask AI ("Ask AI about a selection" below): the assistant, the slide image and the prompt for every subject, saved in the browser under `study-notes:site-prefs`, so `study-notes` is a reserved storage prefix that `site.ts add` refuses. Its script is the page's second script element; the first stays free of any address. The panel also offers the Study notes helper extension (`docs/study-notes-helper.zip`, written by every render from `skill/helper-extension/` and required current by `site.ts check`).

The CI path (an alternative; `.github/workflows/build-site.yml`): `node <repo>/skill/scripts/site-build.ts --changed <base> | --subject <folder> | --all | --none` links each subject's `web-app/node_modules` to the repo install, runs `publish.ts --ci-out <dir>` (only with `GITHUB_ACTIONS=true`, or `NOTES_CI=1` to test the steps on a machine: every check of a real publish, no `--expect`; a `qa.sha256` in the project is compared with the build and a mismatch is a WARN), then `site.ts add` with the slug, title and subtitle of the project's `site.json`. Nothing in a build reads the deck PDFs or runs LaTeX (only `build-slides.ts`, `slide-text.ts`, `slide-audit.ts`, the intake and `tex/` need them), so a subject builds from its committed `web-content/` (slides WebP, diagram SVGs) and `notes.config.ts`.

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
The optional `siteHome` (the site's home page, for Ask AI's "Edit the prompt"
link) is described under "Ask AI about a selection".

### A course split over several pages

When the approved plan splits a course into pages (step 1 of SKILL.md, over
25 MB), give each page's `notes.config.ts` a `course` field, set by hand
(`new-project.ts` does not write it):

```ts
course: {
  id: 'signals',            // the same on every part; default: a slug of name
  name: 'Signals and Systems',
  index: 0,                 // which of parts this page is, from 0
  parts: [
    { label: 'Part 1', title: 'Lectures 1 to 20', topics: '<one line>', site: '../signals-a/', file: 'Signals_Notes_L1_L20.html' },
    { label: 'Part 2', title: 'Lectures 21 to 40', topics: '<one line>', site: '../signals-b/', file: 'Signals_Notes_L21_L40.html' },
  ],
  refs: [{ part: 0, label: 'Lecture 12: Fourier Series', target: 'l12a-fourier' }], // optional, on later parts
},
```

Every part lists the same `parts` in the same order; only `index` (and `refs`)
differ. `site` is the part's folder on the study-notes site, `file` its
published file name (used when the page is opened from a file). The page then
shows "Part N of M" in its header, a part switch in the top bar, Continue at
the end and Back at the start, and the `refs` links under the header. The
reader's settings (theme and the last light and dark theme, text size, Focus, Slides, Solutions, panel sizes,
diagram style, Revise "Hide recap answers", one time hints) are shared under
localStorage `<id>:course-prefs`, and a slides window follows the reader to
another part (sessionStorage `<id>:course-deck`); reading position, grades,
the review queue, pins and widget inputs stay per part under the page's own
storage prefix. `index.html` reads the course key before the first paint
(the `%NOTES_COURSE_PREFS%` placeholder, filled by `vite.config.js`).
`project-env.ts` refuses a `course` with fewer than two parts, an `index`
outside them, a part without `label`, `title`, `site` or `file`, an invalid
`id` (lower case letters, digits, `-` and `_`, 2 to 41 characters) and a
`refs` entry that names this part. `continueTo` (one Continue button to the
next page) is the older form and is ignored when `course` is set.

### The page icon (`iconBadge`)

Every page carries the default pixel-art icon of `web-app/index.html` (the
64 px `skill/assets/favicon-64.png` as a data URI) with a small badge in its
bottom-right corner holding the subject's letters, so each subject's tab is
recognisable: cream letters on a dark green rounded rectangle with a cream
outline, in the icon's own pixel style. The build (`vite.config.js`,
`scripts/subject-icon.ts`) writes three icon links: 64 px (a 5x7 pixel font
at 2x), 32 px (that halved, still crisp) and 16 px (its own 3x5 font at 1x,
because the 64 px letters blur at 16 px). Plain node does the PNG work
(`node:zlib`); nothing is installed.

The letters are `iconBadge` when the config sets it (1 or 2 characters, each
A-Z or 0-9: `iconBadge: 'CA'`), else the initials of the first two
significant words of the subject title (`course.name`, then `ui.subject`, then
`docTitle`; "of", "and", "the", "to", "in", "for", "a" and "an" are skipped),
or the first two letters of a one word title: "Computer Architecture" gives
CA, "Operating Systems" OS, "Theory of Computation" TC, "Chemistry" CH. Every
part of a split course has the same `course.name`, so the same icon; set
`iconBadge` on every part when you set it on one. `publish.ts` refuses an
invalid `iconBadge`, checks that the built page carries the badged icon, and
runs `scripts/subject-icon.check.ts`; `publish.ts --qa-facts` prints the
badge.

### Dark slides (`slideDark`)

On by default; a project sets it only to change that:

```ts
slideDark: false,                       // no dark slide colours (the picker keeps Match, Original, Paper, Sepia), no pipeline, no dark.json
slideDark: { default: 'original' },     // the reader's starting choice: 'match' (default) or a look: 'original', 'paper', 'sepia', 'dark', 'dusk', 'night', 'contrast'
slideDark: { decks: { L3: 'keep' } },   // a deck (lecture or source id) that is already dark: every slide kept whole
```

`project-env.ts` refuses another field, another `default` and a `decks` id
that is not a lecture or source of the project. See "Dark slides" below.

## Dark slides

The reader's Aa panel has a "Slide colours" picker (Match theme, Original,
Paper, Sepia, Dark, Dusk, Night, Contrast; default Match theme; see "Themes
and slide colours" below). Its four dark colours recolour the lecture slides
in the page: paper becomes that colour's dark surface, ink becomes light text,
hues are kept (`src/lib/slideDark.ts`, one palette each). Nothing is added to the page but the code and one
small file; the shipped WebP is decoded in the browser (WebCodecs
`ImageDecoder`, the canvas as a fallback) and shown as a BMP behind a `blob:`
URL. The decisions are in `references/UI_DECISIONS.md` (A.4), the browser
checks in `references/UI_ACCEPTANCE.md` ("Slide colours", 79 to 96).

- **`web-content/slides/dark.json` is generated**, never edited: per slide,
  what the page must not darken (pictures, from the PDF's image boxes decided
  by their pixels; panels that are already dark; a page that is already dark,
  kept whole). `build-slides.ts` writes it with every full build, after the
  WebPs and before `index.json`. `build-slides.ts --dark-meta` writes only it,
  from the existing `index.json` and WebPs (nothing rendered or encoded): how
  a project made before dark slides gets the file, and what to run after a
  config change. A deck whose PDF is missing is planned from pixels alone
  (`source` records `pixels` and the report says so). Its `stamp` is the slide
  count and `totalBytes` of `index.json`, so check-content rule S10 refuses a
  missing or stale file ("run node web-app/scripts/build-slides.ts
  --dark-meta").
- **`--dark-previews`** (with a full build or `--dark-meta`) writes contact
  sheets to `<paths.ratings>/slides/dark/<deck>-<n>.png`: each slide as the
  original, with the kept rectangles outlined (pictures green, cuts yellow,
  dark panels blue), beside its dark version, with the `notes.json` overrides
  applied. Read them, and the report's "seen by pixels, not a picture in the
  PDF" line, at SKILL.md step 3.
- **The author's overrides** go in `web-content/slides/notes.json` under
  `dark` (`references/CONTENT_FORMAT.md` 8.6): `"keep"` (the whole slide stays
  the original, dimmed), `"fold"` (nothing kept), or an object of `img`, `cut`
  and `box` rectangles that replaces the build's plan. They apply when the
  page loads; no rebuild of `dark.json` is needed.
- **Storage:** `<prefix>:slidetone` (the choice), `<prefix>:slideorig` (slides
  the reader switched to Original, per part), `<prefix>:slidehint` (the one
  time message); with a course, the choice and the message flag are shared in
  the course preferences (section `slides`). `index.html` sets
  `html[data-slide-look]` and, for a dark colour, `html[data-slides="dark"]`
  before the first paint (the `%NOTES_SLIDE_TONE%` placeholder: the project
  default, or `off`).
- **Browser debug aids** (in every build): `window.__slideDarkProbe()` runs
  the pixel canaries and returns which way the pixels come (`decoder`,
  `canvas`, `canvas-noisy` or `off`); `window.__slideDarkStats()` returns the
  caches, the job queue and the last timings.
- Code comments cite the design record of the project the feature was built
  on (`ratings/pdf-dark/...`: SPEC.md, the impl notes and the QA rounds); in
  the study-notes repo it is `subjects/comparc-a/ratings/pdf-dark/`.

## Themes and slide colours

Two independent choices in the Aa panel, each a picker of eight swatches in
two rows of four, light kinds on top and dark kinds below:

- **Theme**: System, Light, Paper, Sepia; Dark, Dusk, Night, Contrast. The
  lists and Option T's rule are `src/lib/themes.ts` (pure); the setting is
  `settings.theme` in `src/lib/store.ts`. `html[data-theme]` is the kind
  (`light` or `dark`, so every dark rule also applies to Dusk, Night and
  Contrast) and `html[data-tone]` names every theme but Light and Dark; the
  tokens of each are in `src/styles.css`.
- **Slide colours**: Match theme, Original, Paper, Sepia; Dark, Dusk, Night,
  Contrast. Match theme (the default) shows the theme's namesake (Light gives
  Original). Original is the untouched slide in every theme; Paper and Sepia
  multiply the theme's page colour over the original image; the four dark
  colours are made in the page ("Dark slides" above). `src/lib/slideToneCore.ts`
  (pure) and `src/lib/slideTone.ts`; the look on screen is
  `html[data-slide-look]` (absent for Original), and no slide rule in
  `src/styles/slides.css` reads the theme.
- **The picker** is `src/components/SwatchPicker.tsx`, used by the Theme
  block (`Chrome.tsx`) and the Slide colours block (`SlideTone.tsx`): a radio
  group with one tab stop, the arrow keys (Right and Left wrap, Down and Up a
  row, Home, End), moving chooses, and the dark slide swatches
  `aria-disabled` where the browser cannot make dark slides. A value line
  names the choice ("System (Dark)", "Match theme (Paper)"). The Aa panel
  scrolls inside itself; below 640px it is placed in the window under the bar.
- **Keys**: ⌥T (`t`) switches between the reader's last light theme and last
  dark theme (until they used one: Light and Dark, Paper and Night, Sepia and
  Dusk, Contrast and Light); ⌥⇧T (⇧T) between a light and a dark slide
  colour, from what is on screen, returning to the one it left.
- **Storage**: no new key. `theme`, `themeLight` and `themeDark` live in
  `<prefix>:v1` and, with a course, in the `settings` section of
  `<id>:course-prefs`; the slide colour is `<prefix>:slidetone` (or the
  course's `slides` section). Old values (`match`, `original`, `dark`; the
  themes `system`, `light`, `paper`, `dark`, `night`) stay valid.
- **First paint**: the inline script of `index.html` sets `data-theme`,
  `data-tone`, `data-slide-look` and `data-slides` before the first frame and
  keeps its own copy of the lists.
- **`src/lib/themes.check.ts`** (run by `publish.ts`): the lists and pairs,
  Option T's rule, the kinds and looks of `index.html` against `themes.ts`
  and `slideToneCore.ts`, the first paint script run in a `node:vm` sandbox
  for every theme and slide colour, the tokens and WCAG pairs of Sepia, Dusk
  and Contrast, that every swatch and palette colour equals its token, that
  no slide image rule reads `data-theme` or `data-tone`, and that no slide
  colour variable is set on `html` or `:root`.
- The decisions are in `references/UI_DECISIONS.md` (A.6), the browser checks
  in `references/UI_ACCEPTANCE.md` ("Themes and slide colours", 121 to 144).
  Code comments cite the design record, in the study-notes repo
  `subjects/comparc-a/ratings/themes/` (SPEC.md, impl/IMPL.md, impl/FIX1.md,
  qa/QA1.md, qa/QA2.md).

## Section pins

A writer can keep a figure in the side panel beside a passage that keeps
reading it: `{pin:<diagram id>}` on a `##` or `###` heading, or alone on a
line above a block, and `{pin:none}` to end one early
(`references/CONTENT_FORMAT.md` 8.8; when to pin, `EXPLANATION_SPEC.md`
section 9; rules FP1 to FP8 in `scripts/pin-markers.ts`, run by
`check-content.ts`). While the reading line is in the stretch and the inline
figure is mostly off screen, the figure is a temporary first tab of the pin
board ("For this passage", with Keep and Hide); the panel opens for it when
Slides are off and nothing is pinned. Code: `src/lib/sectionPins.ts` (the
tracker, the store, Keep, Hide, the switch), `src/lib/sectionPinsCore.ts`
(the pure rules and constants), `src/lib/parser.ts` (`takePin`,
`buildPinStretches`, `withoutPinMarkers`), `src/components/PinShelf.tsx`. The
decisions are in `references/UI_DECISIONS.md` (A.5), the browser checks in
`references/UI_ACCEPTANCE.md` ("Section pins", 97 to 120).

- **Only on a page with markers.** A page with no `{pin:` has no tracker, no
  Aa row and no Help row; ⌥H and `h` are left to the browser; FP1 to FP8 are
  dormant; its markup outside scripts and styles is what it was before.
- **The Aa row** "Diagrams beside the text" (after "Show all solutions",
  default on) shows only on a page with stretches and a window at least 1024px
  wide (`clientWidth`). Stored as `secPins` in `<prefix>:v1`, with the once per
  course first time flag `secPinsHint`; with a course both are shared in the
  `settings` section of `<id>:course-prefs`. No new storage key; the section
  pin is never written to `<prefix>:pins`.
- **Keys:** ⌥H (single key `h`) hides the figure beside this passage for the
  visit, or shows it again; ⌥D (`d`) keeps it as a reader's pin when no figure
  is on the reading line; ⌥⇧[ ⌥⇧] step through the tabs, the section tab
  included. The Help sheet's "Pinned diagrams" table lists ⌥H only on a page
  with stretches. Single keys are matched by `plainChar` in `src/lib/keys.ts`,
  which also takes a position name in `key` ("KeyH") and a legacy keyCode.
- **Browser debug aids** (in every build): `window.__sectionPinsProbe()`
  returns the tracker's state, the stretches and their measured extents;
  `?keys=debug` (or `keys=debug` in the hash) lists every key event that
  reaches the window on `<html data-key-trace>` and the last shortcut run on
  `<html data-key-action>`, so a check can tell a key the browser never
  delivered from one the page ignored. Off without the flag.
- **`publish.ts --qa-facts`** prints `qa    section pins: ...` (the stretches
  `<ownpin>`, `<farpin>`, `<adjpins>`, `<chain>`), or `none (...)`.
- **The section pin fixture**, `web-app/scripts/fixtures/section-pins/`: a
  scratch project with every case of the browser checks (two lectures, nine
  figures, 14 stretches), since published notes are never edited for a test.
  Its `README.md` gives the exact commands: two decks from `deck.tex` with
  `pdflatex`, `new-project.ts` into `/tmp/secpins-fixture` (storage prefix
  `secpinsfix`), the part and TikZ files copied in, `checks.explain` set to
  `warn` (the filler is not written to the standard), the diagrams, then
  `publish.ts --dry-run --serve-copy /tmp/secpins-qa` and `--qa-facts`, served
  from `/tmp/secpins-qa` on its own port. Nothing is installed. After a
  template change, rerun it from step 2, or copy the template's `web-app` over
  the project's (every file but `node_modules`) and repeat its step 4.
  check-content prints FP5 (`#fx-short`) and FP7 (12 stretches in part 1) on
  purpose. `bad-markers.md` there holds the checker's cases and is never
  built.
- Code comments cite the design record, in the study-notes repo
  `subjects/comparc-a/ratings/section-pins/` (SPEC.md, the impl notes and the
  QA rounds).

## Ask AI about a selection

Select text in the notes (Notes, Practice or Revise) and one small button
appears right at the selection where it covers no text (the empty end of
the last selected line, the margin beside it, under it or above it; outside a
table; never over the selection): "Ask ChatGPT" or "Ask Claude". It goes when
the selection or the view changes. It is a real
link to a new chat with the prompt typed in: the reader's template, the
subject and the topic in words, what the text needs around it (in a question
or its worked solution the whole question; in a figure's note the caption; in
a table the header row and the row; elsewhere the section's key idea, else
the paragraph before), for a short fragment the sentence around it, and the
selection, formulas as TeX. The excerpts share 1,200 characters, cut at a
sentence. The assistant has never seen the notes, so the prompt names no
slide, lecture, part, figure or question number and no page or id (`{part}`,
`{slide}` and `{page}` of the first version fill in as nothing). With
"Attach the slide image" on (Aa, and the home page), the click also copies the
slide the passage follows to the clipboard as a PNG, for the reader to paste
into the chat with ⌘V; neither service takes a picture in a link (A.7 rule
14). With the Study notes helper extension loaded (below), the helper
attaches the slide in the chat instead, and the reader only presses Send.
Option A (`a`) does the same. A link holds
6,000 characters; past that the button copies the prompt (and no slide, unless
the helper attaches it) and opens the plain new chat page. Rules:
`references/UI_DECISIONS.md` A.7; browser checks 145 to 174 of
`references/UI_ACCEPTANCE.md`; design record in the study-notes repo,
`subjects/comparc-a/ratings/ask-ai/`.

- **Code:** `src/lib/askCore.ts` (pure: the key, the standard prompt, the
  placeholders, `validateTemplate`, `fillTemplate`, `contextBlock` with
  `clipStart` and `clipEnd`, `buildAsk`, the limits, `plainTitle`, `unpoint`,
  `usable` and `aroundText` for the context in words, `slideFor` and
  `imageCopyPossible` for the slide image, `attachWay`, `helperToken`,
  `helperUrl`, `helperLink` and the `HELPER_*` constants for the helper, and
  `serialise`), `src/lib/askPrefs.ts` (the setting, `helperHere`), `src/lib/ask.ts` (the
  selection tracker, the context and its excerpts, the placement, opening,
  copying, the slide as a PNG, the hand-off to the helper),
  `components/AskAI.tsx` (the button, mounted once in `App.tsx`, and the Aa
  row above "Keyboard shortcuts"), `styles/ask.css`. Debug: `ask=debug` in the
  query or the hash opens and copies nothing and writes `data-ask-url`,
  `data-ask-prompt`, `data-ask-mode`, `data-ask-via`, `data-ask-image` and
  `data-ask-attach` on `<html>`.
- **The Study notes helper** (`skill/helper-extension/`, A.7 rule 15): a
  Manifest V3 extension, plain JS, `storage` permission only, loaded unpacked
  once (`helium://extensions` or `chrome://extensions`, Developer mode, Load
  unpacked; "Allow access to file URLs" for saved offline copies). On the
  notes origins (`https://rish-kun.github.io/*`, localhost, 127.0.0.1, files)
  it marks `<html data-sn-helper="1">`; on Ask the page then makes a token,
  opens the chat link with `#sn=<token>` after it, and posts the slide's PNG
  (`{type: "study-notes-helper/slide", v: 1, token, ai, png}`) to its own
  window; the helper keeps it in its storage for at most three minutes and
  answers `study-notes-helper/ack`. On chatgpt.com and claude.ai it takes the
  token out of the address, waits for the message box and the typed prompt,
  and attaches `lecture-slide.png` through the page's file input, else a
  paste, else a drop; failing that, the clipboard and a small "Press Cmd+V to
  attach the slide" note. It never presses Send. The prompt's image line then
  reads "The attached image is the lecture slide this text is based on." The
  Aa row says "Slide attached automatically by the Study notes helper", or
  links to `<siteHome>#helper`. Every selector is in `SELECTORS` of
  `helper-extension/core.js` (see its README). Another site's notes need
  their origin added to the manifest's first `matches` list.
- **Settings for the whole site**, not per subject: the assistant (ChatGPT by
  default), the prompt and the slide image (on by default) live in
  `localStorage['study-notes:site-prefs']`
  (`{"v":1,"sections":{"ask":{"ai":"claude","prompt":"...","image":false}}}`), a key no
  subject owns. So `study-notes` is a reserved storage prefix: `site.ts add`
  refuses it (project prefixes are letters and digits only anyway).
  `publish.ts` requires the key in the built file and no other
  `study-notes:` key.
- **`siteHome`** (config, optional): the home page of the site the page is
  published on, relative to the page; `'../'` for `docs/<slug>/index.html`.
  With it, and the page served over http or https, the Aa row's "Edit the
  prompt" opens `<siteHome>#settings` in a new tab, where the home page's
  Settings panel edits the prompt and the assistant. Without it (or in a saved
  offline copy) the row says "This copy uses the standard prompt." and the page
  uses the standard prompt (its own choice of assistant is still kept).
  `new-project.ts` writes `siteHome: '../'` for a project made inside a site
  repo; `project-env.ts` accepts a relative path or an https address.
- **The home page's Settings panel** is made by `skill/scripts/site.ts`
  (`SETTINGS_SCRIPT`, in a script element of its own) and carries its own copy
  of the key, the standard prompt, the limits, the two addresses, the image
  line and the fill and context rules (excerpt cutting included);
  `skill/scripts/site.check.ts` runs it in `node:vm` and proves the
  copies equal to `askCore.ts`. Change both together. Its block `#helper`
  offers `study-notes-helper.zip`, which `site.ts` writes beside the home
  page from `skill/helper-extension/` on every render (stored, sorted, a
  fixed date, so the same files give the same bytes) and `site.ts check`
  requires to be current: re-render after editing the extension.
- **Checks:** `src/lib/askCore.check.ts` (run by `publish.ts`): filling,
  context (question, solution, key idea, paragraph before, caption, table,
  the 1,200 character cap, the image line), validation, link and copy mode at
  6,000 and 6,001 characters, the cut fallback, titles in words, references
  dropped from excerpts, the surrounding text, the removed placeholders, the
  slide choice and the image copy rule, the settings blob, the prompt link
  rule for http, https and file, the helper (its line, token, link and
  `attachWay`), and the serialiser on plain object trees.
  `skill/scripts/helper.check.ts` checks the extension (its rules in
  `node:vm`, `notes.js` with stand-ins for the browser, the start of
  `chat.js`, the manifest, the files, and the protocol against `askCore.ts`).
  `publish.ts --qa-facts` prints the passages the browser checks use, with
  the exact context of four of them (`scripts/ask-facts.ts`, which serialises
  a copy of the page's markup made from the part files).

## Revise

The third view (`src/components/Revise.tsx`) lists, in reading order and by
chapter, every recap card, formula, exam trap, key idea and figure of the
part, each with Show in notes; chips filter the five kinds (Recaps, Formulas,
Exam traps, Key ideas, Diagrams; Key ideas starts off) for the visit, and
"Hide recap answers" is a course preference. A figure (TikZ diagram or graph)
is the notes' card (`Figure.tsx` with `revise`): always stacked, Pin and Open
large in its caption bar, its note closed behind "Reading the diagram" and
built only when opened, no DOM ids (the notes copy keeps them). Each chapter
group is a `.cv` unit; a graph is drawn only once its group comes near the
screen (`whenUnitNear` in `src/lib/units.ts`, a 30em `.gr-wait` box until
then). Decisions: `references/UI_DECISIONS.md` A.9; browser checks 72 and
209 of `references/UI_ACCEPTANCE.md`.

## Graphs

A writer can declare a graph in a part file: `:::graph <id>`, a caption, an
optional `$$` rule and one fenced JSON spec (`references/CONTENT_FORMAT.md`
7.10; when one is warranted, `EXPLANATION_SPEC.md` section 9). It is a figure:
same numbering, `{{fig:id}}`, note, Pin, `{pin:id}`, large view, hover card
and search as a diagram, but the page draws it live, with a cursor that reads
every series, up to three sliders, legend toggles and a data table. Rules G1
to G17 in `scripts/graph-checks.ts`, run by `check-content.ts` and, for one
file, by `explain-checks.ts`. Decisions: `references/UI_DECISIONS.md` A.8;
browser checks 175 to 208 of `references/UI_ACCEPTANCE.md`; design record in
the study-notes repo, `subjects/comparc-a/ratings/graphs/` (SPEC.md,
DECISIONS.md, impl/SYNTAX-NOTES.md for where the code differs from the spec).

- **Code:** `src/lib/graphExpr.ts` (the expression compiler: closures, no
  `eval`), `src/lib/graphSpec.ts` (the spec's types, the limits and
  `validateSpec`, shared by the page and the checker), `src/lib/graphScale.ts`
  (scales, ticks, formats, sampling), `src/lib/graphDraw.ts` (spec, state and
  width to primitives; the table and the summary sentence),
  `src/lib/graphState.ts` (slider values and hidden series per graph for the
  visit, links that set sliders, `window.__graphProbe()`),
  `src/lib/graphLookCore.ts` and `src/lib/graphLook.ts` (Graph colours),
  `src/components/Graph.tsx` (`GraphView` for the views `inline`, `doc`,
  `revise`, `pin` and `peek`, `GraphThumb` for the hover card, `GraphColoursRow` for
  the Aa block, `GRAPH_HELP_ROWS` for the Help sheet's "Graphs" table),
  `src/styles/graphs.css` (the seven looks, the two series sets,
  print).
- **Only on a page with graphs.** `vite.config.js` builds
  `virtual:notes-graphs` (types in `src/graphs.d.ts`) from `Graph.tsx` when a
  listed part file has a `:::graph` (or `:::chart`, `:::plot`), else from
  `components/GraphStub.tsx`, which draws nothing. A page without graphs
  carries under 2 KB of the feature and no Aa block or Help table; G1 to G17
  are dormant. `publish.ts` checks that the built file holds the renderer
  exactly when a part has a graph.
- **Graph colours** (Aa panel, after Slide colours, only with graphs): the
  `SwatchPicker` with Match theme (the default), Light, Paper, Sepia, Dark,
  Dusk, Night, Contrast. Match follows the theme on screen; any other look
  draws every graph in that look in every theme. Stored as
  `<prefix>:graphlook` and, with a course, in the `graph` section of
  `<id>:course-prefs` (field `look`); an unknown value reads as Match. No key.
  Diagram style does not apply to graphs. Series colours keep the diagrams'
  six names (blue, red, green, amber, violet, grey) with one set for the light
  looks and one for the dark looks.
- **Config:** `checks.maxOwnGraphs` (G13, default 3 own graphs a part).
  Own graphs (`"from": "own"`) never count toward `minFigures` or
  `exactFigures`; graphs that redraw a slide's chart do.
- **Not kept:** slider values and hidden series last for the visit only; a
  pinned graph is `fig:<id>` in `<prefix>:pins` like a diagram.
- **`publish.ts --qa-facts`** prints `qa    graphs: N graph(s), M own; <gfn>
  ...; <gdata> ...; <gbars> ...; <gpin> ... under #<heading id>` and the
  Graph colours key, or `none (...)`.
- **The graph fixture**, `web-app/scripts/fixtures/graphs/`: a scratch
  project with every case of the browser checks (lecture L1, prefix `gx-`:
  one graph per kind and interaction, two TikZ diagrams, a far pin and an own
  pin; lecture L2, prefix `gy-`: twelve graphs in a row, a pin across parts, a
  graph as the last block), since published notes are never edited for a
  test. Files: `part1.md`, `part2.md`, `part1.tex` (the diagrams `gx-tikz`,
  `gx-tikz2`), `notes.json` (slide titles), `broken-variant.md` (a graph whose
  fence is not JSON, for check 208) and `bad-graphs.md` (the checker's cases,
  never built). It is rebuilt like the section pin fixture: the two decks from
  `fixtures/section-pins/deck.tex` with `pdflatex` (L1 10 pages at 16:9, L2 4
  pages at 4:3), `new-project.ts` into `/tmp/graphs-fixture` with
  `--prefixes gx-,gy-` and storage prefix `graphsfix`, the parts, `part1.tex`
  and `notes.json` copied in, `checks.explain` set to `warn` (the filler is
  not written to the standard), `tex/build-part.sh part1` and
  `extract_diagrams.py part1`, then `publish.ts --dry-run --serve-copy
  /tmp/graphs-qa` and `--qa-facts`, served from `/tmp/graphs-qa` on its own
  port (8766). Nothing is installed. For check 208, append
  `broken-variant.md` to the project's `web-content/part1.md` and build that
  variant with vite directly, in a folder of its own: the checker refuses it
  (G1), so `publish.ts` cannot. After a template change, copy the template's
  `web-app` over the project's (every file but `node_modules`) and repeat the
  publish step.

## Widget packs

`widgetPacks` lists pack folders (with `index.ts` or `index.tsx` exporting
`WIDGETS`) or pack module files, absolute or relative to the config. Inside a
pack, import the app's shared modules as `@notes/...` (`@notes/widgets/ui`,
`@notes/lib/widgetBus`, `@notes/widgets/packs/types`). A widget keeps the
reader's inputs across visits with `useSavedState(domId, preset, seq, fromPreset)`
from `@notes/lib/widgetMemory` in place of `useState` (the example pack's
`WeightedAverage.tsx` shows it); the inputs are saved per placed instance
under `<prefix>:widgets` while they differ from the authored example. A pack written inside
another copy of this app keeps its relative imports (`../ui`,
`../../lib/widgetBus`): the build resolves each to this app's file when the same
file exists here, so the widget bus and the shared controls are one instance.
Preset checks come from the pack's `keys.ts` (`KEYS`) and `checks.widgetKeys`
in the config (config wins). Every `*.check.ts` in a pack folder runs in
`publish.ts`, with `checks.selfChecks`.

## Commands (from the project folder)

```sh
node web-app/scripts/build-slides.ts                 # WebP slides + dark.json + index.json (pdfinfo, pdftoppm, pdftotext, pdftohtml, cwebp, dwebp)
node web-app/scripts/build-slides.ts --max-effort    # the same at cwebp -z 9 throughout: about 1.5 percent smaller, many times slower
node web-app/scripts/build-slides.ts --dark-meta     # only web-content/slides/dark.json, from the existing index.json and WebPs (an older project; after a config change)
node web-app/scripts/build-slides.ts --dark-meta --dark-previews   # also the contact sheets in <ratings>/slides/dark/ (SKILL.md step 3)
node web-app/scripts/slide-text.ts <deck.pdf> [first [last]]   # cleaned slide text and unmapped glyphs per page (no project needed)
python3 -I tex/extract_diagrams.py [partN]           # TikZ to web-content/diagrams/*.svg; per part, safe in parallel, prunes dropped ids
node web-app/scripts/check-content.ts --strict --slides
node web-app/scripts/explain-checks.ts web-content/partN.md --claims   # writing standard; on a brief or AGENTS.md: rule B1
node web-app/scripts/test-slide-markers.ts
node web-app/scripts/test-pin-markers.ts             # and web-app/scripts/pin-markers.check.ts (rules FP1 to FP8), src/lib/sectionPinsCore.check.ts, src/lib/keys.check.ts (all run by publish.ts)
node web-app/src/lib/jumpSettle.check.ts             # and panel, pinFit, courseCore, searchNorm, recapEcho, widgetMemoryCore (.check.ts, all run by publish.ts)
node web-app/src/lib/slideDark.check.ts              # and slideTone, slideDarkUrl, slidePixels, and web-app/scripts/slide-dark.check.ts (dark slides, all run by publish.ts)
node web-app/src/lib/themes.check.ts                 # themes and slide colours: lists, Option T, the first paint script, tokens (run by publish.ts)
node web-app/src/lib/askCore.check.ts                # Ask AI: prompt, link and copy mode, settings, the serialiser (run by publish.ts)
node web-app/scripts/graph-checks.ts [web-content/partN.md ...]   # graph rules G1 to G17 (default: every part file)
node web-app/scripts/graph-checks.ts web-content/partN.md --table <id>   # the data table the page shows for that graph at its authored values
node web-app/scripts/graph-checks.check.ts           # and src/lib/graphExpr, graphSpec, graphScale, graphDraw, graphLookCore (.check.ts, all run by publish.ts)
node web-app/scripts/slide-audit.ts [--suggest]      # coverage audit into <paths.ratings>/slides/, topic matrix into <ratings>/coverage/TOPICS.md
node <skill>/scripts/new-project.ts --plan <approved course-plan.json> --page <id> --sync <project>   # after the approved plan changed and intake.ts plan ran again: plan copy, plan sha256, ledgers
node web-app/scripts/sync-sources.ts [--check]       # only for a config with merge (several projects in one page)
node web-app/scripts/publish.ts [--dry-run] [--serve-copy /tmp/<dir>]   # every check, a build in a new /tmp/<tmpPrefix>-build-publish-XXXXXX, its sha256, then the copy
node web-app/scripts/publish.ts --expect <QA sha256>   # real publish: every check, then the copy only when the build's sha256 is the QA build's
node web-app/scripts/publish.ts --qa-facts           # the storage keys (and course keys), decks, figures, dark slide facts, Ask AI passages and graph facts the browser checklist must use
node web-app/scripts/publish.ts --ci-out <dir>       # the Build site workflow's release build (GITHUB_ACTIONS=true or NOTES_CI=1); WARN when it differs from qa.sha256
```

From the skill folder (course intake, `references/COURSE_INTAKE.md`):

```sh
node scripts/intake.ts inventory "<course folder>" --out /tmp/<course>-intake [--estimate]
node scripts/intake.ts plan <repo>/subjects/<course>-plan/course-plan.json   # check the plan, write COURSE_PLAN.md beside it (never in OneDrive)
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
notes pages, CP0, CP1, CP3, CP4, CP5, CP6, CP7, P5, S9 including a renamed image,
and the raw TeX rule MX1)
on `web-app/scripts/fixtures/intake/`. `node web-app/scripts/subject-icon.check.ts`
runs the page icon's PNG codec (every filter type, the base icon byte for
byte), the badge (pixels inside its box only, two colours, no blending at
32 px), the default letters and `iconBadge` validation. The app's own pure self-checks are
`web-app/src/lib/*.check.ts`: `jumpSettle`, `panel` (side panel layout),
`pinFit`, `courseCore` (course id, shared settings sections, the slides window
hop between parts), `searchNorm` (math symbol normaliser, lecture and slide
aliases), `recapEcho` (answers repeated in a recap row) and `widgetMemoryCore`
(saved widget inputs) and `parserText` (rule MX1's raw TeX spans, `mathSlips`,
and the plain text of math, `texToPlain`) and `tryHash` (a `#try:` link opened
from the address bar); run each with `node <file>`. The dark slides have five:
`src/lib/slideDark.check.ts` (the transform against golden colours, rim
tables and hashes in `web-app/scripts/fixtures/slide-dark/golden.json`, its
contrast tables, the BMP writer), `scripts/slide-dark.check.ts` (the build
plans on synthetic slides, `pdftohtml -xml` parsing on
`fixtures/slide-dark/pages.xml`, the dark.json writer and rule S10),
`src/lib/slideTone.check.ts` (the setting, the Original list, the wire
messages), `src/lib/slideDarkUrl.check.ts` (the URL cache and the job queue)
and `src/lib/slidePixels.check.ts` (the WebCodecs and canvas pixel paths, I420
conversion, the canaries). These all run inside `publish.ts`. The intake
fixture has a `dark.json` so S10 passes there. The themes and slide colours
have `src/lib/themes.check.ts` ("Themes and slide colours" above), also run
by `publish.ts`. Ask AI has `src/lib/askCore.check.ts` ("Ask AI about a
selection" above), also run by `publish.ts`, and its home page half is in
`node <skill>/scripts/site.check.ts`; the Study notes helper extension has
`node <skill>/scripts/helper.check.ts`. The graphs have six, all run by
`publish.ts`: `src/lib/graphExpr.check.ts` (grammar, precedence, every
function, every refusal with its position, the length and depth limits,
prototype names such as `constructor`), `src/lib/graphSpec.check.ts` (one
passing spec per series type, one failing spec per structure rule),
`src/lib/graphScale.check.ts` (linear and log scales, ticks, formats,
snapping, sampling, gaps), `src/lib/graphDraw.check.ts` (the sample graphs at
several widths: no NaN in any primitive, the Amdahl point and limit, stack
tops, hidden series keeping the others' colours, the summary, table rows),
`src/lib/graphLookCore.check.ts` (Match theme for every theme and System,
unknown stored values) and `scripts/graph-checks.check.ts` (every rule G1 to
G17 on `scripts/fixtures/graphs/bad-graphs.md`, one case that fires and one
neighbour that must not, and the fixture's own parts and `--qa-facts` line).
The browser build to check them on is the graph fixture ("Graphs" above).
`node <skill>/scripts/intake.check.ts` (the skill's own scripts, not copied into
projects) covers the inventory (single files, possible duplicates and twins,
the font aware preview), the plan check (page collisions, writers, papers, the
inventory reconciliation, precedence), the plan scaffold (merged ledgers, paper
questions, cited sources with a duty, AGENTS.md), the refusal of a project or
intake folder inside OneDrive or `~/Library/CloudStorage/` (the published
`--output-dir` may be there), and that SKILL.md, UI_ACCEPTANCE.md and the
generated AGENTS.md carry the same browser QA rule.

The section pins have four: `scripts/test-pin-markers.ts` (the parser on
`scripts/fixtures/pin-markers.md`: grammar, placement, the three scopes,
nesting, `none`, the figure in its own stretch, forward pins, chains and
neighbours, the `before`, `lead` and `after` of each stretch,
`withoutPinMarkers` keeping line numbers, and the slide map of a file with
both markers unchanged), `scripts/pin-markers.check.ts` (every annotated line
of `scripts/fixtures/section-pins/bad-markers.md` raises exactly its rules,
FP7 on generated files, a clean file, dormancy, and the fixture's own parts
and `--qa-facts` line), `src/lib/sectionPinsCore.check.ts` (the band, the
neighbour rule, the extents up to the next element and from a figure directly
above, the 85 and 60 percent hand over walked frame by frame, and the timing
of when a change may apply) and `src/lib/keys.check.ts` (single key matching:
`code`, a position name in `key`, a legacy keyCode). These run inside
`publish.ts` too. The browser build to check them on is the section pin
fixture ("Section pins" above).

Developed on: an Operating Systems notes project. Where that project is present,
its fixture `.../OS/notes-kit/fixtures/os-all.config.ts` builds the OS combined
notes (Lectures 3 to 9, real content, decks and widget packs, read only) from
this template, and is the full regression test for template changes. From
`template/web-app`:

```sh
NOTES_PROJECT_FILE=".../OS/notes-kit/fixtures/os-all.config.ts" node scripts/publish.ts --dry-run
```

It must end with `dry run: every check passed`. The fixture's content is read
only, so its `dark.json` (rule S10) is made once from the OS project with a
throwaway config that spreads the fixture and sets `readOnlyContent: false`
with absolute `paths`, then `node scripts/build-slides.ts --dark-meta` from
here (the OS decks are in `.../OS/lecture`). Rerun it when the OS slides are
rebuilt.
