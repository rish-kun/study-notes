# M2: a dark slide transform that knows strokes from fills

Input: `final/SPEC.md` (transform M, section 10.4), `qa/QA2.md` (check 83 failed), the shipped `web-app/src/lib/slideDark.ts`. Everything here was made with plain node and `dwebp`; nothing was installed, no browser was used, and nothing outside `ratings/pdf-dark/refine/` was written. Images were judged as PNGs through an image tool, not on a display.

## 0. Verdict

M2 is better than M at panel size on the slides QA failed, and I recommend porting it, with two conditions (section 8): use it only on exact pixels (keep M on the `canvas-noisy` path), and accept about 8 ms more per slide.

- **Coloured text and thin lines: fixed.** Green text goes from 3.9 to 9.4, orange text from 3.7 to 5.6, every hue is 5.5 or more in both palettes. The green italics of L12-8 and L7-9 read at 350 px (`sheets/panel-0.png`).
- **Light text on fills: fixed where the fill is 21 px or more across.** Black text is 5.5 or more on every light fill in both palettes (yellow 4.7 to 5.6, green 3.4 to 5.6, blue `#0070c0` 2.4 to 5.5). L14-12's table is the clear case (`sheets/crop-L14-12.png`).
- **Coloured text on a fill: better.** Dark red on lime 2.3 to 4.9, red on yellow 2.0 to 3.3 (the original pairs are 3.5 and 3.7).
- **Not delivered: a gold yellow fill.** At 5.5:1 against `#e9e6e0` a fill cannot be brighter than luminance 0.10. A yellow at that luminance is a bronze (`#735400`), a little deeper than M's `#825f00`. No constant gives both the contrast and a gold. Section 7.1.
- **Unchanged: L18-30.** Its line art is grey, and grey goes through M's grey path. Only its few coloured hairlines are brighter.
- **Not delivered: vivid thick highlight paths.** Ink 7 to 20 px across (the highlight bands of L12-21, L14-20, L18-38) keeps M's colour exactly. A band carries a black wire that turns light, and a bright band hides it. Only lines under 7 px become vivid. Section 7.2.
- **Cost: over the budget at the tail.** 7.9 ms extra per 1280 x 720 slide on average (median 6.3, p95 16.3), against a budget of about 8. Thumbnails go from 0.4 to 3.7 ms. Section 6.

If that cost or the added code (about 500 lines) is not wanted, the best constants-only change is in section 9. It fixes much less.

## 1. What M2 is

M folds every pixel with one table (the rim), so a hue has one luminance whether it is a hairline or a table cell. M2 keeps M's fold and all its constants, and gives each chromatic pixel one of four classes. Each class has its own rim table.

| Class | What it is | How it is found | Colour |
|---|---|---|---|
| **S** stroke | text, thin lines, arrows | ink under about 7 px across | bright rim |
| **M** band | highlight bands, thick rules, outlines of fills | ink 7 to 20 px across, and anything in a fill that is not G or L | M's own rim (shipped colours, bit for bit) |
| **G** ground | the flat colour of a fill, its anti-aliased edges, and the edges of black text on it | ink 21 px or more across, of a hue that has a flat patch near | deep rim, on the colour scaled to the fill's own shade |
| **L** figure | coloured text and lines on a fill of another colour | chromatic ink in a fill that is more saturated than, or another hue than, the ground | lifted rim |

Unchanged from M: paper, grey and black ink (0 of 39.4 M such pixels differ on the hard set, both palettes: `node refine/exact.mjs`), the white and black points, the noise toe, the coverage exponent, the hue warp, the keep mask and the dim of kept pixels, both palettes. M2 changes 8.8 % of the pixels of the hard set.

Three things in the design came from looking at failures, and a port must keep them:

1. **A weight, not a threshold, between S and M.** The title rules of every slide are about 5 px thick. With a hard limit they were S or M by the parity of their position, and flickered under noise. The band weight (step 3) gives them a fixed colour between the two.
2. **Polarity.** A fill from a dark source colour (navy, purple) carries white text, so it must turn bright, as in M. The ground's source luminance decides: under 0.06 it is drawn as a stroke colour, over 0.16 deep, and mixed between.
3. **The hole guard.** White text on a fill leaves paper inside it, which breaks the fill into a bright part round the text and a deep part elsewhere (`sheets/whitetext.png` shows the fixed result; before the guard M2 was clearly worse than M here). A fill that touches such a hole keeps M's colour throughout.

## 2. Constants

`M2` in `refine/m2.mjs`. Lengths are for a 1280 px wide slide and scale with the width.

| Name | Value | Meaning |
|---|---|---|
| `sLo`, `sHi`, `sPow` | 0.33, 0.58, 0.85 | stroke rim luminance: `max(M's own, sLo + (sHi - sLo) * rel ^ sPow)` |
| `fY` | 0.10 | ground rim luminance, the same for every hue |
| `lLo`, `lHi` | 0.42, 0.62 | figure rim luminance: `max(M's own, lLo + (lHi - lLo) * rel)` |
| `night` | `sLo 0.30, sHi 0.50, fY 0.078, lLo 0.37, lHi 0.54` | overrides in Night |
| `paperMin` | 235 | a pixel is ink when `min(r, g, b)` is under this |
| `rS` | 3 | ink `2 rS + 1` = 7 px across is a band |
| `bandLo` | 0.72 | share of ink in a 7 px square at which the band weight starts |
| `r` | 10 | ink `2 r + 1` = 21 px across is a fill |
| `slack` | 4 | a fill's classes reach this far past its squares (round shapes, edges) |
| `chromaMin` | 24 | `max - min` at which a pixel has a hue class |
| `bins` | 32 | hue classes round the rim (position `0..1530` times 32 / 1530, rounded) |
| `rho` | 3 | a solid patch: a square of this radius in one hue class, give or take one |
| `flatTol` | 4 | flat: max channel within this of the neighbours' |
| `block` | 16 | block of the ground table |
| `minSolid` | 24 | flat solid pixels of a hue and its two neighbours for a block to hold that ground |
| `toneTol` | 24 | a ground pixel is at most this much more saturated than its patch |
| `liftDepth` | 4 | a figure this deep in the ink is lifted |
| `hole`, `holeStroke` | 48, 8 | the hole guard: longest run, and longest shorter run, of a hole |
| `pol0`, `pol1` | 0.06, 0.16 | source luminance of a ground: under `pol0` bright, over `pol1` deep |

`rel` is M's: 0 for the darkest pure hue (blue), 1 for the brightest (yellow). "M's own" is `yLight + (yDark - yLight) * (1 - rel) ^ yPow` with the palette's constants. The three rims use M's hue warp, chroma limit and `hueAtLuminance` unchanged; only the luminance rule differs (`buildRimWith` in `refine/colour.mjs`, `buildRims` in `m2.mjs`).

Why these values:

- `fY`: `#e9e6e0` has luminance 0.787. `(0.787 + 0.05) / (fY + 0.05) >= 5.5` gives `fY <= 0.102`. Night's ink is 0.66, which gives 0.079.
- `sLo` 0.33 keeps red and blue text near M's colours (a little lighter); `sPow` 0.85 is what brings orange text (`#ed7d31`, which is 19 % white) to 5.6 in Dark and 5.5 in Night.
- `rS` and `r` come from measured widths (`classes.mjs`, and a width survey of the hard set): coloured text is under 7 px across on every text slide, fills that carry text are 29 px or more, and highlight bands are 7 to 20 px.
- `lLo`: higher is more contrast and less hue. At 0.50 red text on a fill turned peach.

## 3. The algorithm

Reference: `regionMap` and `createDarkener2` in `refine/m2.mjs` (the comments number the same steps). The map works on **cells**: 2 x 2 pixels when the slide is 800 px wide or more, one pixel otherwise (thumbnails). `mapScale(w)` gives every length in cells:

| Width | cell | `rS` | `r` | `slack` | `rho` | `liftDepth` | `hole` | `holeStroke` | block (px) | `minSolid` (cells) |
|---|---|---|---|---|---|---|---|---|---|---|
| 1280 | 2 | 1 | 5 | 2 | 1 | 2 | 24 | 4 | 16 | 6 |
| 640 | 1 | 2 | 5 | 2 | 1 | 2 | 24 | 4 | 8 | 6 |
| 384 | 1 | 1 | 3 | 1 | 1 | 1 | 14 | 2 | 5 | 2 |

**Label of a pixel.** `0` paper (`min >= paperMin`, or a kept pixel), `K + 1` neutral ink (`max - min < chromaMin`), else its hue class `1..K`: the fold's rim position times `K / 1530`, rounded, wrapped.

1. **Cells.** For each cell: `cAny` (some pixel is ink), `cAll` (all are), `cLab` (the cell's label when all its pixels are ink and share one label, hue classes give or take one, else 0), `cLo` and `cHi` (least and greatest max channel), `cCov` (ink amount 0..16: a pixel counts 1 when `min <= paperMin - 32`, less in steps of 8 levels above that, so faint edges count less), `cChr` (some pixel is chromatic ink). A cell whose pixels all equal the last uniform cell's colour copies its values; that shortcut is what makes the pass cheap, and it reads the keep mask only in rows a kept rectangle touches.
2. **Depth.** Chessboard distance in cells, through all-ink cells, to the nearest cell that is not all ink, capped at `r + 1`. The slide edge counts as ink. (Two sweeps, each taking the minimum of four neighbours plus one.)
3. **Band weight** `0..255`. At each all-ink cell: the sum of `cCov` over the square of `2 rS + 1` cells round it, as a share of a full square. `bandLo` and under gives 0, a full square 255, linear between. Every cell of that square takes the greatest such weight (so a band's edge cells get the weight of its middle).
   **Fills.** A seed is a cell of depth over `r` (the centre of an all-ink square of `2 r + 1` cells). `fb` is the chessboard distance through ink cells (`cAny`) to the nearest seed, capped at `r + slack + 1`.
4. **Bands.** Every pixel of an ink cell with a weight is class M with that weight, until step 9 says otherwise. The cells with `fb <= r + slack` give the box of the slide the later steps work in. If there is no seed, stop here.
   **4b. Holes.** A hole is a paper cell whose paper run is closed by ink at both ends and at most `hole` long along its row and along its column, at most `holeStroke` long along one of them, with chromatic ink in at least three of the four closing cells. A hole counts when an ink cell beside it lies in a fill's slack (`r < fb <= r + slack`). `bad` is the chessboard distance through ink cells to the nearest counting hole, capped at 255: every ink cell with `bad < 255` becomes M at full weight in step 9.
5. **Solid cells.** A cell is solid when every cell within `rho` has one label (hue classes give or take one): a run along the row, then a run along the column of the row results.
6. **Flat cells.** Solid, inside a fill's squares (`fb <= r`), `cHi - cLo <= flatTol`, and `cHi` within `flatTol` of the four neighbouring cells'. These are the flat colour of a fill and never a text edge (thin black text on a saturated fill never reaches a neutral colour, so the hue alone cannot tell them apart). Per block and label: the count, and the sums of min channel, max channel and luminance, from the first pixel of each flat cell.
7. **Grounds.** A block holds a ground of a label when the count, pooled with the two neighbouring hue classes, is `minSolid` or more. Its `gMn`, `gMx` are the pooled means, `gPol` the polarity of the pooled mean luminance.
8. **Reach.** A block also takes the grounds of its eight neighbours. For the ground test the most saturated counts (`dMn`); the shade and its polarity are the darkest one's (`dMx`, `dPol`). `bPol` is the polarity of the largest ground in reach (the block's own counted four times), for figures.
9. **Classes**, for each chromatic pixel of an ink cell with `fb <= r + slack` and `bad = 255`:
   - in a flat cell: G, with its own max channel as the ground's shade and the polarity of its own luminance;
   - else, when its block has a ground of its label in reach (`gx` the block's own `gMx`, or `dMx`) and `min + toneTol >= dMn * min(1, max / gx)`: G, with shade `max(gx, max)` and the block's polarity. The factor allows a mix with black, so the edge of black text follows the fill;
   - else, when the block has any ground in reach and the cell's depth is `liftDepth` or more: L with polarity `bPol`;
   - else it stays M.
10. **Fringe.** An L pixel with a G pixel beside it and an L pixel of another hue class (more than one apart) beside it is an anti-aliased mix of text and fill: it becomes M at full weight. Without this red text on a lime fill had a yellow halo.

**Polarity** of a luminance `y`: `t = smoothstep((y - pol0) / (pol1 - pol0))`, as `0..255`.

**The pass.** Four folds (stroke, ground, figure rims, and M's), each with its own 65,536 entry memo.

```
S:  stroke(rgb)
M:  weight 255: m(rgb)          else mix(stroke(rgb), m(rgb), weight)
G:  deep = ground(rgb scaled by 255 / shade, each channel rounded, clamped to 255)
    polarity 255: deep          0: stroke(rgb)        else mix(stroke(rgb), deep, polarity)
L:  polarity 255: figure(rgb)   0: ground(rgb)        else mix(ground(rgb), figure(rgb), polarity)
mix(a, b, t) = round(a + (b - a) * t / 255) per channel
```

The scaling is what makes black text reach 5.5 on `#00b050` and `#0070c0`: in M's fold a darkened hue moves toward the text colour, so a mid green fill came out lighter than a yellow one.

## 4. Sheets

All in `refine/sheets/` (8.7 MB in all). Made by `node refine/sheets.mjs`.

| File | What |
|---|---|
| `panel-0.png` to `panel-6.png` | Original, M, M2 at **350 px wide**, four slides a sheet. `panel-0` and `panel-1` hold the seven slides QA named; the 28 slides are the hard set (the seven are part of it) |
| `panel-night.png` | the seven in Night |
| `crop-<key>.png` | Original, M, M2 at **1:1**, a 640 x 360 window, all 28 |
| `thumb.png` | M and M2 on 384 px thumbnails of the seven |
| `card-dark.png`, `card-night.png` | the synthetic card (`card.mjs`): every ink as text and lines, every fill with text of six colours |
| `whitetext.png` | white text on five fills (the hole guard) |
| `noise-L14-19.png` | M2 with and without noise of 2 on its worst remaining area |

What I looked at: `panel-1` in its final state, `panel-0` at the final constants bar the hole guard (added after; none of its four slides has a counting hole), contact sheets of all 28 at 318 px at three stages, 1:1 crops of L14-12, L7-9, L1-6, L1-31, L1-42, L12-8, L12-21, L14-20, L18-38, L13-9, L1-14, the card, the thumbnails and `whitetext.png`. Not looked at after the last change: `panel-2` to `panel-6`, `panel-night`, most `crop-` files, and no deck beyond the hard set. Someone should page through the panels before the port is accepted.

## 5. Contrast

WCAG 2 ratios. Full tables: `refine/contrast.txt` (`node refine/measure.mjs`). The card's 160 probes check that the map gives real areas the classes these tables assume (`node refine/swatch.mjs`: the only five that differ are text of a fill's own hue, section 7.4).

Ink on the dark paper (a stroke under 7 px; from 7 px it moves to M's figure):

| Ink | On white | M Dark | **M2 Dark** | M Night | **M2 Night** |
|---|---|---|---|---|---|
| dark red `#c00000` | 6.48 | 6.04 | **7.34** | 5.50 | **7.31** |
| red `#ff0000` | 4.00 | 5.54 | **6.84** | 5.21 | **6.91** |
| blue `#0070c0` | 5.15 | 5.48 | **7.78** | 5.13 | **7.66** |
| navy `#002060` | 15.3 | 9.22 | 9.31 | 8.63 | 9.02 |
| pure blue | 8.59 | 7.11 | 7.11 | 6.68 | 6.68 |
| purple `#7030a0` | 8.02 | 6.16 | 6.16 | 5.67 | 6.01 |
| green `#00b050` | 2.87 | 3.91 | **9.40** | 3.61 | **9.16** |
| dark green `#006400` | 7.44 | 6.27 | 10.07 | 5.85 | 9.73 |
| orange text `#ed7d31` | 2.77 | 3.74 | **5.61** | 3.50 | **5.52** |
| gold `#ffc000` | 1.64 | 3.25 | **8.54** | 3.01 | **8.44** |
| yellow `#ffff00` | 1.07 | 2.82 | **9.91** | 2.63 | **9.66** |
| pure green | 1.37 | 2.98 | **9.10** | 2.76 | **8.88** |
| cyan | 1.25 | 2.87 | **9.39** | 2.68 | **9.13** |
| magenta | 3.14 | 4.92 | 7.18 | 4.60 | 7.23 |
| grey 50 % (not a hue, M's grey path) | 3.95 | 5.24 | 5.24 | 4.81 | 4.81 |

Black text on a fill of 21 px or more, and the fill:

| Fill | M fill | **M2 fill** | Source | M | **M2 Dark** | **M2 Night** |
|---|---|---|---|---|---|---|
| yellow `#ffff00` | `#825f00` | `#735400` | 19.6 | 4.7 | **5.6** | **5.6** |
| gold `#ffc000` | `#9e6000` | `#814d00` | 12.8 | 4.1 | **5.6** | **5.6** |
| orange `#ff9900` | `#bf6100` | `#8c4600` | 9.8 | 3.4 | **5.6** | **5.6** |
| dark orange `#ed7d31` | `#cd500b` | `#893206` | 7.6 | 3.6 | **6.7** | **6.7** |
| red `#ff0000` | `#ff604f` | `#b60000` | 5.3 | 2.4 | **5.6** | **5.6** |
| lime `#92d050` | `#446921` | `#2b4e0b` | 11.4 | 5.1 | **7.7** | **7.6** |
| green `#00b050` | `#298c51` | `#00682b` | 7.3 | 3.4 | **5.6** | **5.6** |
| cyan `#00ffff` | `#007272` | `#006464` | 16.7 | 4.6 | **5.6** | **5.6** |
| sky `#00b0f0` | `#0386b7` | `#006085` | 8.5 | 3.3 | **5.6** | **5.6** |
| blue `#0070c0` | `#1d9af2` | `#015ca0` | 4.1 | 2.4 | **5.5** | **5.5** |
| pale yellow `#fff2cc` | `#3e301a` | `#362b1a` | 18.8 | 10.3 | 11.1 | 10.8 |
| pale blue `#ddebf7` | `#22354a` | `#182735` | 17.3 | 10.1 | 12.2 | 11.8 |
| light grey `#bfbfbf` (neutral: M's) | `#5e5f5f` | `#5e5f5f` | 11.4 | 5.1 | 5.1 | 5.3 |
| purple `#7030a0` (polarity 0.11: bright) | `#ac92d4` | `#a482d0` | 2.6 | 2.2 | 2.5 | 2.4 |

A saturated deep fill is 1.7 to 2.4 against the paper (lime 1.7, most 2.4), so it is still a visible box. Pale fills are 1.1 to 1.2, as in M.

Coloured text on a fill (Dark; source, then M, then M2):

| Fill | dark red | red | blue | navy | green |
|---|---|---|---|---|---|
| yellow | 6.0, 2.1, **3.6** | 3.7, 2.0, **3.3** | 4.8, 1.9, **3.7** | 14.2, 3.3, **4.3** | 2.7, 1.4, **4.2** |
| lime (L7-9, L1-31, L1-42) | 3.5, 2.3, **4.9** | 2.2, 2.1, **4.6** | 2.8, 2.1, **5.0** | 8.3, 3.6, **5.8** | 1.6, 1.5, **5.8** |
| cyan | 5.2, 2.1, **3.5** | 3.2, 1.9, **3.3** | 4.1, 1.9, **3.7** | 12.2, 3.2, **4.3** | 2.3, 1.4, **4.2** |
| pale yellow | 5.8, 4.7, **7.0** | 3.6, 4.3, **6.6** | 4.6, 4.2, **7.3** | 13.7, 7.1, **8.5** | 2.6, 3.0, **8.4** |
| pale blue | 5.3, 4.6, **7.7** | 3.3, 4.2, **7.3** | 4.2, 4.2, **8.0** | 12.6, 7.0, **9.3** | 2.4, 3.0, **9.2** |
| light grey | 3.5, 2.3, **3.3** | 2.2, 2.1, **3.1** | 2.8, 2.1, **3.4** | 8.3, 3.6, **3.9** | 1.6, 1.5, **3.9** |

The L7-9 and L1-31 pair (dark red on lime) is 4.9, above the original's 3.5. Red on yellow is 3.3 to 3.6: better than M's 2.0, under the original's 3.7. The lifted text is a pale salmon, not a red (`sheets/crop-L7-9.png`).

White text on a fill: 2.4 in the table (a deep fill with dark text), but the hole guard keeps such a fill at M's colour, so the real figure is M's (`whitetext.png`: 3.9 on green, 5.5 on blue, 3.7 on dark orange, 6.0 on dark red, 9.2 on navy, all equal to M).

## 6. Timings and memory

node 26.14, this Mac, every slide of a part once, in deck order, one shared pass per transform (as the page runs them). `node refine/scan.mjs a dark 2`, results in `refine/scan-*.txt`.

| ms per 1280 x 720 slide | mean | median | p95 | max |
|---|---|---|---|---|
| M, part a (339 slides) | 3.9 | 3.6 | 5.6 | 10.6 |
| **M2, part a** | 11.9 | 10.1 | 22.3 | 74.3 |
| **M2 extra, part a** | **7.9** | **6.3** | **16.3** | 68.4 |
| M2 extra, part b (276 slides) | 7.7 | 6.0 | 14.6 | 108.8 |
| M2 extra, part a, Night | 7.9 | 6.2 | 15.8 | 64.7 |
| M2 with noise of 2 (the `canvas-noisy` path) | 33.3 | 30.3 | 41.5 | 421 |

- Text slides cost about 4 to 5 ms extra, slides with large fills 8 to 12, textured lossy scans 25 to 35 (L7-12, L7-25: every cell misses the shortcut). The maxima are first slides with a cold memo.
- **Thumbnails** (384 x 216, hard set, warm, `refine/bench.txt`): M 0.4 ms, M2 3.7 ms. The map is the whole cost there, because no cell shortcut pays at one pixel a cell.
- **Rim tables:** three more per palette, about 90 ms once per palette on top of M's 25 to 30. This makes QA2's check 92 (first transform over 50 ms) worse. Build them outside the first request (idle time, or one table per task).
- **Memory:** scratch buffers per slide size, kept for three sizes: about 7 MB for 1280 x 720 (three bytes a pixel, thirteen a cell, and a list). Block tables of about 3 MB are allocated per call in the reference; the port should keep them with the scratch buffers. Four memos of 0.5 MB per palette instead of one.

**Noise** (uniform noise of plus or minus 2 on every channel, as `impl/HELIUM-FIX.md`), part a, Dark, output against the noiseless output:

| | max | mean | paper no longer exactly the background | moved over 8 / 16 / 32 levels |
|---|---|---|---|---|
| M | 173 | 0.109 | 0.060 % | 271,269 / 5,457 / 243 |
| M2 | 163 | 0.130 | 0.070 % | 671,080 / 355,289 / 24,526 |

Of 304 M pixels. Paper and ink are as stable as in M, but classes flip: 24,526 pixels move over 32 levels against 243, and 13,689 of those are one slide (L7-25, where noise switches the hole guard for a whole table). `sheets/noise-L14-19.png` shows the usual kind: a 502 pixel patch of a fill flipping between G and M. Night is the same (23,960). Part b: 5,905 against 72.

## 7. Failure cases

1. **A yellow fill is a bronze, not a gold.** `#735400` in Dark, `#664a00` in Night; gold `#814d00`, orange `#8c4600`. They stay apart as hues and look like brown, amber-brown and rust. This is deeper than M's `#825f00`, which QA called ochre. The only ways out break a rule of the brief: a brighter fill (4.0:1 at luminance 0.16), or a bright border drawn round the fill.
2. **Bands are M.** Ink 7 to 20 px across is unchanged, so the green jump route of L13-16 (7 to 11 px) and the bands of L12-21, L14-20 and L18-38 are as muted as today. I tried them bright: the wire inside a band turns light and disappears on a bright band (the all-stroke variant of L12-21 and L14-20 showed it). A band whose wire stays dark would fix it and needs the same kind of knowledge as white text on a fill.
3. **A fill with white text keeps M's colour**, by the hole guard, and so does all ink joined to it. In a table where one cell has white text, every touching cell stays M. L18-38 is the case in this course: an enclosed white pocket in the diagram keeps its fills at M's colours, so that slide changes only in its thin strokes. White text over 48 px in its glyph runs (about 36 pt and up) is not seen as holes, and such a fill comes out in two tones, as before the guard. The build's `box` detection is the proper home for this: it already finds light text on a panel, and a plan entry that says "this fill carries light text" would let the page keep the whole fill bright.
4. **Text of the fill's own hue, darker, on a saturated fill** (blue on sky) is taken as the fill's text edge and follows the fill: 1.2:1 (`#1568a5` on `#006085`), against 2.0 in the source and 1.4 in M. A more saturated text on a pale fill of its hue (red on pink, navy on pale blue) is found and lifted.
5. **Shades of one hue merge.** Two fills that differ only in darkness (sky and a mid blue) both become the deep rim colour of their hue (`#006085` and `#015ca0`), because each is scaled to its own shade. Tints stay apart. A chart that codes values by darkness within a hue loses that code.
6. **Fills under 21 px across** (thin table rows, small swatches) are bands: M's colour and M's contrast.
7. **A band that widens into a fill** changes from M's colour to the deep one where it passes 21 px. Seen on L18-38 before the guard; mild, because the two are close.
8. **A figure near another fill of its own hue.** Within one block (16 to 32 px) of a fill of the text's hue and tone, coloured text on a different fill is taken as ground.
9. **Hatched and textured fills** have no flat patch and stay M (L1-14's brick pattern, the scans of L7-12). That is the intended fallback.
10. **Strokes of about 5 to 7 px** get a colour between the stroke's and M's, by the band weight. Bold coloured text with strokes in that range is a little dimmer than thin text of the same colour, and uneven within a letter in principle. I did not see it at 1:1 on L12-8 or L4-13 (19,731 of L12-8's text pixels carry a part weight).
11. **Thumbnails** follow the full size in the large (`thumb.png`), with stray bright pixels in small table text (L14-12) and bands that take a part weight (L18-38).
12. **Noise** (section 6), and the cost on textured scans.
13. **Not tested:** any deck beyond these two parts, the browser, and whether the deep fills read as too heavy on a real display in a dim room.

## 8. Port

Keep the exported interface of `slideDark.ts`. `createDarkener2` has the signature of `createDarkener`, so `getDarkener(palette)` can return it.

- **Add:** `M2`, `buildRims` (generalise `buildRim` to take a luminance rule: `buildRimWith` in `colour.mjs`), `mapScale`, `regionMap`, and the four fold pass. `foldWith` and `hueAtLuminance` are unchanged (`colour.mjs` holds copies only because they are not exported).
- **Keep M reachable:** `makeFold(palette)` stays M's fold (the band class uses it, and the checks of items 1, 5, 6, 7, 8 in `slideDark.check.ts` still describe it). Export M's pass under its own name for the noisy path.
- **`canvas-noisy` source: use M's pass.** `slidePixels` knows the source; the decoder path (the one Helium takes) is exact. This is the cheap answer to the noise table and to the 33 ms per slide.
- **`DARK_VERSION`:** bump it if the caches of converted slides are keyed on it. `dark.json` does not change.
- **Scratch buffers** are module state keyed by size; the pass is not re-entrant (it never was asked to be: main thread, one slide at a time). `src === dst` works (the map is made before anything is written; the golden script checks it).
- **Rim tables:** build off the first request (section 6).
- **The cell shortcut** needs `src.byteOffset % 4 === 0` to read pixels as 32 bit words; the reference falls back to a slower path otherwise, with the same result.

**Goldens:** `refine/golden.json`, from `node refine/golden.mjs`.

| Key | What |
|---|---|
| `constants`, `mapScale` | `M2`, and the lengths in cells at 1280, 640 and 384 |
| `colours[palette][hex]` | `stroke`, `band` (M's), `ground` (a flat fill), `polarity`, `figure`, `figureOnBright`, for the 40 colours of `final/golden.json` |
| `rims[palette]` | 13 anchors each of the stroke, ground and figure tables |
| `synthetic` | the run slide of `final/golden.json` (same seed and plan) through M2: `sha256` per palette, and `Keep` |
| `structured[1280]`, `[640]` | a slide of rectangles (`structured(w)` in `golden.mjs`: copy it into the check) at two sizes, so both cell sizes are covered: source hash, `sha256` per palette, class counts, and 27 probes with their class and colour |

The run slide's M2 hashes differ from M's. The structured slide has six fills with black bars, dark red bars and a half covered edge ring, six hairlines, a 5 px line (part weight: `M 103` at 1280), two bands, and a kept picture.

Files in `refine/`: `m2.mjs` (reference), `colour.mjs` (M's unexported arithmetic and the rim builder), `use.mjs`, `lib.mjs`, `card.mjs` (helpers), `sheets.mjs`, `measure.mjs`, `swatch.mjs`, `scan.mjs`, `bench.mjs`, `noisecheck.mjs`, `whitetext.mjs`, `classes.mjs`, `exact.mjs`, `golden.mjs`, and their outputs (`contrast.txt`, `scan-*.txt`, `bench.txt`, `classes.txt`, `golden.json`, `sheets/`). Run them as `node refine/<name>.mjs` from `ratings/pdf-dark/`.

## 9. If M2 is not wanted: the constants-only change

No pixel rule can raise text and deepen fills at once, so a change of constants has to pick one. Measured with M's fold in Dark (`yLight` is the luminance of the brightest hues):

| `yLight` | green text | orange text | yellow line | black on yellow | on green | on sky | on blue `#0070c0` |
|---|---|---|---|---|---|---|---|
| 0.13 (shipped) | 3.91 | 3.74 | 2.82 | 4.70 | 3.40 | 3.31 | 2.42 |
| 0.16 (SPEC 10.4's half step) | 4.35 | 3.93 | 3.30 | 4.03 | 3.05 | 3.06 | 2.33 |
| 0.11 | 3.59 | 3.63 | 2.52 | 5.28 | 3.70 | 3.49 | 2.51 |

Neither is worth shipping on its own: each buys about 0.4 on one of QA's two complaints and loses as much on the other, and neither moves black on blue or green text near 5.5. If only constants may change, take `yLight` 0.16 (scale Night's 0.10 by the same factor, to 0.123), because coloured text is on far more slides than text on a fill, and expect check 83 to fail again on L14-12.
