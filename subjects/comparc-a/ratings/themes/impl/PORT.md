# Themes port: one app in three copies, both Comparc pages ready for release

Date: 2026-12-09. Implementer: Claude Opus 5.5 (subagent). Input: the themes work of `impl/IMPL.md` and `impl/FIX1.md` (browser QA `qa/QA1.md`, `qa/QA2.md`, accepted with check 128's one level canvas difference as Helium readback noise and check 143's long tasks as an artefact of per frame instrumentation), the template's committed section pins and subject icons. No installs, no browser, no git writes (no checkout, reset, stash, restore or commit), no real publish, no `site.ts add`.

## Summary

- `skill/template/web-app`, `subjects/comparc-a/web-app` and `subjects/comparc-b/web-app` now hold the same app: the themes and slide colours, section pins, the subject icon with its two letter badge, the pixel art favicon, and everything older. `diff -rq --exclude node_modules` between them shows only `scripts/promote.ts`, `scripts/promote.check.ts` and `scripts/slide-pixels.bench.ts`, present in the two comparc copies only (section 3).
- 12 files had changes on both sides and were merged three way; 2 of them had textual conflicts (`store.ts`, `publish.ts`), both resolved by keeping both features.
- The "ResizeObserver loop completed with undelivered notifications" error of QA2 has an app source: the top bar crumb changed its own width inside its own ResizeObserver callback. Fixed in `Chrome.tsx` (section 4). Not browser verified.
- Every node check passes in all three copies; both dry runs pass every check; the section pin fixture builds and passes.
- Page A: `4385d81d468a5dcbf46882025a314bb27d958004e17890879678fbe2ea1f6785`, 20,933,275 bytes (19.96 of 22.0 MB). Page B: `0e90d61058e727f964164ce2b1ae6aa73ae3abf1c39c723c592c6a1a553146b3`, 17,465,677 bytes (16.66 of 17.0 MB; was 17,424,895; 360,115 bytes left under the cap). Two runs each gave the same hashes.
- Skill documents: `UI_DECISIONS.md` (A.6 and amendments), `UI_ACCEPTANCE.md` (checks 121 to 144 and amended 49, 62, 78 to 96, 115), `skill/template/README.md`. `SKILL.md` untouched (no line in it became false).

## 1. Method

The common ancestor of the merge is comparc-a's committed `web-app` (git HEAD): comparc-b's working copy equals it file for file, and the template was ported from it (the section pin port showed comparc-a built from the template before section pins gives the published page byte for byte). Each file was put in one of four groups:

| Group | Rule | Files |
|---|---|---:|
| Changed only by the themes work (template equals the base) | comparc-a's working copy | 14 changed, 3 new |
| Changed on both sides | `git merge-file` of comparc-a (themes), base, template, then a read of every hunk | 12 |
| Changed only in the template (comparc-a equals comparc-b) | the template's | 26 changed, 18 new |
| Only in the comparc copies | kept there, not added to the template | 3 |

The result was assembled once in `/tmp/comparcanotes-port-work/canon` and written into the three copies (contents only; every existing file keeps its mode, a new file takes the template's; `git diff --summary` shows no mode change). Backups of the three copies as they were before: `/tmp/comparcanotes-port-work/backup/{template,a,b}` (without `node_modules`).

Written per copy: template 26 changed and 3 new; comparc-a 38 changed and 18 new; comparc-b 52 changed and 21 new.

## 2. Files

### 2.1 From the themes work, whole (17)

`index.html` is in 2.2. Copied from comparc-a: `src/components/SlideRail.tsx`, `SlideTone.tsx`, `SlideWindow.tsx`, `SwatchPicker.tsx` (new), `src/lib/coursePrefs.ts`, `figPrefs.ts`, `figTone.ts`, `slideDark.ts`, `slideLink.ts`, `slideTone.check.ts`, `slideTone.ts`, `slideToneCore.ts`, `themes.ts` (new), `themes.check.ts` (new), `src/styles.css`, `src/styles/figures.css`, `src/styles/slides.css`. For each changed one the template's file was byte identical to the base before the copy (asserted by the copy script).

### 2.2 Merged three way (12)

| File | Themes side | Template side | Conflict and resolution |
|---|---|---|---|
| `index.html` | the first paint script (eight themes, `data-tone`, `data-slide-look`, `data-slides`) | the pixel art icon link (`type="image/png"` data URI) that `vite.config.js` rewrites into the three badged links | none; both kept. The built pages carry the three icon links (64, 32, 16 px) and the 2,452 byte first paint script in `<head>` |
| `projects/types.ts` | `slideDark.default` takes the eight choices | generic examples in comments; `iconBadge?: string` | none |
| `scripts/project-env.ts` | `slideDark.default` check and message | `checkCourse` (course config checks); `iconBadge` dropped from the page's copy | none |
| `scripts/publish.ts` | header names `themes.check.ts`; `--qa-facts` names checks 121 to 144 and the shared last light and dark theme; the step "theme and slide colour list tests" | the user's rewrite: no accepted packets step, no `promote.ts`, own course line in `--qa-facts`, subject icon guard, test and built file check, pin marker tests, section pin facts | 2 conflicts. Header: the themes wording kept inside the template's list. `--qa-facts` storage line: the template's two lines kept (its key list and its own course line, which computes the id itself, so comparc-a's `courseIdOf` import is not needed), with the themes wording moved into the course line: "shared settings (with the theme and the reader's last light and dark theme, Slide colours and its one time line)" |
| `src/App.tsx` | theme effect through `resolveTheme` and `themeTone` | `useSectionPins()` | none |
| `src/components/Chrome.tsx` | Theme block through `SwatchPicker`, value line | "Diagrams beside the text" row after Show all solutions | none; plus the ResizeObserver fix (section 4) |
| `src/components/Help.tsx` | "Switch between your light and dark theme", "Slide colours: light or dark" | the ⌥H row and longer ⌥D text on a page with stretches (`PIN_ROWS`) | none |
| `src/lib/content.ts` | `DiagramTone` with `dusk` and `contrast`, one URL cache per tone | pin markers, `PIN_STRETCHES`, `STRETCH_OF_BLOCK`, `HAS_PIN_STRETCHES` | none |
| `src/lib/shortcuts.ts` | comments only | Option H and `h`, `plainChar` moved to `keys.ts`, the `?keys=debug` trace | none. Keys do not collide: themes use T and Shift T, section pins H and D |
| `src/lib/slideDark.check.ts` | section 14 (35 cases) | one comment made generic | none |
| `src/lib/slideDarkUrl.ts` | `nextPalette()`, tables built ahead, slices of about 8 ms | one comment example | none |
| `src/lib/store.ts` | `themeLight`, `themeDark` (settings and `SHARED_SETTINGS`), theme helpers from `themes.ts` | `secPins`, `secPinsHint` (settings and `SHARED_SETTINGS`) | 1 conflict: `SHARED_SETTINGS` is now `theme, themeLight, themeDark, fs, revealAll, focus, slides, slidesHint, pinsHint, secPins, secPinsHint` |

Read for overlap after the merge (there is no TypeScript compiler in the install, and the build only strips types): the exports the themes work removed (`cycleTheme`, `resolveDark`, `toggledTone`, and `ThemeChoice`, `ThemeTone`, `isThemeChoice`, `themeTone` now re-exported from `themes.ts`) are used by no template file; `PinShelf.tsx` calls `diagramUrl(id, tone)`, `useDiagramTone` and `markTone` with the same signatures the themes `figPrefs.ts` keeps, so a pinned diagram and a section pane follow the Dusk and Contrast palettes; `pins.css` (section pin dot, tag, fade) uses tokens only, so it follows every theme.

### 2.3 From the template into the comparc copies

Changed (26): `scripts/check-content.ts` (FP1 to FP8; P5 message no longer names `promote.ts`; R1, R2, F4 print as "read" items), `scripts/explain-checks.ts` and `explain-checks.check.ts` ("judge" renamed "read", `--quiet-read`; the pin marker filter), `scripts/slide-audit.ts` (reads files through `withoutPinMarkers`), `scripts/slide-dark.ts`, `scripts/slide-dark.check.ts` (comments), `scripts/fixtures/slide-dark/golden.json` (without comparc-a's `plans`, which no check reads), `vite.config.js` (the badged icon), `src/components/PinShelf.tsx`, `Search.tsx`, `SidePanel.tsx`, `src/lib/courseCore.check.ts`, `glossary.ts`, `keys.ts`, `panel.ts`, `panelHint.ts`, `parser.ts`, `recapEcho.ts`, `recapEcho.check.ts`, `searchIndex.ts`, `searchNorm.ts`, `searchNorm.check.ts`, `slideSync.ts`, `widgetMemoryCore.check.ts`, `src/styles/pins.css`, `src/styles/study.css`. Several of these differ only in comments, where the template has generic examples in place of comparc's (for example "N x W" for "IC x CPI").

New (18): `scripts/pin-markers.ts`, `pin-markers.check.ts`, `test-pin-markers.ts`, `subject-icon.ts`, `subject-icon.check.ts`, `scripts/fixtures/pin-markers.md`, `scripts/fixtures/section-pins/` (8 files), `src/lib/sectionPins.ts`, `sectionPinsCore.ts`, `sectionPinsCore.check.ts`, `keys.check.ts`.

### 2.4 Per project (only in the comparc copies)

| File | Why it stays out of the template |
|---|---|
| `scripts/promote.ts`, `scripts/promote.check.ts` | The judged packet tool (snapshot, judge, accept). The user removed it, the rubric and the judge brief from the skill; comparc's `AGENTS.md` still documents its commands (rule 9, the Commands block). See 3.1. |
| `scripts/slide-pixels.bench.ts` | A one off measurement of this project's real slides (`ratings/pdf-dark/impl/skill-port.md` section 4: "It stays in comparc-a"); not a check, not run by `publish.ts`. Its imports still exist after the themes change. |

Nothing else is per project inside `web-app`: `projects/` holds only `types.ts`, which is shared. The per project files of each project (`notes.config.ts`, `site.json`, `web-content/`, `widgets/`, `AGENTS.md`) are outside `web-app` and untouched apart from the AGENTS.md entries.

## 3. Decisions taken in the merge (for the orchestrator to confirm)

1. **The accepted packets step is gone from comparc's `publish.ts`.** The template's `publish.ts` (the user's own rewrite) has no `verifyAccepted`, no `promotions.jsonl` read and no promote test step, and one `publish.ts` for all three copies means comparc follows it. In practice nothing changes for these projects: neither has a `ratings/promotions.jsonl`, and every release since 2026-12-06 has used `--allow-unjudged` by the user's decision. `--allow-unjudged` is now ignored without an error, so the commands in both `AGENTS.md` files still work. `promote.ts` and `promote.check.ts` are kept in the comparc copies so the documented snapshot, judge and accept commands still run by hand (`promote.check.ts`: 55 passed in each copy, run by hand; `publish.ts` no longer runs it). The one `AGENTS.md` line that became false in each project (the `--expect` comment, "and every part is its accepted packet") now reads "and every check passes". To drop judging from the comparc projects completely instead, delete the two files and rule 9 and the three `promote.ts` lines of each `AGENTS.md`.
2. **Generic comments and the "read" wording** come to the comparc copies with the template's files. Nothing in either project's `AGENTS.md` or `WRITING_BRIEF.md` names `--quiet-judge` or "judge candidates".
3. **`golden.json` without `plans`** in all three: the template's version; no check reads `plans`.

## 4. The ResizeObserver error (QA2)

**Source.** `Crumb` in `src/components/Chrome.tsx` observes the crumb (`.crumb`, the section name in the top bar) with a ResizeObserver whose callback `fit()` removes `is-tight`, measures, and adds it back if the crumb overflows. `is-tight` hides the chapter (`.crumb.is-tight .crumb-ch`), and `.crumb` is a flex item sized by its content, so when the class flips the crumb's own width changes inside its own callback; a size change of an observed element that is not deeper than the one being delivered is held over, and Chromium reports "ResizeObserver loop completed with undelivered notifications". It happens whenever something beside the crumb in the top bar comes or goes while the section name is about as long as the room left: the chip "Resumed where you left off" (shown after a load at a saved reading place, hidden by itself after 7 s, `LinkLayer.tsx` `RESUME_MS`), the Back chip (retires after 10 s), and a status message (`.topbar.has-msg .crumb { display: none }` hides the crumb; the callback runs at width 0 and leaves `is-tight` off, and when the crumb comes back too long the callback adds it). The likely trigger in QA2: its fixture cleared the five preference keys but not `comparcanotes:scroll`, so every load of L4-10 reopened at the saved place with the resume chip, which hid during the 10 s wait before the walk; the slide colour walk itself raises no top bar message (the one time line goes to the panel while the slide is there). This is read from the code, not confirmed in a browser; the instrumentation or the extension could also own an observer. The other observers in the app (`FigurePeek`, `PinShelf`, `SlideWindow`, `LinkLayer`, `mathFit`, `jump`, `sectionPins`, the contents rail) set React state or schedule work, so none changes an observed box inside its callback; no widget pack uses one.

**Fix.** From the observer the fit now waits for the next animation frame (`fitLater`: cancel and request one frame; the frame is cancelled on cleanup). The first fit on mount (a layout effect) and the window `resize` listener still fit at once. The decision does not depend on the current class (it removes the class before measuring), so it settles after one more notification. Cost: when the crumb comes back after a message it may show for one frame with its usual ellipsis before it drops the chapter.

**To check in the browser** (added to UI_ACCEPTANCE checks 62 and 143): inside a section whose name is too long for the bar (L4-10's section), reload at that place and let "Resumed where you left off" hide by itself, then trigger a status message (⌥⇧0 or ⌥D with no figure on screen) and let it end; and run the check 143 walk: the console shows no ResizeObserver loop error, and the crumb settles to its section name within a frame each time.

## 5. Checks

### 5.1 Node checks

| Step | Template (by hand) | comparc-a dry run | comparc-b dry run | Section pin fixture dry run |
|---|---:|---:|---:|---:|
| slide marker tests | | 66 | 66 | 66 |
| pin marker tests (`test-pin-markers.ts`) | 49 | 49 | 49 | 49 |
| pin marker rule tests (`pin-markers.check.ts`) | 21 | 21 | 21 | 21 |
| writing standard checker tests | | 250 | 250 | 250 |
| slide text cleaning tests | | 47 | 47 | 47 |
| course plan rule tests | | 45 | 45 | 45 |
| subject icon tests (`subject-icon.check.ts`) | 102 | 101 | 101 | 101 |
| jump settle, side panel layout, pin fit | | 48, 333, 54 | 48, 333, 54 | 48, 333, 54 |
| course parts (`courseCore.check.ts`) | 23 | 23 | 23 | 23 |
| search normaliser, recap echo, widget memory | | 106, 14, 15 | 106, 14, 15 | 106, 14, 15 |
| section pin rule tests (`sectionPinsCore.check.ts`) | 71 | 71 | 71 | 71 |
| single key matching tests (`keys.check.ts`) | 15 | 15 | 15 | 15 |
| dark slide transform tests (`slideDark.check.ts`) | | 843 | 843 | 843 |
| dark slide plan tests | | 36 | 36 | 36 |
| slide colours setting tests (`slideTone.check.ts`) | 136 | 136 | 136 | 136 |
| dark slide cache tests (`slideDarkUrl.check.ts`) | 153 | 153 | 153 | 153 |
| dark slide pixel tests (`slidePixels.check.ts`) | | 89 | 89 | 77 |
| theme and slide colour list tests (`themes.check.ts`) | 118 | 118 | 118 | 118 |
| widget packs | | example 6, perf-isa 192, datapath 137 | the same, ilp 76, memory-branch 106 | example 6 |
| check-content --strict --slides | | 0 errors (115 figures, 87 questions, 4101 formulas) | 0 errors (93 figures, 83 questions, 1584 formulas) | 0 errors; FP5 `#fx-short` and FP7 (12 stretches) as warnings, on purpose |
| dash scan | | 339 files, 0 hits | 335 files, 0 hits | 183 files, 0 hits |
| built file | | 19.96 of 22.0 MB, badge CA, prefix comparcanotes | 16.66 of 17.0 MB, badge CA, prefix comparcbnotes | 1.53 of 9.0 MB, badge SP, prefix secpinsfix |

Every failure count is 0. Notes: the subject icon check has one case less outside the template (case 56 compares the icon with `skill/assets/favicon-64.png` only where that file is beside the template); the fixture's pixel tests are fewer because some cases read real slides; `searchNorm` and the other self checks run twice in the comparc dry runs (as a step and as a `selfChecks` entry), as before.

Also run:
- `promote.check.ts` in comparc-a and comparc-b: 55 passed each (by hand; no longer a publish step).
- `explain-checks.ts AGENTS.md` in comparc-a and comparc-b: 0 errors, 0 warnings.
- `skill/scripts/site.check.ts`: 69 passed.
- `skill/scripts/intake.check.ts`: stops early with `pdftotext` failing on `Year 3/TOC/Lec 4.pdf`, a OneDrive file that is not on this computer (environment, unrelated to this change). Its document cases that this change could touch were run by hand from the same code: M7 (SKILL.md and UI_ACCEPTANCE.md carry the browser QA rule word for word) true and true; L2 (the empty gate marker) true.
- The OS fixture of the template README (`os-all.config.ts`): not run. Reading the config from OneDrive timed out (`ETIMEDOUT`, twice; the file is online only).
- Dash scan (U+2014, U+2013) of every file this task changed or added, in the three copies, the skill documents, both AGENTS.md and this report: 0 hits.

### 5.2 `--qa-facts`

Both pages: `qa    page icon badge "CA" (initials of "Computer Architecture"), the same on every part of the course`; `qa    section pins: none (checks 97 to 120 run on the section pin fixture, or are not applicable)`; the course line names `comparc:course-prefs` "with the theme and the reader's last light and dark theme, Slide colours and its one time line" and `comparc:course-deck`. Page B's dark slide facts: keepslide L21-1, imgslide L30-57 (a kept picture), boxslide L30-68 (a dark panel).

## 6. Builds

| Page | Before (published, `docs/<slug>/index.html`) | After (this port) | Grew | Cap | Left |
|---|---|---|---:|---:|---:|
| A | 20,892,485 bytes, `8c7b94c52e0145c5e2ee72e3be235d518d90d04391e7532e61eaaff6e7d2af7e` | 20,933,275 bytes, `4385d81d468a5dcbf46882025a314bb27d958004e17890879678fbe2ea1f6785` | 40,790 | 22 MB (23,068,672) | 2,135,397 |
| B | 17,424,895 bytes, `bf2bd4061125f4bb5c779b069af3cf635b78c2adf440fa024f0b67f34f049775` | 17,465,677 bytes, `0e90d61058e727f964164ce2b1ae6aa73ae3abf1c39c723c592c6a1a553146b3` | 40,782 | 17 MB (17,825,792) | 360,115 |

Of page A's 40,790 bytes, 13,590 are the themes (FIX1's QA build was 20,906,075); the rest is section pins (code only, no marker in these pages), the three badged icon links (8,794 bytes of `<link>` markup in place of the old `data:,` link) and the crumb fix. Page B grew by the same app code, so its themes share is the same 13.6 KB, under check 144's 16 KB.

Served copies (each the exact build; two dry runs each gave the same hash):

- Page A alone: `/tmp/comparcanotes-release-qa/CompArch_Notes_L1_L20.html`
- Page B alone: `/tmp/comparcbnotes-release-qa/CompArch_Notes_L21_L43.html`
- Both parts on one origin, laid out as the site (the part switch, Continue, Back and the slides window hop use `../comparc-a/` and `../comparc-b/` over http): `/tmp/comparcanotes-course-qa/comparc-a/index.html` (sha256 `4385d81d...`) and `/tmp/comparcanotes-course-qa/comparc-b/index.html` (sha256 `0e90d610...`). Serve with `python3 -I -m http.server <port> --bind 127.0.0.1 --directory /tmp/comparcanotes-course-qa` and open `http://127.0.0.1:<port>/comparc-a/` and `/comparc-b/`.

Release afterwards (not done here; only if the sources are unchanged after QA): from each project folder, `node web-app/scripts/publish.ts --expect 4385d81d468a5dcbf46882025a314bb27d958004e17890879678fbe2ea1f6785 --allow-unjudged` (comparc-a) and `node web-app/scripts/publish.ts --expect 0e90d61058e727f964164ce2b1ae6aa73ae3abf1c39c723c592c6a1a553146b3 --allow-unjudged` (comparc-b), then `site.ts add` for each as their `AGENTS.md` says. The skill changed too (template and documents), so the user's rule to commit, push and re-release the skill applies.

## 7. Section pin fixture

Built from `scripts/fixtures/section-pins/README.md` steps 1 to 4, from scratch (decks with `pdflatex`, `new-project.ts` into `/tmp/secpins-fixture`, whose `web-app` was byte identical to the template's, parts, TikZ, diagrams). Dry run: "every check passed". Build sha256 `3b14ce80828cced6f64bda2a338dc809faa3e648610b23e2fb02a281bc36796e`, 1,601,790 bytes, served copy `/tmp/secpins-qa/SecPins_Fixture.html` (same hash). `--qa-facts` prints the README's line word for word: `qa    section pins: 14 stretches. <ownpin> fx-a under #fx-own (figure in its own section); <farpin> fx-a under #fx-far (figure from an earlier section); <adjpins> #fx-adj-1 (fx-c) then #fx-adj-2 (fx-d); <chain> #fx-chain-1 and #fx-chain-2 (fx-c); other part: fx-a under #fy-cross`, and badge "SP".

## 8. The three copies compared

```
$ diff -rq --exclude node_modules skill/template/web-app subjects/comparc-a/web-app
Only in subjects/comparc-a/web-app/scripts: promote.check.ts
Only in subjects/comparc-a/web-app/scripts: promote.ts
Only in subjects/comparc-a/web-app/scripts: slide-pixels.bench.ts
$ diff -rq --exclude node_modules skill/template/web-app subjects/comparc-b/web-app
Only in subjects/comparc-b/web-app/scripts: promote.check.ts
Only in subjects/comparc-b/web-app/scripts: promote.ts
Only in subjects/comparc-b/web-app/scripts: slide-pixels.bench.ts
$ diff -rq --exclude node_modules subjects/comparc-a/web-app subjects/comparc-b/web-app
(no output)
```

## 9. Skill documents

- `skill/references/UI_DECISIONS.md`: new section A.6 "Themes and slide colours" (14 rules and the limits QA2 accepted); A.4 rules 1, 3, 4 and 6 point at A.6 where it replaced them (the eight swatch picker; Night as its own colour and Dark's paper in every theme; ⌥⇧T between a light and a dark colour and the per colour dim; dims follow the slide colour, never the theme); section B's theme line names the eight themes.
- `skill/references/UI_ACCEPTANCE.md`: a paragraph on the extension limits the themes checks met; project facts item 2 says what `slideDark: false` means for 121 to 144; checks 49 and 115 walk Sepia, Dusk and Contrast too; 62 adds the crumb after a message and the ResizeObserver error; 78 is the eight swatch picker; 79, 81 and 89 point at 126, 129 and 133; 80 adds the cold start timing of FIX1 and QA2; 82, 88, 91, 95 and 96 are amended as the spec's 9.1 says; a new group "Themes and slide colours" holds checks 121 to 144 as finally run (128 reads pixels from the BMP bytes with `px` and treats a one level canvas difference as readback noise; 132 defines `<fillslide>` and the burnt orange it becomes; 139 includes the phone widths of FIX1 and QA2; 143 is the trusted walk after 10 s with no per frame reads, with LoAF attribution and no ResizeObserver error; 144 names the 16 KB rule where an earlier release exists) and a closing paragraph with QA2's accepted readings. No number clashed: section pins use 97 to 120 and the themes checks were already numbered 121 to 144, so nothing was renumbered.
- `skill/template/README.md`: a section "Themes and slide colours" (the two pickers, `SwatchPicker`, the keys, storage, first paint, what `themes.check.ts` covers, where the decisions and checks are); the `slideDark.default` values; the Dark slides intro and its first paint line; the shared course settings; `themes.check.ts` in the Commands block and in "Regression checks".
- `skill/SKILL.md`: unchanged; no line in it is false now.

## 10. What the browser tester should check

Serve `/tmp/comparcanotes-course-qa` (both parts on one origin, section 6). Storage to clear before each group: `comparcanotes:*`, `comparcbnotes:*`, `comparc:course-prefs` (localStorage) and `comparc:course-deck` (sessionStorage). Run UI_ACCEPTANCE checks 121 to 144 and the amended 78 to 96 on page B for the first time, and on page A as a regression pass (the app changed under it: section pins, the badged icon, the crumb fix), at least 127, 128, 131, 139 and 143 there.

Page B placeholders: `<plain>`, `<colourslide>` and `<fillslide>` L37-26 ("Why Dynamic Scheduling...?": blue, green and brown text, an orange `#f08009` "Stall instruction" box with black text at about (720, 365); the pixel at (20, 400) is white paper), `<keepslide>` L21-1, `<imgslide>` L30-57, `<boxslide>` L30-68. Through the shipped transform (node, the same pass the page runs on decoder pixels) L37-26 gives paper `1c1f23`, `26211c`, `131416`, `000000` at (20, 400) and the orange box `934000`, `833900`, `833800`, `924000` at (720, 365) in Dark, Dusk, Night and Contrast; read them with `px`.

On page B in particular:

1. **Course settings shared across the parts** (67, 78, 123, 125, 136, 137). On page A choose each new theme (Sepia, Dusk, Contrast) and open page B with the part switch: B is in it from the first frame (no light or other frame first). On B choose a theme and a slide colour (Paper, Sepia, Dusk, Contrast) and go back to A: A shows them. Option T on B after choosing Dusk then Light on A: Dusk (the reader's last dark theme is shared, settings `themeLight` and `themeDark` in the course's `settings` section). Slide colours set on one part appear on the other with `data-slide-look` (and `data-slides="dark"` for a dark colour) before the first frame. Old values: B's previously published page could have written the course key; set `comparc:course-prefs` `slides.tone` to `dark` and the theme to `night` by hand and reload B: Dark swatch and Night theme.
2. **The slides window across the parts** (68, 91, 135). On A open the slides window (⌥⇧L), choose Paper, then Sepia, Dusk and Contrast, then hop to B with the part switch, once with Continue, once with the browser's Back: each time the slides window loads B's slides by itself, keeps the slide colour (`data-slide-look` in that window; overlay colour or the `px` paper there) and follows the theme (`data-tone`), within 1 s. Change the colour on B: the window follows. Its print preview (extension limit) shows the original with no tint.
3. **Page B's dark slides in every slide colour** (128 to 132, 80). Dark, Dusk, Night, Contrast on `<plain>`: `data-dk`, a `blob:` front within 1 s from a cold start, the paper pixel per palette; `<fillslide>` burnt orange, not olive or brown grey, black text readable; `<keepslide>` kept whole and dimmed, no Original toggle; `<imgslide>` picture unchanged with no light rim; `<boxslide>` dark panel kept. The per slide Original in each dark colour: `brightness(0.88)`, `0.85`, `0.7`, none. Paper and Sepia: overlay `rgb(244, 236, 216)`, `rgb(232, 218, 187)`, multiply, and the same tint on the scrubber, filmstrip and link hover thumbnails; Dusk and Contrast thumbnails converted (sweep the L37 filmstrip, the largest deck with 88 slides). `__slideDarkStats().jobs` ends with queued 0 and failed 0.
4. **Theme Paper with Slide colours Original on B** (127): white slides beside cream notes everywhere, also in the slides window and after a reload.
5. **The panel at phone width on B** (139): B has the same bar; check 390 by 844 and 360 by 800.
6. **Both pages**: the tab icon is the pixel art icon with the CA badge (three `<link rel="icon">`, 64, 32 and 16 px); no "Diagrams beside the text" row and no ⌥H Help row (no section pin stretches; check 97 can run on either page); check 62 with a long section name: no ResizeObserver loop error when a status message ends; check 143's walk with trusted keys: no task over 50 ms after the first visit of each dark colour, and no ResizeObserver error.

Accepted already (QA2), not to be reported as new: a canvas readback one level off a converted slide's BMP; long tasks that appear only with per frame DOM or canvas polling; print preview not inspectable; a plain `t` or ⇧T not reaching the page through the extension.
