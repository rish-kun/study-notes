# Dark slides: prototypes and visual bake-off

Seven candidate transforms were rendered on 20 test slides, and the best one on all 339 slides of the course. Everything here is plain node (standard library only) plus `dwebp`, `cwebp` and poppler. Nothing was installed and no browser was used.

## 1. Verdict

**Winner: E, "recomposite plus fill rule".** It has three parts:

1. **Stroke rule** for everything drawn on paper: un-mix each pixel from white into "coverage" and "pure ink colour", give the ink a designed dark theme colour, and composite it again on the dark paper.
2. **Fill rule** for pixels inside flat coloured fills (callouts, table cells, diagram highlights): the fill goes to a mid tone and whatever sits on it keeps its lightness order, so text on a fill stays readable.
3. **Protection** for photographs, panels that are already dark, and coloured boxes with white text: they are left as they are, dimmed to 0.88 like the site does today.

The per pixel part is a pure function of the colour, so one result per distinct colour is enough. Measured in plain JS: 3 to 7 ms per 1280 x 720 slide, plus about 40 ms once per slide for the analysis that finds fills and photos.

Runner up: **G** (E, but saturated boxes keep their original look). It reads better on a few callouts but its class decision is fragile (section 7). The baseline A and the simple remaps B and C all destroy photographs and the title slides.

What I could not check: anything in a browser (canvas timing, WebGL, how the panel scales the result). The WebGL numbers in section 8 are estimates, not measurements.

## 2. Test set

Chosen from thumbnails of all 339 slides and from a numeric scan (`scan.mjs`, results in `scan.json`). The scan's outliers are all in the set or represented by a twin: the 9 title slides (mean luminance 88, 1.5 percent white), the 4 "second" slides (34 percent white), L1-8 (most colours, 8943 five bit bins), L1-9 (most mid grey), L7-25 (least white of the content slides). The median slide is 90 percent white with 406 colour bins.

| Slide | Stored as | Why |
|---|---|---|
| L1-1 | lossy | photo title, already dark |
| L1-2 | lossy | photo on the top half, text below |
| L1-4 | lossy | bullets beside two book cover photographs (JPEG in the PDF) |
| L1-6 | lossless | green callout boxes with black text |
| L1-8 | lossy | screenshot of a blue chart (most colours in the course) |
| L1-9 | lossy | grey scatter chart on white (most mid grey) |
| L1-31 | lossless | table, green and blue boxes, red text on the boxes |
| L1-40 | lossy | table screenshot |
| L4-13 | lossless | code in green and blue monospace |
| L7-7 | lossless | number slide, orange monospace digits |
| L7-9 | lossless | arithmetic, a green highlight box with red and black text |
| L7-25 | lossy | table with blue header rows (least white) |
| L12-8 | lossless | plain coloured bullets |
| L12-21 | lossless | colour coded datapath (green, cyan, orange) |
| L14-12 | lossless | table with yellow, cyan, green and orange cells |
| L16-10 | lossless | FSM diagram with red and blue labels |
| L16-26 | lossless | microprogram table with coloured rows |
| L18-30 | lossy | faint raster line art datapath |
| L18-38 | lossless | colour coded pipeline (orange, yellow, cyan fills under black line art) |
| L18-53 | lossy | faint grey and orange diagram |

Extra slides looked at for single questions: L1-7 (white text on a green box), L18-4, L13-9, and every slide of L1 and L16 as thumbnails of E.

## 3. The transforms, exactly

Theme (Dark): paper `#1c1f23` (the site's `--surface`), ink `#e9e6e0` (`--text`). In OKLab: Lp = 0.236, Li = 0.925. Night uses paper `#131416` and ink `#d6d3cd`. All colour maths is in `lib/oklab.mjs` and `lib/transforms.mjs`; constants are the object `K` at the top of `transforms.mjs`.

`smoothstep(a, b, x)` and `mix(a, b, t)` have their usual meaning. "fit" means: convert OKLab to sRGB, and if the colour is outside the gamut, reduce chroma by bisection (12 steps) until it fits, keeping L and hue.

**A, CSS baseline.** `invert(1) hue-rotate(180deg)` on gamma values: `c = 1 - c`, then the matrix rows (-0.574, 1.430, 0.144), (0.426, 0.430, 0.144), (0.426, 1.430, -0.856), clamped.

**B, OKLab lightness remap.** `L' = Lp + (Li - Lp) * (1 - L)`, a and b kept, RGB clipped.

**C, curve plus chroma band.** With `t = 1 - L` and `C = hypot(a, b)`:

- neutral curve `fN = mix(0.6 * t, t^0.80, smoothstep(0, 0.10, t))`, `LN = Lp + (Li - Lp) * fN` (a toe so near white compression noise is not amplified, then a mid tone lift);
- chromatic band `LC = 0.84 - (0.84 - 0.46) * L^2`;
- `L' = mix(LN, LC, s)` with `s = smoothstep(0.02, 0.10, C)`;
- neutrals take the theme tint (paper tint at t = 0, ink tint at t = 1), then fit.

**D, C plus regions.** C everywhere except protected pixels (class 3 of the analysis, section 4), which get `rgb * 0.88`.

**E, recomposite plus fill rule (winner).**

Stroke rule, for class 0 (paper side). W is the paper colour (white here), all in gamma sRGB:

```
alpha = max over channels of (W_c - P_c) / W_c          (coverage of ink over paper)
K     = W + (P - W) / alpha                             (the pure ink colour; one channel is 0)
(Lk, ak, bk) = oklab(K);  Ck = hypot(ak, bk);  s = smoothstep(0.02, 0.10, Ck)
Lb    = Lk >= 0.72 ? min(Lk, 0.86) : 0.72 + 0.08 * (1 - Lk / 0.72)
K'    = fit(mix(Li, Lb, s), ak + (1 - s) * a_ink, bk + (1 - s) * b_ink)
P'    = paper + alpha^0.8 * (K' - paper)                (gamma space)
```

So black ink becomes the theme ink, dark saturated inks (navy, dark red) are lifted into 0.72 to 0.80, and light saturated strokes (yellow, cyan, orange lines) keep their own lightness up to 0.86. The coverage is carried over, which is why anti-aliased edges stay clean. The exponent 0.8 thickens faint strokes slightly (1.0 is exact coverage; compare in `sheets/overview-coverage-boost.png`). For a paper colour that is not white the same formula works, with `(P_c - W_c) / (1 - W_c)` for channels above the paper.

Fill rule, for classes 1, 2 and 4 (inside a flat fill):

```
s  = smoothstep(0.02, 0.10, chroma(P))
LF = 0.46 + (Li - 0.46) * (1 - L)                       (lightness order kept, on a raised floor)
P' = mix(stroke(P), fit(LF, a, b), s)
```

Neutral pixels (s = 0) get exactly the stroke rule, so a black glyph that straddles the edge of a fill has no seam. Chromatic pixels land between 0.46 (a yellow fill) and 0.80 (navy).

Protected, class 3: `rgb * 0.88`.

**F, recomposite plus sticker fills.** As E, but every saturated fill (classes 2 and 4) keeps its polarity: `rgb * 0.85`. Plain fills use the stroke rule.

**G, hybrid.** As E, but saturated fills that are shaped like a box (class 2: the fill covers at least 80 percent of its bounding box) are stickers (`rgb * 0.85`); irregular saturated fills (class 4, diagram highlights) get the fill rule.

## 4. The per slide analysis (D to G)

`analyse()` in `lib/transforms.mjs`, pixels only, no PDF needed. About 40 ms per slide in node.

1. **Paper colour:** the fullest 5 bit colour bin among the light ones (every channel at least 200). If no light bin covers 5 percent, the slide has no paper (title slides) and W is white. If the fullest bin of all is dark and covers over 30 percent, the slide is a dark deck and is left alone (not exercised by this course).
2. **Paper mask:** a pixel is paper when its coverage is under 0.06 and at least 40 percent of its 13 x 13 window is also near white (so white text on a coloured bar is not paper).
3. **Fill mask:** morphological opening of the non paper mask with a 13 x 13 square (three box filters over integral images). Text and lines thinner than 13 px vanish; flat fills, thick highlight strokes and pictures stay, with exact edges.
4. **Connected components** of the fill mask, each with a 4 bit colour histogram. From it: `n90` (colour clusters needed to cover 90 percent; a bin next to a fuller one joins it, so lossy noise around a flat colour counts once), and the shares of dark, light neutral, saturated and dark ink pixels.
5. **Kinds:**
   - `photo`: area at least 2500 px, both sides at least 80 px, fills 75 percent of its bounding box, n90 at least 8, under 35 percent light neutral pixels (a white screenshot is a document, not a photo);
   - `dark`: at least 60 percent of pixels under L 0.55 and at least 1.5 percent light pixels (white text), area at least 3000 px, both sides at least 28 px;
   - `lighton`: a saturated box with light text and under 1 percent dark ink (white on green);
   - `sat`: at least half of the non ink pixels have chroma over 0.07;
   - `plain`: the rest.
6. **Class map:** photo, dark and lighton are class 3 (with their holes filled, so white clouds or white text inside stay with the region); sat is class 2 (boxy) or 4 (irregular); plain is class 1. Components under 900 px or under 24 px on a side stay class 0 (they are bold glyphs).

Over the whole course (`allscan.mjs`, `allscan.json`): 22 photo regions, 5 dark, 2 lighton, 159 sat and 142 plain, not counting the logo. The logo banner is `lighton` on all 325 slides that have it, so it looks the same everywhere. 25 slides have a protected region besides the logo, and the list is what a person would expect: the 9 title slides, the 4 second slides, the book covers, the three blue charts, the dark header rows of L16-16 to 18, two boxes with white text (L1-7, L7-11), and four multi colour boxes on three slides (see failure cases).

**Cross check with the PDF** (`pdfboxes.mjs`, `pdfboxes.json`): `pdftohtml -xml` gives each embedded image's box and file type, `pdfimages -list` its encoding. On the 20 test slides every JPEG that is a real photograph was protected by the pixel rule, with boxes within 2 px (L1-4: PDF 972,156 296x416 against pixels 974,157 292x415). Three useful facts:

- JPEG alone is not enough: L1-9 and L7-25 are JPEG screenshots on white and should be transformed (the pixel rule does that).
- The PDF box can be larger than what shows: L1-2's JPEG box is the full page but only the top 450 px are visible.
- One disagreement: L14-12's coloured table is vector in the PDF but the pixel rule calls it a photo (n90 = 11). A build step that has the PDF can veto "photo" where no JPEG box overlaps.

`pdftohtml` hung once on a two page range and was killed; `pdfboxes.mjs` runs one page at a time with a 25 s limit.

## 5. Scores

Overall score per slide, 0 to 5, from my own reading of the sheets (full sheets, and 1:1 crops for edges).

| Slide | A | B | C | D | E | F | G | Note |
|---|---|---|---|---|---|---|---|---|
| L1-1 | 1 | 1 | 1 | 5 | 5 | 5 | 5 | A, B, C turn the navy banner white and wash out the photo |
| L1-2 | 1 | 2 | 1 | 5 | 5 | 5 | 5 | tower becomes a negative without protection |
| L1-4 | 1 | 1 | 1 | 4 | 5 | 4 | 5 | book covers become light blue negatives in A, B, C |
| L1-6 | 4 | 3 | 2 | 2 | 4 | 4 | 4 | C: light text on bright green |
| L1-8 | 1 | 1 | 1 | 5 | 5 | 5 | 5 | blue chart inverted to pale without protection |
| L1-9 | 4 | 3 | 4 | 4 | 4 | 4 | 4 | grey chart reads fine inverted |
| L1-31 | 4 | 3 | 3 | 3 | 4 | 4 | 4 | red headings on the boxes |
| L1-40 | 4 | 3 | 4 | 4 | 4 | 4 | 4 | |
| L4-13 | 4 | 2 | 4 | 4 | 5 | 5 | 5 | B: green code is dim |
| L7-7 | 4 | 2 | 4 | 4 | 5 | 5 | 5 | B: orange digits are dim |
| L7-9 | 4 | 3 | 2 | 2 | 3 | 5 | 5 | red on green: E is readable but weak |
| L7-25 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | the mid blue row is poor in the original too |
| L12-8 | 4 | 3 | 5 | 5 | 5 | 5 | 5 | |
| L12-21 | 4 | 3 | 4 | 4 | 5 | 3 | 5 | F: black cores inside the highlights |
| L14-12 | 4 | 3 | 2 | 2 | 4 | 4 | 4 | C, D: light text on bright cells; E keeps this table as it is (photo rule, see failure case 5) |
| L16-10 | 4 | 3 | 4 | 4 | 4 | 4 | 4 | |
| L16-26 | 4 | 3 | 3 | 3 | 4 | 1 | 3 | F: light text on bright yellow rows; G: rows differ in polarity |
| L18-30 | 4 | 2 | 4 | 4 | 4 | 4 | 4 | faint lines stay faint |
| L18-38 | 4 | 2 | 4 | 4 | 4 | 1 | 4 | F breaks labels and outlines (see crop) |
| L18-53 | 4 | 2 | 3 | 3 | 3 | 3 | 3 | faint in the original |
| **Total / 100** | **67** | **48** | **59** | **74** | **85** | **78** | **86** | |

By criterion (0 to 5, over the set):

| Criterion | A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|---|
| Readability of coloured text | 4 | 2 | 4 | 4 | 5 | 4 | 5 |
| Faithfulness of meaning colours | 3 | 2 | 3 | 3 | 4 | 5 | 4 |
| Photo handling | 0 | 0 | 0 | 5 | 5 | 5 | 5 |
| Diagram legibility | 4 | 3 | 4 | 4 | 5 | 2 | 5 |
| Edges and compression noise | 4 | 4 | 4 | 4 | 5 | 2 | 4 |
| Comfort (no glare) | 2 | 4 | 4 | 4 | 4 | 3 | 4 |

Why E over G although G scores one point more: G decides per region whether a box is a sticker, and on L16-26 a saturation share of 0.488 against the 0.50 threshold made three rows of one table deep and the others bright. E has one rule for every fill, so it cannot disagree with itself. G is worth keeping as an option if readers ask for callouts in their original colours.

Why A is not as bad as its reputation on text slides, and still loses: it keeps contrast high, but the background is pure black (not the site's), it cannot protect photos (CSS filters have no regions), and yellow and light green fills nearly vanish (yellow 1.3:1, table in section 9).

## 6. Contact sheets

All under `proto/sheets/` (about 27 MB of PNG; they are regenerated by the scripts, so they need not be committed).

- `sheet-<key>.png`, one per test slide: Original, A, B / C, D, E / F, G, class map. Each panel is the slide at half size.
- `crop-<key>.png`: 1:1 crops (Original, C, D / E, F, G) for edges and small text.
- The ones that decide the bake-off:
  - `sheets/sheet-L18-38.png` and `sheets/crop-L18-38.png` (colour coded pipeline: F fails, E and G hold);
  - `sheets/sheet-L1-4.png` and `sheets/sheet-L1-2.png` (photographs);
  - `sheets/sheet-L7-9.png` and `sheets/crop-L7-9.png` (text on a coloured box, and edge quality);
  - `sheets/sheet-L14-12.png`, `sheets/crop-L14-12.png`, `sheets/sheet-L16-26.png` (tables);
  - `sheets/sheet-L12-8.png` (plain bullets), `sheets/sheet-L18-30.png` (faint line art).
- `overview-ABCD-1.png`, `overview-ABCD-2.png`: A to D on the eight slides whose full sheets are less interesting.
- `overview-rest-E.png`: original against E on the same eight.
- `overview-boxes-E.png`: original against E on four callout slides (L1-7, L1-6, L18-4, L13-9).
- `overview-coverage-boost.png`: E with coverage exponent 1.0 (left) against 0.8 (right).
- `overview-night-E.png`, `sheets-night/`: E in the Night palette.
- `deck-<L>-E.png`: E on every slide of each deck as thumbnails (the bulk check).

## 7. Remaining failure cases of E

1. **Coloured text on a coloured fill** (L7-9 red on green, L1-31 red headings): readable but weak, because fill and text both end in the mid range. Red on light green was only 2.3:1 in the original. G keeps the original here.
2. **Black text on a mid tone fill** (L1-6, second box, green `#00b050`): the fill lands at L 0.62 and the text at 0.925, about 2.7:1 (it was about 7:1). Light fills are fine (yellow 5.3:1, cyan 4.5:1, orange 4.2:1). A steeper fill curve (a lower floor with an exponent on `1 - L`) would trade duller fills for more contrast here; I did not render that variant.
3. **Yellow and orange fills turn olive and brown** at mid lightness. Hue order is kept and the colours stay distinct (L18-38), but "yellow" as such is lost. Yellow lines on paper stay yellow.
4. **Same colour, two renderings:** a thin orange line (stroke rule, bright) and a thick orange highlight or filled shape (fill rule, mid tone) differ in lightness in one diagram.
5. **Photo detection by pixels is a threshold** (n90 at least 8). Two known effects: multi colour boxes are kept as stickers (L14-12 table, L13-9 green callout, two boxes on L1-42), which is acceptable but inconsistent with their neighbours; and L1-2's photograph sits at n90 = 10, close to the limit. A build step with the PDF should use the JPEG boxes as a second signal.
6. **Faint line art stays faint** (L18-30, L18-53). Contrast is the same as the original's, but light thin lines on dark look weaker, and the slide panel shows slides at about half size. The 0.8 coverage exponent helps a little. The large view is where these slides read well.
7. **Small pictures** (under 80 px on a side) get the fill rule and will look odd. None in this course.
8. **Not tested, because this course has none:** dark themed decks (the gate is written but unexercised), scanned handouts with grey or uneven paper (the paper estimate is a single colour), Beamer decks, and charts whose colours are data.
9. **Lossy sources:** the transform runs on the decoded lossy image. I saw no ringing made visible in the sheets, but protected regions keep whatever artefacts the WebP has.

## 8. Speed

`bench.mjs`, ten slides (six lossless, four lossy), 1280 x 720, node 26 on this Mac, one core, median of five runs:

| Step | Median | Range |
|---|---|---|
| `analyse()` (class map) | 40.5 ms | 33 to 49 |
| per pixel, full maths for every pixel | 39.1 ms | 15 to 225 |
| per pixel, one result per distinct colour in a `Map` (fresh per slide) | 7.1 ms | 4.5 to 23 |
| per pixel, persistent `Int32Array(2^24)` cache, first slide | 4.8 ms | 3.2 to 15 |
| per pixel, the same cache when warm | 3.3 ms | 3.1 to 3.7 |
| 33^3 LUT, trilinear | 13.7 ms | 12 to 14 |
| 64^3 LUT, nearest | 3.6 ms | 3.2 to 5.9 |

LUT error against the exact result: 33^3 trilinear, mean 0.13 levels but up to 14; 64^3 nearest, mean 0.27, up to 20. The large errors are near white, where the un-mix divides by a small coverage. The per colour cache is exact and faster, because slides have few colours (600 to 900 on lossless slides, up to 84,000 on photo slides).

So a canvas 2D version costs about 45 to 50 ms the first time a slide is shown (analysis plus transform) and can then be cached. Browser overhead for `drawImage`, `getImageData` and `putImageData` is not included; I expect a few ms each but did not measure it.

**WebGL estimate (not measured).** The stroke and fill rules are about 60 arithmetic operations and two cube roots per pixel, with a 12 step loop for the gamut fit; a fragment shader would run that on 0.92 megapixels in well under a millisecond of GPU time on any laptop GPU, plus 1 to 3 ms to upload the slide as a texture. But it still needs the class map as a second texture, and the class map comes from the CPU analysis (or from the build), so WebGL saves at most the 3 to 7 ms that the cached JS path costs. My estimate is 2 to 5 ms per slide against 3 to 7 ms. I would not add WebGL for this.

## 9. Bytes and colours

**Pre-rendered dark WebPs** (`bytes.mjs`): E encoded with the build's own rule (lossless `-z 8` against lossy `-q 75 -sharp_yuv -m 6`, keep the smaller).

| Slide | Original | Dark | Ratio |
|---|---|---|---|
| L12-8 | 49,442 | 48,714 | 0.99 |
| L7-9 | 45,184 | 44,932 | 0.99 |
| L14-12 | 36,440 | 37,212 | 1.02 |
| L18-38 | 24,582 | 24,870 | 1.01 |
| L12-21 | 24,642 | 24,984 | 1.01 |
| L16-26 | 40,702 | 40,584 | 1.00 |
| L1-4 | 44,774 | 43,982 | 0.98 |
| L18-30 | 19,044 | 19,730 | 1.04 |
| L7-25 | 50,792 | 44,548 | 0.88 |
| L1-8 | 59,120 | 57,394 | 0.97 |
| Total | 394,722 | 386,950 | 0.98 |

A dark slide costs the same as the light one, so shipping both doubles the slide bytes (about +10.3 MB on 10.5 MB, against a 10.1 MB budget). Transforming in the browser costs no bytes.

**Class maps as shipped data:** one byte per pixel, deflated, for all 339 slides: 477,858 bytes (637,592 as base64 in the HTML), 1.1 to 3.7 KB per slide. That is 4.6 percent of the slide bytes and would save the 40 ms analysis. No slide has an empty map (the logo is on nearly all of them). Computing the map in the browser costs no bytes.

**What the rules do to the deck's own colours** (`colours.mjs`; contrast is WCAG, against each candidate's own dark background; "ink" is theme ink on a fill of that colour):

| Source | on white | A | B | C | E stroke | E fill, ink on it |
|---|---|---|---|---|---|---|
| black `#000000` | 21.0 | `#ffffff` 21.0 | `#e6e6e6` 13.3 | `#e9e6e0` 13.3 | `#e9e6e0` 13.3 | |
| navy `#001f5f` | 15.4 | `#c5e4ff` 15.9 | `#80abf6` 7.1 | `#a0c2ff` 9.2 | `#8ab4ff` 7.9 | `#9abeff` 1.5 |
| dark red `#c00000` | 6.5 | `#ffadad` 11.9 | `#d92e22` 3.4 | `#ff8170` 6.8 | `#ff8170` 6.8 | `#ff5d4c` 2.4 |
| red `#ff0000` | 4.0 | `#ff9292` 9.8 | `#cc0000` 2.8 | `#ff5d4c` 5.5 | `#ff7968` 6.5 | `#ff170f` 3.1 |
| blue `#0070c0` | 5.1 | `#43b3ff` 9.1 | `#1076c7` 3.5 | `#58adff` 7.0 | `#5fb0ff` 7.2 | `#429cef` 2.3 |
| green `#00b050` | 2.9 | `#00a848` 6.7 | `#00740f` 2.8 | `#10b454` 6.0 | `#32c564` 7.3 | `#00a048` 2.7 |
| light green `#92d050` | 1.8 | `#1e5c00` 2.6 | `#1c5200` 1.8 | `#5c9400` 4.5 | `#529616` 4.5 | `#528500` 3.6 |
| orange `#ffc000` | 1.6 | `#7f4000` 2.6 | `#612800` 1.4 | `#977100` 3.7 | `#ffc000` 10.1 | `#8a6600` 4.2 |
| yellow `#ffff00` | 1.1 | `#252500` 1.3 | `#302300` 1.1 | `#636300` 2.6 | `#dada00` 11.0 | `#606000` 5.3 |
| cyan `#00ffff` | 1.3 | `#006d6d` 3.4 | `#004146` 1.5 | `#007b7b` 3.3 | `#00eeee` 11.4 | `#007373` 4.5 |
| mid grey `#808080` | 3.9 | `#7f7f7f` 5.2 | `#676767` 2.9 | `#767777` 3.7 | `#91918f` 5.2 | |
| white `#ffffff` | 1.0 | `#000000` | `#1f1f1f` | `#1c1f23` | `#1c1f23` | |

Every saturated text colour of this deck ends at 6.5:1 or better under the stroke rule (dark red was 6.5:1 on white, red 4.0:1, green 2.9:1). The landing colours are close to the site's own dark tokens (`--warn #e58e88`, `--accent #80b6dc`, `--ok #74c394`). B is the candidate that fails on coloured text (dark red 3.4:1, green 2.8:1).

## 10. Tuned constants of the winner

From `K` in `lib/transforms.mjs`:

| Constant | Value | Meaning |
|---|---|---|
| paper, ink | `#1c1f23`, `#e9e6e0` | theme (Night: `#131416`, `#d6d3cd`) |
| `C0`, `C1` | 0.02, 0.10 | chroma range over which a colour counts as chromatic |
| `SB_LO`, `SB_HI`, `SB_LIFT` | 0.72, 0.86, 0.08 | lightness band of chromatic inks on paper |
| `GA` | 0.8 | coverage exponent (1.0 is exact) |
| `CHROMA` | 1.0 | chroma scale before the gamut fit |
| `FILL_LO` | 0.46 | lightness of the lightest chromatic fill |
| `PROTECT_DIM` | 0.88 | protected regions (same as the site's `brightness(0.88)`) |
| `AP`, `R`, `PAPER_LOCAL`, `CORE` | 0.06, 6, 0.40, 0.985 | paper and fill masks |
| `FILL_MIN_AREA`, `FILL_MIN_SIDE` | 900, 24 | smaller components stay on the paper side |
| `PHOTO_MIN_AREA`, `PHOTO_MIN_SIDE`, `PHOTO_RECT`, `PHOTO_N90`, `PHOTO_LIGHT_MAX` | 2500, 80, 0.75, 8, 0.35 | photo test |
| `DARK_SHARE`, `DARK_L`, `DARK_LIGHT_MIN`, `DARK_MIN_AREA`, `DARK_MIN_SIDE` | 0.60, 0.55, 0.015, 3000, 28 | already dark test |
| `LIGHTON_INK_MAX`, `SAT_C`, `SAT_SHARE` | 0.01, 0.07, 0.50 | light text on a coloured box |

Tuning history that matters to an implementer:

- A fill band of 0.50 to 0.58 for every chromatic fill made red text on a green box unreadable; keeping the lightness order (the current rule) fixed it.
- A first photo test on raw colour bins called 94 lossy logos and several lossy diagrams photos; clustering the bins and requiring a boxy shape of at least 80 px fixed that.
- Taking the fullest colour bin as paper broke the title slides (navy was taken for paper); paper must be light.
- Small dark blobs must not count as "already dark": they are bold glyphs, and protecting them left black letters with white holes.

## 11. Code, for porting

All in `proto/`, run with `node proto/<file>` from the course folder (paths inside are absolute).

| File | What it does |
|---|---|
| `lib/oklab.mjs` | sRGB, OKLab, gamut fit |
| `lib/transforms.mjs` | the candidates, `analyse()`, constants `K`, themes |
| `lib/img.mjs` | `dwebp` decode to PPM, PNG encoder (zlib), resize, crop, bitmap font |
| `testset.mjs` | the 20 test slides |
| `scan.mjs`, `scan.json` | numeric scan of all 339 slides |
| `thumbs.mjs` | thumbnails of the originals per deck (to `/tmp/pdfdark-proto`) |
| `render.mjs`, `regions.json` | sheets and crops for the test set, analysis output |
| `overview.mjs` | ad hoc side by side sheets |
| `allscan.mjs`, `allscan.json` | analysis and E thumbnails for every slide |
| `bench.mjs` | timings and LUT error |
| `bytes.mjs` | WebP sizes and class map sizes |
| `pdfboxes.mjs`, `pdfboxes.json` | PDF image boxes against the pixel classes |
| `colours.mjs` | the colour table of section 9 |

To port E: `makeStroke`, `makeDeep`, `makeDim`, `coverage`, `estimatePaper`, `analyse`, `fillHoles` and `oklab.mjs` are everything. `mapByClass` with one cache per class is the whole render loop.
