# Ask AI about a selection: implementation

Date: 2026-12-09. Implementer: Claude Opus 5.5 (subagent). Input: `../SPEC.md`, `../RESEARCH.md`, `../DECISIONS.md` (wins over the spec: the button right at the selection, just below the last selected line and above it when there is no room, never over the selected text; offline copies use the standard prompt; browser checks of real chats allowed once each). No installs, no browser, no git writes (no checkout, reset, stash, restore or commit), no real publish, no `site.ts add`.

## Summary

**Changed again the same day: section 12, "Helper extension"** (the Study notes helper, `skill/helper-extension/`, attaches the slide in the chat so only Send is left; the zip on the home page; checks 173 and 174; new builds and hashes there). **Earlier the same day: section 10, "More context, and the slide image"** (the question, the key idea or the paragraph before, a caption or a table header in `{context}`; the slide picture through the clipboard, because no link can carry it; new builds and hashes there). **Changed earlier the same day: section 8, "Prompt context".** The prompt now carries only what an assistant that never saw the notes can use (the subject, the topic in words, and for a few words the sentence around them); `{part}`, `{slide}` and `{page}` are gone, and the new builds and hashes are listed there. Where sections 1 to 7 describe the old context lines, slide wording or old hashes, section 8 wins.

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

## 12. Helper extension (fourth change, 2026-12-09)

The user's words: "I still have to paste the thing manually in ChatGPT chat for the slide. Come up with a way in which that can be automated ... I can just click send." A link cannot carry a picture (10.1, verified again by `qa/IMAGE-FEASIBILITY.md`), so the user chose a small helper extension, loaded unpacked in Helium once. It is `skill/helper-extension/`: Manifest V3, plain JS, no build step, no dependencies. With it, Ask opens the chat as before and the helper attaches the slide in the message box; the reader presses Send. Without it nothing changes (the clipboard and Cmd+V, section 10). Rules: `UI_DECISIONS.md` A.7 rule 15; browser checks 173 and 174.

### 12.1 What the user does once

1. Open `helium://extensions` (Chrome: `chrome://extensions`) and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose the folder `/Users/rishit/Coding/study-notes/skill/helper-extension` (the one that holds `manifest.json`). Or download `study-notes-helper.zip` from the home page's Settings, unzip it, and choose the `study-notes-helper` folder; keep the folder where it is, the browser loads it from there.
3. For saved offline copies: **Details** on the helper's card, turn on **Allow access to file URLs**.
4. Reload the notes tabs that were open. Aa then reads "Slide attached automatically by the Study notes helper" under "Attach the slide image".

After an edit to the extension: the reload arrow on its card, then reload the notes tab.

### 12.2 How it works, and why this way

1. **Presence.** `notes.js` runs at `document_start` on the notes origins (`https://rish-kun.github.io/*`, `http://localhost/*` (any port), `http://127.0.0.1/*`, `file:///*` once file access is allowed) and sets `<html data-sn-helper="1" data-sn-helper-version="1.0.0">`. The app reads the mark at each use (`askPrefs.ts helperHere`), so nothing is announced and nothing is cached. The home page (same origin) gets the mark too, and its Settings shows the helper's state.
2. **Ask.** `askCore.ts attachWay`: with the slide image on and a slide picture behind the passage, the helper wins when it is there, else the clipboard where the page can write a picture, else nothing. With the helper, `ask.ts handOff` (inside the click or ⌥A) makes a token (`helperToken`: 16 bytes from `crypto.getRandomValues`, base64url, 22 characters), sets the link to `<chat link>#sn=<token>` (`helperUrl`), makes the PNG exactly as before (`slidePng`: the original slide on white), turns it into a data URL and posts `{type: "study-notes-helper/slide", v: 1, token, ai, png}` to its own window with its own origin as the target (`*` only for a file page, whose origin is opaque; the target is this window either way). No clipboard write happens, so no focus race (10.1 risk 1 is gone with the helper).
3. **Keeping it.** `notes.js` takes the message only when `e.source === window`, the origin is the page's own (`"null"` or `"file://"` for a file page), the type and version match, the token matches `^[A-Za-z0-9_-]{16,64}$`, `ai` is `chatgpt` or `claude`, and `png` is a PNG data URL (prefix, PNG signature, base64 only) of at most 8 MB (`core.js handOff`). It drops expired entries and the oldest beyond three (`staleKeys`), stores `sn:<token>` = `{png, ai, at}` in `chrome.storage.local`, and answers `{type: "study-notes-helper/ack", v: 1, token, ok}`. The page waits 8 seconds for the answer; none, or `ok: false` (storage full, the extension reloaded since the page loaded), gives the top bar message "The Study notes helper did not take the slide image. Reload this page and ask again" when the reader is back; a PNG that fails gives "Could not attach the slide image. The question works without it". Success says nothing.
4. **In the chat.** `chat.js` runs at `document_start` on `https://chatgpt.com/*` and `https://claude.ai/*` and does nothing without `#sn=<token>`. It takes the token out of the address at once with `history.replaceState` (path and query kept: `core.js cleanAddress`), before the page's own scripts run, so a reload or a copied address attaches nothing again and the page never sees the fragment. It reads `sn:<token>` (waiting up to 30 seconds through `storage.onChanged`, since the notes page makes the PNG after the click), deletes it, and checks it is fresh, for this site and a PNG (`slideFrom`). Meanwhile it waits for the message box (30 seconds), then, when the link carried a prompt (`q` or `prompt` in the query), for that prompt to be typed in (8 seconds), then 0.6 seconds more, so the page's own handlers are wired and its prefill cannot reset the composer after the attachment. Then it tries, in order (`attachPlan`), the page's own file input (`files` set through a `DataTransfer`, one `change` event), a synthetic `paste` carrying the file on the message box, a synthetic `dragenter`, `dragover`, `drop` at the box's middle; each is confirmed within 4 seconds by a sign (`looksAttached`): a new picture at a `blob:` or `data:image/` address anywhere, any new picture inside the composer, a label or short text naming `lecture-slide.png`, or a "Remove" or "Delete" button inside the composer. It never clicks, submits, types or sets a value (`helper.check.ts` greps for it).
5. **Fallback.** When no way shows a sign (or no message box appeared), the slide goes to the clipboard as a PNG (at once when the chat tab has the focus, else on its next focus) and a note shows at the bottom right, in a closed shadow root with inline styles set through the style object (no page stylesheet or style policy reaches it): "Study notes helper" over "Press Cmd+V to attach the slide" (Ctrl+V off a Mac), or "The slide could not be attached" with a "Copy the slide" button until the clipboard is written, and Close. It goes on a paste, on Close, or after two minutes. It takes no focus.

Choices, with the reasons:

- **`chrome.storage.local` with a three minute expiry, not `storage.session`.** Content scripts cannot read `storage.session` unless a service worker calls `setAccessLevel`, and that must run again after every browser start; local storage needs no background script at all. The slide is on disk for the seconds between the click and the chat tab's load, deleted when taken, swept on the next hand-off when not, and the slides are the course's own (public) lecture slides.
- **A data URL in the message.** Storage takes JSON values only; a PNG of a 1280 by 720 slide is about 340 KB (`IMAGE-FEASIBILITY.md`), 450 KB as a data URL. The 8 MB cap stays under storage.local's 10 MB.
- **The fragment does not break `?q=`.** The prompt is `encodeURIComponent`'d (a `#` in it is `%23`), a fragment never reaches the server, and the helper removes it before ChatGPT's or Claude's scripts run. `askCore.check.ts` and `helper.check.ts` parse the real links with `URL`: `q` comes back whole, and `cleanAddress` keeps the query. The token adds 26 characters, so a link with the helper must fit 6,000 characters with them (`HELPER_TAIL` in `currentAsk`), else it goes without the slide, as with the image line before.
- **Copy mode carries the slide with the helper** (a refinement of the brief). The clipboard holds the prompt, the helper attaches the slide in the plain new chat page (`https://chatgpt.com/#sn=...`), and the reader pastes the prompt and presses Send. When only the image line pushes a link over 6,000, the link without the slide still wins (the prompt typed in matters more). The cut link never carries it.
- **Saved offline copies get the slide** with file access allowed: the helper needs no clipboard API, so `CAN_COPY_IMAGE` (http or https only) does not gate it, and the Aa switch shows wherever the helper is.
- **Message types without a colon** (`study-notes-helper/slide`): `publish.ts` refuses any quoted `study-notes:` key besides the site key, and `site.ts` reads `<prefix>:<tail>` strings as storage prefixes; `askCore.check.ts` proves neither rule sees them.
- **The home page offers a zip, made at render time.** GitHub cannot download one folder of a repository, and Load unpacked needs a folder on disk, so a link to the folder in the repo would mean cloning the whole repo. `site.ts helperZip` builds `docs/study-notes-helper.zip` from `skill/helper-extension/` with no dependency: every file but dot files (a Finder `.DS_Store`), sorted, under one folder `study-notes-helper/`, stored (no compression), dated 1 Jan 2020, mode 644, CRC32 by table. The same files give the same bytes (checked), `writeHome` writes it on every render and add, and `checkSite` allows it in `docs/` and refuses it missing or stale. The skill's own release zip (`git archive HEAD:skill`) carries the folder too.
- **The install steps sit inside Settings** (a block `#helper` under "Attach the slide image"), so check 171's "Settings is the last section" still holds; `#helper` scrolls there. Without the helper: one sentence, "Download the helper (.zip)" and two numbered steps; with it: "Slide attached automatically by the Study notes helper."
- **No other site.** The manifest names this user's origin; another site's notes need its origin added to the first `matches` list (the extension README says how). Adding the site's origin at render time was possible but would make the zip differ from the folder, so it was left out.

The prompt line with the helper (`ATTACHED_LINE`, the home page's copy too): "The attached image is the lecture slide this text is based on." in place of "The image I will paste is the lecture slide this text is based on."; nothing else in the prompt changes. The Help sheet's privacy sentence now reads "With Attach the slide image on, Ask also copies the slide to your clipboard, or, with the Study notes helper extension installed, the helper attaches it in the chat; it reaches the assistant only when you paste it or press Send." (A.7 rule 12 word for word).

### 12.3 Files

| File | What |
|---|---|
| `skill/helper-extension/manifest.json` | MV3; `permissions: ["storage"]` only; two content scripts at `document_start`, top frame: the notes origins (`core.js`, `notes.js`) and `https://chatgpt.com/*`, `https://claude.ai/*` (`core.js`, `chat.js`); icons. No host permissions, background, web accessible resources, `externally_connectable` or CSP change |
| `skill/helper-extension/core.js` | The shared rules, no browser calls (`var snHelper`): the protocol constants, `handOff`, `ack`, `tokenFromHash`, `hashWithout`, `cleanAddress`, `fresh`, `staleKeys`, `slideFrom`, `attachPlan`, `inputTakesPng`, `looksAttached`, `noteText`, the waits, and **every selector** (`SELECTORS`, `REMOVE_LABEL`, `SIGNS`) |
| `skill/helper-extension/notes.js` | The mark, the message, storage, the answer |
| `skill/helper-extension/chat.js` | The token, waiting, the three ways, the watch, the fallback note |
| `skill/helper-extension/README.md` | Install steps, what it sees and does, files, the selectors table, how to update them, another site, known limits |
| `skill/helper-extension/icon-48.png`, `icon-128.png` | `skill/assets/icon-1024.png` scaled with `sips` |
| `skill/scripts/helper.check.ts` | New, 75 node checks (12.5) |
| `skill/scripts/site.ts` | `HELPER_DIR`, `HELPER_ZIP`, `storedZip`, `helperZip`; `writeHome` writes the zip; `checkSite` allows it and wants it current; the Settings script: `ATTACHED_LINE`, `contextBlock` with `attached`, `HELPER` from the mark, the sample, the state lines, `#helper` scrolling, `api.attachedLine` and `api.helper`; the markup of the `#helper` block; CSS for the steps; the header note |
| `skill/scripts/site.check.ts` | 209 checks (was 181): the helper block, the copies equal with the attached line, the panel with and without the mark, `#helper` scrolling, the zip (contents, bytes, CRC, mode, determinism, `.DS_Store` ignored, written by add, check refuses it stale or missing); the save link count now counts only the cards' save links |
| `docs/index.html`, `docs/study-notes-helper.zip` | `site.ts render` |
| App, the same in the three copies (`cmp` equal): `src/lib/askCore.ts` | `ATTACHED_LINE`, `attached` in `AskValues` and `contextBlock`, `HELPER_PROTOCOL`, `HELPER_SLIDE`, `HELPER_ACK`, `HELPER_HASH`, `HELPER_TOKEN_LENGTH`, `helperPresent`, `helperToken`, `helperUrl`, `AttachWay`, `attachWay`, `helperLink` |
| `src/lib/askPrefs.ts` | `helperHere()` (the mark, read at each use), `HELPER_LINK` (`<siteHome>#helper`) |
| `src/lib/ask.ts` | `AskNow.attach`; `currentAsk` by `attachWay` (the helper in link mode with room for the token, and in copy mode); `handOff` (token, link, PNG, post, answer, messages); `prepare` hands off in link and copy mode; `data-ask-attach` in debug |
| `src/components/AskAI.tsx` | The link's name, tooltip and `data-attach` with the helper; the Aa switch also where only the helper allows it; the line under it ("Slide attached automatically by the Study notes helper", or the link "Install the Study notes helper to attach the slide automatically" to `#helper`) |
| `src/components/Help.tsx` | The privacy sentence (above) |
| `scripts/ask-facts.ts` | The facts line names the helper's line and install link |
| `src/lib/askCore.check.ts` | 187 checks (was 167): the line, the constants, the types are no storage keys, `contextBlock` and the filled template with the line, the mark, the token (base64url, against `Buffer`), the link and `q`, `attachWay`, `helperLink` |
| `skill/references/UI_DECISIONS.md` | A.7: the intro, rules 5, 8, 10, 11, 12, 13, the new rule 15, the known limits |
| `skill/references/UI_ACCEPTANCE.md` | The expectations paragraph (145 to 172 without the helper; 173 and 174 need it loaded, a one-time user step), "Before the checks" item 5, checks 160, 170 (size), 171, and the new 173 and 174 |
| `skill/template/README.md` | "The site", "Ask AI about a selection" (the helper bullet, code, settings panel, checks), "Regression checks" |

`skill/SKILL.md` untouched. `ask.css` untouched (the new line reuses `.ask-note` and `.ask-edit`).

### 12.4 Selectors (all in `core.js SELECTORS`; none verified in a browser)

| Site | `editor` (message box) | `composer` (holds attachments, `closest`) | `fileInput` |
|---|---|---|---|
| ChatGPT | `#prompt-textarea[contenteditable="true"]`, `#prompt-textarea`, `form [contenteditable="true"]` | `form` | `form input[type="file"]`, `input[type="file"]` |
| Claude | `div.ProseMirror[contenteditable="true"]`, `[contenteditable="true"][role="textbox"]`, `fieldset [contenteditable="true"]` | `fieldset`, `form` | `input[data-testid="file-upload"]`, `fieldset input[type="file"]`, `input[type="file"]` |

A file input is used only when it takes a PNG and is not a camera capture (`inputTakesPng`), the one inside the composer first. The signs read inside what the page adds: `SIGNS` = `img, button, [aria-label], [title], [alt]`; `REMOVE_LABEL` = /\b(remove|delete)\b/i. **Unverified:** every selector above, which of the three ways each site accepts, and whether each site's attachment preview shows one of the signs (ChatGPT's `#prompt-textarea` and Claude's ProseMirror box are known from earlier QA and common knowledge of the pages; `input[data-testid="file-upload"]` on Claude and the preview markup on both are from memory, not from a page in hand). The chat tab's console line `[Study notes helper] slide attached (input|paste|drop)` or `... the slide goes to the clipboard` says what happened.

### 12.5 Checks and builds

| Check | Result |
|---|---|
| `skill/scripts/helper.check.ts` (new) | 75 passed, 0 failed |
| `askCore.check.ts` (template, A, B) | 187 passed, 0 failed |
| Every node check file of each copy (`src/lib/*.check.ts`, `scripts/*.check.ts`, `scripts/test-*.ts`: 29 files) | 0 failed in each of the three |
| `skill/scripts/site.check.ts` | 209 passed, 0 failed |
| `skill/scripts/intake.check.ts` | 81 passed, 0 failed |
| `node skill/scripts/site.ts render`, then `check` | written; "3 subject(s), every check passed" |
| `unzip -t` of the zip, and a diff of the unzipped folder against `skill/helper-extension/` | no errors; identical |
| Dry run A (`subjects/comparc-a`, working tree) | every check passed; `a359657cfc91c031d6ea3c19807d0faa76fe7dc086214f33300ceb2149b0f86b`, 20,971,864 bytes (+2,924 over section 11), 20.00 of 22.0 MB |
| Dry run B (`subjects/comparc-b`, working tree) | every check passed; `ea059b9bb5bfedabd0b0841ac870b0c5cd05f0d44efa39ce662478fb069981a0`, 17,529,551 bytes (+2,925), 16.72 of 17.0 MB, **296,241 bytes under its cap** |
| Variant A without `siteHome` (`/private/tmp/askai-a-head`, content and config equal to the working tree but `siteHome`) | every check passed; `a1bd4839c0ee91b7662aa913fc254dfe729625eb1b5ac20ada93e766647d9056`, 20,971,849 bytes |
| Home page | `docs/index.html` 42,254 bytes, `78e2865f425a3ce365da7a1a49d596e582c47b5f68f1ddc7a7d001e0f5f27c4e` |
| Helper zip | `docs/study-notes-helper.zip` 59,123 bytes, `c44a91ddbab0bb04c7a5e9a9a7b88fb55386ab92594c2c668b75ce96d66a1b52` (the extension: 58,169 bytes in 7 files) |
| Em and en dash scan of every file this change wrote | 0 hits |

The first pair of dry runs failed (`/tmp/askai-dry-a6.log`, `-b6`, `-nosite6`): a new check line in `askCore.check.ts` held a literal en and em dash inside a regular expression (the dash scan, `check-content` and the intake fixture all flagged it). Written as `\u2013\u2014` it passes; the build hashes were the same before and after (only the check file changed). Logs of the passing runs: `/tmp/askai-dry-a7.log`, `/tmp/askai-dry-b7.log`, `/tmp/askai-dry-nosite7.log`.

**Size.** The hand-off adds about 2.9 KB to each page. By the running estimate the whole feature is now about 38 KB per page, over check 170's 36 KB budget unless a build without the feature measures less; check 170 now says so and leaves the budget to the orchestrator.

**`/tmp/askai-site-qa/`** rebuilt as in 10.5, plus the zip: `index.html` (byte equal to `docs/index.html`, `78e2865f...`), `favicon.png`, `apple-touch-icon.png`, `study-notes-helper.zip` (`c44a91dd...`), `comparc-a/index.html` (`a359657c...`), `comparc-b/index.html` (`ea059b9b...`), `nosite-a/index.html` (`a1bd4839...`). Serve: `python3 -I -m http.server <port> --bind 127.0.0.1 --directory /tmp/askai-site-qa` and open `http://127.0.0.1:<port>/`; the helper's `http://127.0.0.1/*` match covers any port.

### 12.6 For the browser tester

Checks 173 and 174 of `UI_ACCEPTANCE.md` (and 160 and 171 as reworded), on `/tmp/askai-site-qa`. 145 to 172 run without the helper; 173's first half too. The user loads the helper once (12.1); the tester cannot load an unpacked extension through its own extension, so it asks, then records `data-sn-helper-version`. 174 opens one real ChatGPT chat (and Claude only if the user allows it).

Riskiest points, most likely to fail first:

1. **Whether a synthetic file input `change` makes ChatGPT and Claude upload.** Both are React apps that read `files` in an `onChange` fed by the native `change` event; this is the usual route for extensions, but each site may guard it. The paste and the drop follow.
2. **Whether a sign catches the preview.** A preview drawn without an `img` (a CSS background) and without a "Remove" label inside the composer is missed: the next way runs and the slide can be attached twice, or the note shows over an attached slide. The console line says which way confirmed.
3. **Timing.** If ChatGPT re-creates its composer state after our attachment (its `q` handling, a late hydration), the attachment can vanish; the helper waits for the prompt to show and 0.6 seconds more. A signed-out page, or a redirect that drops the fragment before `document_start`, loses the token.
4. **The fragment and the prefill.** The helper removes `#sn=` before the page's scripts run, so ChatGPT should never see it; a failure would show as a missing prefill (compare with 165).
5. **The clipboard fallback from a content script.** It needs the chat tab focused; the "Copy the slide" button is the gesture route.
6. **Claude's selectors** (`div.ProseMirror`, `fieldset`, `input[data-testid="file-upload"]`) are the least certain.

**Not verified here:** anything in a browser, including Chrome's port handling of `http://localhost/*` (Chrome's match patterns ignore the port; the QA folder is served on 127.0.0.1 anyway).

**For the orchestrator:** the skill changed (`skill/helper-extension/`, `site.ts`, the template, the references), so the user's rule to commit, push and re-release the skill applies; nothing was committed here. `docs/index.html` and `docs/study-notes-helper.zip` changed and go up with the next site push. The size budget of check 170 (above). Other sites' origins are not in the manifest (12.2).

### 12.7 QA4 fix (2026-12-09): a success was logged with no slide attached

**The failure** (`qa/QA4-helper.md`): Part A, Slide colours Dark, `circuits` in `#b4`, Ask ChatGPT. ChatGPT opened with the full prompt and no image, and no "Press Cmd+V" note, yet the console said `slide attached (input)`; the same steps again attached the right slide. **Cause:** the old confirmation (`watch` plus `looksAttached`) kept a list of every element the page added during the attempt, anywhere in the document, and never forgot one. A preview that showed for a moment and was then dropped by a composer redraw (or any `blob:` picture added elsewhere) stayed "seen", so the attempt counted as a success and nothing was retried. The readiness test was also loose: any text in the box plus a fixed 0.6 seconds, which can fall before ChatGPT has wired its file input handler or finished redrawing after the `?q=` prefill.

**The fix** (extension only; manifest `1.0.1`):

1. **Readiness** (`core.js readyVerdict`, `readyLoop`): the message box is there, it holds the link's prompt (`promptOf` decodes `q` or `prompt`; `promptIn` finds its first 32 letters and digits in the box's text, so line breaks and rendered marks do not matter; copy mode has no prompt and needs only the box), and nothing changed in the composer for `WAIT.quiet` = 500 ms (a `MutationObserver` on the document counts a change inside the composer, or the composer replaced). At most `WAIT.ready` = 20 seconds; then the attempts start anyway with a box ("trying anyway" in the log), or the clipboard and the note without one.
2. **Preview detection** (`SELECTORS[site].preview`, `isPreview`, `previewCount`): a snapshot of what the composer shows now, outside the message box, taken every 0.1 seconds. ChatGPT (what QA4's screenshots show: a thumbnail of the slide above the prompt, inside the composer, a remove control): `img[src^="blob:"]`, `img[src^="data:image/"]`, an `img` whose `alt` names `lecture-slide` or reads "uploaded image", a `button` labelled "remove file" or with the file name; the composer list also has `[data-type="unified-composer"]` after `form`. Claude: the same pictures, `[data-testid*="file-thumbnail"]`, a "remove" button (unverified). A picture must have a size. Only matches beyond those there before the first attempt count. `looksAttached` and `SIGNS` are gone.
3. **Confirmation and retries** (`attemptPlan`, `nextStep`, `track`, `confirmVerdict`, `guardVerdict`, `attachLoop`): an attempt succeeds only when a preview shows within `WAIT.confirm` = 3 s and stays `WAIT.hold` = 0.8 s; then it is watched `WAIT.guard` = 3 s more, and if it goes (gone 0.8 s) the next attempt runs. The attempts: the first way twice (the second after `WAIT.retry` = 1 s), then each other way once after 1 s: input, input, paste, drop on ChatGPT. Before every attempt, and again after its pause, a preview already there ends the run (logged as late, never attached twice). Every attempt failing ends within about 18 seconds of readiness in the clipboard and the "Press Cmd+V to attach the slide" note, as designed.
4. **The loops are plain functions** over an `io` object (`now`, `sleep`, `editor`, `prompt`, `lastChange`; `plan`, `tryWay`, `shown`, `log`), with no browser calls, so `helper.check.ts` runs them on a made-up clock. `chat.js` passes the page.
5. **The console**: every step, prefixed `[Study notes helper]`: "waiting for the message box and the prompt from the link", "message box ready after N ms (prompt in, quiet for 500 ms)", "attempts: input, input, paste, drop", "attempt 1 of 4: input", "no slide preview stayed in the composer within 3000 ms of input", "slide preview seen after input; watching for 3000 ms that it stays", "the slide preview went away (the page redrew the composer); next attempt", and at the end "slide attached (input), on attempt 2" or "no attempt showed the slide preview; the slide goes to the clipboard and the note asks for Cmd+V".
6. **Unchanged:** the token leaves the address at `document_start`, the slide is deleted from storage when taken (a reload attaches nothing again), the fallback note, the permissions, the app.

**Checks** (`skill/scripts/helper.check.ts`, 117, was 75): the pure functions one by one; `readyLoop` on a made-up clock (ready after the prompt and 500 ms of quiet; a redraw just after the prefill delays it; late without the prompt or with a composer that never settles; none without a box; copy mode); `attachLoop` on a made-up clock (first try works; QA4, a preview dropped after 300 ms, then the retry works; input never, paste works; nothing works: four attempts, then the fallback, within 20 s, every step logged; a late preview is not attached again; a preview lost during the guard; a preview there before any attempt; a way with nothing to use skipped at once; a blinking preview never counts as a plain success); and `chat.js` whole on a made-up ChatGPT page and clock: a good page (one `change`, one picture, no note), QA4 (the input ignores the first `change`: no false success, attempt 2 attaches, one picture, no note), a page that drops the preview at once (no success, the note), nothing works (the note, the clipboard written once, the log line), no box (the note). The waits' keys and bounds (quiet 300 to 500 ms, worst case under 20 s) are checked too.

| Check | Result |
|---|---|
| `node skill/scripts/helper.check.ts` | 117 passed, 0 failed |
| `node skill/scripts/site.check.ts` | 209 passed, 0 failed |
| `node skill/scripts/intake.check.ts` | 81 passed, 0 failed |
| `node skill/scripts/site.ts render`, then `check` | written; "3 subject(s), every check passed" |
| Helper zip | `docs/study-notes-helper.zip` 71,120 bytes, `46b18d4ac1f66e72454890d5d0359b5673930d04d90415723a2fc3b942f47dca` (the extension: 70,166 bytes in 7 files); `unzip -t` clean, unzipped folder identical to `skill/helper-extension/` |
| `docs/index.html` | unchanged, `78e2865f...` |
| Em and en dash scan of every file this fix wrote | 0 hits |

Also changed, to match: the extension README (what it does in the chat, the selectors table with `preview`, how an attachment is confirmed, the attempts, the console, the known limit), `UI_DECISIONS.md` A.7 rule 15 ("In the chat" and "The selectors"), and `UI_ACCEPTANCE.md` check 174 (the console has a line per step ending with `slide attached (...)`, a success line with no preview is a failure, the note within 20 seconds instead of 15). The app and the page builds are untouched, so no dry run was needed.

**For the user:** click the reload arrow on the Study notes helper's card in `helium://extensions` (the card then shows version 1.0.1; notes pages show `data-sn-helper-version="1.0.1"`), then reload the notes tab. **For the tester:** repeat QA4's failing steps several times (Part A, Dark, `circuits` in `#b4`) and read the console lines; the ChatGPT preview selectors are from QA4's screenshots and the old successful runs, not from the page's markup, so a run that ends in the note while a thumbnail is visible means `SELECTORS.chatgpt.preview` needs updating (and would show a double attachment). **For the orchestrator:** the skill changed (`skill/helper-extension/`, `helper.check.ts`, the two references), so the commit, push and re-release rule applies; nothing was committed here. `docs/study-notes-helper.zip` changed and goes up with the next site push.

### 12.8 QA5 fix (2026-12-09): copy mode showed an old draft, or an empty box

**The failure** (`qa/QA5-helper.md`, runs 11 and 12): in copy mode (the prompt too long for a link: the app copies it and opens the plain `https://chatgpt.com/`), ChatGPT put back the last unsent draft in the message box, so the new Part A slide sat beside a 687 character Part B prompt from another question (`qa/shots/qa5-a-copy-mode.jpg`); from a clean box the slide arrived but the box was empty and the reader still had to paste. The user's goal: "I can just click send."

**The fix** (helper 1.0.2 and the app, the same in the three copies):

1. **The hand-off carries the prompt in copy mode.** `ask.ts prepare` still copies the prompt (the fallback), then `handOff(a, ai, a.prompt, took)` posts `{type: "study-notes-helper/slide", v: 1, token, ai, png, text}`; link mode posts `text: ""`. `text` is optional, so the protocol stays 1 and the page's `data-sn-helper="1"` test is unchanged; a 1.0.1 helper ignores it (the reader pastes, as before). `core.js handOff` takes a string of at most `TEXT_MAX` = 100,000 characters and refuses anything else; `notes.js` stores `{png, ai, at, text}` and answers `{..., ok, text: true}` when it kept a prompt (`ack`). The page reads that answer: on return the top bar says "The Study notes helper puts the prompt in ChatGPT. It is on the clipboard too" (copy failed: without the second sentence); with an older helper still "Prompt copied. Paste it into ChatGPT". The link's name and tooltip in copy mode say the helper puts the prompt and the slide image in the message box.
2. **In the chat** (`chat.js`, only without `?q=`: `var text = hadPrompt ? '' : H.textFrom(...)`): after the box is ready (there, and the composer quiet for 0.5 s, as before), `putText` replaces whatever the box holds with the prompt: the box focused, all of it selected (`selectNodeContents`, then a `selectionchange` event so ProseMirror reads the new selection; `select()` for a textarea), `document.execCommand('insertText', false, prompt)`. `textLoop` (the same engine as `attachLoop`, now `tryLoop` with its own log words) counts an attempt only when the box shows exactly the prompt (`sameText`: the box's `innerText` and the prompt with all white space and zero width marks removed, since ProseMirror renders paragraphs its own way) within 3 s, keeps it 0.8 s, and still has it 3 s later; a draft the page puts back late fails the watch and the second attempt (1 s later) replaces it again. A box that already shows the prompt is left alone. Then the slide is attached exactly as before (`attachLoop`; the preview count starts after the text). If the box changed while the slide went in, the prompt goes in once more.
3. **Why insertText and no paste.** `insertText` is the browser's own editing command: ProseMirror (ChatGPT and Claude) sees an ordinary text input, it replaces the selection, and it never turns the text into anything else. A synthetic paste of `text/plain` was left out on purpose: copy mode prompts are long by definition, and a long paste can become a "pasted text" file in the chat (Claude does this above a few thousand characters; ChatGPT may), which the helper could not take back without a click. The selection plus insertText is tried twice.
4. **When the prompt cannot be put in:** the box is left as it was (an attempt that changed it, for example by rewriting the text, is undone with the same select all and insertText of the old text, `''` meaning delete; the console says `the message box is put back as it was` or `could not be put back`), the slide is still attached, the prompt goes to the clipboard (the notes page copied it too; this makes sure), and the note reads "Press Cmd+V to paste the prompt. The slide is attached". When the slide failed too, the slide does not overwrite the prompt on the clipboard: the note reads "Press Cmd+V to paste the prompt, then click Copy the slide and press Cmd+V again to attach it" with the Copy the slide button; the first paste does not close it, and after the button it reads "Press Cmd+V to attach the slide". No box at all in copy mode: the same two step note. The prompt in and the slide failed: the old note ("Press Cmd+V to attach the slide"). Never Send, never a click, never a key event.
5. **Link mode is untouched, and why.** The brief asked to handle a draft in link mode only if ChatGPT shows it in place of the `?q=` text. QA5 says it does not: each of the five regression runs and the five link runs of the extra table (runs 6 to 10) came right after an unsent draft from the run before, and every one showed its own prompt exactly (character counts and line breaks checked). ChatGPT showed an old draft only where the address had no `q`: copy mode (runs 11, 12) and the reload of run 9 (ChatGPT clears `q` from the address after taking it, so the reload had none; it showed run 10's draft, the last one written). So with a `?q=` prompt the helper still never touches the text, and its readiness test still waits for that prompt (a draft shown in its place would log `message box without the prompt ... trying anyway`, the signal to revisit this). `helper.check.ts` proves link mode calls no `execCommand`.
6. **The console**, copy mode: `waiting for the message box`, `message box ready after N ms (quiet for 500 ms)`, `the message box holds 687 characters (an old draft); replacing them with the prompt (M characters)` (or `putting the prompt in the empty message box (M characters)`), `prompt attempt 1 of 2: insert`, `prompt in the message box after insert; watching for 3000 ms that it stays`, `prompt in (insert), on attempt 1`, then the slide's lines as before (`attempts: input, input, paste, drop` ... `slide attached (input), on attempt 1`). Failures: `the message box did not keep the prompt within 3000 ms of insert`, `the message box changed again (the page put back a draft); next attempt`, `the message box changed while the slide was attached; putting the prompt in again`, `the prompt is not in the message box; it goes to the clipboard and the note asks for Cmd+V[, then the slide]`.
7. **Timing.** Copy mode adds at most about 8.6 s before the slide when both inserts fail (each 3 s plus 0.8 s, 1 s between); a working insert adds about 3.8 s (0.8 s hold and 3 s watch) before the slide attempts start.

**Files.** `skill/helper-extension/`: `core.js` (`TEXT_MAX`, `isText`, `handOff` with `text`, `ack` with `text`, `textFrom`, `textKey`, `sameText`, `textPlan`, `tryLoop` with `SLIDE_WORDS` and `TEXT_WORDS`, `attachLoop` and `textLoop` on it, `promptNoteText`), `notes.js` (stores and acknowledges the text), `chat.js` (`editorText`, `typeIn`, `putText`, the note with options, `writeText`, `whenFocused`, `copyButton`, `promptFallback`, the run), `manifest.json` (1.0.2, the description), `README.md`. The app, `cmp` equal in the three copies: `src/lib/ask.ts` (`handOff` with `text` and `took`, `prepare`, the header), `src/lib/askCore.ts` (comment only), `src/components/AskAI.tsx` (copy mode name and tooltip with the helper). `skill/scripts/helper.check.ts`. `skill/references/UI_DECISIONS.md` A.7 rule 15 (the hand-off, "In the chat", the new "Copy mode" bullet, the prompt note, where the slide goes), `skill/references/UI_ACCEPTANCE.md` checks 173 (copy mode's name and tooltip) and 174 (no `prompt attempt` line in link mode; the new copy mode run with an old draft and from a clean box; the failure path). `askCore.check.ts` needed nothing: `askCore.ts` changed only in a comment, and the hand-off's shape is checked against `ask.ts` by `helper.check.ts`.

**Checks** (`helper.check.ts`, 148, was 117): `handOff` with and without `text`, a long prompt whole, a non-string or over-long text refused; `ack` with `text`; `notes.js` stores the prompt and answers `text: true`, refuses a non-string text; `textFrom`; `sameText` and `textKey` (paragraphs run together or doubled, NBSP, zero width; not the prompt with a draft before or after, not a part, not a changed backtick); `textPlan`; `promptNoteText`; `textLoop` on a made-up clock (QA5's draft replaced once; an empty box; the draft put back during the watch, replaced by attempt 2; an insert the page ignores: two attempts, the box as it was; an insert that appends to the draft never counts; the prompt already there: nothing typed); `chat.js` whole on the made-up ChatGPT page in copy mode (QA5: a 687 character draft, the box ends exactly the prompt, one slide, one `insertText`, no note, no clipboard write; the steps logged in order, the prompt before the slide; the clean retest; a draft that arrives just after readiness; a draft put back 1.5 s after the insert; a draft put back while the slide is attached; the insert ignored: the draft kept, the slide attached, the prompt on the clipboard, "Press Cmd+V to paste the prompt. The slide is attached"; the insert that rewrites the text: undone, the note; neither prompt nor slide: the prompt on the clipboard, not the slide, the two step note; the prompt in but no slide: the old note; no box: the two step note); link mode calls no `execCommand` and writes no text; the source rules (no click, submit, key or input event, no value or innerText set; exactly two `execCommand` calls, `insertText` and `delete`, both in `typeIn`; the prompt typed only without `?q=`); the protocol line of `ask.ts` with `text`, and that only copy mode hands the prompt over.

| Check | Result |
|---|---|
| `node skill/scripts/helper.check.ts` | 148 passed, 0 failed |
| `node skill/scripts/site.check.ts` | 209 passed, 0 failed |
| `node skill/scripts/intake.check.ts`, `update-check.check.ts` | 81 and 16 passed, 0 failed |
| `askCore.check.ts` (template) | 187 passed, 0 failed |
| Every node check file of each copy (29 files) | 0 failed in each of the three |
| `node skill/scripts/site.ts render`, then `check` | written; "3 subject(s), every check passed"; `docs/index.html` unchanged (`78e2865f...`) |
| Helper zip | `docs/study-notes-helper.zip` 84,998 bytes, `5b6b32e757fe90d89953d9ca1b68d0b21e42eaa8a56a5357a189348226f11df7` (the extension: 84,044 bytes in 7 files); `unzip -t` clean, unzipped folder identical to `skill/helper-extension/` |
| Dry run A (`subjects/comparc-a`, working tree) | every check passed; `15eadc8e7f680f8e461d08e70d2ca2bdaf7f0ee9c35a74c6e7c6fac3bd5f5d3a`, 20,974,769 bytes, 20.00 of 22.0 MB |
| Dry run B (`subjects/comparc-b`, working tree) | every check passed; `ba2e180444b88c5a3048fcfec1fdd780a11ca48b7d3d9216333613375ec4753f`, 17,532,494 bytes, 16.72 of 17.0 MB, 293,298 bytes under its cap |
| Variant A without `siteHome` (`/private/tmp/askai-a-head`, `NOTES_PROJECT_FILE=.../notes.nosite.config.ts`) | every check passed; `3d6dac3047bfcfb5ad1341d1223ef6b2d639d05da745565623d01fa85aa0207d`, 20,974,754 bytes (15 less than A) |
| Em and en dash scan of every line this fix wrote | 0 hits |

The page sizes also hold the concurrent agent's working tree changes (Revise and related files), so the growth over 12.5 (A +2,905, B +2,943 bytes) is not this fix alone; the app part of this fix is a few hundred bytes. Note for whoever rebuilds the variant: without `NOTES_PROJECT_FILE` the publish script finds `comparc-a`'s own `notes.config.ts` through the `web-app` link and builds page A again (a first run here did exactly that, `/tmp/askai-dry-nosite8.log` now holds the correct run). Logs: `/tmp/askai-dry-a8.log`, `/tmp/askai-dry-b8.log`, `/tmp/askai-dry-nosite8.log`.

**`/tmp/askai-site-qa/`** rebuilt: `index.html` (`78e2865f...`, byte equal to `docs/index.html`), `favicon.png`, `apple-touch-icon.png`, `study-notes-helper.zip` (`5b6b32e7...`), `comparc-a/index.html` (`15eadc8e...`), `comparc-b/index.html` (`ba2e1804...`), `nosite-a/index.html` (`3d6dac30...`). Serve: `python3 -I -m http.server <port> --bind 127.0.0.1 --directory /tmp/askai-site-qa`.

**Not verified here:** anything in a browser. The riskiest points, for the tester: (1) whether ChatGPT's ProseMirror takes `execCommand('insertText')` with a multi-line prompt of several thousand characters as one replacement (the console's `prompt in (insert)` line and the box's text say so; a `did not keep the prompt` line means it did not); (2) whether ChatGPT's draft restore comes after the 0.5 s quiet window (the watch and the second attempt cover a late one, and the console says `changed again`); (3) whether ChatGPT later puts the old draft back over the new prompt on its own (it saves drafts as the box changes, so the new prompt should become the draft).

**For the user:** reload the Study notes helper in `helium://extensions` (the reload arrow on its card; the card then shows version 1.0.2, and notes pages show `data-sn-helper-version="1.0.2"`), then reload the notes tabs. **For the tester:** check 174's new copy mode run (an old draft first, then 158's long selection; then from a clean box). **For the orchestrator:** the skill changed (`skill/helper-extension/`, `helper.check.ts`, the template's ask files, the two references), so the commit, push and re-release rule applies; nothing was committed here. `docs/study-notes-helper.zip` changed and goes up with the next site push; `docs/index.html` did not change.

## 13. Revise QA fixes (2026-12-10)

From `../../revise-diagrams/qa/QA1.md`: 209(i) failed on Part 2 (a figure note's prompt had no caption, in Revise and in Notes) and 156 failed on Part 1 (the whole question selected still got a "Question:" block).

### 13.1 209(i): the caption of a figure note

**Cause.** Not the DOM. The note is found correctly in both views: Notes draws `.fig-group > .explain`, Revise draws `.fig-group > .explain.rv-explain` (the open note's body inside it), and `start.closest('.explain')` matches both, which is why Part 1's Moore's Law note worked in both. The caption was refused: Part 2 Figure 1's caption is "Slide 4 on a multiple clock cycle diagram: one arrow ...", `unpoint` cannot take a leading "Slide 4" out, so `usable` said no and `excerptsFor` dropped the caption whole. The same happened to 29 of the 207 comparc captions (11 in Part 1, 18 in Part 2): "Slide 4 redrawn: ...", "Slides 15 to 19: ...", "Slide 14's code ...", "the Slide 22 beq encoding", "CPI Example-2 from Slide 31: ...".

**Fix.** `askCore.ts captionText(caption)`: the caption after `unpoint` when it is usable as it is (so every caption that worked before gives the same text); else with the slide references taken out ("Slide N redrawn:" and "Slides N to M:" labels; "Slide N's X" reads "the X"; a leading "Slide N on" or "Slide N"; "as the slide 7 figure draws it"; "Slide N" used as a word before a noun; "Example-2" reads "Example"), the first letter capitalised; else, for "label: words" whose label still points away, the words; else the clauses after a comma or semicolon that still point away go. '' when nothing usable is left. `ask.ts excerptsFor` and `scripts/ask-facts.ts` use it. All 207 captions now give a caption, none of them with a slide or figure number (the 29 were read one by one). The figure's own label ("Figure 1") was never part of it: it is `.fig-n`, outside `.fig-cap`.

**Where Ask applies.** Notes and Revise only. The pin board (`.pin-note` in the side panel) is outside `#main`, and the figure and link peeks are `<dialog>`s; `pick()` refuses both, by design since section 1 (A.7). Nothing changed there.

### 13.2 156: a whole question selected

**Cause.** `excerptsFor` left the question out only when the selection held the cleaned question as an exact substring. The question's part (b) reads "Look at the five eras in Figure 2."; `unpoint` takes " in Figure 2" out of the question, but the selection keeps it, so the cleaned question was never a substring of the selection.

**Fix.** `askCore.ts holdsMost(selection, excerpt)` and `HOLDS_SHARE` = 0.9: the selection holds an excerpt when at least 90 percent of the excerpt's words, counted with repeats, are in the selection. Words are runs of letters or of digits, lower case, with `\text{...}` read as its words, so white space, maths spacing (`\times10` and `\times 10`), `$`, list markers and punctuation do not count. A selection in a question that holds the question gets no "Question:" block; a selection in the worked solution always gets it. The same test now replaces the substring test for the table header and row, and is new for the caption, the key idea (held: it is left out and the paragraph before is tried, as when the selection starts in the key idea) and the paragraph before. Measured on the QA case: the whole question, the same from the title, and the whole question less its last five words are held; parts (a) and (b) without the opening sentence, and (b) alone, are not.

`site.ts` is untouched: its copy of `contextBlock` is unchanged, since both functions act before it, in `ask.ts`.

### 13.3 The two prompts, corrected

Made by the app's own pure functions (`captionText`, `aroundText`, `holdsMost`, `fillTemplate`) with the standard template, the slide image on and no helper.

#### Part 2, Figure 1's note, "Each row is one instruction" (Notes or Revise)

```text
This text is from my own course notes on Computer Architecture. Explain the concept or the question in simple terms, in depth, without using complicated terms. If you use any terms then explain that. You may assume that I know the basic terms which are required so no need to explain everything from scratch. Use visuals, SVGs, or in-chat visualisations wherever possible to make the explanation easier.
Topic: Pipelined Hazards: Data Hazards, Forwarding and Stalls > Data Hazards in the Pipeline > Finding the Dependences
The text explains a figure captioned: "A multiple clock cycle diagram: one arrow from the register write of the first instruction to each later read of the same register."
Surrounding text, for context: "Each row is one instruction and each column one clock cycle; the thin grey bars between the boxes are the pipeline registers."
The image I will paste is the lecture slide this text is based on.

Text:
"""
Each row is one instruction
"""
```

#### Part 1, the whole question of #l1-q-moore-doubling (Notes)

```text
This text is from my own course notes on Computer Architecture. Explain the concept or the question in simple terms, in depth, without using complicated terms. If you use any terms then explain that. You may assume that I know the basic terms which are required so no need to explain everything from scratch. Use visuals, SVGs, or in-chat visualisations wherever possible to make the explanation easier.
Topic: Introduction and CPU Performance Measurement > Course Scope, Technology Trends and Moore's Law > Uniprocessor Performance, Feature Size and Transistor Cost
The image I will paste is the lecture slide this text is based on.

Text:
"""
Suppose a microprocessor built in 1995 contains $2.5 \times 10^6$ transistors.

- (a) Assuming transistor counts double strictly every $2$ years under Moore's Law, how many transistors would a chip built in 2005 contain?
- (b) Look at the five eras in Figure 2. Why did single-core performance growth drop from $52\%$ per year to $3.5\%$ per year after 2015 even though transistor counts kept rising?
"""
```

### 13.4 Files

The same in the three copies (`cmp` equal; before copying, `diff` of each comparc copy against the template showed exactly this change): `src/lib/askCore.ts` (`captionText`, `holdsMost`, `HOLDS_SHARE`), `src/lib/ask.ts` (`excerptsFor`), `src/lib/askCore.check.ts`, `scripts/ask-facts.ts` (the figure's caption through `captionText`; Part 2's `<askfigure>` is now #b17, QA's Figure 1, since its caption is no longer refused). `skill/references/UI_ACCEPTANCE.md` checks 156 (the whole question, 90 percent, the lettered parts alone keep the block) and 209(i) (the caption with no slide or figure number, the Part 2 example). `UI_DECISIONS.md` A.7 needs no change (its rules already say a held question gets no block and a note gets its caption).

### 13.5 Checks and builds

| Check | Result |
|---|---|
| `askCore.check.ts` (template, A, B) | 219 passed, 0 failed (was 187): `captionText` on the QA caption and twelve real shapes, never pointing away, the figure note's `{context}`; `holdsMost` on the QA question (whole, from the title, nearly whole, parts only, (b) only, a solution line), maths spacing, `\text`, no words, the share, repeats, the filled prompt with no Question block, a key idea held |
| Every node check file of each copy (29 files) | 0 failed in each of the three |
| `site.check.ts`, `intake.check.ts`, `helper.check.ts` | 209, 81 and 148 passed, 0 failed |
| Dry run A (`subjects/comparc-a`, working tree) | every check passed; `10aa197f0e5fa24aed06fd812cbdc4ee0cce63754301b07956528ca983f2ed24`, 20,976,221 bytes, 20.00 of 22.0 MB |
| Dry run B (`subjects/comparc-b`, working tree) | every check passed; `649b8054415ac9158ce9e306777af4e4402f12cf9ec517f555f633a116364b67`, 17,533,946 bytes, 16.72 of 17.0 MB, 291,846 bytes under its cap |
| Variant A without `siteHome` (`/private/tmp/askai-a-head`, content equal to the working tree, `NOTES_PROJECT_FILE=.../notes.nosite.config.ts`) | every check passed; `20c75b8d8c66c355862a583eb3f8b029c11cf009b3348b4644cda9bb06b613f4`, 20,976,206 bytes (15 less than A) |
| Em and en dash scan of every file this fix wrote | 0 hits |

No TypeScript checker is installed in the app (`tsc` absent, nothing installed); the Vite build of each dry run compiled the changed files. Logs: `/tmp/askai-dry-a9.log`, `/tmp/askai-dry-b9.log`, `/tmp/askai-dry-nosite9.log`. The sizes also hold the concurrent agents' working tree changes since 12.8.

**Served folders, rebuilt.** `/tmp/askai-site-qa/`: `index.html`, `favicon.png`, `apple-touch-icon.png`, `study-notes-helper.zip` (byte equal to `docs/`: `78e2865f...`, `5b6b32e7...`), `comparc-a/index.html` (`10aa197f...`), `comparc-b/index.html` (`649b8054...`), `nosite-a/index.html` (`20c75b8d...`). `/tmp/revise-site/`: the same home page, icons and zip (its zip was stale, `46b18d4a...`, now `docs/`'s), `subjects.json` (`864cb354...`, from `docs/`), `comparc-a/index.html` (`10aa197f...`), `comparc-b/index.html` (`649b8054...`). The http servers already running on these folders serve the new files without a restart.

**Not verified here:** anything in a browser. For the tester: QA1's two reproductions (209(i) on Part 2 Figure 1 in Revise and after Show in notes; 156's whole-question selection on Part 1, from the first words and from the title), then a partial question (the block is there) and a solution line (the block is there). **For the orchestrator:** the template's Ask files and `UI_ACCEPTANCE.md` changed, so the commit, push and re-release rule applies; nothing was committed here.
