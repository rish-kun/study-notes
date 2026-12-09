# Section pins: the skill documents (SPEC 9.3 step 10) and a regression build

Engineer: Opus. Inputs: `../SPEC.md` (sections 10 and 11), `IMPL.md`, `FIX1.md`, `../qa/QA1.md`, `../qa/QA2.md`, and the code in `skill/template/web-app` (`src/lib/sectionPins.ts`, `sectionPinsCore.ts`, `scripts/pin-markers.ts`, `src/lib/shortcuts.ts`, `src/components/PinShelf.tsx`, `Help.tsx`, `src/lib/store.ts`, `scripts/publish.ts`, `scripts/fixtures/section-pins/README.md`). Where the build differs from the spec the documents describe the build. Nothing was installed, committed, stashed, reset, restored or checked out; no browser was used; no subagent was started; `subjects/comparc-a` and `subjects/comparc-b` were only read (the build ran on a copy in `/tmp`). No code file was changed.

## 1. Existing lines changed

**None.** Every edit is an insertion: each old line is still in the file, byte for byte. Where SPEC section 10 asked to append text to an existing line, the text went on a new line or a new row beside it instead:

| SPEC 10 asked | Done instead |
| :- | :- |
| CONTENT_FORMAT ground truth: the `parser.ts` row gains "pin marker parsing" | The `parser.ts` row is untouched; the new `pin-markers.ts` row says the markers and stretches are parsed in `parser.ts` (`takePin`, `buildPinStretches`). |
| CONTENT_FORMAT section 4: a sentence after the `{slides:...}` sentence | A new paragraph after it. |
| EXPLANATION_SPEC section 12 step 8: a sentence inside the step | An indented continuation line under step 8. |
| WRITER_BRIEF_TEMPLATE section 11 item 2 "becomes" a longer item | An indented continuation line under item 2. |
| SKILL.md step 8: words inside the parenthesis after `--qa-facts` | An indented continuation line under step 8 (and one under step 3 for the brief). |
| UI_ACCEPTANCE "Known limits" paragraph: three additions | A new paragraph right after it. |
| UI_DECISIONS section B "Pinned diagrams" bullet gains a sentence | A new bullet after it. |

Two existing lines of UI_DECISIONS read narrower now and were left as they are, with the change said in A.5: A.1 rule 7 ("with Slides off and no pins the page is pixel identical to today") has one exception on a page with markers (A.5 rule 5 names it), and the A.1 motion line lists `side-panel-slide`, `side-reset`, `pin-in` (A.5 rule 10 says `?motion=debug` lists `pin-out` too). UI_DECISIONS has no uncommitted user edits; the other seven files do.

## 2. Files and what was added

| File | Added |
| :- | :- |
| `skill/references/CONTENT_FORMAT.md` | Ground truth row for `web-app/scripts/pin-markers.ts`. Section 3: a pin marker line starts a block. Section 4: a pin marker in running text is removed (FP1); one quoted in inline code or escaped is shown and searchable, so notes never quote one (QA1 check 118). Section 7.1: a pin marker on an opener or in a body is removed (FP1). Section 7.5: pointer to 8.8. **New section 8.8** "Pin markers": grammar, the two placements and scopes, innermost wins, `none`, the own figure rule, one figure, chains, where never, what the page does, `withoutPinMarkers` for the slide and explanation rules, the FP1 to FP8 table, and how check-content prints them. Section 17: "Pin marker" row. Section 18: FP1 to FP8 bullet. |
| `skill/references/EXPLANATION_SPEC.md` | Section 9: **"Keeping a figure beside the text"** between "Placing a figure" and "The figure note" (when to pin, when not, one figure, where to end it, the cover test). Section 12 step 8: the cover test for each marker. |
| `skill/references/WRITER_BRIEF_TEMPLATE.md` | Section 5: the pin bullet (with a `<<...>>` placeholder for passages the orchestrator already knows, and "answer every FP5 to FP8 warning in your report"). Section 11 item 2: each marker with its figure, start and end. `explain-checks.ts` on the template (rule B1): 0 errors. |
| `skill/references/MECHANICAL_CHECKS.md` | Header: "New in v3.4 (section pins)". **New section "Pin markers"** after "Slides and figures": where the rules run, dormancy, FP1 skips the rest, `withoutPinMarkers`, and the table FP1 to FP8 in the file's five columns (Id, Level, Rule, Catches, False-positive risk). "Left to the writer's reading": the cover test bullet. |
| `skill/references/UI_DECISIONS.md` | **New A.5** "Section pins" (13 rules and the known limits), and a section B bullet pointing to it. |
| `skill/references/UI_ACCEPTANCE.md` | A known limits paragraph for 97 to 120; "Project facts" item 4 (the `--qa-facts` line, when to use the fixture, its ids); **the "Section pins" group, checks 97 to 120**, after the Slide colours group and its accepted limits; an "Accepted at the first release" paragraph for the group. |
| `skill/SKILL.md` | Step 3: one line on section pins in brief section 5. Step 8: one line on the section pin facts and the fixture. |
| `skill/template/README.md` | **New section "Section pins"** before "Widget packs" (markers, code, only on a page with markers, the Aa row and its storage, keys, debug aids `__sectionPinsProbe` and `?keys=debug`, `--qa-facts`, the fixture and how to rebuild it, the design record). Commands: `test-pin-markers.ts` with the other three new checks. "Regression checks": a paragraph on the four new test files. |

## 3. Built behaviour the documents follow, where it differs from SPEC 10 and 11

- **Extent of a stretch** (FIX1 1 and 2): to the top of the element after it, and from the figure's top when the stretch's own figure is directly above it. In UI_DECISIONS A.5 rule 3, UI_ACCEPTANCE 99, 104 and 105, and the README test list.
- **Check 104's reading** (FIX1 step 4, QA2): "30px past its end" is 30px past the top of the element after the stretch (`#fx-adj` for the fixture's Far Figure).
- **Check 105** is the FIX1 and QA2 walk: 20px steps with stops, the share formula with the 52px top bar, Lone Marker's Figure 6 as the second case, and the Slides off walk with the 15 to 22px figure shift as a known limit (pass up to about 25px with the reading point inside the group held).
- **First look** at an inline figure counts as seen from 60 percent (IMPL deviation 3): A.5 rule 4.
- **Neighbours touch** (IMPL deviation 2): A.5 rule 3, check 111 (`sp().extents`).
- **Pinning another figure inside a passage brings it to the front** (IMPL deviation 11): A.5 rule 6, check 108.
- **`pin-out` only when the panel stays open**, the leaving pane in front for 120ms in One view (IMPL deviation 9): A.5 rule 10, check 116.
- **The hidden line's place** and Hide's focus (IMPL deviation 10, IMPL tester list 7): A.5 rule 7, check 109.
- **The tab's `aria-label`** `Fig N, for this passage` (FIX1 3): A.5 rule 1, check 117 ("no space before the comma").
- **FP1 in a code fence; inline code and `\{pin:` are text; FP3 counts a heading alone as empty and covers a lone marker followed by another or by the end of the file; FP6 per stretch of a chain; FP5 counts a question's solution** (IMPL deviations 4 to 7): CONTENT_FORMAT 8.8, MECHANICAL_CHECKS.
- **`keys.check.ts` and `plainChar` in `lib/keys.ts`** (FIX1 5): README "Section pins" and "Regression checks".
- **`?keys=debug`** (FIX1 5): README debug aids; UI_ACCEPTANCE check 109 "Plain h" with QA2's result (no keydown at all for plain `h` through the extension).
- **The fixture**: 14 stretches, not 11 (IMPL deviation 13); FP5 and FP7 warnings on purpose; `checks.explain: warn`; `rm -rf` and `mkdir -p` steps (IMPL deviation 15); its ids (`#fy-plain-a`, `#fy-plain-b`, IMPL deviation 14) are left to its own README.
- **Keep and Hide are icon only** (FIX1 6, QA1 and QA2 student notes): recorded in A.5's known limits as the user's call.
- **Extension limits** (QA1, QA2): plain letter keys never reach the page; the evaluator cannot reach the page's globals, `localStorage`, `KeyboardEvent` dispatch, a live `MutationObserver` or `PerformanceObserver`; print preview, reduced motion and long tasks unverifiable. In the UI_ACCEPTANCE limits paragraph, the checks concerned, and A.5.

## 4. Regression build of comparc-a

Method of IMPL section 4: `subjects/comparc-a` copied to `/tmp/secpins-docs/comparc-a` without `ratings/`; its `web-app` replaced by the current template's (`diff -rq --exclude node_modules` of the template and the copy: identical), `node_modules` a link to the template install. No comparc-a file was edited.

| | Result |
| :- | :- |
| `check-content.ts --strict --slides` | exit 0; output **identical** (`diff`, 34 lines) to `/tmp/secpins-work/cc-before.txt`, the run before the feature existed; no FP line; summary has no pin marker part (no marker) |
| Pin markers | no `{pin:` in any of the 10 part files; `pinModel` over them: 1401 items, **0 stretches**, 0 markers, 0 problems, `pinFacts` null |
| `publish.ts --qa-facts` | `qa    section pins: none (checks 97 to 120 run on the section pin fixture, or are not applicable)` |
| `publish.ts --dry-run` | exit 0, every step ok (pin marker tests 49, pin marker rule tests 21, section pin rule tests 71, single key matching tests 15, and the rest as before), `dry run: every check passed`; nothing copied |
| **Built HTML sha256** | **`e23ab28ef6f380ba10bba98e3933f1d89aceb96fd97973ec6b591001fc1b5108`**, 20,910,862 bytes; the same in two builds (the second with `--serve-copy /tmp/secpins-docs/qa`) |
| Markup outside `<script>` and `<style>` | identical to the pre-feature build `/tmp/secpins-work/html-before/index.html` (sha256 `8c7b94c5...2af7e`, the published file) |
| Aa row and Help row | Neither is in the page's markup; both are rendered by the app only when the page has stretches. In the bundle, the "Diagrams beside the text" row is behind `useSecPinsRow()` (`s&&(...)`) and the ⌥H Help row behind `HAS_PIN_STRETCHES` (`DM=Vf?[...]:EM`); with 0 stretches both are off. All five `{pin:` strings in the HTML are minified code, none content. Not looked at in a browser (none allowed). |

The hash differs from IMPL's "after" build (`6a71c402...066ec`) because FIX1 changed the code since; it is not byte identical to the published file and cannot be (the feature's code is in every build).

## 5. Other checks run

- Dash scan (U+2014, U+2013) of the eight touched files, with `grep` and with Python (and a positive control): 0 in each.
- `explain-checks.check.ts` (reads EXPLANATION_SPEC.md): 253 passed, 0 failed. `explain-checks.ts` on WRITER_BRIEF_TEMPLATE.md: 0 errors, 0 warnings.
- `skill/scripts/site.check.ts`: 44 passed. `scripts/slide-dark.check.ts`: 36 passed.
- `skill/scripts/intake.check.ts` still stops at its test M1 on the unreadable OneDrive PDF (`TOC/Lec 4.pdf`), as IMPL section 3 recorded, before its document assertions (M7, L2, W1, R0). Those read SKILL.md, UI_ACCEPTANCE.md and the brief template; the lines they test were not changed, and SKILL.md's new lines hold none of R0's words (`grep`: none).
