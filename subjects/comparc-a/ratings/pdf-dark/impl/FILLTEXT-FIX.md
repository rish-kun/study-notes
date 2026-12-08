# Dark slides: text on fills (the ground fold)

Engineer: Opus. Inputs: `qa/QA3.md` (check 83, L14-12 down from 5 to 4), the `qa/shots3/` screenshots, `refine/PROPOSAL.md`, `impl/M2-PORT.md`. Paths are under `web-app/` unless they say otherwise. Scratch work is in `ratings/pdf-dark/refine2/`.

Ground rules kept: nothing installed, no browser, nothing committed, no subagents, `skill/` untouched, no em or en dashes in any file I wrote (scan: 0). I edited only `slideDark.ts`, `slideDark.check.ts` and `golden.json` (comparc-a, then the same three files copied to comparc-b), plus `refine2/`.

## 0. Verdict

**Changed, because the candidate is clearly better at 350 px.** On L14-12 the brightest text on the fills at panel size goes from 1.99:1 to 2.56:1 against the fill in the ID row, and from 2.14 to 2.53 in MEM. Both now match or beat the original slide's own panel contrast there (2.44 and 2.70). L1-6's upper box and L7-9's callout are green instead of olive, and the pale line inside L1-6's outline is gone. Paper, grey, black and every stroke outside a fill are bit-identical on all 615 slides in both palettes. The speed has not changed.

There are two costs:
- Lime and orange fills are a little lighter, so their contrast with text drops. Black on lime goes from 7.7 to 6.9, still above 5.5. Dark red on lime goes from 4.9 to 4.4.
- On L1-31's green block, the brightest text at panel size goes from 4.26 to 3.82 against the fill. Its text gains nothing from the weight change (section 2.1), so this is the one place the panel reads slightly worse.

## 1. What I saw, and the causes

**L14-12: weak text.** I looked at `L14-12-dark-panel.jpg` and `-large.jpg` and probed the pixels (`refine2/probe.mjs`). The formula text is about 1 px of solid black with anti-aliased edges on each side. The text core does become F (`#e9e6e0`). The edges are the problem.

An edge pixel that is fraction `t` black is a G pixel. M2 scales it to the fill's shade, and the fold then gives it a share of F equal to `(1 - v) ^ gamma`, which is `t ^ 1.5` on a saturated fill. A half-covered edge (`#005878` on sky) came out 35 % of the way to F instead of 50 %, and a quarter-covered edge came out 13 %.

So every glyph lost most of its edge weight. Downscaled to 350 px, what was left averaged into the deep fill. That is the "pale and soft" text QA described. M's `gamma` of 1.5 exists so that a darkened coloured stroke keeps its hue on paper. On a fill, that same rule thins the text.

**L1-6: muddy olive.** The fill `#92d050` has white in it. Its fold coverage `a` was 0.67, so a third of the result was the paper colour `#1c1f23`, which gave `#2b4e0b` (luminance 0.06, greyed). On top of that, M's hue warp moves hues of 110 to 136 degrees toward yellow (so that a deep yellow turns amber), and lime at 131 degrees was moved to 127, toward olive. L7-9 and L1-31 use the same fill.

**L1-6: amber rim.** The source box has a 2 to 3 px dark orange border (`#b05c04`). Its outer pixels are M (`#d57628`, M's own orange, faithful to the source). The inner pixel next to the fill is deep in the ink and of another hue than the ground, so step 9 took it for coloured text on the fill (L) and lifted it to a pale peach (`#f8ae86`). That made a bright line inside the outline on the straight sides and the curves. The class map is `refine2/sheets/outline/cls-L1-6-corner-shipped.png` (magenta is L).

## 2. The change (`M2_VERSION` 3)

Four new constants in `M2`. Everything else is as before.

| Constant | Value | What it does |
|---|---|---|
| `gInk` | 0.5 | **Weight.** In the ground's fold a darkened colour's share of F is `(1 - v) ^ 0.5` instead of `^ 1.5`, so a half-covered edge is 71 % F and a quarter-covered edge is 50 %. |
| `gToe` | 0.15 | Below a blackness `k` of 0.15, the exponent fades back (smoothstep) to `gamma`. This keeps faint noise and texture in a fill from turning into light speckle. At `gToe` 0.1 on the shade of the 1:1 colour, L7-12's textured scan speckled badly (`refine2/sheets/var-L7-12.png`), so the toe is measured on `k`. |
| `gLift` | 0.75 | **Tint.** A fill with white in it takes `a + 0.75 a^2 (1 - a)` of its rim colour instead of `a`. That means less of the paper colour: lime `a` goes from 0.67 to 0.78. A pure hue (`a` = 1) and white (`a` = 0) are unchanged, and the curve rises monotonically (checked). |
| `gWarp` | M's warp up to 110 degrees, then `[118, 0], [128, 8], [145, 0]` | The ground rim's own hue warp. Yellow and gold stay amber and bronze as before. Lime turns 7 degrees toward green instead of 4 toward yellow. |
| `outline` | 2 | **Step 10a.** A figure pixel beside a band or stroke pixel of its own hue class (give or take one) is the inner edge of a fill's outline, so it gets M. The step runs two layers. Its marks count as figures for the fringe test, so step 10 gives the same result as before for everything else. |

Where the constants act:
- `gInk`, `gToe` and `gLift` live in a new fifth fold, `groundFold()`, used only for the G class (and `classColours().ground`).
- Fold 1 (a figure on a bright ground) stays the plain ground-rim fold. Without that split, coloured text on a navy fill turned pale on a pale fill (`figureOnBright` of `#c00000` went `#bd1d1d` to `#d07370`). I caught that in the goldens and fixed it before finishing.
- `gWarp` changes rim table 2 (ground) itself. It is used by `prepareRim` and `buildRims`, so the page still builds four tables, and `slideDarkUrl.ts` needs no change.

Neither `gInk` nor `gLift` can change a neutral colour (the grey path) or a pure, undarkened hue. `DARK_VERSION` stays 1, because nothing is cached on it.

### 2.1 What I tried and left out

- **`gInk` of 1.0, 0.7, 0.5 and 0.4** (`refine2/metric.mjs`). Lower is better at panel size: ID p95 goes 2.18, 2.35, 2.50, 2.59. I took 0.5, because at 0.4 the zoom (`refine2/sheets/c1/`) began to look bold, and the gain from 0.5 to 0.4 is small.
- **`gLift` of 0, 0.75 and 1.5** (`refine2/sheets/var-L1-6b.png`, `var-L1-31.png`). The hue change alone already removes the olive. The lift makes the tint lighter and less grey, at the cost of text contrast: lime against F is 7.66, 6.89 and 6.19 respectively. I took 0.75 as a middle point. **The user may prefer 0**, which keeps L1-31's panel contrast and still turns L1-6 green. It is a one-constant change: also regenerate the goldens with `node refine2/golden.mjs` and update the 6b fill tables.
- **A brighter ink than F on fills** is not possible within the brief. Black text cores are neutral, and neutral pixels must stay bit-identical. So the fill cannot get lighter than luminance 0.10 while keeping 5.5:1, and `fY` is unchanged. The saturated fills (sky, blue, yellow, green, red) are exactly as deep as before. Only tints are lifted.
- **Why L1-31's green block gains nothing:** its text is the salmon "Sequence 1" figure (L) and white "Clock Cycles" text on a large lime fill. Neither is a darkened G edge, so only the lighter fill shows, and its p95 falls.

## 3. Contrast

### 3.1 At panel size (350 px, area average; `node refine2/metric.mjs [night]`)

- **p95:** the 95th percentile pixel (the brightest text) against the fill's median, as a WCAG ratio. For the original slide it is the darkest text against its light fill.
- **ink:** the mean share of the way from the fill to F, over the region. Only the M2 and new columns can be compared with each other: gamma makes the original's figure a different scale.
- **F : fill:** at 1:1.

| Dark | Original p95 | M2 p95 | **New p95** | M2 ink | **New ink** | M2 fill (F : fill) | **New fill** |
|---|---|---|---|---|---|---|---|
| L14-12 IF (yellow; region mostly label) | 1.85 | 1.75 | **2.10** | 0.024 | **0.049** | (bronze, unchanged) | |
| L14-12 ID (sky) | 2.44 | 1.99 | **2.56** | 0.041 | **0.066** | `#006085` 5.60 | unchanged |
| L14-12 EX (lime) | 3.49 | 2.46 | **2.89** | 0.041 | **0.057** | `#2b4e0b` 7.67 | `#1c5808` **6.89** |
| L14-12 MEM (orange) | 2.70 | 2.14 | **2.53** | 0.038 | **0.052** | `#893206` 6.68 | `#943403` **6.13** |
| L1-6 upper (lime) | 7.03 | 4.91 | 4.88 | 0.076 | **0.090** | `#2b4e0b` 7.67 | `#1c5808` 6.89 |
| L1-6 lower (green) | 4.35 | 3.10 | **3.64** | 0.077 | **0.099** | `#00682b` 5.59 | unchanged |
| L7-9 box (lime) | 4.22 | 3.51 | **3.78** | 0.073 | **0.093** | `#2b4e0b` 7.67 | `#1c5808` 6.89 |
| L1-31 green (lime) | 4.16 | 4.26 | **3.82** (worse) | 0.071 | 0.069 | `#2b4e0b` 7.67 | `#1c5808` 6.89 |

Night is the same pattern (`refine2/metric-night.txt`):

| Region | M2 p95 | **New p95** |
|---|---|---|
| ID | 1.97 | **2.55** |
| EX | 2.42 | **2.89** |
| MEM | 2.13 | **2.51** |
| L1-6 lower | 3.09 | **3.65** |
| L1-31 | 4.20 | **3.84** |

Night lime fill: `#174c05`, 6.91.

### 3.2 Text edges on a fill (check 6c, end to end through the pass, every fill)

Share of F at an edge of coverage `t`:

| `t` | 0.02 | 0.05 | 0.1 | 0.25 | 0.5 | 0.75 | 1 |
|---|---|---|---|---|---|---|---|
| M2 before | 0.00 | 0.01 | 0.03 | 0.13 | 0.36 | 0.65 | 1.00 |
| New | 0.01 | 0.07 | 0.24 | 0.50 | 0.71 | 0.87 | 1.00 |

These are sky; the other five fills are within 0.03 (`refine2/edgetest.mjs`).

### 3.3 Fills in the contrast table (check 6b; Dark, Night)

Every saturated fill keeps black at 5.5 or more.

Changed fills:

| Fill | Before | After | Black on it |
|---|---|---|---|
| `#92d050` | `#2b4e0b` | `#1c5808` / `#174c05` | 7.7 to 6.9 |
| `#ed7d31` | `#893206` | `#943403` / `#842d02` | 6.7 to 6.1 |
| `#fff2cc` | | `#3a2d19` | 11.1 to 10.7 |
| `#ffe4c4` | | `#442b17` | 11.0 to 10.5 |
| `#ddebf7` | | `#182837` | 12.2 to 12.1 |
| `#00ff00` | `#006800` | `#00680e` | 5.6 |
| `#7030a0` (bright polarity) | `#a482d0` | `#a582d2` | |

Coloured text on lime:

| Text | Before | After |
|---|---|---|
| dark red | 4.9 | 4.4 |
| red | 4.6 | 4.1 |
| navy | 5.8 | 5.2 |

Unchanged: yellow, gold, orange `#ff9900`, red, green `#00b050`, cyan, sky and blue `#0070c0` fills, and every stroke colour.

## 4. Bit identity (`node refine2/diff.mjs a|b dark|night`)

This compares the new `slideDark.ts` with a copy of the shipped file taken before the change (`refine2/slideDark.shipped-m2.ts`), on every slide. It counts changed pixels by kind: neutral covers paper, grey and black (`max - min` under 24, or kept); the chromatic pixels are counted by the shipped map's class.

| Run | Neutral | S | M | G | L | Slides changed |
|---|---|---|---|---|---|---|
| a Dark (339) | **0** | **0** | **0** | 2,713,178 | 11,137 | 71 |
| a Night | **0** | **0** | **0** | 2,716,898 | 11,137 | 71 |
| b Dark (276) | **0** | **0** | **0** | 611,806 | 7,479 | 47 |
| b Night | **0** | **0** | **0** | 610,191 | 7,479 | 47 |

The L pixels are the outline step (L becomes M) and the lime hue of a figure on a bright ground. Full output: `refine2/diff.txt`.

## 5. Speed (`node refine2/bench.mjs a|b dark|night`)

The method:
- every slide, deck order, one call, warm (second round);
- shipped and new interleaved slide by slide, the order alternating.

The machine was loaded the whole time (load average 3.6 to 6.7), so read the maxima as noise.

| ms per slide | shipped median / p95 / mean | new median / p95 / mean | new minus shipped, median / mean |
|---|---|---|---|
| a Dark | 9.7 / 15.5 / 10.4 | 9.7 / 15.7 / 10.4 | **0.0 / 0.0** |
| a Night | 9.9 / 16.0 / 10.5 | 9.7 / 15.8 / 10.3 | **-0.1 / -0.1** |
| b Dark | 10.3 / 17.1 / 11.0 | 10.3 / 17.6 / 11.2 | **0.0 / +0.2** |
| b Night | 10.6 / 21.3 / 11.9 | 10.4 / 21.9 / 11.8 | **+0.1 / -0.1** |

The per-pixel work is the same: one memo lookup a pixel, with the G class now looking in memo 4 instead of 1. The outline step touches only L pixels. The set-up is unchanged (still four rim tables). Memory gains one more 65,536-entry memo per palette (0.5 MB).

## 6. Sheets (`refine2/sheets/`)

All are original, shipped M2 and new:
- `panel-*` at 350 px wide with an area average, and the same ×2 (nearest) under it;
- `crop-*` at 1:1.

| Path | What |
|---|---|
| `final/panel-<key>.png`, `final/crop-<key>.png` | Dark: L14-12, L1-6, L7-9, L1-31, L12-8, L18-38, L16-17, L13-16 |
| `final-night/…` | the same eight in Night |
| `final-extra/…` | the slides with the most changed pixels: L7-12, L1-12, L1-15, L1-42, L7-13, L4-33, L25-38, L7-11 |
| `var-L1-6.png`, `var-L1-6b.png`, `var-L7-9.png`, `var-L14-12.png`, `var-L1-31.png`, `var-L7-12.png` | the variants of section 2.1, 1:1 and panel ×3 |
| `c1/zoom-L14-12-blue.png` | an early candidate, text on sky at ×2 and panel ×8 |
| `outline/cls-L1-6-corner-shipped.png`, `-new.png` | the class map of L1-6's corner before and after step 10a |

What I looked at with the image tool:
- **All eight in `final/`:**
  - L14-12: text clearly whiter and firmer on every row, at 1:1 and at 350.
  - L1-6 and L7-9: green, not olive; the salmon emphasis now stands apart from the green.
  - L18-38, L16-17, L12-8 and L13-16: no visible change (L18-38's fills are held at M's colour by the hole guard; L12-8 and L13-16 have no fills that change).
- **`final-night/` L14-12 and L1-6:** the same as Dark.
- **`final-extra/` L7-12, L1-12, L1-42 and L25-38:** L7-12's texture is as calm as before, with the toe on `k`. L1-12 and L1-42 are fine. L25-38's pale chart bars are a slightly stronger blue.

## 7. Files and checks

| File | Change |
|---|---|
| `src/lib/slideDark.ts` | Four constants and `outline` in `M2`, `M2_VERSION` 3, `foldWith(…, lift, inkG, inkToe)`, `groundFold()`, a fifth fold and memo for G, `warpOf()` for the ground rim, step 10a in `mapFringe`, and the header comment |
| `src/lib/slideDark.check.ts` | 6b fill tables updated; 5b checks the ground rim against `gWarp`; new **6c** (text edge weight on six fills in both palettes; noise; monotone; ground ramp to white never lighter); new **3c** (the outline has no L pixel, dark red text in the fill stays L, and with `outline: 0` the ring has L, so the test bites) |
| `scripts/fixtures/slide-dark/golden.json` | `m2` block regenerated from the shipped file by `refine2/golden.mjs` (`source` says so); `synthetic.sha256` (M2's) regenerated. M's values are unchanged (checked key by key). 32.4 KB. |

| Command | comparc-a | comparc-b |
|---|---|---|
| `node src/lib/slideDark.check.ts` | **808 passed, 0 failed** (was 760) | the same |
| `node src/lib/slidePixels.check.ts` | 89 passed, 0 failed | the same |
| `node src/lib/slideDarkUrl.check.ts` | 153 passed, 0 failed | the same |
| `node scripts/slide-dark.check.ts` | 36 passed, 0 failed | the same |
| `node scripts/publish.ts --dry-run --allow-unjudged` | not run | every check passed, 16.62 MB of 17.0 (unchanged) |

The three files are byte-identical in both parts: before the copy, comparc-b's three files matched comparc-a's old ones (`cmp`). Afterwards `diff -r` of `src/lib` and of `scripts/fixtures/slide-dark` is empty.

## 8. What I could not verify, and what is left

- **No browser.** Real displays and Helium's downscale (which may not be a plain area average) are not checked. The Codex QA pass should re-score L14-12, L1-6, L7-9 and L1-31 in Dark and Night at panel size, and look at L7-12's texture.
- **Thumbnails** (384 px, one-pixel cells) go through the same folds. I did not make thumbnail sheets.
- **L1-6's orange outline stays.** It is the source's own `#b05c04` border at M's colour (`#d57628`). What I removed is the pale peach line inside it. A couple of isolated L pixels remain on a rounded corner (two in the corner I mapped): they touch the outline only diagonally.
- **L1-31's panel text contrast is slightly lower** (section 0). `gLift: 0` restores it, if the user prefers that trade.
- **Small text is still small.** At 350 px a 10 px formula is about 3 px tall, so this change brings the panel contrast back to the original's, not to large-view legibility.
- **`refine2/cand.ts` is the prototype**, with experiment knobs (`globalThis.__FILL`). Unlike the shipped file it used the ground fold for figures on bright grounds too. `variants.mjs` and `zoom.mjs` import it. `sheet.mjs`, `metric.mjs` (`CAND=` for another module), `diff.mjs`, `bench.mjs`, `edgetest.mjs` and `golden.mjs` compare the copy taken before the change with the shipped file. The metric tables reproduce exactly from the shipped file.
