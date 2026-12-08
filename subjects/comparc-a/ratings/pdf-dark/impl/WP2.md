# WP2: build metadata, report

Engineer: Opus (WP2). Spec: `ratings/pdf-dark/final/SPEC.md` sections 1.4, 4, 5.6, 6 (WP2).

## Files changed

All paths are under `subjects/comparc-a/web-app/` unless they say otherwise.

| File | Change |
|---|---|
| `scripts/slide-dark.ts` | Replaces the stub. Holds the port of `planSlide`, `trimRect` and `PLAN` (merged.mjs); `features`, `classify` and `paperPanels` (regions.mjs, as `boxStats` and `classifyBox`); and `analyse` and `estimatePaper` (transforms.mjs, without the class map and `fillHoles`, which only feed the class map). Also: `readWebp` (dwebp `-ppm`), `parsePdfImages`, `pdfImageBoxes` (pdftohtml with `stdio: 'ignore'`, a 120 s timer and SIGKILL), the `dark.json` writer (one slide a line), `checkDarkMeta` and `planProblems` (the S10 rules), the contact sheets with a PNG encoder on `node:zlib`, and `buildDarkMeta`. |
| `scripts/slide-dark.check.ts` | New. 36 checks on synthetic slides plus the XML fixture, PPM parsing, the dark.json round trip and the S10 rules. |
| `scripts/fixtures/slide-dark/pages.xml` | New. Three pdftohtml pages: one scaled from 960 to 1280, one with no image, and one with boxes at negative coordinates, over the edge and wholly outside. |
| `scripts/build-slides.ts` | Header: the two flags, a new step 5 (dark.json), and `dwebp` in the tool list. Adds `--dark-meta` (`darkMetaOnly()`: reads index.json and writes only dark.json) and `--dark-previews`. A full build writes dark.json after the budget loop and before index.json, and prints its report after the existing report. A failure in that step is reported, the build still writes index.json, and the exit code is 1. |
| `scripts/check-content.ts` | Rule S10, with its header entry. It runs when index.json lists slides and `slideDark !== false`, and the summary line gains `dark.json ok (...)`. |
| `scripts/publish.ts` | Runs `src/lib/slideDark.check.ts`, `scripts/slide-dark.check.ts`, `src/lib/slideTone.check.ts` and `src/lib/slideDarkUrl.check.ts`, each behind `fs.existsSync`. `--qa-facts` gains the dark line, and `:slidetone` and `:slideorig` join the storage keys line. The header is updated. |
| `scripts/project-env.ts` | Validates `slideDark`: it must be `false` or an object with only `default` and `decks`. `default` must be match, original or dark, and every `decks` id must be a lecture or source id with the value `'keep'`. |
| `projects/types.ts` | `slideDark?: false \| { default?, decks? }` with doc comments. |
| `subjects/comparc-a/web-content/slides/dark.json` | Generated, 12.8 KB. |
| `subjects/comparc-b/web-content/slides/dark.json` | Generated, 10.6 KB (see "comparc-b" below). |
| `scripts/fixtures/intake/web-content/slides/dark.json` | **New file outside WP2's list; integrator, please confirm.** The intake fixture used by `intake-rules.check.ts` builds an index.json (5 slides, totalBytes 20) and had no dark.json, so S10 correctly failed it, and with it `publish.ts --dry-run`. I added the file the fixture needs (stamp `5:20`, no slides kept) and edited no existing file. The template's copy of this fixture will need the same file when it is ported. |

Also written: contact sheets in `subjects/comparc-a/ratings/slides/dark/*.png` (19 sheets, the output of `--dark-previews`).

## Acceptance

1. **`node scripts/slide-dark.check.ts`**: `slide-dark.check: 36 passed, 0 failed` (runs in under 1 s). It covers:
   - a picture box 3 px larger than the picture: one `img` within 1 px;
   - a full page photograph with a white panel holding three lines of text: `img` plus one `cut` within 2 px;
   - a navy bar with white strokes: one `box` on the bar;
   - a lime box with dark text: nothing kept;
   - a dark page: `'keep'`, both with and without PDF information;
   - line art inside an image box: nothing kept;
   - `boxes: null`: an `img` from pixels; with `[]`, the same picture is only reported (`pixelOnly`);
   - the XML fixture: scaling, an empty page, clipping, a box wholly outside dropped.

   Synthetic only, so it runs in the template.
2. **`node web-app/scripts/build-slides.ts --dark-meta` in comparc-a: pass.**
   - The 13 golden plans are equal exactly (0 px). All 339 slides also equal `final/plans.json`, with 0 differences.
   - The report: `9 kept whole (L1-1 L4-1 L7-1 L10-1 L12-1 L13-1 L14-1 L16-1 L18-1), 13 with kept pictures (L1-2 L1-4 L1-8 L1-10 L1-11 L4-2 L7-2 L10-2 L18-18 L18-20 L18-21 L18-31 ...), 4 with dark panels (L1-7 L16-16 L16-17 L16-18), 330 with the common box [928,0,307,73] (313 with nothing else), 0 with nothing kept`. Every count equals SPEC 1.4.
   - The other report lines: `boxes from the PDF for L1 ... L18; from pixels for: none` and `seen by pixels, not a picture in the PDF: L1-42 L13-9 L14-12`, as in SPEC 4.4.
   - The run takes about 25 s without previews and 38 s with them.
   - `git status --short web-content` shows only `?? web-content/slides/dark.json`, and `git diff --stat -- web-content` is empty. The `index.json` sha1 is `63b80af4...` before and after.
   - Stamp `339:10484954`, `v` 1.
3. **No PDF: pass.** A scratch config (`/tmp/wp2-dark/nopdf/notes.config.ts`) points every deck PDF at the missing folder `/tmp/wp2-dark/renamed-away/`, and the content is a /tmp copy. The run finishes in 15 s:
   - `source` is `pixels` for all nine decks;
   - the report prints `warn  dark: no PDF image boxes for L1 L4 ... L18 (PDF missing or pdftohtml failed)`.

   I did not rename the real deck folder (OneDrive). The scratch config is the same test without touching it.
4. **`--dark-meta --dark-previews`: pass.** 19 sheets. I read `L1-1.png` and `L16-1.png`, and 1:1 crops of L1-2, L1-7 and L16-17, with the image tool:
   - every outline sits on its object: the logo banner, the L1-2 photo with its yellow cut on the white title panel, the L1-4 book covers, the L1-8, 10 and 11 charts, the L1-7 green box, and the two table header rows of L16-17;
   - the dark side keeps those as they were, dimmed;
   - the L1-2 title panel is dark with light text and no white rim.

   The previews use WP1's real `getDarkener`, which had landed by then.
5. **`check-content.ts` (S10): pass.** On a /tmp copy via `--content`:
   - with the file in place: `dark.json ok (339 slides keep something); 0 errors`;
   - dark.json removed: `ERROR ... dark.json is missing; run node web-app/scripts/build-slides.ts --dark-meta (S10)`, exit 1;
   - wrong stamp: `... was made from another index.json (stamp 339:1, index.json is 339:10484954)`, exit 1;
   - `notes.json` `dark` with `L99-1`: `... L99-1 is not a slide of index.json (S10)`, exit 1;
   - rectangle `[1300,0,20,20]`: `... must be four integers [x, y, w, h] with w and h over 0 that touch the 1280 x 720 slide (S10)`, exit 1.
6. **`publish.ts --dry-run`: pass in both projects** (exit 0, `dry run: every check passed`).
   - comparc-a build sha256 `d9630ff0...914c5`. All four dark checks ran: transform 312, plans 36, slideTone 34, cache 49.
   - comparc-b ran with its own scripts, which have no S10 yet; build sha256 `b2c5725e...3ac8f`.
   - The first comparc-a run failed only on the intake fixture (see the table above); after the fixture file it passed.

Extra checks:
- **Full build path.** A scratch project with one deck (L10, 14 slides), built into `/tmp/wp2-dark/full`. It renders and encodes, writes dark.json with a stamp equal to the index.json written next (`14:461634`), prints the dark report after the existing report, and writes one preview sheet.
- **pdftohtml.** With a 5 ms limit it returns `null` in 8 ms (killed). Normally L18 takes 1.5 s and lists 62 pages. A missing PDF returns `null`.
- **Temporary folders.** No `/tmp/*-dark-*` folders are left over.
- **`git status --short skill`.** 22 lines before and after; nothing touched.

## comparc-b

comparc-a's `project-env.ts` supports `NOTES_PROJECT_FILE`, so I ran comparc-a's `build-slides.ts --dark-meta` with comparc-b's config. I edited no comparc-b script.

- **Found:** comparc-b's `notes.config.ts` names L42's deck as `.../lectures/Lec Instruction Level Parallelism-II.pdf`. That file does not exist. The file on disk is `Lec-41-43 Instruction Level Parallelism-II.pdf`, the same deck (27 pages, page 3 text "Speculation for greater ILP" matches index.json).
- With the stale path, L42 fell back to pixels: `source` `pixels`, the logo not kept on its slides, and 18 slides with nothing kept.
- So I generated the committed file through a scratch config (`/tmp/wp2-dark/b/notes.config.ts`) that maps only L42 to the real file. Its previews went to /tmp, so nothing else in comparc-b was written. Result: `source` is `pdf` for all five decks, and the report reads `276 slides: 5 kept whole, 1 with kept pictures (L30-57), 10 with dark panels (L25-25 L30-68 L42-11..18), 271 with the common box, 0 with nothing kept`.
- `git status` in comparc-b shows only `?? web-content/slides/dark.json`, and the index.json sha1 is unchanged (`c3f0d6da...`).
- **Needed (user or integrator):** fix the L42 `pdf` path in `subjects/comparc-b/notes.config.ts` to `.../lectures/Lec-41-43 Instruction Level Parallelism-II.pdf`. Until then, a `--dark-meta` run in comparc-b falls back to pixels for L42 and warns. A full `build-slides.ts` there would already fail with "missing" today.

## Notes and deviations

- **Speed.** `paperPanels` ran its morphology over the whole slide (about 210 ms a slide, for a logo mask). It now runs on a window around the seeds with a margin of `2 * (close + open) + 2`. Outside that window nothing can be set, and the slide edge keeps its pad, so the result is exact (all 339 plans unchanged). A slide now takes 50 to 100 ms, and 300 ms for a full page photo.
- **No parallel pool.** The plan step is synchronous pixel code, so SPEC 4.4's "slides in parallel through the existing pool" would not run anything in parallel. Plans run one slide at a time. The pdftohtml calls run in parallel, one per deck.
- **pdftohtml failure.** `pdfImageBoxes` returns `null` when the call fails or times out, and also when the XML has no pages. The deck is then `pixels`.
- **Step 7 (no PDF).** The `photo` regions of `analyse` are kept directly as `img` (trimmed), without the box statistics test, as SPEC 1.4 step 7 says.
- **Report wording.** The common box line reads `330 with the common box [928,0,307,73] (313 with nothing else)`. A box counts as common only when half the slides or more keep it alone, so pixel only decks show no false "common box".
- **dark.json size.** 12.8 KB against the spec's 11.6 KB (`plans.json`, a different whitespace). The content is identical.
- **`buildDarkMeta(opts)`.** Takes the spec's `{ previews }` plus three optional fields: `index` (the full build's in-memory index), `pdfOf` (honours `--pdf-dir`) and `log` (to print after the main report). It loads the project through `project-env.ts` inside the function, so `slide-dark.ts` imports no project at load time and its check runs anywhere.
- **`slideDark.decks`.** Every slide of a listed deck is `"keep"` with no decode, and its pdftohtml call is skipped (`source` `pixels` for that deck; the report names the decks kept by config).
- **`--qa-facts`.** `boxslide` is the slide with the most dark panels (L16-17), not the first one (L1-7, a green callout), because check 84 describes table headers. There is no build data for "a slide with coloured fills", so the line says to pick one from the sheets.
- **`slideDarkUrl.check.ts`.** publish.ts also runs it when present (SPEC 9 lists it among the regression checks; the WP2 text names three).

## Not verified

- Anything in a browser (out of scope).
- A real full build of comparc-a: it would re-encode every WebP. The full build path was run on a one deck scratch project instead.
- A type check: the project has no `tsc`. Every changed file ran under node's type stripping, and the vite build passed.
- The preview sheets of the other seven comparc-a decks; I read only L1 and L16, plus L42 of comparc-b.

## Changes needed in other packages' files

- **Integrator, template port:** add `web-content/slides/dark.json` (stamp `5:20`) to the template's `scripts/fixtures/intake/`, or the template's dry run fails S10 the same way. The template's regression fixture also needs `--dark-meta` before S10 passes (SPEC 9 already says so).
- **User or integrator:** the comparc-b L42 path (above).
- None for WP1, WP3 or WP4.
