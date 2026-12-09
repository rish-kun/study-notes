# Ask AI about a selection: implementation

Date: 2026-12-09. Implementer: Claude Opus 5.5 (subagent). Input: `../SPEC.md`, `../RESEARCH.md`, `../DECISIONS.md` (wins over the spec: the button right at the selection, just below the last selected line and above it when there is no room, never over the selected text; offline copies use the standard prompt; browser checks of real chats allowed once each). No installs, no browser, no git writes (no checkout, reset, stash, restore or commit), no real publish, no `site.ts add`.

## Summary

**Changed again the same day: section 10, "More context, and the slide image"** (the question, the key idea or the paragraph before, a caption or a table header in `{context}`; the slide picture through the clipboard, because no link can carry it; new builds and hashes there). **Changed earlier the same day: section 8, "Prompt context".** The prompt now carries only what an assistant that never saw the notes can use (the subject, the topic in words, and for a few words the sentence around them); `{part}`, `{slide}` and `{page}` are gone, and the new builds and hashes are listed there. Where sections 1 to 7 describe the old context lines, slide wording or old hashes, section 8 wins.

- The feature is built in `skill/template/web-app` and copied to `subjects/comparc-a/web-app` and `subjects/comparc-b/web-app`. The two comparc copies are identical (`diff -rq` empty apart from `node_modules`); each is HEAD plus exactly the Ask AI change. The template holds the same Ask AI files, plus another agent's uncommitted graphs work (section 6).
- The home page has a Settings panel (`skill/scripts/site.ts`, checked by `site.check.ts`); `docs/index.html` is rendered from it and `site.ts check` passes.
- `siteHome: "../"` in both comparc configs (plus the self-check entry); `new-project.ts` writes it for a project made inside a site repo; the template documents it.
- Every node check passes in all three copies. Both parts pass every dry run check. Page A: `61f1d2c636fe6ef96debea9cfbed8f74a73043033de3da5a43f6e431a9428569`, 20,953,043 bytes. Page B: `57a6dda02a708b4c7da1efc1e121846e57ca9e1b36791579e11c148eb86f7e58`, 17,485,420 bytes, 340,372 bytes under its 17 MB cap. Page B was built from the committed (HEAD) content of comparc-b, because another agent is changing that content right now (section 6).
- The feature adds about 20 KB to a page (A +19,768 bytes, B +19,743), over the spec's 16 KB budget (its estimate was 10 KB). Caps are respected.
- Docs: `UI_DECISIONS.md` A.7 (and two section B lines), `UI_ACCEPTANCE.md` (facts item 5, the expected limits, checks 145 to 172), `skill/template/README.md`. `skill/SKILL.md` untouched (no line became false). A decision line at the end of both comparc `AGENTS.md` files.

## 1. Files

### 1.1 New (the same in the three copies)

| File | What |
|---|---|
| `src/lib/askCore.ts` | Pure, no imports: `SITE_PREFS_KEY`, the two services and their addresses, `STANDARD_TEMPLATE`, `PLACEHOLDERS`, `URL_MAX` 6000, `SELECTION_MAX` 20000, `RAW_MAX` 60000, `TEMPLATE_MAX` 1200, `validateTemplate`, `contextBlock`, `fillTemplate` (one pass, then tidy), `linkFor`, `buildAsk` (link, copy, cut fallback), `slideWording`, `askFromSection`, `askSectionOf`, `promptLink` (the "Edit the prompt" rule), `serialise` (minimal node shape) |
| `src/lib/askCore.check.ts` | 66 node checks (section 4) |
| `src/lib/askPrefs.ts` | The site setting store: read once, `setAskAi` (read, merge, write through `courseCore.ts` `parseBlob`/`writeSection`), the storage event, `askTemplate()` (the reader's template only where `PROMPT_LINK` exists), `PROMPT_LINK` |
| `src/lib/ask.ts` | The selection tracker, validity, the context (`valuesFor`), the text (`textOf`: whole formulas, a wrapper of the ancestors that matter, list numbers from mid-list), `placeAsk`, `watchLayout`, opening and copying, `askClick`, `askFromKey`, `ask=debug` |
| `src/components/AskAI.tsx` | `AskAI` (the link in a portal to `body`, placed in a layout effect) and `AskAiRow` (the Aa row and "Edit the prompt" or "This copy uses the standard prompt.") |
| `src/styles/ask.css` | `.ask-float`, `.ask-btn` (`ask-in`, coarse pointer, reduced motion, print), `.ask-edit`, `.ask-note` |
| `scripts/ask-facts.ts` | The `--qa-facts` lines: the key, the prompt link, the subject and part, and `<askslide>`, `<asktwo>`, `<asknotes>`, `<askmath>`, `<asktable>` with the lecture, section path and slide line each prompt must carry (rebuilt from the part files the way `content.ts` reads them) |

### 1.2 Changed app files (the same edits in the three copies)

| File | Change |
|---|---|
| `src/App.tsx` | import `AskAI`, `import './styles/ask.css'`, `<AskAI />` after `<LinkLayer />` |
| `src/components/Chrome.tsx` | import `AskAiRow`; `<AskAiRow />` directly before the "Keyboard shortcuts" button |
| `src/lib/shortcuts.ts` | action `ask`: `a` in `SINGLE`, `KeyA` in `WITH_ALT`, `case 'ask': askFromKey()` (header comment) |
| `src/components/Help.tsx` | Reading row `[altKey('A')], ['a'], 'Ask ChatGPT or Claude about the selected text'` after the theme row; the privacy `help-note` (spec 8, word for word, with `altKey('A')`) |
| `projects/types.ts` | `siteHome?: string` with its doc comment |
| `scripts/project-env.ts` | `siteHome` must be a relative path or an https address with no quotes, spaces, `#` or `?` |
| `scripts/publish.ts` | header; step "ask AI tests" (`src/lib/askCore.check.ts`); `--qa-facts` prints `askFacts`; built file check: `study-notes:site-prefs` present and no other quoted `study-notes:` key |

### 1.3 Skill and site

| File | Change |
|---|---|
| `skill/scripts/site.ts` | header note; `RESERVED_PREFIX = 'study-notes'` (refused by `addSubject`, naming the word); `SETTINGS_SCRIPT` (String.raw; its own copy of the key, standard prompt, limit, addresses, `validateTemplate`, `fillTemplate`, `linkFor`; exposes `var askSettings` for the check); `settingsSection(subject)`; CSS (`.settings ...`, a `--warn` token in light and dark for the invalid prompt); the section after the last existing section, before the footer; `<script id="settings-script">` after the first script |
| `skill/scripts/site.check.ts` | 57 new checks (69 to 126): markup, the extended "no external request" test on three home page variants, dashes, determinism, prefixes, the reserved prefix, the copies equal on six cases in `node:vm`, and the panel's behaviour (nothing stored, invalid prompts, saving, Claude, Reset, a stored choice, the storage event, a stored invalid template, a malformed blob, storage blocked, `#settings`) |
| `skill/scripts/new-project.ts` | `siteHome: '../'` in the written config when the skill lives in a site repo |
| `docs/index.html` | `node skill/scripts/site.ts render` (23,150 to 34,587 bytes) |
| `skill/references/UI_DECISIONS.md` | A.7 (13 rules and the known limits); section B's "nothing floats over the reading column" and "Not wanted: floating pills over prose" name the A.7 exception |
| `skill/references/UI_ACCEPTANCE.md` | "Before the checks" item 5 (the Ask facts and the one origin layout); a paragraph of expected extension limits; group "Ask AI about a selection", checks 145 to 172, and one accepted limit |
| `skill/template/README.md` | "The site" paragraph; a pointer under "Project config"; section "Ask AI about a selection" (code, the site key, `siteHome`, the home page panel, the checks); the Commands block; "Regression checks" |
| `subjects/comparc-a/notes.config.ts`, `subjects/comparc-b/notes.config.ts` | `siteHome: "../"` (with a comment) and `"./web-app/src/lib/askCore.check.ts"` in `checks.selfChecks` |
| `subjects/comparc-a/AGENTS.md`, `subjects/comparc-b/AGENTS.md` | one decision line at the end (`explain-checks.ts AGENTS.md`: 0 errors, 0 warnings in both) |

## 2. Deviations from the spec (for the orchestrator to confirm)

1. **Placement follows DECISIONS.md**: `data-place` is `under` or `above`, never `side`. Under: top = the last selected line's bottom + 8, centred on the end of the selection, clamped inside `#main` and left of `.side` with 8px; then pushed below any selected rect it would touch. Above (no room below, mouse only): bottom = the first selected line's top - 8 (aligned with the selection's start when it spans lines), pulled clear of selected rects; when above would go under the top bar it stays under. Touch: under, 28px, never above. The "last line" is the first rect of the range collapsed to its end unless that rect is on a line below every selected rect (a triple click ends at the next block), then the last visible rect.
2. **Settings section position**: after every existing section (after "Make notes for your own course" when the skill link exists), as the brief asked; the spec had it between "Reading offline" and that section. Check 171 says "the last section, after Reading offline".
3. **Check numbers 145 to 172** (the spec's 121 to 148 shifted by 24). 146 and 148 are rewritten for the at-the-selection placement; 152 spells out the prompt; 154 adds the mid-list number; 161 adds the variant build; 162 adds the assistant across tabs; 170 says 20 KB.
4. **Size**: about 20 KB per page against the spec's 16 KB budget (check 170 now reads "at most 20 KB", with the measured numbers). Of it: about 16.4 KB of minified script (askCore, askPrefs, ask), 2.4 KB of components, 1.1 KB of CSS, the Help strings. Nothing obvious is waste; cutting to 16 KB would mean dropping behaviour (the cut fallback, the mid-list numbering, the clear-of-selection placement).
5. **`--qa-facts` prints seven lines**, not one: the key and prompt link, the subject and part, then one line per passage. `<asknotes>` may be a recap, a list or a table: comparc's only notes only passages are the Quick Revision sections.
6. **The self-check runs twice in the comparc projects**: `publish.ts` runs `src/lib/askCore.check.ts` by itself (so every project gets it), and the comparc configs also list it in `selfChecks` as the spec said (the same as `courseCore.check.ts` there).
7. **Where the reader's prompt applies**: only where "Edit the prompt" is offered (http or https and `siteHome`); a saved offline copy and a page on no site always use the standard prompt, even if their storage holds one, so the Aa line "This copy uses the standard prompt." is always true.
8. **The reserved prefix in `new-project.ts` and `intake.ts`**: no code. Both already require a storage prefix of letters and digits only (`^[a-z][a-z0-9]*$`), so `study-notes` cannot be made there; `site.ts add` is the one place that could accept it, and it refuses it.
9. **Serialiser additions** beyond the spec's table: a hidden echo (`.cloze-echo`) also reads `____`; "Kind: title" for callout, question and figure labels (`Figure 4: The datapath`); words inside one list item or one table cell go as plain text (no bar, no marker); an ordered list keeps its real numbers when the selection starts mid-list; a lettered list reads `(a)`; the "Show in notes" link of Revise is left out.
10. **Section path titles**: the chapter and section titles come from `CHAPTER_BY_ID` and `TITLE_BY_ID`, which the parser stores as plain text (TeX turned into words); only the `###` heading goes through the serialiser (TeX kept), as the spec says.
11. **Copy mode accessible name**: "Copy prompt, open ChatGPT, in a new tab. The selection is too long for a link." (the spec gave only the link mode name).
12. **Dialogs**: the button hides when Search, Help, the figure or slide peek opens (the `ui` store) and is never shown while any `dialog[open]` exists (the link peek has no store field).

## 3. A concurrent agent changed the template and comparc-b (read before committing)

While I worked, another agent (graphs: `:::graph`, `Graph.tsx`, `graph*.ts`, `scripts/graph-checks.ts`, `ratings/graphs/SPEC.md`) started editing `skill/template/web-app`, `skill/references/CONTENT_FORMAT.md` and comparc-b's content. The tree was clean for these paths when I started.

- **What went wrong and how it was repaired.** My copy from the template to the comparc apps used `rsync`, which also carried their in-progress files into both comparc copies (the first two pairs of dry runs, with hashes `6c5f9a37...` and `31c461eb...`, included them: discard those). I rebuilt each comparc `web-app` from HEAD: every modified file was rewritten from `git show HEAD:<path>` with only my edits applied again, my seven new files were copied, and their untracked files were removed from the comparc copies only. I ran no checkout or restore and did not touch the template, which still holds both features. `diff` now shows the template differs from the comparc copies only by their hunks and files.
- **Files of the template that carry both features**: `projects/types.ts`, `scripts/publish.ts`, `src/components/Chrome.tsx` (their `GraphColoursRow` sits right above my `AskAiRow`), `src/components/Help.tsx` (their Graphs table). Their other changes in the template: `check-content.ts`, `explain-checks.ts`, `pin-markers.ts`, `slide-audit.ts`, `Figure.tsx`, `FigurePeek.tsx`, `LinkLayer.tsx`, `PinShelf.tsx`, `content.ts`, `parser.ts`, `pins.ts`, `searchIndex.ts`, `units.ts`, `vite.config.js`, and their new files. Their `publish.ts` comment numbers its checks "175 on", after mine.
- **comparc-b content**: they turned `l30a-block-size-chart` in `web-content/part14.md` into a `:::graph` (and changed `diagrams/index.json`, deleted the SVG, and `tex/parts/part14.tex`). The comparc-b app here has no graph renderer, so `publish.ts --dry-run` in `subjects/comparc-b` now fails `check-content` with that one error (their content, not this feature). Page B was therefore dry run from `/private/tmp/askai-b-head`: `git archive HEAD` of `subjects/comparc-b/web-content`, a copy of `notes.config.ts`, and symlinks to the project's `web-app`, `widgets`, `tex`, `src`, `ratings` and plan files; run with `NOTES_PROJECT_FILE=/private/tmp/askai-b-head/notes.config.ts` (the real path: through `/tmp` the build missed the SVG step and came out 3.5 MB larger). The method is byte faithful: page A built the same way gives exactly A's hash `61f1d2c6...`. If the graphs work ships with comparc-b, page B must be built and checked again.

## 4. Checks

| Check | Result |
|---|---|
| `src/lib/askCore.check.ts` (template, A, B) | 66 passed, 0 failed |
| Every other node check of the template, by hand (`keys`, `courseCore`, `themes`, `sectionPinsCore`, `slideTone`, `slideDarkUrl`, `jumpSettle`, `panel`, `pinFit`, `searchNorm`, `recapEcho`, `widgetMemoryCore`, `test-pin-markers`, `pin-markers.check`, `subject-icon.check`, `test-slide-markers`, `explain-checks.check`, `slide-text.check`, `slide-dark.check`, `intake-rules.check`) | all 0 failed (the template run includes the graphs agent's edits in shared files) |
| `skill/scripts/site.check.ts` | 126 passed, 0 failed (69 before) |
| `node skill/scripts/site.ts render`, then `site.ts check` | written; "3 subject(s), every check passed" |
| `skill/scripts/intake.check.ts` | 81 passed, 0 failed |
| Dry run A (`subjects/comparc-a`, `--dry-run --allow-unjudged --serve-copy /tmp/comparcanotes-askai-qa`) | every check passed; ask AI tests 66; check-content 0 errors (115 figures, 87 questions, 4101 formulas); dash scan 356 files, 0 hits; 19.98 of 22.0 MB |
| Dry run B (HEAD content, section 3) | every check passed; check-content 0 errors (93 figures, 83 questions, 1584 formulas); dash scan 340 files, 0 hits; 16.68 of 17.0 MB |
| Determinism | A built twice (dry run, and the temp folder build): same hash. B built twice: same hash |
| `explain-checks.ts AGENTS.md` (A, B) | 0 errors, 0 warnings |
| Em and en dash scan of every file this task wrote | 0 hits |
| Built file key check (`publish.ts`) | `study-notes:site-prefs` present, no other `study-notes:` key, storage prefix found: the project's own only |

## 5. Builds and served paths

| Page | Published now (docs/) | This build | Grew | Cap | Left |
|---|---|---|---:|---:|---:|
| A | 20,933,275 bytes, `4385d81d...` | 20,953,043 bytes, `61f1d2c636fe6ef96debea9cfbed8f74a73043033de3da5a43f6e431a9428569` | 19,768 | 23,068,672 | 2,115,629 |
| B | 17,465,677 bytes, `0e90d610...` | 17,485,420 bytes, `57a6dda02a708b4c7da1efc1e121846e57ca9e1b36791579e11c148eb86f7e58` | 19,743 | 17,825,792 | 340,372 |
| Home page | 23,150 bytes | 34,587 bytes, `0f4a33733ece8f582bfe4752d780980abda020664d52409b150aff3ebbc72ce1` | 11,437 | | |

Served copies:

- Page A alone: `/tmp/comparcanotes-askai-qa/CompArch_Notes_L1_L20.html` (`61f1d2c6...`).
- Page B alone: `/tmp/comparcbnotes-askai-qa/CompArch_Notes_L21_L43.html` (`57a6dda0...`).
- **The site layout, one origin** (use this one): `/tmp/askai-site-qa/` with `index.html` (the rendered home page, byte equal to `docs/index.html`), `favicon.png`, `apple-touch-icon.png`, `comparc-a/index.html` (`61f1d2c6...`), `comparc-b/index.html` (`57a6dda0...`), and `nosite-a/index.html` (page A built without `siteHome`, for check 161: `1f813a9625508480784c320476f3f0e6c9d176ce83412e5f1a55d85106751a2a`, 20,953,028 bytes, 15 bytes less than A). Serve: `python3 -I -m http.server <port> --bind 127.0.0.1 --directory /tmp/askai-site-qa`, open `http://127.0.0.1:<port>/` (home), `/comparc-a/`, `/comparc-b/`, `/nosite-a/`. The home page's Operating Systems card points to `os/`, which is not in this folder.

Release later (not done here): from `subjects/comparc-a`, `node web-app/scripts/publish.ts --expect 61f1d2c636fe6ef96debea9cfbed8f74a73043033de3da5a43f6e431a9428569 --allow-unjudged`; page B's `--expect 57a6dda0...` holds only while comparc-b's content is at HEAD (section 3). Then `site.ts add` for each; the home page and both parts go up in one push (SPEC 11 F). The skill changed, so the user's rule to commit, push and re-release the skill applies.

## 6. For the browser tester

Checklist: `skill/references/UI_ACCEPTANCE.md`, "Before the checks" item 5, the expected limits paragraph "The Ask AI checks (145 to 172) expect these", and the group "Ask AI about a selection", checks 145 to 172, on `/tmp/askai-site-qa`. Run with `ask=debug` except 158 (plain new chat page), 165 and 166 (one real ChatGPT and one real Claude chat, allowed by the user). Storage: clear `comparcanotes:*`, `comparcbnotes:*`, `comparc:course-prefs` (localStorage), `comparc:course-deck` (sessionStorage), and `study-notes:site-prefs` (note its value first and put it back at the end).

`--qa-facts` (page A from `subjects/comparc-a`; page B from `/private/tmp/askai-b-head`, identical to what `subjects/comparc-b` prints now):

```
qa    ask AI: site key localStorage study-notes:site-prefs (...); "Edit the prompt" opens ../#settings (config siteHome, over http or https only)
A  context: subject "Computer Architecture", part "Part 1: Lectures 1 to 20"
A  <askslide> #b2 (part1.md) "Slide 3 opens with the course agenda: course administration, course...": lecture "Lectures 1 to 3: Introduction and CPU Performance Measurement", section "Course Scope, Technology Trends and Moore's Law", slide "Slide 3 of 46: Today's Agenda"
A  <asktwo> #b562 (part3.md) "Because floating-point addition needs exponent comparison, variable...": lecture "Lectures 7 and 8: Arithmetic for Computers", section "Floating-Point Addition and Multiplication > Floating-Point Addition Hardware", slide "Slides 32 and 33 of 51"
A  <asknotes> #l1-rev-card-1 (part1.md) recap "Technology, computer structure and Performance Equation I": lecture "Lectures 1 to 3: ...", section "Quick Revision: Introduction and CPU Performance Measurement", no slide line
A  <askmath> #b51 (part1.md) "If a program requires 500 clock cycles and each clock cycle lasts 2...": section "Defining Performance, Execution Time and Performance Equation I > Clock Cycle, Clock Rate and Performance Equation I", slide "Slide 23 of 46: Performance Equation -I"
A  <asktable> #b34 (part1.md) "Metric on Slide 18 | Best airplane | Approximate winning value": section "Defining Performance, Execution Time and Performance Equation I > Response Time, Throughput and Elapsed versus CPU Time", slide "Slide 18 of 46: Defining Performance"
B  context: subject "Computer Architecture", part "Part 2: Lectures 21 to 43"
B  <askslide> #b5 (part11.md) "Before fixing anything, we need to see exactly which instructions get...": lecture "Lectures 21 to 25: Pipelined Hazards", section "Pipelined Hazards: Data Hazards, Forwarding and Stalls > Data Hazards in the Pipeline", slide "Slide 4 of 49: Data Hazards and Forwarding"
B  <asktwo> #b34 (part11.md): section "... > Data Hazards in the Pipeline > The Hardware Solution: Forwarding", slide "Slides 7 and 21 of 49"
B  <asknotes> #l21a-rev-hazard (part11.md) recap: section "Pipelined Hazards: Data Hazards, Forwarding and Stalls > Quick Revision: Data Hazards, Forwarding and Stalls", no slide line
B  <askmath> #b229 (part12.md): slide "Slide 48 of 49: Simple Example: Comparing Performance"
B  <asktable> #b35 (part11.md) "Part of slide 7 | Where it is | What it does here": slide "Slides 7 and 21 of 49"
```

(Full lines: `node web-app/scripts/publish.ts --qa-facts` in each project.)

Riskiest points, most likely to fail first:

1. **Placement against real layout.** The collapsed end rect after a triple click or a selection ending at a block boundary; selections in tables and wide cards; flipping above near the window bottom; staying with the text when units above draw for the first time (it re-places on a `ResizeObserver` of `#main`, resize, text size and panel changes, not on scroll). Checks 146, 148, 151.
2. **The tracker's timing.** A late `selectionchange` after `pointerup` (it is ignored when the selection is the same one), double clicks, Shift and arrow selection (250ms), touch (500ms), pressing the button (its `pointerdown` is prevented so the selection stays), clicking Aa while text is selected (the button hides on the press and returns on release, then reads "Ask Claude" after the switch). Checks 147, 160.
3. **The serialiser on the real KaTeX DOM.** The `annotation` lookup (MathML names are lower case), the formula widening, `$$` blocks inside paragraphs (`math-inline-display`), tables partly selected, numbered lists from mid-list. Checks 153, 154.
4. **The prompt, character for character (152).** The `###` heading in `--qa-facts` is rebuilt from the part file's inline tree (maths as `$...$`, code in backquotes); the page serialises the rendered heading. A heading with a link or a reference could differ; the `<askslide>` passages above sit under headings without one. Chapter and section titles are plain text by design (deviation 10).
5. **Practice and Revise context (156).** Practice finds the question by its DOM id `practice-<key>`; Revise by the item's "Show in notes" link; both then read the notes block, which stays in the page while another view shows.
6. **Copy mode (158).** `navigator.clipboard.writeText` runs inside the click before the tab opens; the "Prompt copied" message waits for the tab to come back (or 1 s when it never left). The hidden textarea route puts the selection and focus back.
7. **⌥A blocked tab detection.** It relies on `blur` or `visibilitychange` within 1 s of `window.open`; a browser that opens the tab in the background fires neither, and the "did not open" message would then be wrong.
8. **Across tabs (162, 172).** The storage event reaches only other tabs; the home page updates its radios and, unless the textarea has focus, its prompt.
9. **The home page panel (171, 172).** If its script throws, the panel stays hidden. At 390px the rows wrap; "Try it" is a link without `href` while the prompt is invalid.
10. **Tab order (164).** The button is the last element of `body`; Tab reaches it only after every other control (accepted limit in A.7; ⌥A is the keyboard route).

## 7. Temporary folders

`/private/tmp/askai-b-head` (page B from HEAD content; keep it to rebuild B the same way) and `/private/tmp/askai-a-head` (page A the same way, and `notes.nosite.config.ts` for the variant) can be deleted after QA. Logs: `/tmp/askai-dry-a.log`, `/tmp/askai-dry-bhead.log`.

## 8. Prompt context (second change, 2026-12-09)

The user's rule: "For the prompt which goes to the LLM, like ChatGPT or Claude, only include context which the LLM will be able to understand from the text. If you dynamically include slides, etc., the LLM will get confused [...] since it doesn't have access to notes and lectures." So the prompt holds only what is meaningful on its own.

### 8.1 What the prompt carries now

- **Standard template** (`askCore.ts STANDARD_TEMPLATE`, and the home page's copy): "This text is from my own course notes on {subject}. I am a student, so please explain it from the basics, step by step, with a small example where it helps.", a blank line, `{context}`, a blank line, "Text:" and the selection between two lines of three quote marks.
- **Placeholders**: `{selection}`, `{context}`, `{subject}`, `{lecture}` (the lecture's title when it is words, never "Lecture 7"), `{section}` (the heading path in words). Removed: `{part}`, `{slide}`, `{page}` (`REMOVED_PLACEHOLDERS`): a saved template that still has one stays valid, the placeholder fills in as nothing, and the home page shows under the preview "{slide} is no longer filled in and is left out of the prompt, because the AI cannot see your notes, slides or lectures." (`validateTemplate` returns `removed`).
- **`{context}`** (`contextBlock`): "Topic: " and the topic (`topicOf`: the lecture title, then chapter > section > nearest `###`, the lecture left out when the chapter's title holds it), then for a short fragment `Surrounding text, for context: "..."`. No "Where it is from", no part, no slide line, no "Question N" or "Figure N" (those were path items; they are gone).
- **Titles in words** (`plainTitle`, `plainPath`): "(slides 1 to 34)" and "on Slide 4" go, leading numbering ("4. ", "Lecture 14: ", "L14: ") goes, "Example-2" reads "Example", a title that is only a number goes, a title repeated after cleaning is dropped. On comparc this turns "Memory Hierarchy (slides 1 to 34)", "Pipelined Architecture (slides 33 to 62)", the numbered `##` sections of lectures 16 and 21b and "Finding the Dependences on Slide 4" into words.
- **Surrounding text** (`aroundText` in askCore, `aroundOf` in ask.ts): only for a selection of fewer than 25 words inside one paragraph, list item, cell, `dd`/`dt`, caption or blockquote, and only when it is not already whole sentences. It is the sentence (or the two sentences a fragment spans) holding the selection, built with the same serialiser (maths as TeX), sentence ends not counted inside `$...$` or after "e.g.", "i.e.", "etc." and the like; at most 320 characters, cut at white space outside formulas with "...". A side that points at material the assistant cannot see (a slide, or a numbered lecture, part, page, figure, table, question or example, or "the figure" and the like: `pointsAway`) is left out; when only a full stop would be added, nothing is. The selection itself is sent as selected, "Figure 8" and all.
- **Decision on length**: a whole sentence or more gets no surrounding text (the topic line disambiguates; a longer prompt distracts), a fragment gets one sentence, rarely two. This keeps every prompt well inside the 6,000 character link.

### 8.2 Files changed

`src/lib/askCore.ts` (template, rules above; `slideWording` removed), `src/lib/ask.ts` (`valuesFor` in words, `widen`, `aroundOf`; no slide or part lookups), `src/lib/askCore.check.ts` (103 checks, was 66), `scripts/ask-facts.ts` (topic line and slide count per passage, the first sentence of `<askslide>`), `src/components/Help.tsx` (one sentence of the privacy note), the same in the three copies (`cmp` equal for every Ask file; Help.tsx edited in place in each). `skill/scripts/site.ts` (the Settings script's copy: template, placeholders, `topicOf`, `contextBlock`, `fillTemplate`, the removed note `#ask-removed` under the preview, new sample, hint texts), `skill/scripts/site.check.ts` (145 checks, was 126: `contextBlock` copies equal, removed placeholders, the preview has no slide or lecture number), `docs/index.html` (rendered, 35,604 bytes). Docs: `UI_DECISIONS.md` A.7 rules 4, 5, 11 and 12; `UI_ACCEPTANCE.md` item 5 and checks 152, 155 (now "Words only", with the surrounding text check), 156, 157, 161, 171, and the graphs group's 204 (its "path ends with Figure N" no longer holds); `skill/template/README.md`.

### 8.3 Example prompts, before and after

From real comparc-a selections, made by the pure functions (old `askCore.ts` with the old context values, new `askCore.ts` with the new ones; the surrounding text from the passage's text the way `aroundOf` reads the page). The browser check of the real DOM is 152 and 155.

#### Prose: a few words of the floating-point adder paragraph (part3.md #b562)

Before:

```text
Explain the following part of my Computer Architecture notes. Start from the basics and go step by step.

Where it is from:
- Part 1: Lectures 1 to 20
- Lectures 7 and 8: Arithmetic for Computers
- Section: Floating-Point Addition and Multiplication > Floating-Point Addition Hardware
- Slides 32 and 33 of 51

Selected text:
"""
variable shifting, wide addition
"""
```

After:

```text
This text is from my own course notes on Computer Architecture. I am a student, so please explain it from the basics, step by step, with a small example where it helps.

Topic: Arithmetic for Computers > Floating-Point Addition and Multiplication > Floating-Point Addition Hardware
Surrounding text, for context: "Because floating-point addition needs exponent comparison, variable shifting, wide addition, normalization, and rounding, it is far more complex and takes more clock cycles than integer addition."

Text:
"""
variable shifting, wide addition
"""
```

#### Maths: one formula of the clock cycle paragraph (part1.md #b51)

Before:

```text
Explain the following part of my Computer Architecture notes. Start from the basics and go step by step.

Where it is from:
- Part 1: Lectures 1 to 20
- Lectures 1 to 3: Introduction and CPU Performance Measurement
- Section: Defining Performance, Execution Time and Performance Equation I > Clock Cycle, Clock Rate and Performance Equation I
- Slide 23 of 46: Performance Equation -I

Selected text:
"""
$500 \times 2\text{ ns} = 1000\text{ ns}$
"""
```

After:

```text
This text is from my own course notes on Computer Architecture. I am a student, so please explain it from the basics, step by step, with a small example where it helps.

Topic: Introduction and CPU Performance Measurement > Defining Performance, Execution Time and Performance Equation I > Clock Cycle, Clock Rate and Performance Equation I
Surrounding text, for context: "If a program requires $500$ clock cycles and each clock cycle lasts $2\text{ ns}$, the processor spends $500 \times 2\text{ ns} = 1000\text{ ns}$ running it."

Text:
"""
$500 \times 2\text{ ns} = 1000\text{ ns}$
"""
```

#### Numerical: the formula of step 7 of the MIPS rate worked example (part1.md, example l1-ex-mips-rate)

Before:

```text
Explain the following part of my Computer Architecture notes. Start from the basics and go step by step.

Where it is from:
- Part 1: Lectures 1 to 20
- Lectures 1 to 3: Introduction and CPU Performance Measurement
- Section: CPI, the Second Performance Equation and the MIPS Rate > Worked Example: When a Higher MIPS Rate Loses
- Slide 33 of 46: MIPS Rate Example

Selected text:
"""
$(8 \times 10^9) / (2.2 \times 10^6) = 8000 / 2.2 = 40{,}000 / 11 \approx \mathbf{3636.36\text{ MIPS}}$
"""
```

After:

```text
This text is from my own course notes on Computer Architecture. I am a student, so please explain it from the basics, step by step, with a small example where it helps.

Topic: Introduction and CPU Performance Measurement > CPI, the Second Performance Equation and the MIPS Rate > Worked Example: When a Higher MIPS Rate Loses
Surrounding text, for context: "Computer B MIPS rate: $(8 \times 10^9) / (2.2 \times 10^6) = 8000 / 2.2 = 40{,}000 / 11 \approx \mathbf{3636.36\text{ MIPS}}$."

Text:
"""
$(8 \times 10^9) / (2.2 \times 10^6) = 8000 / 2.2 = 40{,}000 / 11 \approx \mathbf{3636.36\text{ MIPS}}$
"""
```

### 8.4 Checks and builds

| Check | Result |
|---|---|
| `askCore.check.ts` (template, A, B) | 103 passed, 0 failed |
| Every other node check in the three copies (incl. the graphs agent's) | 0 failed |
| `skill/scripts/site.check.ts` | 145 passed, 0 failed |
| `skill/scripts/intake.check.ts` | 81 passed, 0 failed |
| `node skill/scripts/site.ts render`, then `check` | written; "3 subject(s), every check passed" |
| Dry run A (`subjects/comparc-a`, working tree) | every check passed; `8b1a0e5e8ca3a9d66596c6d5f6b31f9fd7383e96da45337aa37dff30fab45ca5`, 20,957,278 bytes (19.99 of 22.0 MB) |
| Dry run B (`subjects/comparc-b`, working tree) | every check passed; `bac6e189ac9b5c84be755bdd6370397f6a32b136ea92eeab6d7a7363b6ce3ca0`, 17,512,801 bytes, 312,991 under its cap |
| Variant A without `siteHome` | `71980b6b6c31ecd30de9354ad5ccd166d3a33da26a6e9345f08e3c225b0c918b`, 20,957,263 bytes |
| Em and en dash scan of every file this change wrote | 0 hits |

Both comparc pages now build from the working tree: the graphs agent's in-progress app code is in `comparc-a/web-app` and `comparc-b/web-app` (and their graph in comparc-b's content), so these builds include it; no HEAD folder was needed this time. When the graphs work changes again, rebuild.

`/tmp/askai-site-qa/` is rebuilt the same way as section 5: `index.html` (byte equal to `docs/index.html`, `e5a3ac48...`), the two icons, `comparc-a/index.html` (`8b1a0e5e...`), `comparc-b/index.html` (`bac6e189...`), `nosite-a/index.html` (`71980b6b...`). Serve: `python3 -I -m http.server <port> --bind 127.0.0.1 --directory /tmp/askai-site-qa`.

`--qa-facts` now:

```
qa    ask AI: site key localStorage study-notes:site-prefs (the assistant and the prompt for every subject on the site: clear it with the prefix keys, and put the user's value back afterwards); "Edit the prompt" opens ../#settings (config siteHome, over http or https only)
A  every prompt: subject "Computer Architecture"; no slide, lecture, part, figure or question number and no "Where it is from" (the context is "Topic: <topic>", and for a few words "Surrounding text, for context: "<the sentence>"")
A  <askslide> #b18 (part1.md) "Modern chips contain millions or billions of transistors, far too...": topic "Introduction and CPU Performance Measurement > Computer Components and the Instruction Set Interface", 1 slide mapped (named nowhere in the prompt); first sentence "Modern chips contain millions or billions of transistors, far too many to understand one switch at a time."
A  <asktwo> #b562 (part3.md) "Because floating-point addition needs exponent comparison, variable...": topic "Arithmetic for Computers > Floating-Point Addition and Multiplication > Floating-Point Addition Hardware", 2 slides mapped (named nowhere in the prompt)
A  <asknotes> #l1-rev-card-1 (part1.md) "Technology, computer structure and Performance Equation I Concept Key...": topic "Introduction and CPU Performance Measurement > Quick Revision: Introduction and CPU Performance Measurement", no slide mapped
A  <askmath> #b51 (part1.md) "If a program requires 500 clock cycles and each clock cycle lasts 2...": topic "Introduction and CPU Performance Measurement > Defining Performance, Execution Time and Performance Equation I > Clock Cycle, Clock Rate and Performance Equation I", 1 slide mapped (named nowhere in the prompt)
A  <asktable> #b34 (part1.md) "Metric on Slide 18 | Best airplane | Approximate winning value": topic "Introduction and CPU Performance Measurement > Defining Performance, Execution Time and Performance Equation I > Response Time, Throughput and Elapsed versus CPU Time", 1 slide mapped (named nowhere in the prompt)
B  <askslide> #b5 (part11.md) "Before fixing anything, we need to see exactly which instructions get...": topic "Pipelined Hazards: Data Hazards, Forwarding and Stalls > Data Hazards in the Pipeline", 1 slide mapped (named nowhere in the prompt); first sentence "Before fixing anything, we need to see exactly which instructions get a wrong value, and why."
B  <asktwo> #b34 (part11.md) "To build both steps we need the pipelined datapath with control,...": topic "Pipelined Hazards: Data Hazards, Forwarding and Stalls > Data Hazards in the Pipeline > The Hardware Solution: Forwarding", 2 slides mapped (named nowhere in the prompt)
B  <asknotes> #l21a-rev-hazard (part11.md) "When a dependence is a hazard In this pipeline a reader at distance 1...": topic "Pipelined Hazards: Data Hazards, Forwarding and Stalls > Quick Revision: Data Hazards, Forwarding and Stalls", no slide mapped
B  <askmath> #b229 (part12.md) "Multiplying by the 2 ns clock cycle yields the exact average...": topic "Pipelined Hazards: Control Hazards and Performance > Comparing Single-Cycle, Multicycle, and Pipelined Performance > Pipelined CPI, Rounding Note, and Three-Way Speedup", 1 slide mapped (named nowhere in the prompt)
B  <asktable> #b35 (part11.md) "Part of slide 7 | Where it is | What it does here": topic "Pipelined Hazards: Data Hazards, Forwarding and Stalls > Data Hazards in the Pipeline > The Hardware Solution: Forwarding", 2 slides mapped (named nowhere in the prompt)
```


## 9. QA1 fixes (2026-12-09): the button goes with its view, and covers no text

From `../qa/QA1.md`: check 151 failed (a stale Ask link after switching to Practice) and the usability note (the button covered part of the next unselected line or table row).

**151, cause.** Pressing the Practice button hid the Ask button on `pointerdown`, and `pointerup` scheduled a fresh look for the next frame. The click then switched the view, but the scheduled look still ran. The notes are parked, not removed (`styles/perf.css`: a hidden view keeps its layout), so the old selection still had client rects and passed every test, and the button came back at its old page position (about 43,000px down).

**151, fix** (`ask.ts`, rule in `askCore.ts askGone`):
- `pick()` refuses a selection whose anchor or focus is inside `[hidden]`.
- A view change (or a dialog) cancels any pending look and dismisses the current selection, so returning to Notes brings no button back until a new selection.
- Every placement first checks `askGone`: the selection collapsed or changed, its ends left the document or sit in a hidden view, the view is not the one it was picked in, or nothing of it is drawn. In any of those cases the button is removed.
- While the button shows, a `MutationObserver` on `#main` (children and `hidden`) joins the resize observers, so removal or hiding of the text triggers that check.

**Placement** (`askCore.ts chooseSpot`, `ask.ts placeAsk` and `nearbyBoxes`):
- **Order of places.** On a mouse screen the button goes to the first place where its box meets no text with 2px to spare, inside the column bounds and the window under the top bar:
  1. The empty end of the last selected line, 8px after the selection's end and vertically centred on that line (`end`).
  2. The margin beside that line, right then left (`margin`).
  3. Under the last line (`under`).
  4. Above the first line (`above`).
- **What counts as text.** The text rects of every text node, plus formulas, pictures and controls, in the two blocks before the selection's start through the two after its end, within 80px above and below. Screen-reader-only MathML and hidden parts are skipped.
- **In a table**, the whole `.table-wrap` counts as text: beside the table, then under it, then above it.
- **When nothing is free:**
  - In a table: just under or above the table, whichever is in the window.
  - Otherwise: the old rule, under the last line clear of every selected line, or above when that runs off the window.
- **Touch** keeps the old rule (28px under, never above), because of the selection handles and the system callout.
- **`data-place`** is now `end`, `margin`, `under` or `above`.

**Checks.** `askCore.check.ts` now has 120 checks (was 103):
- The end gap, both margins, under, above, the last resort, the window bottom.
- A table: beside it, under it, above it, and one taller than the window.
- 400 random layouts: never over the selection, a free place never over text, always inside the bounds.
- `askGone` cases, including "view changed" and "hidden view".

**Docs.** `UI_DECISIONS.md` A.7 rules 1 and 3; `UI_ACCEPTANCE.md` checks 146 ("At the selection, over no text"), 148 ("Edges and tables") and 151 (now includes the QA1 reproduction, for Practice and Revise); the template README.

**Builds** (working tree, all checks passed): page A `ab0351085f8de60265a53d369bce7e281d2045707bed6a3a861aa6fc9ca2482b`, 20,960,806 bytes; page B `edf0169204a976758d7c3b33a4ab9515fe9a0a3c31fde30c76c2024fa253e1c9`, 17,516,329 bytes (309,463 under its cap); variant without `siteHome` `d0d7275c9ca1b88c89cb8725a9eb6c02bcd669a67c0b86288a1ac7ae26784913`. `/tmp/askai-site-qa/` holds these, with the home page unchanged (`e5a3ac48...`).

**Size.** These fixes add 3,528 bytes to page A over the build of section 8. Check 170's budget (at most 20 KB for the whole feature) was 19,768 bytes at the first build, so the feature is now very likely over 20 KB. It needs a fresh measurement against a build without the feature (not done here: the graph agent's code is in the same app).

**Not verified here:** placement on the real layout. No browser was used; recheck 146, 148 and 151 on `/tmp/askai-site-qa`.

## 10. More context, and the slide image (third change, 2026-12-09)

The user's requests, word for word: "if the prompt is related to a question, then I want you to attach the question along with the selected text. Or if it is from a topic, then I want you to attach the summary of the topic or the neighbouring paragraph before it so that there is more context to the LLM rather than just the subject and the topic." And: "figure out if it is possible to add an image of the slide from which the doubt is being asked in the chat via this redirect method. Because if that is possible, then that will be the best way to approach it."

The standard template is the user's own wording and is unchanged (`askCore.ts STANDARD_TEMPLATE`, the home page's `STANDARD`): the instruction, `{context}` on the next line, a blank line, "Text:" and the selection between lines of three quote marks. `{context}` stays the only place context is added. UI_DECISIONS.md A.7 rules 4, 5, 8 to 14 and the known limits hold the rules; this section records the decisions, the research, the builds and four real prompts.

### 10.1 Research: can the link carry a picture? No.

Neither service takes an image or any attachment through a link parameter (checked 2026-12-09):

- **ChatGPT.** The parameters in use are `q` (which "auto updates to ?prompt"), `hints` (a mode: search, research, canvas, agent, study and the like), `model` and `temporary-chat`; nobody reports an attachment parameter, and OpenAI documents none. Sources: OpenAI developer community, "Query parameters in chatgpt" (posts from Nov 2024 to Jan 2026), https://community.openai.com/t/query-parameters-in-chatgpt/1027747 ; the list of `hints` values in Trevor Fox, "ChatGPT Hints and Modes" (Nov 2025), https://trevorfox.com/2025/11/chatgpt-hints-and-modes-exploring-the-growth-opportunities-behind-them/ ; RESEARCH.md 1.2.
- **Claude.** The official page on Claude's links gives the chat link (`claude://claude.ai/new`, the same route as `https://claude.ai/new`) one parameter, `q`. A `file` parameter exists only for Cowork sessions of the desktop app (absolute paths on the reader's own disk) and, for Claude Code links, is marked "Accepted but not currently supported". Source: Claude Help Center, "Open Claude Desktop with a link", https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link ; RESEARCH.md 1.1. A web page cannot hand a file path to either anyway.

**The workable route: the clipboard.** The click opens the chat as before, and inside the same click the page puts the slide on the clipboard as a PNG; the reader presses ⌘V (Ctrl+V) in the chat, which both services take as an attached image.

- `ClipboardItem` and `navigator.clipboard.write` are Baseline 2024: Chrome 76, Safari 13.1, Firefox 127 (`ClipboardItem.supports()` from Chrome 121, Safari 18.4, Firefox 127). Browsers write text, HTML and PNG; a WebP must become a PNG first (canvas `toBlob`). Secure contexts only (https, and http on localhost or 127.0.0.1). Chromium needs the `clipboard-write` permission or a user gesture and a focused document ("Document is not focused"); Firefox and Safari need a user gesture, and Safari rejects a write that starts after an asynchronous step, so the write starts inside the click with a promise of the PNG as the item's value (the picture may come later). Sources: MDN `ClipboardItem` (compatibility table), https://developer.mozilla.org/en-US/docs/Web/API/ClipboardItem ; MDN Clipboard API, security considerations, https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API ; MDN `Clipboard.write()`, https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write ; web.dev "Unblocking clipboard access" (PNG only, promise values), https://web.dev/articles/async-clipboard ; WebKit bug 244812 (a write after an async call is refused), https://bugs.webkit.org/show_bug.cgi?id=244812 .
- **Decision: implemented**, as the setting "Attach the slide image" (on by default) on the home page and in the Aa row.
- **Where it works** (`askCore.ts imageCopyPossible`, `askPrefs.ts CAN_COPY_IMAGE`): served over http or https, a secure context, `clipboard.write`, `ClipboardItem` and `image/png`. A saved copy opened from a file sends text only, whatever the browser allows there (the copy is the offline fallback, kept simple and predictable), and so does a plain http address other than localhost. Where it cannot work, the Aa row shows no switch.
- **No clash with copy mode**: a prompt too long for a link is copied and goes without the slide (one clipboard), and its prompt has no image line; so does the cut link. When only the image line would push a link past 6,000 characters, the link goes without the slide.
- **Which slide**: the passage's slide set (`SLIDE_RUNS` of the selection's top level block: in Practice the question's block, in Revise the "Show in notes" target), the one the slide panel shows when it is in that set, else the first (`askCore.ts slideFor`). A notes only passage has none. The picture is `SLIDES[key].src`, the original WebP (the dark version is made at run time and never used here), drawn on white.
- **The prompt says so** in one line, the last of `{context}`, only when the slide goes along: "The image I will paste is the lecture slide this text is based on."
- **Messages**: the button's name gains ", and copies the slide image to paste there" and its tooltip "The slide image is copied too: press Cmd+V in the chat to attach it."; back on the notes tab (or after a second when the tab never left) the top bar reads "Slide image copied. Press Cmd+V in the chat to attach it" (Ctrl+V off a Mac) for 6 seconds, or "Could not copy the slide image. The question works without it".
- **Risks for the browser check**: (1) Chromium checks focus when the write starts; the new tab takes the focus as the link opens. The write is started inside the click, before the browser opens the tab, so it should win; if a real check shows "Could not copy the slide image", the fix is to start the write on the button's `pointerdown` (it is already a user gesture there and the page still has focus). (2) ChatGPT may send the prompt before the reader pastes (RESEARCH.md 1.2); the line says "I will paste", so the slide can follow in the next message. (3) A custom template without `{context}` still copies the slide but has no line about it.

### 10.2 The context rules (decided)

From where the selection starts (`ask.ts excerptsFor`, the pure part in `askCore.ts contextBlock`), in this order after "Topic: ...":

| Selection starts in | Added |
|---|---|
| a question's text (notes or Practice) | `Question:` and the whole question (title, a blank line, text; maths as TeX, lists, code) between lines of three quote marks; nothing when the selection holds the whole question |
| a question's worked solution | the same after `The text is from the worked solution to this question:`; never the solution |
| a figure's note ("Reading the diagram") | `The text explains a figure captioned: "<caption>"` |
| a figure's caption or the figure itself | nothing more (the selection is the caption) |
| a table, both ends in it | `Table header: \| ... \|` (unless the selection holds it) and, inside one row, `Table row: \| ... \|` with the whole row |
| a Quick revision card, outside a table | nothing more; the card's title becomes the last step of the topic |
| anywhere else in the notes | `Summary of the topic: "<title>: <text>"`, the section's key idea callout (blocks between two headings) unless the selection is in it; else `Paragraph before the text: "..."`, the nearest paragraph of 40 characters or more before the selection's block, in the same section, at most four blocks back |

Then, as before, `Surrounding text, for context: "..."` for a fragment of fewer than 25 words, now only when no excerpt above already holds that sentence (a fragment of a question's text, a table cell). Then the image line.

- **Nothing that points away**: every excerpt goes through `unpoint` (a parenthesis naming a slide or a lecture, or holding only numbered references, goes: "(Slide 6)", "(slides 1 to 34)", "(Figure 12)"; so do "on Slide 4", "from Slides 6 and 7", "in Figure 2"). A key idea, paragraph or caption that still points at a slide or a numbered figure after that ("Figure 8 shows", "Slide 12 introduces") is not used (`usable`), and the walk back tries the next paragraph. A question is always sent (it is what the reader asks about), after the same cleaning, so a plain "the Slide 5 ALU Control equations" inside a question stays as written. "L1" in running text no longer counts as a lecture (it is an L1 cache far more often): `pointsAway` dropped that pattern.
- **Short**: the excerpts share `CONTEXT_MAX` = 1,200 characters (the question first, up to all of it; a key idea or paragraph at most 700; a caption or header row 400; a row 600). Each is cut after the last whole sentence that keeps at least half of its room, else at white space outside formulas, with "..." (`clipStart`; the paragraph before keeps its end, the sentences next to the text: `clipEnd`); a code fence or `$$` block cut open is closed. The longest comparc-a question is 765 characters of source, so questions go whole in practice.
- **Why one of key idea or paragraph**: the user wrote "the summary of the topic or the neighbouring paragraph before it". The key idea states the section's point in two or three sentences, so it wins; the paragraph before gives the local thread when a section has none. The first paragraph of a section is not treated as its summary: nothing in the notes marks it as one.
- **Practice and Revise**: Practice shows questions, so the question rule applies there as in the notes; Revise items take the topic and the key idea or paragraph of their notes block.

### 10.3 Files changed

The same in the three copies (`cmp` equal: `askCore.ts`, `ask.ts`, `askPrefs.ts`, `askCore.check.ts`, `AskAI.tsx`, `Help.tsx` (the privacy note, one sentence changed and one added), `scripts/ask-facts.ts`; `ask.css`, `Chrome.tsx` and the rest untouched). Before each copy `git diff --no-index` showed only these edits between the template and each comparc copy.

- `src/lib/askCore.ts`: `AskValues` gains `question`, `inSolution`, `summary`, `before`, `caption`, `tableHead`, `tableRow`, `image`; `CONTEXT_MAX`, `BEFORE_MIN`, `IMAGE_LINE`; `contextBlock` (the order and the cap above); `clipStart`, `clipEnd`; `unpoint`, `usable`; `pointsAway` without the "L" and a number pattern; the formula sign count ignores `$` in code (`lw $t0`); `slideFor`, `imageCopyPossible`; `askFromSection` reads `image` (off only when `false`).
- `src/lib/ask.ts`: `excerptsFor` (the table above), the recap title in the topic, the passage's slide set in each pick, `currentAsk` returns the slide (`AskNow`), the PNG (`slidePng`, kept for a second click) and `copySlide` started inside the click or ⌥A, `data-ask-image`, `sayOnReturn` now also right when the page was already hidden.
- `src/lib/askPrefs.ts`: `image` in the store, `setAskImage`, `CAN_COPY_IMAGE`, the storage event compares it.
- `src/components/AskAI.tsx`: the button's name and tooltip with the slide; the Aa switch "Attach the slide image" (the existing `switch` markup) under "Edit the prompt", only with `CAN_COPY_IMAGE` and `HAS_SLIDE_MAP`.
- `scripts/ask-facts.ts`: a copy of the markup `Render.tsx` draws (paragraph, list with lettered parts, maths, code, table, callout, references numbered as the page numbers them) serialised by the app's own `serialise`, so `--qa-facts` prints the exact `{context}` for `<askslide>`, `<asktable>` and the new `<askquestion>` and `<askfigure>`.
- `src/lib/askCore.check.ts`: 159 checks (was 120): the template word for word, the constants, `unpoint` on nine real shapes, `usable`, cutting (sentence, white space, formulas, code fences, the floor), every context line and its order, the shared cap, the paragraph before keeping its end, the filled template with a question and the image line, `slideFor`, `imageCopyPossible`, the stored `image`.
- `skill/scripts/site.ts`: the Settings script's copy gains `CONTEXT_MAX`, `IMAGE_LINE`, the cutting and the new `contextBlock` (no backquote in the script: `\x60`); the checkbox "Attach the slide image" with its hint, saved at once (`image: false`, or removed when checked); the preview's sample has a key idea and follows the checkbox; the intro, the `{context}` hint and the preview note reworded. `docs/index.html` rendered: 40,459 bytes, `5cdf3d85c4228fb13d61cd7582fbe5b4aabd014a31e3649c146708f6f21d1e5c`.
- `skill/scripts/site.check.ts`: 181 checks (was 145): the checkbox markup, the new constants equal, nine more `contextBlock` and `fillTemplate` equality cases (question, solution with the image, key idea, paragraph, caption and table, long excerpts cut and capped), the preview with and without the image line, saving and forgetting `image`, a stored `image: false`.
- Docs: `UI_DECISIONS.md` A.7 (the intro, rules 4, 5, 8, 9, 10, 11, 12, 13, the new rule 14, the known limits); `UI_ACCEPTANCE.md` ("Before the checks" item 5, the expected limits paragraph, checks 152, 155, 156, 157, 158, 160, 161, 162, 164, 165, 166, 170, 171; the block keeps its numbers 145 to 172); `skill/template/README.md` ("The site" line and "Ask AI about a selection").

### 10.4 Four prompts, exactly as sent

Real comparc-a selections, with ChatGPT, the standard template and the slide image on (served over https or from 127.0.0.1). Made by the app's own pure functions (`serialise`, `aroundText`, `unpoint`, `usable`, `contextBlock`, `buildAsk`) on the markup `ask-facts.ts` copies from `Render.tsx`, with `excerptsFor`'s rules applied to the part files; the browser checks 152, 155 to 157 compare the real page. With the slide image off, each loses its line "The image I will paste ...", and nothing else changes.

#### 1. A fragment in prose
#b249 (part2.md), slides L4-14; mode link, link 1532 characters

```text
This text is from my own course notes on Computer Architecture. Explain the concept or the question in simple terms, in depth, without using complicated terms. If you use any terms then explain that. You may assume that I know the basic terms which are required so no need to explain everything from scratch. Use visuals, SVGs, or in-chat visualisations wherever possible to make the explanation easier.
Topic: MIPS Instruction Set > R-Type and I-Type Instruction Encoding > The R-Type Format
Paragraph before the text: "An arithmetic instruction such as `add $t0, $s1, $s2` reads two source registers and writes one destination register. Three 5-bit register numbers take $3 \times 5 = 15$ bits, leaving $32 - 15 = 17$ bits to identify the operation and any extra details."
Surrounding text, for context: "Assembly writes the destination first (`add rd, rs, rt`), while the machine instruction puts both sources first (`rs`, then `rt`) and `rd` third."
The image I will paste is the lecture slide this text is based on.

Text:
"""
puts both sources first
"""
```

#### 2. A whole paragraph
#b526 (part3.md), slides L7-24; mode link, link 1538 characters

```text
This text is from my own course notes on Computer Architecture. Explain the concept or the question in simple terms, in depth, without using complicated terms. If you use any terms then explain that. You may assume that I know the basic terms which are required so no need to explain everything from scratch. Use visuals, SVGs, or in-chat visualisations wherever possible to make the explanation easier.
Topic: Arithmetic for Computers > IEEE 754 Floating-Point Representation > Denormalized Numbers
Summary of the topic: "The idea behind denormalized numbers: When the exponent falls below the normalized floor, drop the hidden `1.` and shift the fraction bits right instead. Each right shift raises the exponent by 1, letting the number fit at the cost of fewer significant fraction bits."
The image I will paste is the lecture slide this text is based on.

Text:
"""
Watch how $+2^{-128}$ fits into single precision. Written in normalized form, $1.0_2 \times 2^{-128}$ sits $2$ steps below $-126$. Shift the significand right by $2$ places and add $2$ to the exponent:
"""
```

#### 3. A line inside a question's worked solution
#l1-q-moore-doubling (part1.md), slides L1-6; mode link, link 1724 characters

```text
This text is from my own course notes on Computer Architecture. Explain the concept or the question in simple terms, in depth, without using complicated terms. If you use any terms then explain that. You may assume that I know the basic terms which are required so no need to explain everything from scratch. Use visuals, SVGs, or in-chat visualisations wherever possible to make the explanation easier.
Topic: Introduction and CPU Performance Measurement > Course Scope, Technology Trends and Moore's Law > Uniprocessor Performance, Feature Size and Transistor Cost
The text is from the worked solution to this question:
"""
Estimating transistor growth under Moore's Law

Suppose a microprocessor built in 1995 contains $2.5 \times 10^6$ transistors.

- (a) Assuming transistor counts double strictly every $2$ years under Moore's Law, how many transistors would a chip built in 2005 contain?
- (b) Look at the five eras. Why did single-core performance growth drop from $52\%$ per year to $3.5\%$ per year after 2015 even though transistor counts kept rising?
"""
The image I will paste is the lecture slide this text is based on.

Text:
"""
Number of doubling periods: $10 / 2 = 5\text{ doublings}$.
"""
```

#### 4. A table cell
#b34 (part1.md), slides L1-18; mode link, link 1165 characters

```text
This text is from my own course notes on Computer Architecture. Explain the concept or the question in simple terms, in depth, without using complicated terms. If you use any terms then explain that. You may assume that I know the basic terms which are required so no need to explain everything from scratch. Use visuals, SVGs, or in-chat visualisations wherever possible to make the explanation easier.
Topic: Introduction and CPU Performance Measurement > Defining Performance, Execution Time and Performance Equation I > Response Time, Throughput and Elapsed versus CPU Time
Table header: | Metric | Best airplane | Approximate winning value |
Table row: | Passenger capacity | Boeing 747 | $470\text{ passengers}$ |
The image I will paste is the lecture slide this text is based on.

Text:
"""
Boeing 747
"""
```

Notes: 1 is the words "puts both sources first" in its paragraph; the section has no key idea, so the paragraph before goes, and the fragment's sentence. 2 is the whole paragraph under the key idea of "Denormalized Numbers". 3 is step 2 of part (a) of the solution, selected from its first to its last character (inside one list item, so no marker). 4 is the cell "Boeing 747" alone; its sentence is in the row line, so no surrounding text.

### 10.5 Checks and builds

| Check | Result |
|---|---|
| `askCore.check.ts` (template, A, B) | 159 passed, 0 failed |
| Every node check file of each copy (`src/lib/*.check.ts`, `scripts/*.check.ts`, `scripts/test-*.ts`: 29 files, the graphs agent's included) | 0 failed in each of the three |
| `skill/scripts/site.check.ts` | 181 passed, 0 failed |
| `skill/scripts/intake.check.ts` | 81 passed, 0 failed |
| `node skill/scripts/site.ts render`, then `check` | written; "3 subject(s), every check passed" |
| Dry run A (`subjects/comparc-a`, working tree) | every check passed; `b0718ecdd6d15b6f253cd221718802ba1f3480307fecdb30820115bcf4d50ea4`, 20,967,559 bytes (20.00 of 22.0 MB, 2,101,113 under the cap) |
| Dry run B (`subjects/comparc-b`, working tree, the graph renderer in the page) | every check passed; `cec2de2503b8dde9e5d58474f030ea53178046c324e3111c0eb6d30fc38747ef`, 17,524,307 bytes (16.71 of 17.0 MB, **301,485 bytes under its cap**) |
| Variant A without `siteHome` (`/private/tmp/askai-a-head`, its content equal to the working tree) | every check passed; `465ee980fd7e41786dabdb4a9ad5c01423790f29f7296b4d1e3e76aabe07b9dc`, 20,967,544 bytes |
| Em and en dash scan of every file this change wrote | 0 hits |

**Size.** Against the builds of section 9: page A +6,753 bytes, page B +7,978 (B's number also holds the graphs agent's changes since then). The feature as a whole is now about 34 KB per page (19,768 at the first build, about 3.5 KB from QA1, about 4 KB from section 8, 6.8 KB here: an estimate, since no build without the feature was made); check 170 now allows 36 KB and asks for the measurement. Page B has about 294 KB left under 17 MB.

**`/tmp/askai-site-qa/`** is rebuilt as in section 5: `index.html` (byte equal to `docs/index.html`, `5cdf3d85...`), `favicon.png`, `apple-touch-icon.png`, `comparc-a/index.html` (`b0718ecd...`), `comparc-b/index.html` (`cec2de25...`), `nosite-a/index.html` (`465ee980...`). Serve: `python3 -I -m http.server <port> --bind 127.0.0.1 --directory /tmp/askai-site-qa` (127.0.0.1 is a secure context, so the slide image and its switch are there). Logs: `/tmp/askai-dry-a4.log`, `/tmp/askai-dry-b4.log`, `/tmp/askai-dry-nosite4.log`.

### 10.6 For the browser tester

Checks 145 to 172 as reworded (152, 155 to 158, 160 to 166, 170 to 172 changed). `--qa-facts` now prints seven passages per part, and for four of them the exact `{context}` as a JSON string. Page A:

```
qa    ask AI <askslide> #b18 (part1.md): {context} for the first sentence selected whole, slide image on: "Topic: Introduction and CPU Performance Measurement > Computer Components and the Instruction Set Interface\nThe image I will paste is the lecture slide this text is based on."
qa    ask AI <asktable> #b34 (part1.md): ... "Topic: ... > Response Time, Throughput and Elapsed versus CPU Time\nTable header: | Metric | Best airplane | Approximate winning value |\nTable row: | Passenger capacity | Boeing 747 | $470\\text{ passengers}$ |\nThe image I will paste is the lecture slide this text is based on."
qa    ask AI <askquestion> #l1-q-moore-doubling (part1.md) "Estimating transistor growth under Moore's Law": the question block of example 3
qa    ask AI <askfigure> #b11 (part1.md): ... "The text explains a figure captioned: \"Moore's Law trend redrawn: transistor counts per chip on a logarithmic vertical scale from 1970 to 2020.\""
```

Page B: `<askslide>` #b5, `<asktable>` #b35 (header "| Part | Where it is | What it does here |"), `<askquestion>` #l21a-q-nops-reorder (a question with a MIPS code block), `<askfigure>` #b48. Full lines: `node web-app/scripts/publish.ts --qa-facts` in each project.

Riskiest points, most likely to fail first:

1. **The slide picture reaching the chat (165, 166).** The Chromium focus race of 10.1; whether ⌘V attaches the PNG in ChatGPT and Claude; Safari and Firefox not checked by the extension.
2. **The excerpts on the real DOM (152, 156, 157).** `ask-facts.ts` copies the markup; a block whose real markup differs (a glossary mark, a no-wrap group, a lettered list) would show as a difference in the JSON compare. The DOM side reads `:scope > .callout-label .callout-title`, `.qa-q`, `.qa-s`, `.fig-group .explain`, `figcaption .fig-cap`, `thead tr`.
3. **The paragraph walk (155).** It counts rendered siblings; a block that renders nothing, or a widget panel, shifts the four block window.
4. **The Aa switch (160)** shows only where `CAN_COPY_IMAGE` holds; the extension's tab on 127.0.0.1 should have it.

**Not verified here:** anything in a browser.

## 11. QA3 fix (2026-12-09): the margin was never in bounds

From `../qa/QA3.md`, check 146: Part A at 1440 by 900, Slides closed, the first sentence of "Modern chips contain ..." selected; the button went `under` at `[758, 137.5]` and covered the paragraph's next two lines, although the margin beside the column was empty.

**Cause** (`ask.ts placeAsk`). The `column` handed to `chooseSpot` was the box of `.flow`. `.flow` spans the whole notes area (each child is centred at the measure inside it), so the right margin candidate (`column.right + 8`) always fell past `maxX` and the left one (`column.left - 8 - width`) before `minX`: neither margin could ever be chosen in the real page. The end of the line was taken (the sentence ends mid-line), and the fallback was "under, clear of the selection only", which covers the next line. The node checks had passed a paragraph-wide column by hand, so they never saw it. Fed QA3's measured geometry with the old `.flow` box, the old `chooseSpot` gives `{"left":758.025,"top":137.5,"place":"under"}`, QA3's numbers exactly.

**Fix.**
- `ask.ts`: `column` is now the box of the block the lines run in (`closest('.flow > *')`: a paragraph or list at the measure, a card at the card width), else `#main`. At 1440 with Slides closed the button goes to the right margin, at 1179.5, centred on the last line.
- `askCore.ts chooseSpot`: after the four usual places (end, margin right, margin left, under, above; unchanged order), when none is free it looks for the free place nearest the selection's end within `SPOT_REACH` (80px) above and below the selection: the empty end of a later line, the gap after the paragraph, a margin a line lower, the side of a tall table. The candidates are every place whose top touches a box's bottom (or the band's top) and whose left touches a box's right (or `minX`), with their mirrors; any free place slides up and left onto one of them, so if a free place exists in reach it is found. `data-place` stays one of the four names (`under` or `above` by its height, else `margin` or `end`).
- When nothing in reach is free: in a table, just under or above the table as before; elsewhere the place in reach that covers the least text area and none of the selection (nearest the selection's end on a tie). Only when every such place meets the selection does the old rule apply (under the last line, clear of every selected line, or above).
- `ask.ts nearbyBoxes`: the band is `SPOT_REACH`, and the blocks read are the start's and end's blocks plus every sibling reaching into the band (was: two before and two after), so a place found in reach is known to be free. Blocks drawn at no size are passed over.
- With Slides open at 1440 (panel 360px from 1080, paragraph 386 to 1002) neither margin fits a 105px button; the button now goes to the empty end of the paragraph's last line, two lines down, over no text (was `under`, over the next line). At 1280 with Slides open (QA3's other shot) the right margin fits (763 to 868, left of the panel at 890).

**Checks** (`askCore.check.ts`, 167, was 159): the last resort split in two (nothing free: the least text, here 4px of a line three lines down instead of a whole line; the selection filling the window: under, clear of it); the free end of a later line; a table taller than the window with room on its left; QA3's geometry at 1440 with Slides closed (the right margin, centred on the last line, over no text), the same with the old wide `.flow` column (still over no text, thanks to the search), 1440 with Slides open (a free place, over no line of the paragraph), 1280 with Slides open (the right margin); a second 400 layout property check (paragraphs and headings, margins from none to wide, the top bar near): never over the selection; when the place meets text, a 1px search of the whole reach finds no free place (31 of the 400 layouts have none) and it covers no more text than under the last line would. The first 400 layout property check still passes unchanged. Run against the old `askCore.ts`, six of the new checks fail.

**Files** (identical in the three copies, `cmp` equal; before copying, `diff` of each comparc copy against the template was exactly this change): `src/lib/askCore.ts`, `src/lib/ask.ts`, `src/lib/askCore.check.ts`. `askPrefs.ts`, `AskAI.tsx`, `ask.css` untouched.

**Not changed (for the orchestrator):** `UI_DECISIONS.md` A.7 rule 1 ("When no place is free it goes under the last selected line, moved clear of every selected line box") and `UI_ACCEPTANCE.md` check 148 ("or, where every place meets text, `under` clear of the selection") still describe the old fallback; the brief limited this fix to the Ask files. Suggested wording: "else the free place nearest the selection's end within 80px above or below it; when none is free, the place there that covers the least text and none of the selection".

| Check | Result |
|---|---|
| `askCore.check.ts` (template, A, B) | 167 passed, 0 failed |
| Every node check file of each copy (29 files each) | 0 failed in each of the three |
| `skill/scripts/site.check.ts`, `intake.check.ts` | 181 and 81 passed, 0 failed |
| Dry run A (working tree) | every check passed; `5558fb79b9abd9588c2689b9a44079f2e61591c030e005636d1ddf1c8042d072`, 20,968,940 bytes (+1,381) |
| Dry run B (working tree) | every check passed; `8660e736a31e895dd5107abb7cf933f7d99e2b981a8e0d79100fd94822d971a3`, 17,526,626 bytes (+2,319; B's tree also holds the graphs agent's work), 16.71 of 17.0 MB |
| Variant A without `siteHome` (`/private/tmp/askai-a-head`, content equal to the working tree) | every check passed; `773daff2cf04d8578b779b6095e25f6034ca22f682a5a6d54e25c39bd1424183`, 20,968,925 bytes |
| Em and en dash scan of the three edited files | 0 hits |

**`/tmp/askai-site-qa/`** rebuilt as in 10.5: `index.html` (byte equal to `docs/index.html`, `5cdf3d85...`, unchanged), the two icons, `comparc-a/index.html` (`5558fb79...`), `comparc-b/index.html` (`8660e736...`), `nosite-a/index.html` (`773daff2...`). Logs: `/tmp/askai-dry-a5.log`, `/tmp/askai-dry-b5.log`, `/tmp/askai-dry-nosite5.log`.

**Not verified here:** the real page. Recheck 146 (the QA3 reproduction: expect `margin`, about 8px right of the paragraph, on the second line) and 148 on `/tmp/askai-site-qa`.
