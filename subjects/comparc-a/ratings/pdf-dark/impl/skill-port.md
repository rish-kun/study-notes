# Dark slides: port to the skill template

Engineer: Opus. Source: commit c934875 (comparc-a `web-app`), SPEC.md sections 4 and 9, the impl notes (HELIUM-FIX, PERF-FIX, M2-PORT, FILMSTRIP-FIX, FILLTEXT-FIX) and qa/QA4.md. Nothing was committed, stashed, reset or reverted; nothing was installed; no browser was used; no subagent was started.

## 1. Files touched

"had user edits": the file already had uncommitted user changes before this port. They were edited in place, and `git diff` was compared before and after. Every line the user added is still there, and every non-blank line the user removed is still removed. Where a user line now carries an addition of mine, this is noted. "clean": no user edits, so the file can be committed on its own.

### Template web-app, modified

| File | Status | What |
|---|---|---|
| `skill/template/web-app/index.html` | clean | c934875 as is (template had no drift): first paint `data-slides`, `%NOTES_SLIDE_TONE%` |
| `skill/template/web-app/vite.config.js` | clean | as is: `%NOTES_SLIDE_TONE%` from `projectTone` |
| `skill/template/web-app/projects/types.ts` | clean | the c934875 hunk (`slideDark`), applied over the template's generic examples |
| `skill/template/web-app/scripts/build-slides.ts` | clean | as is: step 5 dark.json, `--dark-meta`, `--dark-previews`, dwebp |
| `skill/template/web-app/scripts/project-env.ts` | clean | the `slideDark` validation inserted by hand before the template's own `checkCourse(config, file)` (comparc-a lacks that call, so the hunk did not apply as is) |
| `skill/template/web-app/scripts/check-content.ts` | **had user edits** | the c934875 hunks (S10 header, import, S10 block, summary); applied cleanly beside the user's P5 and "read" changes |
| `skill/template/web-app/scripts/publish.ts` | **had user edits** | applied by hand, since the user removed promote.ts and rewrote the qa facts: header (`--qa-facts` dark facts, step 1 check list), the three slide keys added to the user's key line, "(with Slide colours and its one time line)" added to the user's course line, the dark slides `--qa-facts` block, and the five dark check steps in their own block after the user's self-check loop. The comparc-a `courseIdOf` import is not needed (the user's course line computes the id). |
| `skill/template/web-app/src/components/Chrome.tsx`, `Help.tsx`, `LinkLayer.tsx`, `SlidePeek.tsx`, `SlideRail.tsx`, `SlideWindow.tsx` | clean | c934875 as is (no drift) |
| `skill/template/web-app/src/lib/content.ts`, `coursePrefs.ts`, `shortcuts.ts`, `slideLink.ts` | clean | as is |
| `skill/template/web-app/src/lib/courseCore.check.ts` | clean | the c934875 hunk (slides section), applied over the template's `signals` examples |
| `skill/template/web-app/src/styles.css`, `src/styles/slide-window.css`, `src/styles/slides.css` | clean | as is |

### Template web-app, new (all clean)

| File | Note |
|---|---|
| `scripts/slide-dark.ts` | the header comment no longer points at `final/golden.json "plans"`; it names the design record (README, Dark slides) |
| `scripts/slide-dark.check.ts` | header: a real course's plans are checked on the `--dark-previews` sheets, not against comparc's golden plans |
| `scripts/fixtures/slide-dark/golden.json` | the `plans` key (comparc-a's real slide plans) removed; no check reads it. Everything else is byte for byte the same (JSON round trip, 1 space indent) |
| `scripts/fixtures/slide-dark/pages.xml` | as is (synthetic) |
| `scripts/fixtures/intake/web-content/slides/dark.json` | as is: the template's intake fixture is identical to comparc-a's, so the stamp `5:20` matches |
| `src/components/SlideThumb.tsx`, `SlideTone.tsx` | as is |
| `src/lib/slideDark.ts`, `slideDarkCache.ts`, `slideDarkQueue.ts`, `slidePixels.ts`, `slideTone.ts`, `slideToneCore.ts`, `slideTone.check.ts`, `slideDarkUrl.check.ts`, `slidePixels.check.ts` | as is |
| `src/lib/slideDarkUrl.ts` | one comment example: `thumb:L18-20|dark` became `thumb:L7-12|dark` (the template's usual example key) |
| `src/lib/slideDark.check.ts` | one comment: "(L1-6)" became "(as on a real slide)" |

The comment edits are stripped by the build: comparc-a still builds byte identical (section 2). Generic check: no deck ids, slide keys or storage prefix of comparc remain, except synthetic keys such as `L1-1` in the self-checks. The comments still cite `ratings/pdf-dark/...` (SPEC.md and the impl notes). They are a design trail, not configuration, and the template README now says where that record lives (`subjects/comparc-a/ratings/pdf-dark/`).

### Docs

| File | Status | What |
|---|---|---|
| `skill/template/README.md` | **had user edits** | a "Dark slides (`slideDark`)" subsection under Project config; a "Dark slides" section (dark.json generated, `--dark-meta`, `--dark-previews`, notes.json `dark`, storage keys, debug aids, where the design record is); `--dark-meta` and `--dark-previews` in Commands, `dwebp` in the tool list, the dark checks line; the five dark checks and the intake fixture's dark.json under Regression checks; how the OS fixture gets its dark.json. Additions were made to two of the user's lines: the `--qa-facts` command comment ("dark slide facts") and the self-checks sentence. |
| `skill/SKILL.md` | **had user edits** | Constraints: poppler and libwebp (`dwebp` ships with `cwebp`), nothing new to install. Step 2: `--build-slides` writes dark.json; an older project uses `--dark-meta`; S10. Step 3: `--dark-meta --dark-previews`, read the sheets and the "seen by pixels" line, overrides in notes.json `dark`, note the fill and colour slides. Step 8: the dark `--qa-facts` facts in the tester's brief. The browser QA rule paragraph is untouched (intake.check compares it). |
| `skill/references/UI_ACCEPTANCE.md` | **had user edits** | the "Slide colours" group, checks 79 to 96, written to match what QA4 ran: the BMP byte `px` helper in place of the canvas one, `__slideDarkProbe()` before 79, `__slideDarkStats()` in 87 and 93, check 85 with the accepted fade note, check 95 deleting `ImageDecoder` before boot as well as zeroing `getImageData`, check 87 with an Original control sweep, generic placeholders (`<plain>`, `<keepslide>`, `<imgslide>`, `<boxslide>`, `<colourslide>`, `<fillslide>`) in place of comparc slide keys, and a closing line on the limits accepted at the first release. The user's Known limits line and Project facts item were extended: the limits now also cover 86, 96, 92 (CPU throttling), 89 (plain ⇧T), 87 (pointer hover) and 91, and Project facts now includes the dark slides line. |
| `skill/references/UI_DECISIONS.md` | clean | A.4 "Slide colours": the row, the default (Match theme) and why, Night with no button, the Original toggle and ⇧T, print always the original, one look (a dark image is never CSS filtered), build time metadata, and ImageDecoder because Chromium browsers with fingerprint protection add noise to canvas readback. Also the known limits the user accepted. |
| `skill/references/MECHANICAL_CHECKS.md` | **had user edits** | a "New in v3.3 (dark slides)" line and a row "dark slides S10" in "Course plan and source pages" |
| `skill/references/CONTENT_FORMAT.md` | **had user edits** | the Files table (notes.json `dark`, a dark.json row), 8.4 renamed "Rules S1 to S10" with an S10 row, and in 8.6 a `dark` example and a bullet |

### Outside the repo

| File | What |
|---|---|
| `.../Year 3/OS/os-notes-all/web-content/slides/dark.json` (new, 2.0 KB, OneDrive) | made for the OS regression fixture from the PDFs, not from the pixel fallback (section 3). Not in any git repo. |

Scratch only: `/tmp/skillport/` (the comparc-a and comparc-b build copies, the scaffold, the throwaway OS config, the diff snapshots).

## 2. Checks and the byte identical build

All node checks that publish.ts runs, from `skill/template/web-app` (node v26.14.0), passed with exit 0:

| Check | Result |
|---|---|
| scripts/test-slide-markers.ts | 66 passed, 0 failed |
| scripts/explain-checks.check.ts | 253 passed, 0 failed |
| scripts/slide-text.check.ts | 47 passed, 0 failed |
| scripts/intake-rules.check.ts | 45 passed, 0 failed (S10 sees the fixture's dark.json) |
| src/lib/jumpSettle.check.ts | 48 passed |
| src/lib/panel.check.ts | 333 passed |
| src/lib/pinFit.check.ts | 54 passed |
| src/lib/courseCore.check.ts | 23 passed |
| src/lib/searchNorm.check.ts | 106 passed |
| src/lib/recapEcho.check.ts | 14 passed |
| src/lib/widgetMemoryCore.check.ts | 15 passed |
| src/lib/slideDark.check.ts | 808 passed, 0 failed |
| scripts/slide-dark.check.ts | 36 passed, 0 failed |
| src/lib/slideTone.check.ts | 34 passed, 0 failed |
| src/lib/slideDarkUrl.check.ts | 153 passed, 0 failed |
| src/lib/slidePixels.check.ts | 77 passed, 0 failed (89 inside a project with slides) |

**Byte identical build.** This uses the same standard as 1624a43 and 5db9117: the template's app in place of the project's own. comparc-a was copied to `/tmp/skillport/comparc-a`, without `ratings/` and with an empty one in its place. Its `web-app` was replaced by the template's `web-app` (every file but node_modules), and `node_modules` was linked to the template install. Then `node web-app/scripts/publish.ts --dry-run` ran in the copy. Nothing in the repo's comparc-a was written.

```
build /tmp/comparcanotes-build-publish-v877xt/index.html sha256 8c7b94c52e0145c5e2ee72e3be235d518d90d04391e7532e61eaaff6e7d2af7e 20892485 bytes
dry run: every check passed
```

This equals the published page: `shasum -a 256 docs/comparc-a/index.html` gives 8c7b94c52e0145c5e2ee72e3be235d518d90d04391e7532e61eaaff6e7d2af7e. check-content in the copy: `dark.json ok (339 slides keep something)`, 0 errors. The same method for comparc-b gives `bf2bd4061125f4bb5c779b069af3cf635b78c2adf440fa024f0b67f34f049775`, equal to `docs/comparc-b/index.html`, with every check passed. `publish.ts --qa-facts` in the comparc-a copy prints the three slide keys and the dark line: `keepslide L1-1, imgslide L1-2 (a kept picture and a cut), boxslide L16-17`. These are the same slides SPEC section 8 names.

**Scaffold regression** (template README, "Regression checks"). `new-project.ts --subject Test --out /tmp/skillport/scaffold --lecture "L1|Intro|<OS L1.pdf>" --build-slides` wrote dark.json during the full build (`dark: 21 slides ... dark.json: 0.1 KB`). `publish.ts --dry-run` exited 1 with `dry run: no content yet.` and listed only S3 and CP0. S10 does not fire on a new scaffold (`dark.json ok (0 slides keep something)`), so SPEC 9's new-project.ts item needs no change.

**Skill scripts:** `skill/scripts/intake.check.ts` 81 passed, 0 failed; `skill/scripts/site.check.ts` 44 passed, 0 failed. These were run before the doc edits; for the run after them, see section 5.

## 3. The OS fixture

The fixture (`OS/notes-kit/fixtures/os-all.config.ts`) sets `readOnlyContent: true`, and the OS app is an older copy without `slide-dark.ts`. Its decks are present in `OS/lecture`, so dark.json was made **from the PDFs**, not from the pixel fallback. A throwaway config (`/tmp/skillport/os-dark.config.ts`) spreads the fixture and sets `readOnlyContent: false`, absolute `paths`, no widget packs and no self-checks. Then, from the template:

```
NOTES_PROJECT_FILE=/tmp/skillport/os-dark.config.ts node scripts/build-slides.ts --dark-meta
  dark: 418 slides: 0 kept whole, 49 with kept pictures (L3-1 L3-2 L3-4 ...), 0 with dark panels, 369 with nothing kept
  dark: boxes from the PDF for L3 L4 L5 L6 L7 L8 L9; from pixels for: none
  dark: seen by pixels, not a picture in the PDF (darkened; look at them): none
  dark.json: 1.9 KB (26.5 s)
```

Then the README's own command, `NOTES_PROJECT_FILE=".../OS/notes-kit/fixtures/os-all.config.ts" node scripts/publish.ts --dry-run`, ran every step ok, including the five dark checks and check-content, and ended with `dry run: every check passed` (build sha256 9158ee44c06aaae220db75cabbd24de3a0710736e7ca9937f6200bcd1c536173, 19.57 MB). The OS dark.json is not reviewed by eye, and nobody has looked at the 49 kept picture slides. That only matters if the OS page is republished with dark slides.

## 4. Not ported, and why

- `scripts/slide-pixels.bench.ts`: a one-off measurement for the Helium fix (HELIUM-FIX.md section 2). publish.ts does not run it, and it is not a check. It stays in comparc-a.
- The comparc-a publish.ts `import { verifyAccepted } from './promote.ts'` and its lines: the user removed promote.ts from the template (uncommitted). Only the dark slide hunks were carried over.
- The `plans` of `fixtures/slide-dark/golden.json`: comparc-a's own slide plans, which no check reads.
- SPEC 9's "commit the fixture's dark.json": the OS fixture is outside the repo, in OneDrive, so there is nothing to commit. It is written in place.
- The `ratings/pdf-dark/...` citations in code comments are kept, with a pointer in the README (section 1).

## 5. Skill checks after the doc edits

See the line appended below. intake.check also compares the browser QA rule in SKILL.md, UI_ACCEPTANCE.md and AGENTS.md, and that paragraph was not edited.

After the doc edits: `skill/scripts/intake.check.ts` 81 passed, 0 failed (exit 0); `skill/scripts/site.check.ts` 44 passed, 0 failed (exit 0).
