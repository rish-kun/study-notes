# Section pins: implementation (SPEC 9.3 steps 1 to 9 and 11)

Engineer: Opus. Source of truth: `../SPEC.md`. Everything is in `skill/template/web-app`. Nothing was committed, stashed, reset, restored or reverted; nothing was installed; no browser was used; no subagent was started. `subjects/comparc-a` and `subjects/comparc-b` (web-app, web-content) were only read; the comparc-a builds below ran on copies in `/tmp`. Step 10 (the skill documents and `skill/template/README.md`) is not done, as asked.

The two open questions were built as the spec chose them: with Slides off and nothing pinned the panel opens by itself for a marked passage (and closes after it), and the passage's figure is in front of the reader's own pins.

## 1. Files

"user edits": the file already had uncommitted edits by the user. Mine were made around them; no line of theirs was changed.

### New

| File | What |
| :- | :- |
| `src/lib/sectionPinsCore.ts` | The pure rules (no imports): the constants of 9.2, `bandOf`, `stretchAt`, `decide` (3.2), `visibleShare` and `seenNext` (3.4), `shownFig` (3.5), and two more pure pieces of 3.3 so they are tested too: `togglesPanel` and `applyWhen` (when a change may be applied: jump, fast, dwell, idle, REST_PANEL, SELF_HOLD). |
| `src/lib/sectionPinsCore.check.ts` | 59 cases: every rule of 3.2 (fresh, stay, enter from none in both directions, neighbour, short stretch quarter band, the 48px dead zone as a path), 3.4 (hysteresis both ways, first look, share), 3.5, and 3.3's timing. |
| `src/lib/sectionPins.ts` | The `sectionPin` store (fields of 9.2), the reader's actions (`keepSectionPin`, `hideSectionPin`, `showSectionPinAgain`, `toggleSectionPinHidden`, `setSectionFront`, `sectionPaneState`, `patchSectionPane`, `noteJump`, `toggleSecPins`, `useSecPinsRow`), the tracker (`useSectionPins`) and `window.__sectionPinsProbe()`. |
| `scripts/pin-markers.ts` | FP1 to FP8 (pure: text in, problems out): `scanPinLines` (FP1 on raw lines), `pinModel` (items grouped as content.ts groups them, over every part file), `checkPinMarkers`, and `pinFacts` (the `--qa-facts` line). |
| `scripts/pin-markers.check.ts` | 21 checks: every annotated line of `bad-markers.md` raises exactly its rules and nothing else (FP1 to FP6 and FP8), FP7 on generated files, levels, FP1 skipping a file's other rules, a clean file, dormancy, and the fixture's own parts and facts. |
| `scripts/test-pin-markers.ts` | 47 checks of step 1: grammar, placement, the three scopes, nesting, none, own figure, forward, chains and neighbours, `withoutPinMarkers` (line count, lone lines, headings, fences, the parse of the filtered file equals the parse minus `pin`), and the slide map of a file with both markers (and the slide marker fixture with pin markers added) unchanged. |
| `scripts/fixtures/pin-markers.md` | The step 1 fixture. |
| `scripts/fixtures/section-pins/` | `part1.md`, `part2.md`, `part1.tex`, `part2.tex`, `deck.tex`, `notes.json`, `bad-markers.md`, `README.md` (9.5). |

### Changed

| File | Status | What |
| :- | :- | :- |
| `src/lib/parser.ts` | clean | header; `PinMark`, `parsePinBody`, `pinMarkerLine`, `takePin`, `withoutPinMarkers`, `PinItem`, `PinStretch`, `buildPinStretches` (9.1); `Block.pin`; a lone pin line is taken before the paragraph rule and `isBlockStart` knows it; dropped inside a directive body; heading order `takeSlides`, `takePin`, `takeAnchor`; removed from directive openers and from running text (`parseInline`); `resolveDirectives` carries `pin` as it carries `sl`. |
| `src/lib/content.ts` | clean | `Section.pin`, the terms carry for pins, the items from `GROUPS`, `PIN_STRETCHES`, `STRETCH_OF_BLOCK`, `HAS_PIN_STRETCHES`; unknown, forward and empty markers are `warnOnce` lines. A figure counts as known only when its SVG is in the page. |
| `src/lib/store.ts` | clean | `Settings.secPins` (read as `saved.secPins !== false`) and `secPinsHint`, both in `SHARED_SETTINGS`. |
| `src/lib/panelHint.ts` | clean | the `hidden` line, `hiddenSay` (panel line for 6 s, else the top bar for 4 s), `panelShows()` (so the tracker knows whether the slide is in the panel without importing panel.ts), `panelBusy` counts `hidden`. |
| `src/lib/slideSync.ts` | clean | `markJump` calls `noteJump`; `wide()` of `installSlidesMotion` counts a shown section pin; a change marked `instant` only moves the baseline (no motion). |
| `src/lib/panel.ts` | clean | `pinsIn` is true when the board has a pane (a reader's pin, or the section pin shown or fading out); a subscription to `sectionPin` calls `keepPlace()` before a change that opens or closes the panel (Notes only) and then `relayout(false, true)`. |
| `src/App.tsx` | clean | mounts `useSectionPins()` after `useSlideSync()`. |
| `src/components/PinShelf.tsx` | clean | header; the panes are the reader's pins plus the section pin (first); the front pane; the tab's dot, `data-auto`, `data-dot` and the name "Fig N, for this passage"; the tag; Keep and Hide in place of Unpin; `is-leaving` (pin-out); the board's keys, the tab arrows and `setAllNeed` count the section pin; Unpin all and Undo act on the reader's pins only; the hidden line with Show. |
| `src/components/SidePanel.tsx` | clean | header; the empty foot shows the hidden line with Show. |
| `src/components/Chrome.tsx` | clean | the Aa row "Diagrams beside the text" after "Show all solutions", only with stretches and a window of 1024px or more. |
| `src/components/Help.tsx` | clean | on a page with stretches only: the ⌥D row text of section 6 and a ⌥H row. |
| `src/lib/shortcuts.ts` | clean | header; ⌥H and `h`; ⌥D keeps the section pin when no figure is on screen (`figureOnLine()` null) and it has its own pane. On a page without markers ⌥H and `h` are left alone (no `preventDefault`). |
| `src/styles/pins.css` | clean | header; `.pin-pane.is-leaving` and `@keyframes pin-out` (120ms, opacity only), `.pin-dot`, `.pin-tag`, `.pin-tab[data-dot]`, `.pin-hint-hidden`, reduced motion. Only existing tokens. |
| `scripts/slide-audit.ts` | clean | header; `scanMarkdown` reads `withoutPinMarkers(text)`; `headingText` cuts a pin marker (`takePin`). |
| `scripts/explain-checks.ts` | user edits | header (the one import from src/lib/parser.ts, which has no imports); `analyseMarkdown` reads `withoutPinMarkers(src)`. Three hunks, beside the user's judge to read renames. |
| `scripts/check-content.ts` | user edits | header paragraph FP1 to FP8; import; one block after the slide rules that calls `checkPinMarkers` and prints `web-content/<file>:<line>: <msg> (FPn)`; `, N pin marker(s) (S stretches)` in the summary only when a marker exists. |
| `scripts/publish.ts` | user edits | header; `test-pin-markers.ts` and `pin-markers.check.ts` run after the slide marker tests, `sectionPinsCore.check.ts` with the other self-checks; the `qa    section pins:` line of `--qa-facts` (9.4). |

Not touched, as 9.3 says: `lib/pins.ts`, `lib/pinFit.ts`, `lib/panelLayout.ts`, `SlideRail.tsx`, `SlideWindow.tsx`, `Figure.tsx`, `Render.tsx`.

## 2. Deviations from the spec, and why

1. **Extra return values of `buildPinStretches`.** Besides the fields of 9.1 it returns `marks` (one entry per marker: kind, what was in force without it, shown items it decides, items and blocks it pinned, its stretches), and each stretch has `adj` (its first element is the next shown element after the stretch before it). The checker needs `marks` for FP3 and FP8 and the line mapping; the tracker and `pinFacts` use `adj`.
2. **Neighbours share a boundary.** 3.1 extends a stretch's bottom to the next one's top along a chain. The tracker does it for every two adjacent stretches (`adj`), whatever their figures, so a swap such as `fx-adj-1` to `fx-adj-2` can never fall into a gap between the elements' boxes (check 111, "no removal in between").
3. **First look at an inline figure.** 3.4 defines the hysteresis but not the state before any frame. `seenNext(null, f)` is `f >= SEEN_OFF`: on the first look the inline copy counts as seen when 60 percent or more is on screen, so the pinned copy never starts beside a mostly visible inline one.
4. **FP3 counts a heading alone as empty.** By the builder a `###` heading with a marker followed at once by another heading is a stretch of one element (the heading). That is the "followed at once by a heading" case of FP3, so FP3 fires when a marker pinned no block (headings do not count). FP5 and FP6 are not reported for such a stretch.
5. **FP1 inside a code fence.** A marker inside a fence is reported, as S1 does for slide markers. A marker in inline code or escaped (`\{pin:`) is text and is not reported.
6. **FP6 per stretch.** As written: the second stretch of a chain must name its figure too (the fixture's `fx-chain-2` does).
7. **The line mapping of FP2 to FP8.** As 7 says, the n-th marker of the scan is the n-th block with a pin; the scan drops the markers the parser drops (a lone marker followed at once by another, or by the end of the file), and reports them as FP3.
8. **`bad-markers.md` format.** `%%part <file>` lines split it into part files (FP1 skips a file's other rules, so the FP1 cases and the FP2 to FP8 cases must be in different files); a line that must raise rules ends with `%%FPn`. The check strips both before checking. FP7 is not in the spec's list for this file; its cases are generated in `pin-markers.check.ts`.
9. **Where the fade out happens.** `pin-out` runs only when the pane had its own pane and the panel stays open (the slide or the reader's pins keep it); switching the feature off or narrowing the window removes the pane at once. In One view the fading pane stands in front for its 120ms, then the reader's selected pane shows (without a fade: it is not new).
10. **The hidden line's place.** With the reader's pins on the board it is at the board's hint line; otherwise (a slide alone keeps the panel) in the empty foot, so it does not jump from the fading board to the foot.
11. **A new pin during a passage comes to the front.** Not in the spec: when the reader pins another figure while a section pin is in front, `front` becomes false so their new pin shows (pinning has always selected the new pin). Keep (which pins the passage's own figure) keeps it in front.
12. **CSS selectors.** 9.3 names `.pin-tab[data-auto]` and `.pin-pane[data-auto]`. The dot is styled through `.pin-tab[data-dot]`, because a reader's own tab of the passage's figure carries it too (4.1); `data-auto` marks the section tab and pane for the checks and the tracker, and needs no style of its own.
13. **`--qa-facts` count.** The fixture has 14 stretches (the 9.4 example says 11): `fx-nest` alone makes three, and `fx-adj-1`, `fx-adj-2` sit under a `## Neighbours {#fx-adj}` heading with one unpinned block, so `fx-far` and `fx-adj-1` are not neighbours. Because part1 has 12 stretches, check-content prints an FP7 warning on the fixture (expected; noted in its README).
14. **`fy-a`, `fy-b` sections** are `#fy-plain-a` and `#fy-plain-b` (the figure ids are `fy-a`, `fy-b`).
15. **Spec 9.5 commands** were right. Two additions in the fixture README: `rm -rf /tmp/secpins-fixture` before `new-project.ts` (it refuses a folder that is not empty), and `mkdir -p /tmp/secpins-out` before `--qa-facts` (publish.ts refuses a missing `paths.output` before it prints the facts; that guard is older than this change). The `checks.explain: 'warn'` edit is a one line `perl -0pi` command.

## 3. Checks

All from `skill/template/web-app` (node v26.14.0), exit 0:

| Check | Result |
| :- | :- |
| scripts/test-slide-markers.ts | 66 passed, 0 failed |
| **scripts/test-pin-markers.ts** (new) | 47 passed, 0 failed |
| **scripts/pin-markers.check.ts** (new) | 21 passed, 0 failed |
| scripts/explain-checks.check.ts | 253 passed, 0 failed (250 in the comparc-a copy, whose explain fixtures differ) |
| scripts/slide-text.check.ts | 47 passed, 0 failed |
| scripts/intake-rules.check.ts | 45 passed, 0 failed |
| src/lib/jumpSettle.check.ts | 48 passed |
| src/lib/panel.check.ts | 333 passed |
| src/lib/pinFit.check.ts | 54 passed |
| src/lib/courseCore.check.ts | 23 passed |
| src/lib/searchNorm.check.ts | 106 passed |
| src/lib/recapEcho.check.ts | 14 passed |
| src/lib/widgetMemoryCore.check.ts | 15 passed |
| **src/lib/sectionPinsCore.check.ts** (new) | 59 passed, 0 failed |
| src/lib/slideDark.check.ts | 808 passed, 0 failed |
| scripts/slide-dark.check.ts | 36 passed, 0 failed |
| src/lib/slideTone.check.ts | 34 passed, 0 failed |
| src/lib/slideDarkUrl.check.ts | 153 passed, 0 failed |
| src/lib/slidePixels.check.ts | 77 passed, 0 failed (89 inside a project with slides) |

`publish.ts --dry-run` runs the same set (now with the three new ones) and ended with `dry run: every check passed` in the fixture and in the comparc-a copy after the change. One note: the very first baseline run (comparc-a copy, template before the change) failed `slideDark.check.ts` on two timing cases (`13 M2 dark/night ... under 150 ms`, medians 220 and 228 ms) while other builds were running; every later run of that check passed 808 of 808. It is a load sensitive timing case, not related to this change.

Template README regression: `new-project.ts --subject Test --out /tmp/secpins-scaffold --lecture "L1|Intro|/tmp/secpins-deck/L2.pdf" --build-slides` then `publish.ts --dry-run` exits 1 with `dry run: no content yet.` and only S3 and CP0, as before.

Skill scripts: `skill/scripts/site.check.ts` 44 passed, 0 failed. `skill/scripts/intake.check.ts` did not finish: its test M1 reads a real course deck, `~/Library/CloudStorage/OneDrive-.../Year 3/TOC/Lec 4.pdf`, and that file is currently not a readable PDF (`pdfinfo`: "Couldn't find trailer dictionary", probably an online only OneDrive placeholder), so `pdftotext` throws and the script stops with a stack trace. Not related to this change (it touches neither that path nor the intake code); worth rerunning once the file is synced.

## 4. Existing projects: what is and is not byte identical

Method of the earlier port: comparc-a copied to `/tmp/secpins-work/comparc-a-before` and `-after` (without `ratings/`), its `web-app` replaced by the template's (every file but `node_modules`, which links to the template install), `publish.ts --dry-run` in each. The "before" copy uses a snapshot of the template taken before the first edit (`/tmp/secpins-work/template-before`).

| | sha256 of the built HTML | bytes |
| :- | :- | :- |
| before | `8c7b94c52e0145c5e2ee72e3be235d518d90d04391e7532e61eaaff6e7d2af7e` (equals `docs/comparc-a/index.html`) | 20,892,485 |
| after | `6a71c40200c8c945f154ac32d31916a8a2abfe8e3c2eb0ef415a565bed6066ec` | 20,909,193 |

The HTML is not byte identical, and cannot be: the feature's code and CSS are in every build (16.7 KB). What was compared instead, all on the two builds or on the real part files:

- The markup outside `<script>` and `<style>` is identical, and so is the small inline script (the first paint bootstrap).
- CSS: every rule of before is in after except `.pin-pane.is-new{animation:none}`, which became `.pin-pane.is-new,.pin-pane.is-leaving{animation:none}`; the after file adds only the new rules listed in section 1.
- The parse of every part file of comparc-a and comparc-b (19 files) with the old and the new parser is identical (JSON of `parseMarkdown`); `withoutPinMarkers(text) === text` for each; `analyseMarkdown` (explain-checks) gives identical findings with the old and the new script.
- `check-content.ts --strict --slides` prints the same 34 lines in both copies (the pin rules are dormant: no `{pin:` in the content).
- `buildPinStretches` over comparc-a (1401 items) and comparc-b (1634 items): 0 stretches, 0 markers, `pinFacts` null.
- By construction on a page without stretches: `useSectionPins` installs only the probe (`__sectionPinsProbe()` returns `stretches: []`) and no tracker; the Aa row is not rendered (`useSecPinsRow` is `HAS_PIN_STRETCHES && wide`); Help uses the old pin rows; ⌥H and `h` do nothing and are not prevented; ⌥D is the old action; `sectionPin` never changes, so `pinsIn`, the panel and its motion are as before; a click on a tab writes nothing to `sectionPin`.

## 5. The fixture build (step 11)

The commands are in `skill/template/web-app/scripts/fixtures/section-pins/README.md` and were run verbatim from scratch after the last code change:

```text
build /tmp/secpinsfix-build-publish-XzYoSD/index.html sha256 53586d67437d41578924e83c7b32836590a6a789841afde3ead7bf7acc4a422a 1577732 bytes
dry run: every check passed; would copy ... to /tmp/secpins-out/SecPins_Fixture.html
serve copy /tmp/secpins-qa/SecPins_Fixture.html sha256 53586d67437d41578924e83c7b32836590a6a789841afde3ead7bf7acc4a422a
qa    section pins: 14 stretches. <ownpin> fx-a under #fx-own (figure in its own section); <farpin> fx-a under #fx-far (figure from an earlier section); <adjpins> #fx-adj-1 (fx-c) then #fx-adj-2 (fx-d); <chain> #fx-chain-1 and #fx-chain-2 (fx-c); other part: fx-a under #fy-cross
```

- **Served copy:** `/tmp/secpins-qa/SecPins_Fixture.html` (sha256 `53586d67...a422a`). Serve with `python3 -I -m http.server 8765 --bind 127.0.0.1 --directory /tmp/secpins-qa` and open `http://127.0.0.1:8765/SecPins_Fixture.html`.
- **Project:** `/tmp/secpins-fixture` (storage prefix `secpinsfix`, decks in `/tmp/secpins-deck`, output folder `/tmp/secpins-out`). To rebuild after a template change without rescaffolding: copy the template's `web-app` over `/tmp/secpins-fixture/web-app` (every file but `node_modules`), `rm -rf /tmp/secpins-qa`, and run step 4 of the README again.
- Figures and their aspects: `fx-a` 1.09 (near square), `fx-b` to `fx-e` 2.22, `fx-t` 0.35, `fx-w` 8.16 (the only wide strip), `fy-a` and `fy-b` 1.99. Nine figures, so the pin limit checks run on it.
- check-content warnings on purpose: FP5 at `#fx-short`, FP7 (12 stretches in part1). The rest are the explanation standard's warnings on the filler (`checks.explain: 'warn'`).

## 6. For the browser tester: look closely at

1. **The hand over (98, 105).** The first look at a figure counts it as seen from 60 percent (deviation 3); after that, 85 percent on, 60 percent off. `sp().seen` and `sp().share` give the tracker's own values each frame.
2. **The panel opening and closing with Slides off (103, 104, 119).** The change waits for 250ms of stillness and never comes within 400ms of the tracker's own panel change unless a wheel, touch, key or pointer came after it. Programmatic scrolls of the anchor guard update the "still" clock too. Watch for a loop at a boundary and for the reading block staying within 2px (`keepPlace` runs only for changes that open or close the panel, and only in Notes).
3. **Neighbours (111).** The extents of adjacent stretches touch (deviation 2): `sp().extents` should show `fx-adj-1`'s bottom equal to `fx-adj-2`'s top.
4. **Back from Practice or Revise.** The tracker waits about 60ms (and while the article is hidden) for lib/nav.ts to put the place back, then decides fresh, without motion. Check that no wrong pane flashes.
5. **Reload inside a stretch (119).** The first decision comes when the restore landing settles (`onLanded`), marked instant: no `side-panel-slide`, no `pin-in`.
6. **Keep (108).** The section pane is replaced by the reader's pane of the same figure (a new React key); focus moves to its Unpin button; Explanation and Fill height carry over. A Keep with 8 pins shows the existing message.
7. **Hide (109).** Focus moves to the tab in front, else to the notes. The hidden line: board hint line when the reader has pins, else the empty foot (deviation 10), else the top bar toast with ⌥H.
8. **The fade out in One view (116).** The leaving pane is shown in front for 120ms, then the reader's selected pane appears without a fade.
9. **Focus hold (117).** Focus on the section pane or its tab, or a pressed pointer in the pane, keeps it; it leaves on the next frame after focus leaves.
10. **Width.** "1024px" is `document.documentElement.clientWidth` (the scrollbar excluded), the same width lib/panel.ts lays out with; a window of 1030 with a 15px scrollbar is below it.
11. **The page bottom (`#fy-last`).** At the very bottom the reading line is at least the top of the page's last block.
12. **Unpin of the passage's figure** (when the figure is one of the reader's pins) hides the passage: the pane must not come straight back as a section pin.
13. **Pinning another figure inside a passage** brings it to the front (deviation 11).
14. `__sectionPinsProbe()` returns `{ state, on, wide, stretches, extents, line, committed, seen, share, hidden }`.
