# Section pins: fixes after browser QA1

Engineer: Opus. Inputs: `../SPEC.md` (3, 4, 6, 11), `IMPL.md`, `../qa/QA1.md`. Everything is in `skill/template/web-app` (paths below are relative to it). Nothing was installed, committed, stashed, reset, restored or reverted; no browser was used; `subjects/comparc-a` and `subjects/comparc-b` web-app and web-content were not touched. `scripts/publish.ts` has the user's uncommitted edits: one list entry and one comment line were added beside them, nothing of theirs changed.

## 1. Check 99: the pane did not come back 30px inside the stretch

**Root cause.** The tracker measured a stretch from the top of its first pinned element to the bottom of its last (SPEC 3.1 as written). In Own Figure the last element is Block own-12, and the Lone Marker heading starts about 42px below its bottom (the heading's top margin). Check 99 counts from the heading, as SPEC 2.3 does ("from that heading to the next heading"): heading 30px above the line puts the line 72px past the measured bottom (gone, correct), and 60px back puts it 30px above the heading but still 12px past own-12 (QA1: own-12 ends at y=303, the line is at 315). Coming from none, a stretch is entered only 24px inside it (3.2), so the pane stayed gone.

**Fix.** A stretch's extent now ends at the top of the element after it (for a section, the next heading), so the gap above that element belongs to the stretch, as the text does. The geometry moved into a pure function, `extentsOf` in `src/lib/sectionPinsCore.ts`, which `measure()` in `src/lib/sectionPins.ts` now feeds; `buildPinStretches` (`src/lib/parser.ts`) gives each stretch `after` (DOM id of the next shown element) for it. The old "neighbours touch" rule (IMPL deviation 2) is kept and is now a special case; an extent never reaches into the next one. The element after is measured only when its rendering unit is near (a far unit's box would stretch the extent); it is re-measured when its unit comes near, before the reader can reach that edge.

**Check case** (`src/lib/sectionPinsCore.check.ts`, "check 99"): the fixture's geometry, the line walked 1px per frame to the heading plus 30, then back 60. Before the fix: `FAIL check 99: back 60px, the heading 30px below the line: the pane returns`. After: passes.

## 2. Check 105: the pane left at 48 percent on the way up

**Root cause.** Not the hysteresis and not the IMPL first-look rule: the reading line left the stretch before the 85 percent rule could act. The stretch of Own Figure starts at own-3, below the figure and its note (2.3: nothing is pinned at or above the figure). With the reading line at 35 percent of the window, the line is still inside the inline figure while most of it is on screen, so:

- going down, the stretch was entered only when the line was 24px into own-3, with about 13 to 17 percent of the figure left on screen; at 58.1 percent (QA1) the line was still in the figure, so no pane (by the stretch, not by the 60 percent rule);
- going up, the line left own-3 by more than 24px when the figure's bottom passed about y=340, with 48 percent visible (QA1: 31.4 percent kept the pane, 48.2 percent did not).

So the 60 and 85 percent values (3.4) never decided anything, and the hand over the spec describes ("once less than 60 percent of it is left, appears ...; scrolling back up, the pinned copy leaves once the inline one is nearly whole again") could not happen.

**The first-look rule (IMPL deviation 3) was reviewed and kept.** On the old geometry it was never involved (going up the committed stretch did not change, so `seen` was never reset; going down the first look came at about 15 percent, under both values). On the new geometry the first look comes when the line enters the figure's top, with the figure whole on screen, so `seen` starts true and the 60 percent exit applies. The rule only matters for a first look between 60 and 85 percent (a reload or jump landing inside the figure, or a figure taller than the window can show at 85 percent): counting it as seen there avoids a pinned copy beside a mostly visible inline one, which a start at "not seen" would show until 85 percent.

**The measurement matches 3.4.** `inlineShare` measures `#fig-<id> .fig-paper` and `visibleShare(top, bottom, barBottom, innerHeight)` is `(min(bottom, innerHeight) - max(top, barBottom)) / (bottom - top)`, clamped to 0..1; `barBottom` is the fixed top bar's bottom (52px), measured with the extents. QA1's own numbers agree: a picture 564.5px tall with its top at -240 gives (324.5 - 52) / 564.5 = 0.482.

**Fix.** When a stretch's own figure is the element directly before it (`lead`, from `buildPinStretches`: the heading form with its own figure, as in Own Figure, and a lone marker right under its figure, as in Lone Marker and the numerical's wide strip), the extent starts at the figure's top. The line is then inside the stretch while the inline figure scrolls away, and the seen rule makes the hand over. The pinned copy is still never shown while the line is above the figure (2.3), and the pinned blocks themselves (`ids`, `STRETCH_OF_BLOCK`, the checker's FP rules) are unchanged. The figure is measured only when its unit is near and only when its box ends at or above the stretch's first element.

**Check cases** (`sectionPinsCore.check.ts`, "check 105"): Own Figure at 1440 by 900 (picture 564px, top bar 52, line 315), scrollY walked 1px per frame down from 600 to 1400 and back, through `decide`, `visibleShare`, `seenNext` and `shownFig`: no pane while 60 percent or more is visible, the pane under 60 percent, the pane kept under 85 percent on the way up, gone from 85 percent; and the two QA1 points (58.1 percent down: the pane; 48.2 percent up: still the pane). Before the fix the four cases failed (`wrong at 1184:0.599 ...`, `wrong at 1400:0.216 ...`, and both QA1 points); after, they pass. Plus `extentsOf` cases: first top to last bottom, neighbours, out of order, a lead below the top or a next above the bottom changes nothing, never into the next one. `scripts/test-pin-markers.ts` checks `before`, `lead` and `after` of every stretch of its fixture and a lone marker under its figure at the end of a page.

**Note for the timing.** Seen changes are applied under 3.3 as before; with Slides off the pane that appears at the hand over opens the panel only at rest (REST_PANEL), and SELF_HOLD stops a second panel change without the reader's input. The hysteresis gap (0.25) is wider than the change of share a narrower column causes at these sizes, so no loop is expected at the hand over; the recheck below includes it.

## 3. Check 117: `Fig 5 , for this passage`

**Root cause.** The section tab's text was "Fig 5" followed by a visually hidden `<span>, for this passage</span>`. A tab with the dot is `display: inline-flex` (`.pin-tab[data-dot]`), so the text and the span are two flex items, and Chrome joins the text of block level children (flex items are blockified) with a space when it computes the name.

**Fix.** The tab has `aria-label="Fig 5, for this passage"` (visible text first, so the name contains the label, SPEC 6), and the hidden span is gone (`src/components/PinShelf.tsx`). A reader's own tab of the passage's figure gets the same name; other tabs keep their text as name. Proven only in a browser (accessibility tree), see the recheck.

## 4. Check 118: the fixture quoted a marker

Block lone-6 of `scripts/fixtures/section-pins/part1.md` quoted `{pin:none}` as inline code, which is legitimate content, so the app showed and indexed it. The sentence now reads "Block lone-6. The stretch ended at the line above: these four blocks keep nothing." No other line of `part1.md` or `part2.md` quotes a marker. The fixture README's table says the prose never quotes a marker (check 118), and its `fx-own` and `fx-lone` rows name the hand over and the return of check 99. A node run of `parseMarkdown` and `plainBlocks` over both parts finds no "pin:" in the text (1 hit with the old sentence).

## 5. Plain `h`

**Where it goes.** Nothing in the app loses it. Traced: the only window keydown listener for single keys is `useShortcuts` (`src/lib/shortcuts.ts`); `h` is in `SINGLE` and maps to `secPin`, the same action Option H runs (QA1: Option H worked). Before it, the handler returns only for Cmd or Ctrl, a typing target (input, textarea, select, contenteditable), an open `dialog`, a control inside a Try it simulator, Shift, or a page without stretches; none applies after a click in the notes. No other listener binds `h` (the board's own listener takes only Option Shift keys) and no capture listener stops a plain key (those in `LinkLayer.tsx` and `panel.ts` stop only Escape). The spec does want plain `h` (section 6, "⌥H (single key h)").

QA1 also found plain `l`, a binding that has always existed, dead in the same input path, and the project log records the same for the plain `]` in Helium (UX round 3: "plain ] does not reach the page in Helium", even after the position fallback was added), as does UI_ACCEPTANCE's known limit for a plain ⇧T. So the likely cause is the extension's input path: its plain printable keys do not reach the page as a usable keydown. That cannot be proven without a browser, so two things were added:

- **A key trace** for the tester: with `?keys=debug` (or `keys=debug` in the hash), every keydown, keypress, keyup and beforeinput that reaches the window is listed, newest first, on `<html data-key-trace>` (key, code, keyCode, modifiers, target, trusted or not), and the last shortcut run on `<html data-key-action>`. Attributes, because the extension's evaluator could not read the page's scripts (QA1, IMPL list item 14). Off by default; no effect without the flag.
- **A wider key match** (defensive): `plainChar` moved to `src/lib/keys.ts` (no imports) and now also takes a position name carried in `key` ("KeyH", "BracketRight") and, with no code at all, the legacy keyCode of a letter. New `src/lib/keys.check.ts` (15 cases; publish.ts runs it as "single key matching tests"). Three of its cases fail with the old function (`{key:"KeyH",code:""}`, `{key:"BracketRight",code:""}`, `{key:"Unidentified",code:"",keyCode:72}` all gave ""). If the trace shows such an event, plain `h` now works; if it shows nothing, the key never reached the page and no app change can help.

## 6. Keep and Hide are icon only

Left as they are. SPEC 4.1 places them "at the right end, in place of Unpin" as "Keep (the pin icon; title ...)" and "Hide (a close icon; title ...)", and section 5 calls them "the two icon buttons". The control they replace, Unpin, and the Fill height toggle beside it are icon only in the existing pane; only Explanation, Open large and Show in notes carry text labels. Keep and Hide have accessible names with the figure number and titles with their keys. Labelling them would be a spec change (and needs a width check of the tools row at a 360px board); the tester's note is a fair input for that decision, which is the user's.

## 7. Checks

Every node check from `skill/template/web-app` (node v26.14.0), each exit 0:

| Check | Result |
| :- | :- |
| scripts/test-slide-markers.ts | 66 passed, 0 failed |
| scripts/test-pin-markers.ts | 49 passed, 0 failed (47 before; 2 new) |
| scripts/pin-markers.check.ts | 21 passed, 0 failed |
| scripts/explain-checks.check.ts | 253 passed, 0 failed (250 in the fixture project) |
| scripts/slide-text.check.ts | 47 passed, 0 failed |
| scripts/intake-rules.check.ts | 45 passed, 0 failed |
| src/lib/jumpSettle.check.ts | 48 passed, 0 failed |
| src/lib/panel.check.ts | 333 passed, 0 failed |
| src/lib/pinFit.check.ts | 54 passed, 0 failed |
| src/lib/courseCore.check.ts | 23 passed, 0 failed |
| src/lib/searchNorm.check.ts | 106 passed, 0 failed |
| src/lib/recapEcho.check.ts | 14 passed, 0 failed |
| src/lib/widgetMemoryCore.check.ts | 15 passed, 0 failed |
| src/lib/sectionPinsCore.check.ts | 71 passed, 0 failed (59 before; 12 new: the first 10 were run against the old geometry and 6 failed, the 2 later `extentsOf` cases were added after the fix) |
| src/lib/keys.check.ts (new) | 15 passed, 0 failed |
| src/lib/slideDark.check.ts | 808 passed, 0 failed |
| scripts/slide-dark.check.ts | 36 passed, 0 failed |
| src/lib/slideTone.check.ts | 34 passed, 0 failed |
| src/lib/slideDarkUrl.check.ts | 153 passed, 0 failed |
| src/lib/slidePixels.check.ts | 77 passed, 0 failed |

Fixture rebuilt from scratch with the README's steps 1 to 4, verbatim (decks, `new-project.ts`, content and diagrams, `publish.ts --dry-run --serve-copy /tmp/secpins-qa`, `--qa-facts`): exit 0, every step "ok" (the same checks as above plus the widget self-check, check-content `--strict --slides`, the dash scan, the vite build and the built file check), `dry run: every check passed`, and the facts line unchanged (14 stretches; `<ownpin>` fx-a under #fx-own, `<farpin>` fx-a under #fx-far, `<adjpins>` #fx-adj-1 then #fx-adj-2, `<chain>` #fx-chain-1 and #fx-chain-2). A scan of the changed files finds no em or en dash.

```text
build /tmp/secpinsfix-build-publish-CxKKee/index.html sha256 4243a10fd40a3cd13ab1042ebce59a2402b344c9e117198a09e8b0fe06a33197 1579385 bytes
serve copy /tmp/secpins-qa/SecPins_Fixture.html sha256 4243a10fd40a3cd13ab1042ebce59a2402b344c9e117198a09e8b0fe06a33197
```

**New fixture:** `/tmp/secpins-qa/SecPins_Fixture.html`, sha256 `4243a10fd40a3cd13ab1042ebce59a2402b344c9e117198a09e8b0fe06a33197` (was `53586d67...a422a`). Serve with `python3 -I -m http.server 8765 --bind 127.0.0.1 --directory /tmp/secpins-qa`.

Not done here: a no-marker regression build of comparc-a (the changes act only on pages with stretches, except `plainChar`, which only accepts more event shapes, and the key trace, which needs the flag); the skill documents (step 10 of the spec), where `keys.check.ts` belongs in the template README's "Regression checks" and `?keys=debug` in UI_ACCEPTANCE's known limits.

## 8. Recheck steps for the tester

Slides on, Focus on, 1440 wide, cleared `secpinsfix:*`, unless a step says otherwise. Line = `0.35 * innerHeight` (315 at 900 tall). "Stop" means no scrolling for one second. Share f of the inline figure = `(min(b, innerHeight) - max(t, 52)) / (b - t)` for the rect of `#fig-fx-a .fig-paper`.

1. **Check 99.** Open Own Figure (`#fx-own`), scroll down until Figure 5 is pinned. Scroll until the Lone Marker heading (`#fx-lone`) top is at line - 30 (285), stop: pane and divider gone, foot back. Scroll back 60px (heading at 345), stop: within half a second the pane is back.
2. **Check 105, and the hand over.** In Own Figure from above, in steps of 20px with stops: no section pane at any stop with f >= 0.60 (including when the line is already inside the figure); the pane at the first stop with f < 0.60 (about 0.58). Back up in steps: the pane stays at every stop with f < 0.85 (try about 0.48, 0.70, 0.84); it goes at the first stop with f >= 0.85. Repeat in Lone Marker with Figure 6 (`#fig-fx-b`, the figure right above the lone marker): the same hand over.
3. **Hand over with Slides off** (no pins): the same walk in Own Figure. The panel opens at the 60 percent stop and closes at the 85 percent stop, each once; watch `.side` for three seconds at each stop: no second change. The block on the reading line (the figure group) stays within 2px.
4. **Check 104, end side.** "30px past its end" is now 30px past the top of the element after the stretch, for Far Figure the Neighbours heading (`#fx-adj`), not 30px past Block far-9: the gap above the heading belongs to the stretch.
5. **Check 117.** Far Figure: the section tab's accessible name in Helium's accessibility tree is exactly `Fig 5, for this passage`.
6. **Check 118.** Search "pin:": no result. `document.querySelector('.article').textContent.includes('{pin:')` is false.
7. **Plain h.** Open `http://127.0.0.1:8765/SecPins_Fixture.html?keys=debug`, go to Far Figure, click into the notes, press h. Read the `data-key-trace` and `data-key-action` attributes of `<html>`, then press Option H and read them again.
   - No keydown entry for the plain h (while Option H adds `keydown key=... code=KeyH ... mods=A` and `data-key-action="secPin (Option)"`): the browser never delivered the key. Report plain h "not checked (extension limit)", as for the plain ] and ⇧T, and check the app's path with a synthetic event: `document.body.dispatchEvent(new KeyboardEvent('keydown', {key: 'h', code: 'KeyH', bubbles: true}))` hides the pane (`data-key-action="secPin"`), a second one shows it again.
   - A keydown entry whose key and code are not h (for example `key="Unidentified" code=-`) and no `data-key-action`: copy the entry into the report; the app needs one more fallback.
   - `keydown key="h"` with `data-key-action="secPin"` and the pane unchanged: an app bug; report it with the trace.
   Plain l can be checked the same way (`data-key-action="slides"`).
8. **Regression of the rest.** Checks 98, 100, 111 and 112 once more, since every extent now runs to the next element's top: 100 (start band of Far Figure) and 112 (`fx-nest-3` shows none once the line is more than 24px below its heading) are the ones the change could touch.
