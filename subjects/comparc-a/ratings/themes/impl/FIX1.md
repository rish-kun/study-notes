# Themes and slide colours: fixes after QA 1 (comparc-a)

Date: 2026-12-09. Implementer: Claude Opus 5.5 (subagent). Input: `qa/QA1.md` (failures 139, 128 and 80, 143, 132). Scope: `subjects/comparc-a/web-app` and this folder only. No installs, no git writes, no browser. Everything below about the browser is either read from the code or measured in node; a tester rechecks in Helium (section 7).

## Summary

| QA failure | Root cause | Fix |
|---|---|---|
| 139, Aa at 390 x 844 | The top bar's controls add up to about 434 px at phone width, so the bar overflows a 390 px window and Aa sits at x 393 to 425. The panel is placed under Aa (`position: absolute; right: 0` of `.options`), so it followed Aa off the window. | Below 480 px the bar fits (Focus leaves the bar, spacing tightens, the view group may shrink with an ellipsis). Below 640 px the panel is placed in the window (`position: fixed; right: 8px`), so it stays whole even if the bar ever overflows again. The swatch grid and the value line can no longer push the panel wider. |
| 128 and 80, cold Dark 1.81 s | The first dark slide in a palette built that palette's four rim tables inside the slide's own job: 31 tasks of one slice each, so 37 yields in all, each of which can wait behind a frame, and the frames right after a theme switch restyle the whole page. The tables were built ahead of time only while a dark look was on screen, never while Match theme showed a light one. Also, a dark job stopped by a light look was thrown away. | The rim tables of the palette a switch would most likely go to are built ahead of time, in idle periods, while Match theme shows a light look. Rim slices run in tasks of about 8 ms (19 yields cold instead of 37). A dark job for the shown slide is kept going when the same slide only turns light. |
| 143, 68 ms task on Match to Original | Not caused by the step itself: in Light, Match and Original both show the Original slide, the step changes no attribute on html and no image, and its own work is a re-render of the eight swatch picker plus two storage writes. The task was a one-off in the first cycle only; the likely sources are listed in 3. Separately found: every other step (Paper, Sepia, the dark looks) set custom properties on html, which restyles every rendered element of a 212,000 element page. | The slide colour variables are set on the slide elements, not on html, so a change of slide colour restyles the slides only. A node check guards it. Recheck with attribution (7.3). |
| 132, fill slide | `<fillslide>` was mapped to L1-6, whose boxes are green. The skill defines it as "a yellow or orange filled box". | `<fillslide>` is now L7-19 (an orange box behind the formula, plus a green box). IMPL.md section 6 and the SPEC's check 132 text are corrected. |

New QA build: `/tmp/comparcanotes-themes-qa/CompArch_Notes_L1_L20.html`, sha256 `085f3e002e8294245a59bf29912b6672db4890c63dd60974ab286306bc1f3a8c`, 20,906,075 bytes (two builds, same hash).

## Files changed

| File | Change |
|---|---|
| `web-app/src/styles.css` | Below 640 px `.options-panel` is `position: fixed` under the bar at `right: 8px`, width `min(296px, 100vw - 16px)`, max height `100dvh - bar - 12px`. New block below 480 px for the bar. `.opt-head` wraps; `.opt-value` may shrink and end in an ellipsis; `.swatch-grid` is `repeat(4, minmax(0, 1fr))`; `.swatch-pick` and the new `.swatch-label` rule let a label shrink with an ellipsis. |
| `web-app/src/styles/slides.css` | `--sl-dark-bg`, `--sl-tint` and `--sl-paper` are set on `:is(.sl-imgbox, .sl-img, .sl-strip-item, .sl-thumb-img, .xcard-slide-thumb)` under `html[data-slide-look]` or `html[data-slides]`, never on `:root` or `html` itself. Values unchanged. |
| `web-app/src/lib/slideDarkUrl.ts` | `nextPalette()`; `prepare()` builds the next palette's tables ahead of time, also while Match theme shows a light look, and keeps going when the likely palette changes; `setUp()` runs rim slices for about `PASS_SLICE` (8) ms a task and takes the wait between tasks as a parameter (a job yields, the setup ahead waits for idle). |
| `web-app/src/components/SlideRail.tsx` | `SlideImage` parks the dark job of its slide when the same slide turns light, and lets it go on another slide, another palette, or unmount. |
| `web-app/src/lib/themes.check.ts` | The slide variable regexes follow the new rules; two new cases (no slide colour variable on html or `:root`; the dark paper rule). 118 cases (was 116). |
| `ratings/themes/SPEC.md` | Check 132 names L7-19 and the colours its fill takes; the calc sheet sentence says L1-6's fills are green. |
| `ratings/themes/impl/IMPL.md` | Section 6: `<fillslide>` L7-19. |
| `ratings/themes/impl/size.txt` | Rerun for the new build. |
| `ratings/themes/impl/fix1/*.mjs` | The node measurements of this report (`job.mjs`, `tasks.mjs`, `svg.mjs`, `amber.mjs`). |

## 1. Phone layout (139)

**Root cause.** At 640 px and below the bar is: padding 8 + menu 32 + view group (Notes, Practice, Revise: about 198) + its margin 10 + search 36 + its margin 10 + Focus 32 + Slides 32 + Aa 32, with six 6 px gaps around the seven flex items (the spacer counts). That is about 434 px. Every item is `flex: none`, so nothing shrinks and Aa ends at about 425 + 8, which is what QA measured (Aa at 393 to 425 in a 390 px window). The panel is `position: absolute; right: 0` inside `.options`, so its right edge is Aa's right edge, off the window. The old rule `width: min(296px, 100vw - 16px)` only limited the width; it could not move the panel back. The clipped fourth column and "Match theme (Contrast)" were the panel's right side beyond the window, not a grid problem. The overflow is older than the themes change (the bar CSS is unchanged since HEAD); the taller panel only made it obvious.

**Fix.**

- Below 480 px: the Focus button leaves the bar (the Aa panel already repeats Focus as a switch below 1181 px, TB4), the bar gap is 4 px, the margins after the view group and search are 0, search is 32 px wide, and the view group is the one item allowed to shrink (`flex: 0 1 auto; min-width: 0`), its words ending in an ellipsis. At 360 px the fixed items take 16 + 32 + 32 + 32 + 32 + 5 gaps x 4 = 164 px, leaving 196 px for the view group, which needs about 189 px with system fonts, so the words are whole at 360 and only an unusually wide font or a narrower window would shorten them.
- Below 640 px: the panel is `position: fixed; top: bar + 4px; right: 8px; width: min(296px, 100vw - 16px); max-height: 100dvh - bar - 12px` with its inner scroll. It no longer depends on where Aa is. At 360 px it spans x 56 to 352. No ancestor of the panel has a transform, filter or containment, so `fixed` is relative to the window. Outside clicks still work (the panel is still inside `.options`).
- In any width: the swatch columns are `minmax(0, 1fr)` (four columns stay, because Up and Down move by a row of four), and a label narrower than its word ends in an ellipsis instead of widening the grid. The value line ("Match theme (Contrast)") goes under its label when the two do not fit one line, right aligned, and ends in an ellipsis if even a line is too short. At 296 px the content box is 264 px: four columns of 61.5 px, and "Slide colours" plus "Match theme (Contrast)" (about 88 + 8 + 140 px) still fit one line.

## 2. Cold switch to Dark (128 and 80)

**What a switch to Dark does.** `setTheme('dark')` sets `data-theme` on html, which restyles the whole page (all theme tokens are custom properties on html; this is inherent to a theme switch and not changed). The slide store re-resolves Match theme to Dark, `SlideImage` asks `darkUrl(L4-10, dark, full)`, and the job runs: the pixel canaries (already run ahead under Match theme), the decode (off the main thread), the conversion, the palette's rim tables if they are not built, the pass, the BMP, then the image decode and the 140 ms fade.

**Measured in node** (`impl/fix1/job.mjs`, `impl/fix1/tasks.mjs`, L4-10, 1280 x 720, the decode left out because node has no ImageDecoder):

| Piece | Time |
|---|---|
| Dark palette rim tables, cold | 117.5 ms in 31 slices of 200 entries (longest 5.7 ms) |
| Pass setup (memos) | 0.5 ms |
| Pass, first run (JIT cold) | 35.2 ms in 17 steps of 90 rows (longest 7.4 ms) |
| Pass, warm | 11.7 ms |
| BMP | 2.9 ms |
| Dusk, Night, Contrast tables | 111.1, 108.8, 114.2 ms, 31 slices each |
| Diagram recolouring, all 115 SVGs (10.4 MB) | 9.6 to 16.5 ms per dark tone (not a cause) |

The job as `make()` slices it:

| | Tasks | Yields | Main thread | Longest task |
|---|---:|---:|---:|---:|
| Before (one rim slice a task) | 38 | 37 | 191 ms | 13.8 ms |
| After, tables not ready (slices for about 8 ms a task) | 20 | 19 | 180 ms | 14.3 ms |
| After, tables built ahead (the usual case now) | 7 | 6 | 44 ms | 12.3 ms |

**Root cause.** The main thread work is about 0.2 s, so 1.8 s is waiting, not computing. Each yield (`scheduler.yield`) lets a due rendering update run first. Right after a theme switch on this page the frames are expensive: the full restyle, colour transitions on every visible control, the newly coloured figures (SVG images rasterise on the main thread). 37 yields behind frames of tens of ms each explain the 1.8 s (for example 37 x 40 ms is 1.5 s, plus the work); this is a model that fits QA's numbers, not a browser measurement. Of the three suspects in the brief:

- **Prewarm not started: yes, the main cause.** `prepare()` built a palette's tables ahead of time only while a dark look was on screen (`!s.dark` returned early). With Match theme in a light theme (Light, Paper, Sepia in QA's run) nothing was built, so the first switch to Dark built all 31 slices inside the slide's job, during the expensive frames.
- **Queue cancelled by intermediate looks: yes, in one start.** When the page opened dark (System resolved to Dark on QA's desktop) and Light was chosen before the first dark L4-10 was made, `SlideImage` aborted the job; the queue stopped it and the cache forgot it, so the return to Dark started from nothing. With waits between the light steps the tables survive (`prepareRim` keeps its progress) but the slide's own work was lost.
- **Decoder warm-up: no.** The canaries (two tiny WebP decodes) run ahead in an idle callback as soon as Match theme or a dark look is stored, and the slide's decode is off the main thread. Node cannot measure ImageDecoder; the recheck in 7.2 reads `__slideDarkStats().timing.last.pixels` for it.

**Fixes.**

1. `nextPalette()`: the palette the next dark slide would be made in. On screen when dark; while Match theme shows a light look, the dark look of the theme a switch would most likely go to, from Option T's own rule (`toggledTheme`: the reader's last dark theme, else the pair, else Dark; Light gives Dark, Paper gives Night, Sepia gives Dusk). `prepare()` builds that palette's tables ahead of time. In QA's run (fresh page, System light or Light, Match theme) the Dark tables are built within about 2 s of load, in idle periods. The setup carries on when the likely palette changes on the way (Light, Paper, Sepia, Dark in a row starts Dark, Night and Dusk), so each is built once; at most the four palettes are ever built, about 120 ms of idle time each, once per page.
2. The setup ahead waits for an idle period between its slices instead of yielding, so it never slows a slide someone is waiting for. A job still yields between slices, and its slices now fill about 8 ms (`PASS_SLICE`) a task: 19 yields instead of 37 when the tables are not ready (a palette chosen for the first time within 2 s of load, or Dusk picked straight away).
3. `SlideImage` parks the dark job of its slide when the same slide turns light (a light look, a light theme under Match, the slide's own Original): the job stays wanted and finishes into the cache, so a return to the same palette finds it made or nearly so. It is let go as before on another slide, another dark palette, or when the element goes; fast stepping still drops the slides it passed.

**Expected.** With the tables built ahead, a cold switch to Dark is the decode, 44 ms of main thread work in 7 tasks, the image decode and the fade: well under 1 s even with every yield behind a 40 ms frame (6 x 40 + 44 + decode). The 1 s target is realistic; no browser measurement was possible here, so 7.2 is the acceptance.

## 3. Long task on the picker walk (143)

**What the Match to Original step runs, synchronously, in Light.** `SwatchPicker` keydown, `setSlideTone('original')`: `resolveLook` gives Original (the same as Match theme resolves to in Light), the store is set, then its subscribers: `apply()` (no change: `data-slide-look` stays absent and `data-slides` too), `prepare()` (returns: a light look other than Match), the hint check (returns: touched), the slides window link (queues nothing without a window). React re-renders `SlideColoursRow` (eight buttons, `aria-checked` and `tabindex` on two of them, the value line). `SlideImage` and every `SlideThumb` select `dark` and `palette`, which do not change, so none re-renders. Two storage writes (the part key and the course blob, a few hundred bytes). Focus moves to the Original swatch. No html attribute, no image, no cache entry changes. This is well under 50 ms.

So the 68 ms task, seen only in the first cycle, was not the step. Candidates that run once and could land in that interval: the page's idle build of the Practice and Revise views (App.tsx, from 1.5 s after load; React renders them in slices but commits each view in one task), the canary probe at the first idle period, and the walk fixture's own first read of the slide picture (a canvas read of a 1280 x 720 image decodes it synchronously the first time). Without a trace this cannot be settled from the code; 7.3 asks for attribution.

**Found and fixed on the way.** Every other step of the walk does change `data-slide-look` or `data-slides` on html, and those attributes set `--sl-tint`, `--sl-dark-bg` and `--sl-paper` on html. A custom property that changes on html is inherited by every element, so each such step restyled every rendered element of the page (the page has about 212,000 elements; content-visibility skips the far units, but a few screens of notes, the side panel, the bar and the open views remain). QA measured these steps under 50 ms on its machine, but they scale with the page and the machine. The variables are now set on the slide boxes and images themselves (`:is(.sl-imgbox, .sl-img, .sl-strip-item, .sl-thumb-img, .xcard-slide-thumb)` under the html attribute), so a slide colour change invalidates those elements only. The values and the looks are unchanged; `themes.check.ts` reads the colours from the new rules and fails if any slide colour variable is set on html or `:root` again.

## 4. The fill slide (132)

`impl/fix1/amber.mjs` scans all 342 slides for 24 x 24 blocks that are at least 90% amber or orange (hue 25 to 50 degrees, saturation over 0.55, value over 0.75), leaving out the logo at the top right. The best fills: L13-9 (an amber callout with black text, 13 blocks), L13-7 (12), L7-19 (12), L1-43 (11). L1-6 has none: its boxes are green, as QA saw.

L7-19 ("IEEE 754 Representation") is the clearest: a wide solid orange box (`#f6851f`) with the formula in black, and a green field box above it. Through the shipped pass: the orange becomes `#933c01` in Dark, `#843501` in Dusk and `#923b00` in Contrast (a deep burnt orange) with light text, and the green `#92d050` becomes `#1c5808`, `#1b4f06`, `#165100`. So the check, read as written, now has a real fill to judge, and the green box shows the second route on the same slide. L13-9's amber callout is a fallback.

Text changed: IMPL.md section 6 now gives `<fillslide>` L7-19 with the reason; SPEC check 132 reads "On `<fillslide>` (in comparc-a L7-19, the orange box behind the formula; L1-6 has green boxes and is not a fill slide): the orange fill stays orange (a deep burnt orange, `#843501` in Dusk and `#923b00` in Contrast), not green, olive or brown grey, and the formula on it is readable; the green box above it stays green." The skill's own definition (`skill/references/UI_ACCEPTANCE.md`, "a yellow or orange filled box") was right and is untouched.

## 5. Checks

`node web-app/scripts/publish.ts --dry-run --allow-unjudged --serve-copy /tmp/comparcanotes-themes-qa` from `subjects/comparc-a`: exit 0, "every check passed". `--allow-unjudged` is still accepted.

| Step | IMPL | Now |
|---|---|---|
| slide marker, writing standard, slide text, promote, course plan, jump settle, side panel layout, pin fit | 66, 250, 47, 55, 45, 48, 333, 54 | same |
| dark slide transform (`slideDark.check.ts`) | 843 | 843 |
| dark slide plan | 36 | 36 |
| slide colours setting (`slideTone.check.ts`) | 136 | 136 |
| dark slide cache and queue | 153 | 153 |
| dark slide pixel | 89 | 89 |
| theme and slide colour lists (`themes.check.ts`) | 116 | **118** |
| self-checks searchNorm, recapEcho, widgetMemoryCore, courseCore | 106, 14, 15, 23 | same |
| widget packs example, perf-isa, datapath | 6, 192, 137 | same |
| check-content --strict --slides | 0 errors | 0 errors (115 figures, 87 questions, 4101 formulas) |
| dash scan | 321 files, 0 hits | 321 files, 0 hits |
| vite build, built file | 19.94 MB of 22.0 MB | 19.94 MB of 22.0 MB |

Every failure count is 0. Also: `node web-app/scripts/explain-checks.ts AGENTS.md` 0 errors; no U+2014 or U+2013 in any file written in this fix.

Size (check 144, `impl/size.mjs`, `impl/size.txt`): before 20,892,485 bytes (published page A, sha256 `8c7b94c5...`), after 20,906,075 bytes, grew 13,590 bytes of the 16,384 byte cap: pass (IMPL's build grew 11,006; this fix adds 2,584).

`slideDark.ts` is untouched, so `impl/bytes.mjs` (Dark and Night byte for byte) still holds.

## 6. The QA build

- File: `/tmp/comparcanotes-themes-qa/CompArch_Notes_L1_L20.html`
- sha256: `085f3e002e8294245a59bf29912b6672db4890c63dd60974ab286306bc1f3a8c` (20,906,075 bytes; a second dry run gave the same hash)
- Serve: `python3 -I -m http.server <port> --bind 127.0.0.1 --directory /tmp/comparcanotes-themes-qa`, open `/CompArch_Notes_L1_L20.html`
- Release afterwards (not done here): `node web-app/scripts/publish.ts --expect 085f3e002e8294245a59bf29912b6672db4890c63dd60974ab286306bc1f3a8c --allow-unjudged`, only if the sources are unchanged after QA.

## 7. Recheck steps

Clear the five keys before each group, as in IMPL.md section 6.

### 7.1 Panel at phone width (139)

1. 390 x 844, Theme Contrast, Slide colours Match theme. Aa is inside the window (right edge at most 382). Tab to Reading options and press Enter: the panel's left and right edges are inside the window (about x 86 to 382), all four swatch columns of both pickers are whole, and "Match theme (Contrast)" is whole, on the label's line or under it. Scroll the panel to Print: it scrolls inside itself, and the page does not move.
2. The same with Slides hidden, and at 360 x 800: Aa inside the window, the panel at about x 56 to 352. Note whether the view group's words are whole at 360 (expected whole; an ellipsis is acceptable, anything off the window is not).
3. Below 480 px the Focus button is not in the bar; Aa, Focus is in the panel and works.
4. Regression: 1280 x 720 and 1024 x 600 as in QA1 (panel under Aa, unchanged), and 600 x 900 (panel fixed at the right, under the bar).

### 7.2 Cold switch to Dark (128, 80)

1. Clear the keys, load L4-10 with Slides on and Match theme, in a light system or after choosing Light first. Wait 3 s. `__slideDarkStats().timing.setup` should list `dark` (the tables were built ahead) before any dark slide was shown.
2. Choose Light, Paper, Sepia, Dark (waits as in QA1). Time from the Dark choice to the `#1c1f23` pixel at (20, 400): within 1 s, three runs. Record `__slideDarkStats().timing.last` (`setup` should be 0, `pass` and `passTasks` small, `pixels` the decode).
3. The QA1 start: clear the keys with the system in Dark, load L4-10, choose Light within a second of load (before the dark slide appears), then Paper, Sepia, Dark: within 1 s.
4. Dusk, Night and Contrast from Light the same way (each within 1 s; a palette never shown before may have `setup` above 0 if chosen within 2 s of load).
5. `__slideDarkStats().jobs` ends with queued 0 and failed 0.

### 7.3 Picker walk (143)

Run the walk as in QA1, but observe `long-animation-frame` entries (they name the scripts in each long frame: `entry.scripts[].sourceURL`, `invoker`, `duration`) as well as `longtask`, and start 10 s after load so the idle builds of Practice and Revise are done. Do not read canvas pixels inside the measured intervals (check the picture afterwards, or by `data-slide-look` and `src`). Expected: no task over 50 ms in either cycle. If one remains, report its LoAF attribution.

### 7.4 Fill slide (132)

L7-19 in Original, Dusk and Contrast, large view: the formula box is orange, and deep burnt orange in Dusk and Contrast (not green, olive or grey brown); the formula reads; the green field box stays green.

### 7.5 Regressions from the CSS move

The slide colours still read the same: 127 (Paper with Original: no overlay, filter none, in the panel, large view, scrubber, filmstrip, link preview, slides window), 128 pixels (Paper and Sepia overlays `rgb(244, 236, 216)` and `rgb(232, 218, 187)`; dark papers `1c1f23`, `26211c`, `131416`, `000000`), 131 (thumbnails tinted and multiplied), 136 (Dusk first paint: `#26211c` on the slide box before the converted image), 140 print (no tint).
