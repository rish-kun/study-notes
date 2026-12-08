# Dark slides: the M2 port

Engineer: Opus. Inputs:
- `final/SPEC.md`;
- `qa/QA2.md` (check 83);
- `refine/PROPOSAL.md`, with `refine/m2.mjs`, `golden.json` and `contrast.txt`;
- `impl/PERF-FIX.md` (section 5);
- `impl/HELIUM-FIX.md`.

Paths are under `web-app/` unless they say otherwise.

Ground rules kept:
- nothing committed or installed, and no browser used;
- `skill/` untouched (`git status --short skill` gives 22 lines, as before);
- no em or en dashes in any file I wrote (scan: 0).

## 1. Summary

- **The shipped pass is now M2.** `getDarkener(palette)` returns it. It is byte for byte the reference `refine/m2.mjs` on every slide of both parts, in both palettes, at full size, as a thumbnail, in place, and when run in steps.
- **M is still reachable** as `getDarkenerM` / `createDarkenerM`. The page uses it when the pixels come from a noisy canvas (`canvas-noisy`).
- **PERF-FIX's two requests are done:**
  - The rim set-up is split: `prepareRim(palette, count, tables?)` now covers all four tables (M's and M2's three). A slice of 200 entries takes 4 to 6 ms.
  - `keepMask` takes a reusable buffer.
- **M2's buffers are all reused across slides**, including its block tables.
- **The pass runs in steps.** A one-call M2 pass reaches 64 ms on a textured scan, so the pipeline now cuts it: the region map one step at a time, then rows in bands of 90, yielding every 8 ms. The longest task of a pass is then 14 ms warm (18 ms on the first slide of a palette).
- **A V8 problem found and fixed on the way.** As one large function, the region map was compiled and thrown away by V8 over and over (12,692 "exit from OSR'd inner loop" deopts in one run over the deck). On one slide per palette, that left its step 9 in the interpreter for 350 to 425 ms. Splitting the map into one function per step removed those spikes; the deopt count fell to 2,237.

## 2. Files changed

These are identical in comparc-a and comparc-b. After the copy, both `diff -r comparc-a/web-app/src comparc-b/web-app/src` and the same diff of `scripts` are empty.

| File | Change |
|---|---|
| `src/lib/slideDark.ts` | **M2 added:**<br>• `M2` (constants), `M2_VERSION` (2), `M2Params`;<br>• `buildRimWith` (any luminance rule), `buildRims` (the three new rims);<br>• `mapScale`, `regionMap` (the map, now `mapBegin` plus seven step functions), `M2Map`;<br>• `classColours`;<br>• `prepareRim(palette, count, tables = 4)`, `rimTablesOf` (for the checks).<br>`buildRim` is now `buildRimWith` with M's rule, and the numbers are the same.<br>**The passes:**<br>• `getDarkener` / `createDarkener` give M2.<br>• `getDarkenerM` / `createDarkenerM` give M, unchanged.<br>• Both return a `SteppedDarkener`: still a `Darkener` (the same call), plus `start(src, dst, w, h, plan)`, which returns a `PassRun` with `step(rows): boolean`.<br>• A stale run (one whose kept buffers a newer `start()` took) throws, rather than writing a wrong slide.<br>**Buffers:**<br>• `keepMask(..., into?)` reuses `into` when its length is `w * h`; its per-box buffer is kept too.<br>• Each pass keeps its masks and kept-row buffers per size (three at most).<br>• The map keeps its pixel, cell and block buffers per size (three sizes).<br>**Unchanged:** every export and signature that other files use: `Darkener`, `DARK_VERSION`, `makeFold`, `FOLD`, `PALETTES`, `paramsFor`, `encodeBmp`, the plan functions, and the rest. `DARK_VERSION` stays 1, because `dark.json` does not change and no cache of converted slides is keyed on it (the URL caches live only in memory). The header comment describes M2. |
| `src/lib/slideDark.check.ts` | 760 cases, up from 312. See section 3. |
| `scripts/fixtures/slide-dark/golden.json` | M's values are kept. `synthetic.sha256` now holds M2's hashes, and M's old ones move to `synthetic.sha256M`. A new `m2` block holds `refine/golden.json`'s version, constants, mapScale, colours, rims and structured slides. 32 KB, up from 6 KB. |
| `src/lib/slideDarkUrl.ts` | **Noisy path:** `kindOf(source)` picks M when the source is `canvas-noisy` and M2 otherwise. M needs only its one rim table.<br>**Set-up in slices (`setUp`):** `prepareRim(palette, 200, tables)`, with a `yieldTask()` between slices and an `alive()` check. It runs in `make()` when the pass is not ready, and in `prepare()`'s idle callback as soon as a slide shows dark.<br>**The pass in steps:** `start()`, then `step(PASS_ROWS = 90)` until 8 ms (`PASS_SLICE`) have passed, then a yield and an `alive()` check.<br>**Stats:** `timing.last` gains `passTasks`, `passMax` (the longest `step()` call) and `kind`. `timing.setup` is now the main-thread time summed over the slices.<br>The header comment is updated. |
| `src/lib/slidePixels.ts` | Comment only: noisy canvas pixels go through M's pass, not M2's. |
| `ratings/pdf-dark/impl/perf/m2.bench.ts` (new; not run by publish) | The timings of section 4. It reads `PASS_ROWS`, `PASS_SLICE` and `RIM_SLICE` from `slideDarkUrl.ts`. |
| `ratings/pdf-dark/impl/perf/m2-exact.ts` (new; not run by publish) | The real-slide byte comparison against `refine/m2.mjs` (section 3.3). |

## 3. Checks

### 3.1 Commands

| Command | comparc-a | comparc-b |
|---|---|---|
| `node src/lib/slideDark.check.ts` | **760 passed, 0 failed** | the same |
| `node src/lib/slidePixels.check.ts` | 89 passed, 0 failed | the same |
| `node src/lib/slideDarkUrl.check.ts` | 107 passed, 0 failed | the same |
| `node scripts/slide-dark.check.ts` | 36 passed, 0 failed | the same |
| `node scripts/publish.ts --dry-run --allow-unjudged` | exit 0, "dry run: every check passed"; built file **19.92 MB** of 22.0 (was 19.91) | exit 0, "dry run: every check passed"; built file **16.62 MB** of 17.0 (was 16.60; 0.38 MB of headroom left) |

### 3.2 What `slideDark.check.ts` covers now

**M's existing items**, against `makeFold` and `getDarkenerM`:
- 1: colours;
- 2: rim and warp;
- 3: synthetic hashes, now under `sha256M`, with a fresh memo too;
- 4: greys;
- 5: hue;
- 6: M's contrast tables;
- 7: edges;
- 8: noise toe;
- 9: keep mask;
- 10: the pass;
- 11: BMP;
- 12: plans;
- 13: speed.

They all still apply and all pass. M is still the band class, the noisy-path pass, and the grey path of every class.

**New for M2:**
- **1b:** the 40 golden colours × 6 values per palette (stroke, band, ground, polarity, figure, figureOnBright), exact. The band class is `makeFold`, colour for colour.
- **2b:**
  - 39 rim anchors per palette (exact to 0.01).
  - `prepareRim` in slices of 1, 7 and 256 gives tables identical to `buildRim` and `buildRims`, run on fresh copies of the module. The call count is `ceil(6124 / slice)`, and a finished set-up stays done.
  - M alone takes 8 calls of 200 and builds one table.
  - A `getDarkener` in the middle of a set-up does not build a table twice.
- **3:** M2 synthetic hashes, both palettes, keep plan included, also with a fresh memo.
- **3b:**
  - `M2_VERSION`, the constants, and `mapScale` at 1280, 640 and 384.
  - The structured slide at 1280 (2×2 cells) and 640 (one-pixel cells): source hash, output hash per palette (shared memo, fresh memo, in place), 27 colour probes, class counts and probe classes.
  - A slide of hairlines gives no map.
- **4b:** greys are M's grey in the stroke and band classes; white gives B and black gives F in every class.
- **5b:** every M2 rim keeps the warped source hue within 1.5 degrees.
- **6b:** M2's contrast tables from `refine/contrast.txt`, both palettes:
  - 16 inks as strokes: the colour exact, the ratio within 0.05. Every coloured stroke is 5.5 or more.
  - 16 fills: the ground colour exact and its ratio against the paper within 0.05. Seven texts on each fill (black, dark red, red, blue, navy, green, white) within 0.1. Black on every deep saturated fill is 5.45 or more.
- **7b:** stroke ramps to white are monotone.
- **8b:** the noise toe in the stroke fold (worst move 8, at the limit of 8).
- **9:** `keepMask` with `into` (the same buffer, cleared for the next slide, a new mask when the length differs) and the reused box buffer.
- **10b:** the M2 pass:
  - `getDarkener` is one per palette;
  - `'keep'` is the dim table; kept pixels are dimmed; neutral pixels are the fold; alpha is 255;
  - in place gives the same bytes; wrong lengths throw;
  - the shared memos equal fresh ones on 200,000 random colours, both passes;
  - steps of 1, 7 and 90 rows give the golden hash, in place too;
  - an older run throws (M2 and M); two sizes interleaved are both right.
- **13:** speed guard for M (under 60 ms) and M2 (under 150 ms) on the 600-colour random slide, a worst case: every cell is ink.

### 3.3 Real slides, against `refine/m2.mjs` (node, decoded with dwebp)

`node ../comparc-a/ratings/pdf-dark/impl/perf/m2-exact.ts web-app` (with `ROWS=90` for steps). Each slide: Dark and Night × full size and the 384 px thumbnail (with `scalePlan`'s plan), plus Dark full in place.

| Run | Result |
|---|---|
| comparc-a, 339 slides, one call | **1695 outputs compared, 0 differ** |
| comparc-a, 339 slides, steps of 90 rows | **1695 compared, 0 differ** |
| comparc-b, 276 slides, one call | **1380 compared, 0 differ** |
| comparc-b, 276 slides, steps of 90 rows | **1380 compared, 0 differ** |

Also exact, from `/tmp/m2port/vsgolden.ts`:
- the 80 colour goldens of `refine/golden.json`;
- the 78 rim anchors;
- the 4 synthetic hashes;
- the constants and the three `mapScale` rows.

(166 values, 0 differ.)

### 3.4 Visual sanity check

I made node renders of the shipped `getDarkener('dark')`, original beside dark at 350 px wide, in `/tmp/m2port/vis/` (L12-8, L14-12, L7-9, L18-38, L1-6). I looked at each with the image tool beside the M2 column of `refine/sheets/panel-0.png`, `panel-1.png` and `panel-2.png`. They match:
- L12-8: the green italics are bright green;
- L14-12: IF is bronze, the blue and green cells are deep with light text, and MEM is a deep rust;
- L7-9: the box is deep olive;
- L18-38: the bands keep M's colours and the hairlines are brighter;
- L1-6: both boxes are deep green.

The byte comparison above already guarantees that the renders match.

## 4. Speed (node 26.14, this Mac)

**Caveat:** the machine was loaded the whole time (load average 3.4 to 7 on 10 cores; another node process at about 110 % CPU, and `mediaanalysisd`). On this run M's pass measures 5.5 ms median, against 3.6 ms in PERF-FIX. So read every number here as roughly 1.3 to 1.5 times what an idle machine gives.

`node ../comparc-a/ratings/pdf-dark/impl/perf/m2.bench.ts web-app` (and `--cold`). Every slide is run in deck order, with one shared pass per palette.

### 4.1 Per slide (ms; median / p95 / max (slide))

| | comparc-a Dark | comparc-a Night | comparc-b Dark | comparc-b Night |
|---|---|---|---|---|
| **M2 pass, full, one call** | 14.4 / 31.0 / 64.2 (L7-25) | 13.8 / 21.0 / 45.5 (L7-12) | 14.3 / 30.2 / 45.6 (L21-7) | 13.8 / 22.5 / 33.5 (L25-20) |
| M2 pass, thumb, one call | 2.8 / 5.5 / 10.0 | 2.8 / 5.2 / 10.0 | 2.9 / 5.6 / 9.0 | 2.8 / 5.6 / 7.8 |
| M pass, full, one call (noisy path) | 5.5 / 9.8 / 14.5 | 5.4 / 9.5 / 12.6 | 5.7 / 9.7 / 12.1 | 5.7 / 9.6 / 13.1 |
| M pass, thumb | 0.5 / 1.0 / 1.7 | 0.6 / 1.0 / 2.0 | 0.6 / 1.0 / 2.6 | 0.6 / 1.0 / 1.2 |
| **M2 longest single `step()` call, full** | 1.6 / 3.4 / **9.7** (L7-12) | 1.6 / 3.3 / 9.5 | 1.7 / 3.5 / 8.3 | 1.6 / 3.5 / 4.2 |
| **M2 longest task as `make()` cuts it, full** | 8.6 / 9.2 / **13.9** (L1-12) | 8.6 / 9.2 / 13.8 | 8.6 / 9.2 / 13.7 | 8.5 / 9.2 / 9.5 |
| M2 tasks per full slide | 2 / 3 / 5 | 2 / 3 / 5 | 2 / 3 / 4 | 2 / 3 / 3 |
| M2 longest task, thumb | 2.6 / 5.1 / 8.4 | 2.6 / 4.9 / 8.4 | 2.7 / 5.4 / 8.5 | 2.7 / 5.2 / 8.8 |

An earlier run, with the steps instrumented, broke the region map down by step (full, Dark, comparc-a, max):
- cells: 15.9 ms when done in one go; in the pipeline they run in bands of 90 rows;
- bands (depth, band weight, opening): 9.2 ms;
- holes: 2.9 ms;
- solid: 2.4 ms;
- grounds: 10.0 ms;
- classes: 14.1 ms;
- fringe: 0.9 ms.

### 4.2 Set-up of a palette, fresh process

| | Dark | Night |
|---|---|---|
| Rim tables (4) in slices of 200 | 31 slices, 130 ms in all, **longest slice 5.3 ms** | 31 slices, 131 ms, **longest 6.1 ms** |
| `getDarkener` after the slices | 0.4 ms | 0.5 ms |
| First slide (L12-8, cold memos), cut as `make()` | 48 ms in 6 tasks, longest task 9.7 ms | 52 ms in 5 tasks, longest task 18.0 ms |

### 4.3 The longest single synchronous step

In node, with the page's cuts:
- a pass task: 18.0 ms (the first slide of a palette, cold memos), 13.9 ms warm;
- a single `step()` call: 9.7 ms (the remainder of a task is the 8 ms slice);
- a rim slice: 6.1 ms.

PERF-FIX's other steps are unchanged: convert at most 6 ms, BMP at most 3 ms.

Without the cuts, a full M2 pass reaches 64 ms (L7-25, a textured scan). That is why the pass is split.

### 4.4 Memory

Measured with `pipeline.bench.ts --churn` (678 jobs, comparc-a): typed-array garbage is **42 KB a job**, against 512 KB after PERF-FIX. That remaining 512 KB had been `keepMask`'s mask, which is now kept.

Kept for the life of the page:
- the map's buffers: about 7 MB for 1280 × 720 and 1 MB for a thumbnail, plus about 3 MB of block tables once a slide has a fill;
- four 0.5 MB memos per palette;
- four rim tables of 37 KB per palette.

## 5. Serve copies (rebuilt as INTEGRATE.md section 4 describes)

Built with `node scripts/publish.ts --dry-run --allow-unjudged --serve-copy /tmp/comparc-a-darkqa` (and `/tmp/comparc-b-darkqa` in comparc-b), then copied into `/tmp/comparc-darkqa-both/`. The `comparc-a/index.html` and `comparc-b/index.html` symlinks there point at the new files.

| Part | File | sha256 | Bytes |
|---|---|---|---|
| comparc-a (L1 to L20) | `/tmp/comparc-darkqa-both/CompArch_Notes_L1_L20.html` | `de0fd34978e3ca191ab6646bd97923cdcedbde700d2a697915264b159118b917` | 20,890,121 |
| comparc-b (L21 to L43) | `/tmp/comparc-darkqa-both/CompArch_Notes_L21_L43.html` | `745b2fe00324918f0700a504a80e784434248a36078385d7c5c8d18137d42e1e` | 17,422,529 |

Both include PERF-FIX and this port. QA2 tested `fc332e5c` / `42658674`, which had neither.

## 6. What the browser agent should re-check (Helium)

Serve as in INTEGRATE.md section 4, and check the hashes above first.

1. **Check 83, with M2.** Use L12-8, L14-12, L7-9, L18-38, L1-31 and L1-6 at panel size (350 px) and in the large view, in Dark and in Night.
   - Expect the green italics of L12-8 and L7-9 to read in the panel.
   - Expect L14-12's IF row to be bronze (not gold: PROPOSAL 7.1), and the dark text on the blue, green and orange rows to be clearly legible.
   - Compare each with `refine/sheets/panel-*.png`, which these renders match byte for byte. Report anything that looks heavy on a real display, such as the deep fills (PROPOSAL 7.13).
2. **The pixel source.** `__slideDarkStats().source` should be `decoder`, and `timing.last.kind` should be `'m2'`.
   - If a build is ever on `canvas-noisy`, `kind` must be `'m'`.
   - To check that path, block ImageDecoder before boot so the canvas canary picks `canvas-noisy`. Expect `kind: 'm'`, as in QA2's check 95 setup.
3. **Check 92 (PERF-FIX section 6, items 1 to 3).** Here `timing.setup.dark` is the time summed over 31 slices: about 130 ms in node, but no single task over about 6 ms.
   - Expect `timing.last.passTasks` of 2 to 5 for a full slide, `passMax` under about 10 ms, and no long task over 50 ms overlapping a `darkUrl` call.
   - Cold variant: the first slide's job runs the slices itself, so expect a total of about decode + 130 ms + 50 ms at 1×, with every task short.
   - Record the longest task with a `longtask` observer. At 4× CPU, a task should stay under about 50 ms (8 ms slice + a step of up to 10 ms × 4), but this is not measured.
4. **Check 93.** Expect about the same heap as after PERF-FIX, plus about 11 MB kept for the map and memos. The garbage per job is lower.
5. **A regression pass.** Check:
   - Night (its own rims, set up at idle);
   - kept slides L1-1, L1-2, L16-17 (unchanged by M2: kept pixels are dimmed as before);
   - thumbnails in the filmstrip and the scrubber;
   - the slides window;
   - fast stepping (a job stopped mid-pass must not leave a broken image: the next start begins afresh);
   - no console errors, in particular no "another run took the buffers".

## 7. What I could not verify

- **The browser:** Helium's main-thread times, whether `scheduler.yield` is there, and how the deep fills look on a real display.
- **V8 in Helium** may treat the step functions differently from node. The split removed node's deopt spikes, but only a `longtask` observer in Helium can show that they are gone there too.
- **Timings on an idle machine:** see the caveat in section 4.
- **Decks beyond these two parts.**

## 8. Temporary files (not part of the project)

- `/tmp/m2ref/`: a snapshot of `refine/*.mjs` that imports the pre-port `slideDark.ts` (`slideDark.orig.ts`). With it, I confirmed before porting that the reference reproduces `refine/golden.json` byte for byte.
- `/tmp/m2port/`: `vsgolden.ts`, `real.ts`, `timing.ts`, `vis.ts` and `vis/*.png`, the logs, and the pre-port copies of `slideDark.check.ts` and `golden.json`.
