# Diagrams in Revise: implementation

The user (verbatim): "for the compact notes, include the diagrams as well in the revision notes for both Part 1 and Part 2."

Date: 2026-12-09. Decisions: `skill/references/UI_DECISIONS.md` A.9 (new), A.8 rules 13 and 14 (amended), section B list (amended). Browser check: `UI_ACCEPTANCE.md` 209 (new), 72 (one sentence added). Nothing installed, no browser used, no git command that changes the tree.

## Files

Changed in `skill/template/web-app` and copied byte for byte to `subjects/comparc-a/web-app` and `subjects/comparc-b/web-app` (`diff -rq` of the three trees shows only the known fixture and bench differences):

| File | Change |
| :- | :- |
| `src/components/Revise.tsx` | kind `figure` ("Diagrams", after Key ideas, on by default); `kindOf` takes figure blocks; a figure item renders `<Figure b revise />`; placeholder height `groupHeightEm` counts a figure without its note plus 2.6em for the toggle; header, empty note, Recall and Check texts name diagrams |
| `src/components/Figure.tsx` | `revise` prop: always `stack`, one note column, class `rv-fig`; `ReviseNote` (the note behind a "Reading the diagram" / "Reading the graph" button, blocks built only when open, open state kept for the visit in a module `Set`); `ReviseGraph` (a `.gr-wait` box until `whenUnitNear` fires, then `GraphView view="revise"`) |
| `src/lib/units.ts` | `whenUnitNear(el, fn, margin = 1)`: calls `fn` once when the element's `.cv` unit overlaps the screen (one viewport margin) in a shown view; triggers: next frame after mount, `onUnitsNear` for its unit, a view change; returns the cancel |
| `src/components/Graph.tsx`, `src/graphs.d.ts` | view kind `revise` (type and header comment) |
| `src/styles/graphs.css` | the 720px plot cap also applies to `[data-view='revise']` |
| `src/lib/graphDraw.check.ts` | the cap test also requires `revise` |
| `src/styles/study.css` | `.rv-chip-figure` (muted ink, landscape frame dot), `.rv-explain*` (the solution toggle's pattern in the note's accent), `.gr-wait` (30em) |

Docs: `skill/references/UI_DECISIONS.md`, `skill/references/UI_ACCEPTANCE.md`, `skill/template/README.md` (new "Revise" section before "Graphs"; `revise` in the GraphView list). `SKILL.md` and `skill/helper-extension/` untouched.

Also here: `measure-revise.mjs` (the node measurement below).

Template source sha256 (same in both subjects):

```
385aca350a4cf66f577c00bc685ebb87ce64309bd7178c472e985c6f0b7ee9f5  src/components/Figure.tsx
fb917cf3ac6475b8adb5ba06350539a2059c5a46546a19ba499eac92523e8cac  src/components/Revise.tsx
b9c6078447eab795b10cf0bf1b3f3e5c0f5ca1ded33133e70793dea3005ca13e  src/components/Graph.tsx
ed91a807e6a44bdad2245e3f586918b359a726983ccf0086d7d726032b6918b7  src/lib/units.ts
ae4554b8334d0d999127f986cf3a23b0fe12d982bd945c36dcfbc8d9887dfb13  src/lib/graphDraw.check.ts
62920225cfbca567cc9f4fa78294eda871d46cf77026c70dd005c232962130ab  src/graphs.d.ts
7a46a2ba586825479bc45f8f4883a21b3269707d45ab0d4b04d46d444c0b7b5d  src/styles/study.css
dc6e5b548ec9046a583e6df03bdda29d61fa5a8af0a6bf6bc74148e464a16279  src/styles/graphs.css
```

## Decisions

1. **The notes' card, not a new one.** `Figure` with `revise` keeps caption bar, Pin, Open large, image click, `useDiagramTone` (theme and Diagram style) and the graph's look store, so every figure rule of the notes holds without a copy. Always stacked so the column reads as one card wide.
2. **No DOM ids in Revise.** The Revise card gets no `id` and no `fig-<id>`; section pins (`getElementById('fig-' + id)`), links and jumps keep landing on the notes copy. Graph control ids carry the view (`gr-<id>-revise-<param>`), so they never clash with the notes copy (`inline`) or a link peek (`doc`).
3. **Note closed by default, built on demand.** Compactness and cost in one: the closed note is not in the DOM. It keeps the `.explain` class, so Ask AI's rule "words of a note bring the caption" (`ask.ts excerptsFor`) works unchanged.
4. **Graphs lazy, diagrams native lazy.** A diagram is an `<img loading="lazy">` with its size set, inside a `.cv` chapter group, and its object URL is already cached by the notes copy, so no extra work is needed. A graph runs a draw and a ResizeObserver on mount, then a second draw once its width is known; with many graphs that would land in one task on the first switch to Revise. `whenUnitNear` reuses the units tracker of `lib/units.ts` (`onUnitsNear`, `onScreenUnit`), the same off-screen mechanism the notes' equation fitting and slide sync use. A graph stays mounted once drawn.
5. **Recall and Check unchanged.** A figure is never a cloze item, so it goes under Check with the other non-blank items; only the explanatory sentences name diagrams.
6. **Saved filter state.** The kind filter has never been stored (module store, the visit only; only "Hide recap answers" is a course preference), so there is no older saved filter to migrate. Diagrams is on in every new visit. Brief item checked and recorded here and in A.9 rule 1.
7. **Pins and keys.** ⌥D already looks for `#main .fig-group[data-fig]` in the shown view, so in Revise it now pins the figure on the reading line (before, Revise had no figure and it said "No diagram here to pin"). Section panes stay off in Revise (`sectionPinsCore` needs the notes view).
8. **Print.** `.revise` is `display: none` in print (unchanged), so no print path was added.

## Checks run

- `node web-app/scripts/publish.ts --dry-run --serve-copy /tmp/revise-a-qa` in `subjects/comparc-a`: every check passed (all self-checks, graph tests 483 drawing / 82 spec / 64 scale / 66 expression / 121 colours / 41 rules, askCore 187, check-content --strict --slides: 115 figures, 87 questions, 0 dash hits, 0 math failures). Built file 20.00 MB of 22.0 MB, 20,974,430 bytes, sha256 `13928168442965d457e24e2e76ee75ee5c04d0ff1a2ab3494a2412a8d81bde36`.
- Same in `subjects/comparc-b`: every check passed. 17,532,155 bytes, 16.72 MB of 17.0 MB, sha256 `f44e21f67f6a2c9648f6999b4363e7801708bcb921f0c520adb2c8a306b61987`. Room left: 293,637 bytes (about 287 KB). Cost of this change: 2,604 bytes (a baseline build with the eight files from HEAD and everything else as now is 17,529,551 bytes, 296,241 left).
- Graph fixture (`/tmp/graphs-fixture`, template `web-app` copied over it, every file but `node_modules`): `publish.ts --dry-run --serve-copy /tmp/graphs-fixture-qa` passed, 1,658,059 bytes, sha256 `94e9bcd4b1bae1a29224000dec34840f1cfb86a203e1e06cf9019495e1226b90`. This copy also carries the pending Ask AI template work.
- `node skill/scripts/site.check.ts` 209 passed, `intake.check.ts` 81, `helper.check.ts` 117, `update-check.check.ts` 16, all 0 failed.
- Dash scan of every file touched: no en or em dash.

## Measurement (node, `measure-revise.mjs`)

`node measure-revise.mjs <web-app folder>` loads `components/Revise.tsx` through Vite's SSR loader with minimal browser stubs (React, react-dom and KaTeX loaded natively; a transform exposes the module stores to the script, the app is not changed) and times `renderToString(<Revise/>)`, 4 warm-up renders, median of 9. This is the React work of building the view (what the idle prebuild does); layout, paint and image decode happen in the browser only, and the browser check 209 (j) covers them.

| Page | Revise as before (Diagrams off) | Diagrams on, notes closed (shipped) | Diagrams on, every note open (eager) |
| :- | :- | :- | :- |
| Part 1, 115 diagrams | 7.3 ms, 10,883 elements, 214 formulas | 13.4 ms, 14,020 elements, 215 formulas | 16.9 ms, 17,707 elements, 344 formulas |
| Part 2, 92 diagrams + 1 graph | 4.7 ms, 2,856 elements | 10.1 ms, 5,365 elements | 10.4 ms, 5,896 elements |
| Graph fixture, 2 diagrams + 26 graphs | 0.1 ms, 56 elements | 3.8 ms, 808 elements (26 `.gr-wait` boxes) | 1.7 ms, 1,152 elements (boxes) |

Drawing all 26 fixture graphs at once (what an eager mount would do, before the second draw at the measured width): median 17.9 ms and 1,923 elements; Part 2's one graph 0.4 ms. Closed notes keep 3,687 elements and 129 KaTeX formulas out of Part 1's Revise. The build is spread over idle time as a transition (App.tsx), so the added React work does not become one long task; the images load only near the screen.

## Served for the browser tester

Started in the background (harness tasks), still running:

- `python3 -I -m http.server 8771 --bind 127.0.0.1 --directory /tmp/revise-site`
  - `http://127.0.0.1:8771/` home page (copy of `docs/index.html`, sha256 `78e2865f425a3ce365da7a1a49d596e582c47b5f68f1ddc7a7d001e0f5f27c4e`, with `favicon.png`, `apple-touch-icon.png`, `subjects.json`, `study-notes-helper.zip`)
  - `http://127.0.0.1:8771/comparc-a/` Part 1 (sha256 `1392816844...1bde36`, as above)
  - `http://127.0.0.1:8771/comparc-b/` Part 2 (sha256 `f44e21f67f...a306b61987`, as above)
- `python3 -I -m http.server 8766 --bind 127.0.0.1 --directory /tmp/graphs-fixture-qa`, `http://127.0.0.1:8766/Graphs_Fixture.html` (sha256 `94e9bcd4b1...95e1226b90`)

The two parts share the origin, so course preferences, theme and Diagram style move between them as on the real site.

## What the tester should check

Check 209 of `UI_ACCEPTANCE.md` (a to j) on both parts and once on the fixture, then re-run 72 (Recall and Check) and 156 (Ask AI in Revise) to see nothing regressed. Points worth the closest look:

1. Chips: five, Diagrams pressed, counts 115 (Part 1) and 93 (Part 2) under All; the lecture buttons' counts include figures.
2. Reading order: in a chapter with a recap, a formula and a figure, the order matches the notes.
3. Look: Night theme with Diagram style Dark, then Paper: the Revise image matches the notes image; Paper and Sepia themes: the multiply blend applies.
4. Note toggle: closed with no note text in the DOM; opens and closes; stays open after a filter toggle; focus ring visible on the button.
5. Graph (Part 2 `l30a-block-size-chart`, fixture part 2's twelve graphs): `.gr-wait` until near, then `data-view="revise"`, interactive, slider value shared with the notes copy; no duplicate ids (`[...document.querySelectorAll('[id]')]` ids unique).
6. Pin from Revise, ⌥D in Revise, Open large and Escape focus return; no section pane in Revise.
7. Show in notes lands on the figure card in the notes.
8. Cost: switch to Revise on Part 1 after the idle build and scroll end to end with a Long Tasks observer: no task over 50 ms; report anything over.
9. Layout: at 1280 and at phone width (360), the figure card and its toggle fit the column with no sideways page scroll; wide diagrams scroll inside their card as in the notes.
