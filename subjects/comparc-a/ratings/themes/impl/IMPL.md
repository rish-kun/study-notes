# Themes and slide colours: implementation report (comparc-a)

Date: 2026-12-09. Implementer: Claude Opus 5.5 (subagent). Spec: `ratings/themes/SPEC.md`, built as written apart from the deviations in section 3. Open questions settled as the spec chose: Contrast is white on black, no extra black on white theme; three new themes (Sepia, Dusk, Contrast); slide colours Match theme, Original, Paper, Sepia, Dark, Dusk, Night, Contrast.

The fix for the complaint: no slide rule reads the notes theme any more. A slide's look depends only on `html[data-slide-look]` (the slide colour on screen after Match theme is resolved; absent for Original), `html[data-slides]` and `data-dk`. Theme Paper with Slide colours Original is the untouched white slide beside cream notes, in the panel, the large view, every thumbnail and the slides window.

Scope kept: only `subjects/comparc-a/web-app`, plus one decision line in `subjects/comparc-a/AGENTS.md` (the project's rule) and this folder. comparc-b, the skill template and the skill documents are untouched. No real publish, no `site.ts`, no git writes, no installs, no browser.

## 1. Files

### New (3)

| File | What |
|---|---|
| `web-app/src/lib/themes.ts` | The theme lists (spec 6.1): `ThemeId`, `ThemeChoice`, `ThemeKind`, `ThemeTone`, `THEME_IDS`, `THEME_KIND`, `THEME_NAME`, `THEME_PAIR`, `isThemeId`, `isThemeChoice`, `themeTone`, `themeOnScreen`, `toggledTheme`. Pure, no imports. |
| `web-app/src/lib/themes.check.ts` | New node check, 116 cases: the lists and pairs; Option T as the store drives it (every run of check 125, a reload, System); the kinds and looks of `index.html` against `themes.ts` and `slideToneCore.ts`; the first paint script of `index.html` run in a `node:vm` sandbox for every theme and slide colour (Match theme in all seven themes, Original untouched in all seven, course values winning, unknown values, `slideDark: false`, the project default); the 27 tokens of each new theme and the 28 WCAG pairs with their targets (plus Contrast borders 3:1 and check 124's figures); and that every colour that must equal a token does (theme swatches = page and ink, slide tints = the theme's `--bg`, dark slide papers and inks = the theme's `--surface` and `--text` = `PALETTES`, the dim of an original per dark look = `PALETTES[].dim`, the Paper and Sepia slide swatches = the tint multiplied over the Original swatch, the diagram palettes = the theme's card and text). It also asserts that no slide image rule in `slides.css` reads `data-theme` or `data-tone`. |
| `web-app/src/components/SwatchPicker.tsx` | The shared radio group of swatches (spec 3.3 and 7): one tab stop on the chosen swatch, Right and Left wrap over enabled swatches, Down and Up move a row when there is an enabled swatch there, Home and End, moving chooses, `aria-disabled` swatches skipped and inert, `aria-label` only where the name is longer than the label (Match theme). |

### Changed (26 in web-app, 1 project file)

| File | Change |
|---|---|
| `web-app/index.html` | The first paint script of spec 5.5, whole: eight themes by kind, `data-tone` for every theme but Light and Dark, `data-slide-look` and `data-slides` from the resolved slide colour; a dark look is invalid where the build says `off`. |
| `web-app/src/lib/store.ts` | Theme types and helpers now come from `themes.ts` (re-exported, importers unchanged). New settings `themeLight`, `themeDark` (read with a kind test, in `SHARED_SETTINGS`); `setTheme` (picker); `resolveTheme` through `THEME_KIND`; `toggleTheme` through `toggledTheme`, writing the theme and both kind fields in one `set`; `cycleTheme` deleted (unused). |
| `web-app/src/App.tsx` | Theme effect through `resolveTheme` and `themeTone`; no theme names of its own. |
| `web-app/src/lib/slideToneCore.ts` | Spec 6.3: `SlideLook`, `SlideTone`, `DarkLook`, `SLIDE_LOOKS`, `SLIDE_TONES`, `LOOK_NAME`, `isDarkLook`, `isSlideLook`, `isSlideTone`, `matchLook`, `resolveLook`, `toggledLook`; `resolveDark` and `toggledTone` removed; `projectTone` accepts all eight. Header rewritten. |
| `web-app/src/lib/slideTone.ts` | Spec 6.3: state gains `look`; `dark` is `isDarkLook(look)`; `palette` is the dark look (the last one while light). `SLIDE_TONE_ON` (page has slides) beside `SLIDE_DARK_ON`. `apply()` writes `data-slide-look` and `data-slides`; runs on every page with slides (and clears both on a page without). The theme observer re-resolves the look in the notes window; the slides window takes it from the wire only. A stored dark look reads as Match theme where dark slides are off. `setSlideTone` remembers the resolved look per kind; `toggleSlideTone` uses `toggledLook` with that session memory and shows the "not available" message for a dark target when dark slides cannot be made. `setRemoteTone(look, canDark, key, orig)`. Header rewritten. |
| `web-app/src/lib/slideTone.check.ts` | The old three-value cases replaced: lists and names, Match theme in all seven themes, every look in every theme, the request (Original in Paper), Dark in Night, Shift T walks of check 133 plus Dusk and Sepia, the project default for all eight; wire cases for the five tones and seven looks, rejections, all fields together. 136 cases (was 34). |
| `web-app/src/lib/slideDark.ts` | Spec 4.3, three edits: `Palette` adds `dusk` and `contrast`; `PALETTES` gains them (Dusk with Night's fold and Night's M2 rims as its own `rims`, Contrast with Dark's rules, dim 1); `m2Lums` reads a palette's own `rims`. Night keeps its branch. Arithmetic untouched. |
| `web-app/src/lib/slideDark.check.ts` | New section 14 (35 cases): both palettes' paper, ink, dim, fold and rims; white to paper and black to ink in every class; the 14 stroke inks and 12 fills of `calc/palettes.txt` with their contrast ratios, exact hex; the four swatch colours of all four palettes and that `styles.css` draws them; slice building of the rim tables; the full pass on the golden synthetic slide (fresh memo gives the same bytes); a white slide becomes the paper; a kept slide is dimmed by the palette's dim. 843 cases (was 808), every golden case unchanged. |
| `web-app/src/lib/slideDarkUrl.ts` | One line in `prepare()`: the ahead-of-time probe now skips any light look (`!s.dark && s.tone !== 'match'`), not only Original (section 3, item 3). |
| `web-app/src/lib/slideLink.ts` | Spec 6.4: `WireTone` (five tones) and `WireLook`; `decodeState` accepts and copies `look`, rejects anything else. VERSION stays 1. |
| `web-app/src/components/SlideWindow.tsx` | Notes end sends `tone` from `themeTone(themeOnScreen(...))` and always sends `look`; slides end applies `setTheme(theme, tone)` and `setRemoteTone(look, slides === 'dark', ...)`, with today's picture as the fallback for a state with no `look`; `deckOrig` passes the look through. |
| `web-app/src/lib/figTone.ts` | Spec 5.4: `FigPalette`, `FIG_PALETTES` (dark, dusk, contrast); `toneDark(c, pal)` and `darkSvg(src, pal)` default to Dark's pair. `DARK_SURFACE`, `DARK_TEXT` kept. Header extended. |
| `web-app/src/lib/content.ts` | `DiagramTone` is `light`, `dark`, `dusk`, `contrast`; `diagramUrl` keeps one URL cache per tone and draws a dark tone with its palette. |
| `web-app/src/lib/figPrefs.ts` | The theme store reads `data-tone` too: Dusk and Contrast give their own tone with Diagram style Dark, Dark and Night give `dark`; `markTone` marks any dark tone `data-tone="dark"`. Header extended. |
| `web-app/src/styles.css` | The three token blocks of spec 5.2 after Night; the picker and panel CSS of spec 3.4 (old `.theme-picks`, `.theme-pick`, `.theme-swatch`, `.opt-stack .seg-fill` rules deleted); the panel's maximum height with inner scroll. |
| `web-app/src/styles/slides.css` | Spec 4.2: `--sl-dark-bg` and `--sl-tint` by `data-slide-look`; the dims by dark look (0.88, 0.85, 0.7, none for Contrast); the Paper and Sepia multiply overlay with its 140 ms fade; thumbnail tint on `.sl-thumb-img`, `.sl-strip-item`, `.xcard-slide-thumb`; reduced motion; print without tint or filter. The `data-theme`, `data-tone` slide rules are gone. Header comment of the block rewritten. |
| `web-app/src/styles/figures.css` | Dusk and Contrast rules for Diagram style Paper; Paper's multiply rule now also Sepia. Header line updated. |
| `web-app/src/components/Chrome.tsx` | The Theme block through `SwatchPicker` and `setTheme`, with the value line ("System (Dark)", "Sepia", ...). |
| `web-app/src/components/SlideTone.tsx` | `SlideColoursRow` through `SwatchPicker`: eight swatches (four where dark slides are off), tiny slide swatches, the Match swatch with the notes strip, the value line ("Match theme (Paper)"), the four dark swatches disabled when dark slides cannot be made. `SlideOrigToggle` unchanged. Header rewritten. |
| `web-app/src/components/SlideRail.tsx` | The scrubber's hover thumbnail wrapped in `<span className="sl-thumb-img">`; header and one comment updated. |
| `web-app/src/components/Help.tsx` | "Switch between your light and dark theme"; "Slide colours: light or dark". |
| `web-app/src/lib/shortcuts.ts` | Comments only (spec 6.7). |
| `web-app/src/lib/coursePrefs.ts` | Header: the reader's last light and dark theme are shared. |
| `web-app/scripts/project-env.ts` | `slideDark.default` accepts the eight choices; message lists them. |
| `web-app/projects/types.ts` | The same in the config type; comment for `slideDark: false` (picker keeps its first row). |
| `web-app/scripts/publish.ts` | Runs `src/lib/themes.check.ts` when present (new step "theme and slide colour list tests"); header lists it; `--qa-facts` names checks 121 to 144 beside 79 to 96 and the shared light and dark theme. |
| `subjects/comparc-a/AGENTS.md` | One decision line (2026-12-09) for the change, as the project's rules ask. |

### In this folder (not part of the app)

| File | What |
|---|---|
| `impl/IMPL.md` | this report |
| `impl/bytes.mjs`, `impl/bytes.txt` | byte comparison of the transform, git HEAD against the working copy, on real slides |
| `impl/size.mjs`, `impl/size.txt` | check 144 as a node script (built file at most 16 KB larger) |

For the port: each of the 26 changed files was byte identical in `comparc-b/web-app` before this change (checked with `cmp` against a copy of the untouched comparc-a sources), so all 26 and the 3 new files can be copied whole; for the template, spec 10 step 13 lists the files that need a merge (Chrome.tsx, store.ts, Help.tsx, shortcuts.ts, slideDarkUrl.ts, slideDark.check.ts, publish.ts, App.tsx). `themes.check.ts` reads only `index.html`, `styles.css`, `styles/slides.css`, `styles/figures.css` and pure modules, so it runs unchanged there.

## 2. What was not changed

- `golden.json`, the transform's arithmetic, Dark's and Night's constants.
- Storage keys: none added (`themeLight`, `themeDark` live in `<prefix>:v1` and the course `settings` section). `publish.ts` key scan passes; `data-slide-look` is set through `dataset.slideLook`.
- The per slide Original list, the one time hint, `isDarkSlide`, `setDarkUnavailable`, `SlideOrigToggle`.
- Print token reset in `styles.css` (it covers every `[data-tone]`, so the three new themes print white like Paper and Night).

## 3. Deviations from the spec, with reasons

1. **Class `pick-swatch`, not `swatch`.** `styles.css` already has `.swatch` for the cache trace legend (`display: inline-block; width: 0.95em; height: 0.95em`), defined about 800 lines after the picker rules, so it would have won and shrunk every picker swatch to a 15px square. Every spec rule for `.swatch` is in place under `.pick-swatch`; the markup is otherwise the spec's.
2. **The notes window always sends `look`, Original included** (`WireLook` includes `original`). Spec 6.4 said `look` absent means Original, and also gave the fallback `look = st.look ?? (... st.tone === 'paper' ? 'paper' : 'original')` for a state without it. Together those would put Paper's cream back on an Original slide in the slides window whenever the theme is Paper: the exact complaint, in the second window. Now an absent `look` only means a notes page built before this change, and the fallback reproduces that page's picture as the spec intended. Old slides windows reject a state carrying a value they do not know, as the spec already accepts (reload after a rebuild).
3. **`slideDarkUrl.ts` `prepare()`**, one line (spec expected none): it returned early only for Original; with Paper or Sepia chosen it would run the pixel canaries ahead of time for nothing. Now any light look returns early; Match theme and dark looks behave as before.
4. **Snapshot `slides: 'dark'`** kept as the shipped code (`SLIDE_DARK_ON && d.dark`). Spec 6.4 wrote `&& d.ok` while saying "as today"; today's code has no `d.ok` there, so it is unchanged.
5. **`publish.ts` runs `themes.check.ts`.** The spec listed the check file but not the publish step; without it the check would not gate a release.
6. **Small additions in the picker**: `.swatch-pick[aria-disabled='true']:hover` keeps the muted colour (as `.seg button:disabled:hover` did); the arrow keys `preventDefault` even when there is nowhere to go, so they never scroll the now scrollable panel; keys with Alt, Ctrl or Cmd pass through to the global shortcuts.
7. **`setSlideTone` ignores a dark look on a page without dark slides**, and Shift T shows the "not available" line for a dark target there too. Both are unreachable in comparc-a (dark slides are on; the swatches are not offered and Shift T is not bound without them); they keep the store consistent with `index.html`.
8. **Value line on a page that cannot make dark slides.** Spec is silent: it names the resolved look ("Match theme (Dark)") also when the slides show as dimmed originals because the browser cannot make dark ones. Left as the plain rule.
9. **Size and byte checks are scripts in this folder**, not project checks: check 144 compares with the build before the change, which has no fixed place in the project once released.

## 4. Check results

All from `node web-app/scripts/publish.ts --dry-run --allow-unjudged --serve-copy /tmp/comparcanotes-themes-qa` (exit 0, "every check passed"), compared with the baseline dry run on the untouched sources:

| Step | Before | After |
|---|---|---|
| slide marker tests | 66 | 66 |
| writing standard checker tests | 250 | 250 |
| slide text cleaning tests | 47 | 47 |
| promote tests | 55 | 55 |
| course plan rule tests | 45 | 45 |
| jump settle tests | 48 | 48 |
| side panel layout tests | 333 | 333 |
| pin fit tests | 54 | 54 |
| dark slide transform tests (`slideDark.check.ts`) | 808 | **843** (35 new, section 14) |
| dark slide plan tests | 36 | 36 |
| slide colours setting tests (`slideTone.check.ts`) | 34 | **136** |
| dark slide cache tests | 153 | 153 |
| dark slide pixel tests | 89 | 89 |
| theme and slide colour list tests (`themes.check.ts`, new) | none | **116** |
| self-checks searchNorm, recapEcho, widgetMemoryCore, courseCore | 106, 14, 15, 23 | same |
| widget packs example, perf-isa, datapath | 6, 192, 137 | same |
| check-content --strict --slides | 0 errors | 0 errors (115 figures, 87 questions, 4101 formulas) |
| dash scan | 318 files, 0 hits | 321 files, 0 hits |
| vite build, built file checks | 19.92 MB of 22.0 MB | 19.94 MB of 22.0 MB |

Every failure case is 0. Also: `node web-app/scripts/explain-checks.ts AGENTS.md` 0 errors; my own scan of all 34 files written in this task for U+2014 and U+2013: none.

**Dark and Night unchanged.**
- The golden cases of `slideDark.check.ts` (colours, rims, warps, synthetic hashes for M and M2, structured slide hashes, contrast tables) pass unchanged.
- `impl/bytes.mjs` runs 10 real slides (L12-8, L1-6, L14-12, L7-9, L16-17, L1-4, L18-38, L7-25, L4-10, L13-20, each with its `dark.json` plan) through the file at git HEAD and the working copy: Dark and Night, passes M2 and M, plans own, all folded and all kept: **120 runs, 0 differ** (`impl/bytes.txt` lists each output's sha256 prefix). Dusk and Contrast on the same slides: 20 runs, all different from Dark, as expected.
- The diagram recolouring with the Dark default gives byte identical SVG for all 208 diagrams of parts A and B (old `figTone.ts` against new). Dusk's ink is `rgb(86.275%, 82.353%, 76.078%)`, its surface `rgb(14.902%, 12.941%, 10.98%)`; Contrast's ink `rgb(100%, 100%, 100%)`, surface `rgb(0%, 0%, 0%)`: the strings check 138 expects.

**Size (check 144).** `impl/size.mjs` against page A as published:

| | Bytes | sha256 |
|---|---|---|
| Before (published page A; `docs/comparc-a/index.html`; also the baseline dry run) | 20,892,485 | `8c7b94c52e0145c5e2ee72e3be235d518d90d04391e7532e61eaaff6e7d2af7e` |
| After (QA build) | 20,903,491 | `605af44f0598104b9417ce15a1f4cf2fb5ee01f57498ffa8726d5ac0ccc415d6` |
| Grew | 11,006 (10.7 KB) | cap 16,384: pass |

The spec estimated about 10 KB. (The OneDrive copy of the published file is cloud only and timed out on read, so the site copy, which has the same hash, was used.)

## 5. The QA build

- File: `/tmp/comparcanotes-themes-qa/CompArch_Notes_L1_L20.html`
- sha256: `605af44f0598104b9417ce15a1f4cf2fb5ee01f57498ffa8726d5ac0ccc415d6` (20,903,491 bytes; two builds gave the same hash)
- Serve: `python3 -I -m http.server <port> --bind 127.0.0.1 --directory /tmp/comparcanotes-themes-qa`, then open `http://127.0.0.1:<port>/CompArch_Notes_L1_L20.html`
- Release afterwards (not done here): `node web-app/scripts/publish.ts --expect 605af44f0598104b9417ce15a1f4cf2fb5ee01f57498ffa8726d5ac0ccc415d6 --allow-unjudged`, only if the sources are unchanged after QA.

## 6. What the browser tester should look at closely

Checks: 121 to 144 of spec 9.2; the amended 78, 79 (now 126), 81 (129), 82 (127), 88 (130), 89 (133), 91 (135), 95 (134), 96 (136) of spec 9.1, and 80 as written; a regression pass of 49 and 115 with Sepia, Dusk and Contrast added. Storage to clear before each group: `comparcanotes:v1`, `comparcanotes:slidetone`, `comparcanotes:slideorig`, `comparcanotes:slidehint` and the course key `comparc:course-prefs`. Slide placeholders from `--qa-facts` and the spec's calc sheets: `<plain>` L4-10 (pixel 20, 400), `<keepslide>` L1-1, `<imgslide>` L1-2 (or L1-4 for photographs), `<boxslide>` L16-17, `<colourslide>` L12-8, `<fillslide>` L7-19 (the orange box behind the formula; corrected in `impl/FIX1.md` 4: L1-6, named here before, has green boxes, not the yellow or orange fill the placeholder asks for).

Points that carry the most risk, because nothing here was rendered:

1. **The request itself (127).** Theme Paper, Slide colours Original: no overlay on `.sl-imgbox` (`getComputedStyle(box, '::after').content === 'none'`), filter `none` everywhere, white slide beside cream notes, also after a reload with no cream frame, and the same in the large view, the scrubber thumbnail, the filmstrip, the hover card and the slides window. Then walk all eight themes with Original.
2. **Picker layout (121, 126, 139).** Two rows of four at 296px; labels "Original" and "Contrast" not cut; the accent ring and the focus outline (4px outside the ring) not clipped by the panel's new inner scroll; "Match theme (Contrast)" on one line with the label; the panel's bottom inside the window at 1280 by 720 and 1024 by 600 in a dark theme, scrolling inside itself without scrolling the page.
3. **Keyboard (122).** One tab stop per picker; Right on Contrast wraps to System; Down from Light to Dusk; Home and End; the focused swatch shows an outline outside the ring; moving restyles at once; the arrows never scroll the panel; Escape closes the panel.
4. **Multiply on thumbnails (131).** `.sl-thumb-img`, `.sl-strip-item` and `.xcard-slide-thumb` take the tint as background with the image `mix-blend-mode: multiply`; by eye the thumbnail's paper is the large slide's paper. The spec's fallback, if this misbehaves, is the old filter rule for thumbnails only.
5. **Tint motion (spec 4.4).** Light to light switches fade the tint in over 140 ms, none under reduced motion; dark to light keeps the tint off the outgoing dark image (`data-dk` on the box) and shows no white flash; light to dark: the outgoing original takes the dark look's dim for the fade, which is intended.
6. **New themes by eye (123, 124).** Contrast: every card, the top bar and the Aa panel have a visible edge (page and cards are both black; shadows are none); callouts, a question card, a table, code, the contents and search marks readable. Dusk: warm, softer text. Sepia: tan page, blue links. The theme swatches and the Match swatch's notes strip in each.
7. **Dark slide colours (128 to 132, 143).** Dusk paper `26211c` and Contrast `000000` with `px`; Dark stays `1c1f23` in Night (a deliberate change from before for a stored "Dark"); an original switched back shows `brightness(0.85)` in Dusk and no filter in Contrast; first visit of each new palette builds its tables in idle slices (Long Tasks over 50 ms only on that first visit, `__slideDarkStats().jobs` ends with queued 0 and failed 0).
8. **Diagrams (138).** Dusk and Contrast with Diagram style Dark draw in their own palettes (no blue grey boxes on the brown card); Diagram style Paper: `--paper` `#d3cab9` in Dusk, `#ffffff` in Contrast; Sepia multiplies onto the page with paper `#f3ead4`; no unfiltered frame on a theme switch.
9. **Option T and Option Shift T (125, 133).** The pairs follow the reader's last light and dark theme, also after a reload; Shift T's memory lasts the page's lifetime only (reload before each run). A plain `t` or Shift T may not reach the page through the extension (known limit).
10. **Slides window (135).** It follows Original, Paper, Sepia, Dusk and Contrast within 1 s (`data-slide-look`, overlay colour or `px` paper), and the new themes (`data-tone`); its print preview shows no tint.
11. **First paint (136).** Sepia slides stored: `data-slide-look="sepia"` before the first frame; Dusk: `data-slides="dark"` and a `#26211c` slide box before the first slide paints.
12. **Old values (137).** `slidetone` set to `dark`, `original`, `match`, `banana`; theme `night`, `paper`.
13. **Print (140).** Notes in Sepia, Dusk and Contrast print white with dark text. Not changed by this work but worth a look: the print reset does not reset `--paper-ink` or `--mark` for any tone (Paper and Night had the same before), so a figure caption in Sepia prints in the brown ink `#2e2316`.

Not testable in this round, because comparc-b is not rebuilt yet (by instruction): every "with a course, another part" half of 78, 123, 135 and 136. Page B's older build does not know the new values: it falls back to System and Match theme there, and if the tester changes any setting on page B it writes its own values back into the course preferences. Keep page B out of this round (the serve folder holds page A only, so its Continue link has nowhere to go), and run those halves after the port.
