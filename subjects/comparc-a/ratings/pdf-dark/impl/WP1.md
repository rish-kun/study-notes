# WP1: the transform (report)

## Files changed

| File | What |
|---|---|
| `web-app/src/lib/slideDark.ts` | The stub replaced: palettes, `FOLD`, the rim table, the fold, `keepMask`, the pass with its memo, `encodeBmp`, `scalePlan`, `isDarkPage`, `resolvePlan`, `parsePlan`, `relLuminance`, `contrastRatio`. Pure: no DOM, no imports at all. |
| `web-app/src/lib/slideDark.check.ts` | New. The 13 acceptance items, 312 cases, synthetic pixels only (it runs in the template too). |
| `web-app/scripts/fixtures/slide-dark/golden.json` | A byte copy of `ratings/pdf-dark/final/golden.json`. |

Nothing else was touched. Scratch timing script: `/tmp/wp1-timing/real.ts` (not in the repo).

### Notes on the port

- `fold2.mjs`, `pass.mjs` and `keepMask` of `merged.mjs` are ported with the same order of floating point operations, so the output is byte identical (see "Real slides" below: all 339 slides, both palettes, equal to the reference pass).
- Every export of SPEC 5.1 has exactly the signature given there. Extra exports, all pure: `createDarkener(palette)` (a pass with its own empty memo; `getDarkener` caches one per palette, so the check and timings use this for a cold memo), `warpHue`, `hueDeg`, `hueDegF` (hue of a float colour, for check 5) and `rimSource(i)` (the source colour of rim entry i).
- The rim table is built once per palette and shared by `makeFold` and the pass.
- The plan lists are optional (`SlideRects`), so the pass tests `plan.img?.length || plan.box?.length` where the reference read `plan.img.length`.
- `keepMask` rounds and clips each rectangle to the slide first (item 9). For integer rectangles inside the slide this is the reference exactly.
- `scalePlan` floors x0 and y0 and ceils x1 and y1 with a 1e-9 guard, so `1280 * 0.3` (384.00000000000006 in floats) ceils to 384, not 385. Rectangles that become empty after clipping are dropped; a list present in the input stays present (maybe empty).
- `parsePlan`: `undefined` gives `undefined`; `'keep'` always; `'fold'` only with `allowFold`; an object may hold only `img`, `cut`, `box`, each a list of four finite numbers with no negative size. Rectangles are rounded and clipped; a rectangle that is wholly outside the slide (empty after clipping) makes the whole value `null`, matching the S10 error of SPEC 4.3. Empty lists are left out of the result.
- `resolvePlan`: no override gives the build's plan; `'fold'` gives `undefined`; `'keep'` gives `'keep'`; an object is returned as it is.
- `isDarkPage`: the histogram median of `floor((299 r + 587 g + 114 b) / 1000)`, as `features().median` in `colour/scripts/regions.mjs`, under 110.

## Acceptance

Command, from `web-app`: `node src/lib/slideDark.check.ts`. Result: **exit 0**.

```
  5 dark: worst rim hue error 0.004 degrees (entry 212)
  5 night: worst rim hue error 0.005 degrees (entry 200)
  8 worst channel move near white: 7
  13 dark: pass cold 4.6 ms (worst 5.4), warm 4.4 ms, bmp 2.2 ms
  13 night: pass cold 4.9 ms (worst 5.8), warm 4.9 ms, bmp 2.0 ms
  rim table build 26.5 ms
312 passed, 0 failed
```

| # | Item | Result |
|---|---|---|
| 1 | All 40 colours of `colours.dark` and of `colours.night` map exactly | pass (80 of 80) |
| 2 | 13 rim anchors within 0.01; 7 warp pairs within 0.01 (plus `paramsFor`) | pass |
| 3 | Synthetic slide 256 by 144: the four SHA-256 values (`dark`, `darkKeep`, `night`, `nightKeep`), and again with a fresh memo | pass, all four match |
| 4 | White gives B, black gives F, 250 to 255 give B, grey ramp never rises (both palettes) | pass |
| 5 | Every one of the 1531 rim entries within 1.5 degrees of its warped source hue | pass; worst 0.004 (Dark), 0.005 (Night) |
| 6 | Dark: 14 inks within 0.05 of SPEC 1.5; 72 text on fill pairs (contrast.txt M column, all six text colours) plus the two SPEC only rows (black on light grey 5.1, white on header blue 6.1) within 0.1. Night: the same against contrast.txt | pass |
| 7 | 33 step ramps from black, dark red, blue, navy, green to white, monotone in output luminance (both palettes) | pass |
| 8 | Greys 246 to 249 give red 32, 31, 30, 29 in Dark; 100,000 random near white pixels, one channel moved by 4: no output channel moves by more than 8 | pass; worst move 7 on this sample (SPEC measured 8) |
| 9 | Keep mask: `img` inside kept, paper on its ring not kept, non paper on its ring kept, `cut` clears, a rounded navy panel in a `box` kept and its four corners not, nothing kept outside, RGB equals RGBA, rectangles partly and wholly outside clipped with no error (exact kept count checked) | pass |
| 10 | Pass: `'keep'` is the dim table; kept pixels are the dim table, others the fold; no plan folds all; alpha 255; `src === dst` gives the same bytes; short src, other length dst and an RGB buffer throw; 200,000 random colours (every seventh a repeat) equal `makeFold`, twice (cold and warm memo) | pass, both palettes |
| 11 | BMP: signature, file size, offset 54, header 40, width, height, planes 1, 24 bits, image size, blue green red order, bottom up, zero padding for width 5 | pass |
| 12 | `scalePlan` (keep, undefined, floor and ceil, no float creep, clipping, empty dropped, 1:1); `resolvePlan` (none, fold clears, keep wins, object replaces); `parsePlan` (absent, keep, fold only where allowed, rounding and clipping, 14 malformed shapes give null); `isDarkPage` in RGB and RGBA, 109 dark and 110 not | pass |
| 13 | Speed guard: 1280 by 720, 600 distinct colours in runs, under 60 ms | pass: 4.6 ms (Dark), 4.9 ms (Night) median cold memo |

## Timings (node v26.14, this Mac, cold memo, median of 7)

The machine was shared with the other three engineers, so single runs vary by about 1 ms; a rerun of the check gave 6.1 and 5.6 ms for item 13 and 36 ms for the rim table.

Speed guard (item 13): pass 4.6 ms Dark, 4.9 ms Night; warm memo 4.4 and 4.9 ms; BMP 2.0 to 2.2 ms; rim table 26.5 ms once per palette.

Real slides, decoded with `dwebp -ppm` from `web-content/slides`, plans from `final/plans.json`:

| Slide | Dark pass | Night pass | BMP |
|---|---|---|---|
| L1-5 (text) | 4.0 ms | 3.5 ms | 2.1 to 2.6 ms |
| L12-8 (coloured text) | 4.0 | 3.9 | 2.3 |
| L18-30 (line art) | 4.3 | 4.0 | 2.0 |
| L1-40 (lossy, photo heavy) | 7.7 | 7.4 | 2.0 |
| L1-8 (kept chart) | 4.8 | 4.8 | 2.0 |
| L7-12 | 6.8 | 6.4 | 2.1 |
| L1-2 (photo with a cut) | 6.0 | 5.6 | 2.0 |
| L16-17 (dark panel) | 5.3 | 4.6 | 2.1 |
| L1-1 (kept whole) | 1.9 | 1.9 | 1.9 |

All 339 slides in both palettes (678 runs): median 4.5 ms, 95th percentile 6.4 ms, slowest 8.8 ms (L1-40, Night). This is inside the 3 to 8 ms of SPEC 3.2. Add the BMP (2 to 3 ms) for the total.

**Equal to the reference:** for every one of the 678 runs the RGBA output of `slideDark.ts` is byte identical (SHA-256) to `final/scripts/pass.mjs` `makeDarkener` on the same pixels and plan.

## Also checked

- `node_modules/.bin/vite build --configLoader native --outDir /tmp/wp1-vite-out`: builds (600 modules) with the tree as it stood when I ran it, including the other packages' work in progress.
- No em or en dashes in the two files I wrote (grep for U+2013 and U+2014: none).

## Not verified

- Anything in a browser: speed in V8 inside a page, main thread blocking, and whether other engines give the same bytes (SPEC 7 notes the last bit risk of `Math.cbrt`, `Math.pow` and so on; the node hashes are for V8).
- No TypeScript type check: there is no `tsc` in `web-app/node_modules` and no tsconfig. Node strips the types and vite builds, but the types are checked only by eye.
- `publish.ts --dry-run`: not run; WP2 adds `src/lib/slideDark.check.ts` to it.

## Changes needed in other packages

None needed. Two facts for the packages that call this module:

- WP2 and WP3: `parsePlan` returns `null` for a rectangle that is wholly outside the slide or has a negative size, and `undefined` for an absent value. `check-content.ts` (S10) can use it as the one validator: `null` is an error.
- WP3: `createDarkener` exists if the pipeline ever wants a pass with its own memo; `getDarkener` is the one to use normally.
