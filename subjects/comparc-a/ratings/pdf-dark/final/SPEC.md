# Dark slides: final spec

This is the one document the engineers build from. It replaces the three proposals where they differ. Paths are relative to `subjects/comparc-a/` unless they start with `skill/`.

Reference code for everything below is in `ratings/pdf-dark/final/scripts/`. It runs with plain node, and the TypeScript port must give the same numbers (`final/golden.json`).

## 0. Decisions in one page

| Question | Decision |
|---|---|
| Which transform | **M**: the fold of the colour proposal, with three changes (a warm hue warp that fixes the olive fills, E's stroke weight for faint lines with a toe, lower hue luminances in Night). E's fill rule and its per slide class map are not built. |
| What is left alone | Pictures: boxes from the PDF, each decided by the pixels inside it. Dark panels (dark table headers, white text on a coloured box): found from pixels at build time. A page that is already dark: the whole slide. All of it is build time metadata; the page never analyses a slide. |
| Where it runs | In the browser, main thread, on the decoded shipped WebP, once per slide, cached as object URLs of BMP images. No second image set. |
| Data | A new file `web-content/slides/dark.json` (about 12 KB for this course). `index.json` and the WebPs do not change. |
| Setting | "Slide colours" in the Aa panel: Match theme, Original, Dark. Default: Match theme. Shared across the parts of a course. |
| Night | No fourth option. Dark slides use the Night palette while the site is in Night. |
| Escape hatch | An "Original" toggle on the slide, remembered per slide. An author override in `notes.json`. |
| Print | Always the original. |
| Cost | 3 to 8 ms per slide for the pass and 2 ms for the BMP (node, Apple M4), 24 to 30 ms once per palette to build a table. No bytes added to the page besides the script and the 12 KB. |

What nobody has checked: anything in a browser. Section 8 lists the browser checks.

## 1. Head to head: the fold against E

### 1.1 What was run

- Both transforms ran from their own scripts (`colour/scripts/dark.mjs` and `proto/lib/transforms.mjs`), on 28 slides decoded from `web-content/slides` with `dwebp`. The set is the union of both test sets plus the failure cases each report named (`final/scripts/hardset.mjs`).
- Sheets: `final/sheets/h2h-<key>.png` (Original, Fold, E, M at half size) and `final/sheets/crop-<key>.png` (the same four at 1:1) for all 28. Six more in the Night palette (`h2h-<key>-night.png`).
- M on every slide of the course: `final/sheets/deck-<L>-M.png` (339 thumbnails) and `final/plans.json` (what the build would store).
- What I looked at: 24 of the 28 slides, as a half size sheet, a 1:1 crop or both (20 half size sheets, 9 crops), the L7 and L18 deck sheets, one Night sheet (L14-12), and one off sheets for the constants I tuned (stroke exponent on L18-30, fill depth on L18-38, ink brightness on L4-13 and L1-6). Not looked at: the sheets of L1-1, L7-30, L13-9 and L14-20, the other seven deck sheets, and five of the six Night sheets. Everything was read as PNG through an image tool, not on a display.

### 1.2 Verdict per point

| Point | Fold | E | Decision for M |
|---|---|---|---|
| Flat colour fills with black text | One rule for every pixel. Black on yellow 4.7, lime 5.5, gold 4.1, green 3.4, cyan 4.6. | Fill rule. 5.3, 3.6, 4.2, 2.8, 4.6. Weaker on lime and green. | Fold. |
| Yellow and orange turn olive or brown | Yellow `#696900`, gold `#8d6900`: olive and khaki. | `#606000`, `#8a6600`: the same. | Fixed by the hue warp (1.3). Yellow `#825f00`, gold `#9e6000`, orange `#bf6100`: amber to burnt orange. Contrast is unchanged, because only the hue moves. |
| Red on yellow | 3.7 before, 1.9 after. | 1.7. | 2.0. No pixel rule can fix this: a yellow fill has to go dark so that light text reads on it, and red text has to go light. Hue contrast remains (salmon on amber). Not in this course on yellow. |
| Red on lime (L7-9, L1-31; in this course) | 2.2 before, 2.3 after. | **1.1**: the red heading almost disappears into the green box (`h2h-L7-9.png`, `h2h-L1-31.png`). | 2.1, as weak as the original and no weaker. Fold. |
| Black text on a green fill (`#00b050`, L1-6) | 7.3 before, 3.4 after. | 2.8. | 3.4. Fold. |
| The same colour as a line and as a fill | The same result. | Two results in one diagram: a thick orange path has a bright core and a brown border, and a thin orange line is bright (`crop-L12-21.png`, `crop-L18-38.png`). | Fold. |
| Bright highlight lines (yellow, cyan, pure green on paper) | Muted: 2.8 to 3.0 against the paper (they were 1.1 to 1.4 on white). | Vivid: 11 to 12. This is E's one real advantage. | Fold, because a pixel cannot tell a yellow line from a yellow fill, and a vivid fill makes its text unreadable. Listed for the user (section 10). |
| Faint line art (L18-30, L18-53) | Exact coverage: thin grey lines stay thin. | Coverage to the power 0.8: slightly bolder, mid grey ink 5.2 against 4.3. | Take E's exponent (`cover: 0.8`), with a toe so that it does not act on the first few levels next to white, where lossy compression noise lives. Compared at 1.0, 0.8 and 0.7 on L18-30; 0.8 is bolder with no visible blur. |
| Photo threshold: L1-2 | PDF box, kept, white panel cut out. Clean. | Pixels only, n90 = 10 against a limit of 8. Clean here, but close. | PDF box plus cut. |
| Photo threshold: L14-12 and L16-26 | Both tables are vector, so both are folded. Consistent. | L14-12 is called a photo (n90 = 11) and stays a bright table on a dark slide; L16-26 is folded. Inconsistent. | Fold both. |
| Dark table headers (L16-16 to 18), white text on green (L1-7) | Folded: a navy header becomes a bright sky blue bar with dark text. Readable (6.1) but glaring and unlike the slide. | Left alone, dimmed. Looks like the slide. | Take E's detection, at build time only, with one more test so a light box is never kept (1.4). |
| Picture boxes from the PDF or from pixels | PDF boxes, decided by pixels. | Pixels only. | Both, each for what it is good at (1.4). |
| Edges of kept pictures | A white rim of 3 px stays around the book covers of L1-4, because the PDF box holds a white margin (`crop-L1-4.png`, Fold panel). | No rim. | PDF box, trimmed (1.4). No rim. |
| Speed at view time | 3 to 8 ms. | 3 to 7 ms plus 40 ms of analysis per slide, or 478 KB of class maps in the page. | Fold: rectangles only. |

Why the fold wins overall: it is one function of one pixel, so it can never disagree with itself inside a slide, and what it needs from the build is a short list of rectangles. E's better moments (vivid lines, dark headers kept, bolder faint strokes) come from knowing regions. Two of the three could be moved into M without a class map, and were.

### 1.3 The pixel function (exact)

Inputs r, g, b are sRGB bytes. B is the colour white paper becomes, F the colour black ink becomes, both as bytes. All mixing is on gamma encoded values. Reference: `final/scripts/fold2.mjs`.

Palettes:

| Palette | B (paper) | F (ink) | F on B | Kept pixels multiplied by | Overrides of the constants |
|---|---|---|---|---|---|
| `dark` | `#1c1f23` | `#e9e6e0` | 13.3 | 0.88 | none |
| `night` | `#131416` | `#d8d5ce` | 12.6 | 0.70 | `yDark: 0.33`, `yLight: 0.10` |

B and F are the site's `--surface` and `--text`. The multipliers are what `styles/slides.css` does to slides today, so a kept picture looks as it does now.

Constants (`FOLD`):

| Name | Value | Meaning |
|---|---|---|
| `yDark` | 0.40 | luminance given to the darkest pure hue (blue) |
| `yLight` | 0.13 | luminance given to the brightest pure hues (yellow, cyan, green) |
| `yPow` | 2.5 | how fast the luminance falls between them |
| `gamma` | 1.5 | how fast a blackened hue goes toward F |
| `white` | 0.98 | white point |
| `black` | 0.02 | black point |
| `core0`, `core1` | 3, 12 | chroma coring range, byte levels |
| `cover` | 0.8 | exponent on ink coverage (1 is exact coverage) |
| `toe` | 0.10 | below this coverage the exponent fades out |
| `chromaGain` | 1 | chroma limit of a rim colour, as a multiple of the source hue's chroma |
| `warp` | `[[29,0],[55,-6],[86,-18],[110,-26],[126,-8],[136,0]]` | hue warp: OKLab hue of the source in degrees, and the shift in degrees |

Per pixel:

```
mx = max(r,g,b)   mn = min(r,g,b)   c = mx - mn

coverage curve (bolder faint strokes, but exact next to white)
  cov(a) = a                                       if a <= 0 or cover = 1
  cov(a) = a ^ cover                               if a >= toe
  cov(a) = a + (a ^ cover - a) * t*t*(3 - 2t), t = a / toe     otherwise

coring
  s = 0                                   if c <= core0
  s = 1                                   if c >= core1
  s = t*t*(3 - 2t), t = (c - core0)/(core1 - core0)   otherwise

grey result (needed when s < 1)
  y  = (0.299 r + 0.587 g + 0.114 b) / 255
  ag = cov(min(1, (1 - min(1, y / white)) / (1 - black)))
  G  = B + (F - B) * ag
  if s = 0: out = G

chromatic result
  w  = min(1, (mn / 255) / white)                 share of paper
  k  = min(1, (1 - mx / 255) / (1 - black))       blackness
  position on the rim, 0..1530, order R Y G C B M:
    mx = r:  g >= b ? 255 (g - mn)/c        : 1530 - 255 (b - mn)/c
    mx = g:  r >= b ? 510 - 255 (r - mn)/c  : 510 + 255 (b - mn)/c
    mx = b:  g >= r ? 1020 - 255 (g - mn)/c : 1020 + 255 (r - mn)/c
  Q  = RIM[position], linear interpolation between the two neighbours
  v  = (c/255) / (c/255 + k)
  u  = 1 - (1 - v) ^ gamma
  a  = cov(1 - w)
  col = B + ((F + (Q - F) * u) - B) * a

out = G * (1 - s) + col * s          each channel rounded, clamped to 0..255
```

The rim table has 1531 entries of three floats (0 to 255), plus one spare copy of the last entry so the interpolation at 1530 can read its neighbour. For i from 0 to 1530, with `sec = floor(i / 255) mod 6` and `t = i mod 255`:

```
q   = [[255,t,0], [255-t,255,0], [0,255,t], [0,255-t,255], [t,0,255], [255,0,255-t]][sec]
h   = OKLab hue of q in degrees (0..360),   Cq = OKLab chroma of q
Yq  = WCAG relative luminance of q
rel = clamp((Yq - 0.0722) / (0.9278 - 0.0722), 0, 1)
Y'  = yLight + (yDark - yLight) * (1 - rel) ^ yPow
h'  = h + shift(h)        shift is piecewise linear between the warp anchors, 0 outside 29..136
RIM[i] = 255 * hueAtLuminance(h', Y', Cq * chromaGain)
```

`hueAtLuminance(h, Y, maxC)`: the sRGB colour with OKLab hue h, relative luminance Y and the largest chroma that fits sRGB, at most maxC. Two nested bisections: lightness over 0 to 1.2 in 24 steps for the luminance, chroma over 0 to maxC in 16 steps for the gamut (tolerance 1e-5 on linear channels; the full maxC is tried first). OKLab matrices are Ottosson's, as in `fold2.mjs`. Building one table takes 24 to 30 ms in node; each palette has its own, because Night overrides `yDark` and `yLight`.

Note the order: the luminance target comes from the source hue (yellow gets `yLight`), then the hue is warped. So the warp changes what a fill looks like and leaves every contrast figure where it was.

Why these warp anchors. A dark yellow is olive: that is what the hue of yellow looks like at low luminance. Dark theme palettes show "yellow" as amber, so the warp turns the darkened warm hues toward orange, most at pure yellow (26 degrees), and returns to zero before green so lime and green stay green. Red (hue 29) and green (hue 142) do not move. Measured: yellow hue 110 to 84, gold 85 to 67, orange 65 to 55, lime 131 to 127. I compared no warp, this warp and this warp times 1.4 on a swatch card (`final/sheets/swatch-warm.png`): times 1.4 makes yellow and gold fills too alike.

Reference outputs (Dark; the full list for both palettes is `golden.json` `colours`):

| Source | Becomes | | Source | Becomes |
|---|---|---|---|---|
| white `#ffffff` | `#1c1f23` | | yellow `#ffff00` | `#825f00` |
| black `#000000` | `#e9e6e0` | | gold `#ffc000` | `#9e6000` |
| grey `#808080` | `#91918f` | | orange `#ff9900` | `#bf6100` |
| dark red `#c00000` | `#fc7161` | | orange text `#ed7d31` | `#cd500b` |
| red `#ff0000` | `#ff604f` | | lime `#92d050` | `#446921` |
| blue `#0070c0` | `#1d9af2` | | green `#00b050` | `#298c51` |
| navy `#002060` | `#abc2f0` | | cyan `#00ffff` | `#007272` |
| purple `#7030a0` | `#ac92d4` | | pale yellow `#fff2cc` | `#3e301a` |
| pure blue `#0000ff` | `#7fa9ff` | | peach `#ffe4c4` | `#503219` |
| pure green `#00ff00` | `#007a00` | | pale blue `#ddebf7` | `#22354a` |

### 1.4 What is left alone (build time)

Reference: `planSlide` in `final/scripts/merged.mjs`, which uses `features`, `classify`, `pageIsDark` and `paperPanels` from `colour/scripts/regions.mjs` and `analyse` from `proto/lib/transforms.mjs`. Port these as they are, with their constants.

A slide's plan is `'keep'` (leave the whole slide alone) or three lists of rectangles `[x, y, w, h]` in slide pixels:

- `img`: embedded pictures to keep (photographs, pictures that are already dark, brand colours such as the logo);
- `cut`: white panels drawn over a kept picture, which are folded again;
- `box`: vector panels that are already dark and carry light text.

Steps, on the pixels of the shipped WebP:

1. **Dark page.** Median Rec. 601 luma of the whole slide under 110: `'keep'`. Also when `analyse` reports a dark deck (the fullest 5 bit colour bin has OKLab L under 0.5 and covers over 30 percent).
2. **Picture boxes.** For each `<image>` box that `pdftohtml -xml` lists for the page, scaled by `slide width / page width` and clipped to the slide; a box under 64 px in area is skipped. Statistics inside the box: `paper` is the share of pixels with luma 180 or more and chroma (max minus min) 64 or less; `median` is the median luma.
   - median under 100: keep (already dark);
   - paper 0.5 or more: fold (a diagram, a chart on white, a screenshot, a scan);
   - otherwise: keep.
3. **Trim.** A kept box loses up to 8 rows or columns from each side while that row or column is at least 90 percent paper (never below 16 px). This removes the white margin many embedded pictures carry inside their own box.
4. **Cuts.** Inside the kept boxes: pixels with every channel 245 or more, closed with a 21 px square, opened with a 29 px square; connected pieces of at least 3 percent of the slide that fill at least 85 percent of their bounding box become `cut` rectangles. (Radii are for 1280 px wide slides; scale with the width.)
5. **Whole slide.** If the kept area after the cuts is 95 percent of the slide or more: `'keep'`.
6. **Dark panels.** From `analyse`: regions of kind `dark` or `lighton`, with area 3000 px or more and both sides 28 px or more, that are not 60 percent or more inside a kept box, and whose rectangle has a median luma of 140 or less. The last test is new: without it the lime box of L7-11 (navy text, median luma 175) was kept as a bright box, while the lime box of L1-6 next door was folded.
7. **No PDF.** When `pdftohtml` gave nothing for the deck (the PDF is missing or the call failed), step 2 uses the `photo` regions of `analyse` as the kept boxes and the report says so. When the PDF did answer, pixel only `photo` regions are not used: on this course they are the wrong ones (the L14-12 table, the L13-9 callout, two boxes on L1-42). The report lists them as "seen by pixels, not a picture in the PDF" so a person can look.

At view time the mask is made from the plan (`keepMask` in `merged.mjs`):

- `img`: every pixel inside is kept, except that on the outermost ring of the rectangle only pixels that are not paper are kept;
- `cut`: cleared again;
- `box`: kept, except paper that reaches in from any of the four sides of the rectangle (walk each row from both ends and each column from both ends while the pixel is paper). That gives a rounded box its true shape.

Kept pixels are multiplied by the palette's `dim`. Every other pixel goes through the fold.

Result on this course (`final/plans.json`, 11,606 bytes):

| | Slides |
|---|---|
| kept whole (the nine title slides) | 9 |
| with a kept picture besides the logo | 13: L1-2, L4-2, L7-2, L10-2 (photo, with a cut), L1-4 (book covers), L1-8, L1-10, L1-11 (dark charts), L18-18, 20, 21, 31, 32 (a small icon) |
| with a dark panel | 4: L1-7, L16-16, L16-17, L16-18 |
| the logo banner | 330 |
| nothing kept | 0 |

### 1.5 Measured contrast

WCAG 2 ratios, from `node final/scripts/measure.mjs` (full tables with the fold and E beside M: `final/contrast.txt`).

Ink on the dark paper:

| Ink | On white before | Dark | Night |
|---|---|---|---|
| black | 21.0 | 13.3 | 12.6 |
| grey 50% | 3.95 | 5.24 | 4.81 |
| dark red `#c00000` | 6.48 | 6.04 | 5.50 |
| red `#ff0000` | 4.00 | 5.54 | 5.21 |
| blue `#0070c0` | 5.15 | 5.48 | 5.13 |
| navy `#002060` | 15.3 | 9.22 | 8.63 |
| purple `#7030a0` | 8.02 | 6.16 | 5.67 |
| green `#00b050` | 2.87 | 3.91 | 3.61 |
| dark green `#006400` | 7.44 | 6.27 | 5.85 |
| orange text `#ed7d31` | 2.77 | 3.74 | 3.50 |
| gold line `#ffc000` | 1.64 | 3.25 | 3.01 |
| yellow line `#ffff00` | 1.07 | 2.82 | 2.63 |
| pure green line | 1.37 | 2.98 | 2.76 |
| cyan line | 1.25 | 2.87 | 2.68 |

Text on a fill (Dark; "before" is the original pair):

| Fill | Fill becomes | Black text, before to after | Dark red text | White text |
|---|---|---|---|---|
| yellow `#ffff00` | `#825f00` | 19.6 to 4.7 | 6.0 to 2.1 | 1.1 to 2.8 |
| gold `#ffc000` | `#9e6000` | 12.8 to 4.1 | 3.9 to 1.9 | 1.6 to 3.3 |
| orange `#ff9900` | `#bf6100` | 9.8 to 3.4 | 3.0 to 1.6 | 2.1 to 3.9 |
| dark orange `#ed7d31` | `#cd500b` | 7.6 to 3.6 | 2.3 to 1.6 | 2.8 to 3.7 |
| pale yellow `#fff2cc` | `#3e301a` | 18.8 to 10.3 | 5.8 to 4.7 | n/a |
| peach `#ffe4c4` | `#503219` | 17.1 to 9.3 | 5.3 to 4.2 | n/a |
| lime `#92d050` | `#446921` | 11.4 to 5.1 | 3.5 to 2.3 | n/a |
| green `#00b050` | `#298c51` | 7.3 to 3.4 | 2.3 to 1.5 | 2.9 to 3.9 |
| cyan `#00ffff` | `#007272` | 16.7 to 4.6 | 5.2 to 2.1 | n/a |
| sky `#00b0f0` | `#0386b7` | 8.5 to 3.3 | 2.6 to 1.5 | 2.5 to 4.0 |
| pale blue `#ddebf7` | `#22354a` | 17.3 to 10.1 | 5.3 to 4.6 | n/a |
| light grey `#bfbfbf` | `#5e5f5f` | 11.5 to 5.1 | n/a | n/a |
| header blue `#005a9c`, folded | `#39a4f2` | n/a | n/a | 7.1 to 6.1 |

In Night, black text on a fill is 4.8 on yellow, 4.2 on gold and 3.5 on orange. That is what the two Night overrides are for: with Dark's hue luminances the dimmer Night ink gave 4.0, 3.5 and 2.9.

### 1.6 What M still does badly

1. **Coloured text on a saturated fill of another hue** (red on yellow 2.0, dark red on lime 2.3). As weak as or weaker than the original. L7-9, L1-31 and L1-42 show the lime case: readable, not strong.
2. **Black text on a dark or mid fill.** The fill is lifted like an ink and the text turns light too. Steel blue `#336699` with black text (one row of the L7-25 table): 3.5 before, 2.4 after. Black on mid grey `#808080`: 5.3 before, 2.5 after. L7-25 is the one slide of this course where it shows. It is the first candidate for an author override.
3. **Bright highlight lines are muted** (2.8 to 3.3 against the paper). They are far more visible than on white (1.1 to 1.6) but they do not glow.
4. **Green text is the weakest ink.** `#00b050` is 3.9 on the dark paper (it was 2.9 on white), because the same green is also a fill that black text sits on (L1-6). E gives green text 7.3 by treating lines and fills differently. Visible on L12-8 and L16-10: readable, dimmer than the red and blue beside it.
5. **Faint coloured lines stay faint.** The pale orange wires of L18-53 are as weak as on white; E shows them a little brighter.
6. **Bright fills with white text** that are not found as a dark panel (irregular shapes, small boxes) become mid fills with dark text.
7. **A photograph that is half paper or more inside its box, a mostly white photograph, a picture the PDF does not list as an image** (patterns, vector tiles): folded, so tone flipped. A chart with large coloured areas (under half paper) is kept and stays bright.
8. **Lightness order within one hue flips** (a heat map reads the other way round; its legend flips with it).
9. **Not tested on a real deck:** dark themed decks, scans with grey or uneven paper, Beamer, mid tone page backgrounds.

The reader's "Original" toggle and the author's `notes.json` override exist for these.

## 2. Product

### 2.1 The setting

A row in the Aa panel (`OptionsPanel` in `components/Chrome.tsx`), after the Theme block and before "Diagram style":

```
Slide colours
[ Match theme | Original | Dark ]
```

- Stacked like the Theme block (label above the control), so the three text buttons fit the panel at every text size. The control is the existing `.seg` (`role="group"`, `aria-labelledby`, `aria-pressed` on each button).
- Titles: "Match theme: dark slides in a dark theme, original slides in a light one", "Original: the slides as the lecturer made them", "Dark: dark slides in every theme".
- Shown when the page has slides (`HAS_SLIDES`) and the project has not set `slideDark: false`. Shown in every theme, since Light with dark slides is a real choice.
- Named "Slide colours" because the panel already has a "Slides" switch that shows and hides the slide.
- When the browser cannot read canvas pixels (3.5): the three buttons are disabled and a line under them says "Dark slides are not available in this browser."

What is shown, all fifteen pairs:

| Site theme | Match theme | Original | Dark |
|---|---|---|---|
| Light | original | original | dark palette |
| Paper | original, cream overlay as today | the same | dark palette, no cream overlay |
| Dark | dark palette | original, dimmed to 0.88 as today | dark palette |
| Night | night palette | original, dimmed to 0.70 as today | night palette |
| System | follows the system, live | original | dark, palette by the tone on screen |

### 2.2 Default: Match theme

The two candidates were Original and Match theme.

- **Match theme** changes nothing for a reader in Light or Paper. A reader in Dark or Night gets dark slides without finding the setting. That is a visible change for them, but it is the change this feature exists for, and it follows what the app already does: diagrams are drawn dark in the dark theme by default (`FIG_DARK_DEFAULT = 'invert'` in `lib/figPrefs.ts`). A white slide, even dimmed to 0.88, is the brightest thing on a dark page today.
- **Original** surprises nobody, but then the readers who would gain most must discover a row in a panel.

Decision: Match theme, with two things that keep it from being a surprise.

- The first time a slide is shown dark because of Match theme (the reader has never pressed a button in the row), one message under the slide's state row for 6 seconds, through `panelSay` (`lib/panelHint.ts`): "Slides are dark to match the theme. Aa, Slide colours changes this." Once per course (a flag in the shared preferences).
- A project can start elsewhere: `slideDark: { default: 'original' }` in `notes.config.ts`.

This is the user's call (section 10).

### 2.3 Night

There is no Night option in the row. A dark slide uses the `night` palette while `html[data-tone='night']`, and the `dark` palette otherwise (also on a Light or Paper site). Reason: a reader who chose Night chose it for brightness, and a slide brighter than the page around it would undo that. A fourth button would add a combination nobody asked for (Night slides on a Light page).

### 2.4 The per slide escape hatch

- A toggle button "Original" on the slide card's tool row (`.sl-tools` in `SlideCard`), in the large view's bar (`.peek-nav` in `SlidePeek`) and in the slides window's bar. `aria-pressed`; label and title "Show the original slide" when off, "Show the dark slide" when on.
- Shown only while the slide colours resolve to dark, the pipeline is available, and the slide is not kept whole (a kept slide already is the original).
- Sticky and remembered: the slide's key goes into `<storagePrefix>:slideorig` (a JSON array of keys, newest last, at most 400). A slide the transform handles badly is bad on every visit, so a hold to peek would be the wrong tool. The list is per part, because slide keys are per part.
- A slide in the list shows the true original with today's theme treatment (dimmed in Dark and Night, cream in Paper).
- Thumbnails follow the list in the notes window.
- Keyboard: the button is in the tab order. One new shortcut, `Shift T` (and `Option Shift T`): switch the slide colours between Original and Dark, starting from what is on screen. It is the pair of `T`, which does the same for the site theme, and like `T` it leaves the "Match theme" choice until the reader picks it again in the panel. Added to the Help sheet's Slides table. It acts only while slides are shown (`slidesShown` in `lib/shortcuts.ts`).
- For the author, the same decision is permanent in `web-content/slides/notes.json` (4.2).

### 2.5 The slides window and the other part

- The notes window sends its resolved variant with every state message, the way it sends the theme. The slides window never reads the setting from storage (storage events between windows are unreliable on `file://`).
- The slides window is the same HTML file, so it has the same transform and metadata and makes its own images.
- Its Original toggle sends a message to the notes window, which owns the list. The notes window's next state carries the result.
- The setting is in the course's shared preferences, so part 2 opens with the choice made in part 1, and a slides window that follows the reader to another part gets the variant with the first state.
- The slides window has no `Shift T`. Not needed for a first version.

### 2.6 Print

- The notes page hides the slide card and the large view in print today. No change.
- The slides window prints its slide. A dark slide box carries a third, print only image with the original source; under `@media print` the two screen layers are hidden and that image shows. Print never depends on `beforeprint` timing and is always the original, also when the site theme is dark.

### 2.7 Accessibility

- Hue is kept outside the warm range, and the warp is monotone inside it, so colour coded diagrams keep distinct colours in the same order.
- No white frame at any time: the slide box's background is the dark paper before the first slide paints (3.4), and a layer is swapped in only after its image has decoded.
- The switch is the existing 140 ms crossfade, instant under `prefers-reduced-motion`.
- The slide's accessible name does not change, and nothing is announced on a switch; the pressed button is the feedback.
- Forced colours: images are not recoloured by the system; the setting works as chosen.

## 3. Runtime

### 3.1 Files

| File | Owner | Content |
|---|---|---|
| `src/lib/slideDark.ts` (new) | WP1 | The pure transform: palettes, constants, rim table, fold, keep mask, the pass with its memo, BMP encoder, plan helpers. No DOM, no node imports. |
| `src/lib/slideTone.ts` (new) | WP4 | The reader's choice: store, resolved variant and palette, per slide originals, `html[data-slides]`. No pixels. |
| `src/lib/slideDarkUrl.ts` (new) | WP3 | The pipeline: decode, canvas, pass, BMP, object URL cache, hooks. |
| `src/components/SlideThumb.tsx` (new) | WP3 | One thumbnail image that follows the variant. |
| `src/components/SlideTone.tsx` (new) | WP4 | `SlideColoursRow` (Aa panel) and `SlideOrigToggle` (slide tools). |

### 3.2 Where the transform runs: main thread

- Cost per new slide on the main thread: `drawImage` plus `getImageData` (not measured here; expected a few ms), the pass (3.3 to 8.2 ms measured in node on an M4 over three runs for L1-5, L12-8, L18-30, L1-8, L7-12 and L1-40, with a cold memo; the photo heavy lossy slide L1-40 is the slowest), the BMP (2 ms), one `Blob`. Target: under 16 ms blocking on a current laptop, under 50 ms at 4 times CPU throttling. It happens once per slide and palette, then the cache answers.
- A worker would need a blob URL script inside the single file, `createImageBitmap` and a second decode path, and none of that can be tried without a browser. The saving would be one frame.
- If the browser agent measures more than 50 ms blocking: split the pass into bands of 180 rows with a yield between bands (the pass is independent per pixel once the mask exists). Do not build this first.

### 3.3 The pipeline (`slideDarkUrl.ts`)

`darkUrl(key, palette, size)` returns a promise of a `blob:` URL, or `null` when dark slides are unavailable.

1. Cache hit: return it (and move it to the newest end). In flight for the same id: share the promise.
2. Decode the original: `const im = new Image(); im.decoding = 'async'; im.src = SLIDES[key].src; await im.decode()` (the same steps as `warm()` in `SlideRail.tsx` today).
3. One shared canvas per size class, context `getContext('2d', { willReadFrequently: true })`. Size: the slide's own `w` by `h` for `full`; 384 px wide with the slide's aspect for `thumb`. `imageSmoothingQuality = 'high'`, `drawImage(im, 0, 0, cw, ch)`, `getImageData(0, 0, cw, ch)`.
4. `getDarkener(palette)(data, out, cw, ch, scalePlan(SLIDES[key].dark, cw / w, ch / h, cw, ch))`, with `out` a `Uint8ClampedArray` kept per size class.
5. `URL.createObjectURL(new Blob([encodeBmp(out, cw, ch)], { type: 'image/bmp' }))`.

Rules:

- **Queue.** One job at a time. A job for a slide that an element is waiting for goes to the front. Warm jobs (neighbours) run from `requestIdleCallback` (fallback `setTimeout` of 50 ms).
- **Cache.** Two LRU maps keyed `key|palette`: 8 full size (2.76 MB each for 1280 by 720, so 22 MB) and 96 thumbnails (249 KB each, 24 MB). Each entry has a count of elements showing it (`retain`, `release`). A URL is revoked only when it has left the map and its count is 0.
- **Why BMP, not `canvas.toBlob`.** A 24 bit BMP is written by a pure function in 2 ms, is the same in every browser, and can be checked byte for byte in node. `toBlob('image/png')` adds an asynchronous encode of unknown length before the slide can show, and one more decode. The price is memory, which the two caps bound. If the browser agent finds that a browser will not show a `blob:` BMP in an `<img>`, the fallback is `putImageData` plus `toBlob('image/png')` behind the same function; do not build it first.
- **Canary.** At first use, fill a 2 by 2 canvas with four known colours, read it back and compare exactly. On a mismatch or an exception (Firefox with fingerprint resistance returns altered data), call `setDarkUnavailable()`; from then on `darkUrl` resolves `null`, every image shows the original with today's CSS, and the Aa row says so.
- **Old metadata.** When the page has no `dark.json` at all, a slide with no plan is tested once with `isDarkPage` on its own pixels and kept whole when it is dark. With a `dark.json`, the plan is trusted.

### 3.4 The images

Rule: when a slide's variant is dark, every image of it on the page comes from `darkUrl`, including a slide kept whole (the pass dims it). CSS never filters a dark image. So there is one look, whatever the site theme.

**`SlideImage` (`components/SlideRail.tsx`).** The two stacked layers and the swap stay as they are. Changes:

- The thing shown is no longer the key alone but `key + variant + palette`: `const v = useSlideLook(k)` gives `{ dk: boolean, palette }`, and the layout effect depends on `[k, v.dk, v.palette]`. `shown.current` holds the id `k|o` or `k|dark` or `k|night`.
- Getting the source. Original: `info.src`, as today. Dark: `peekDarkUrl(k, palette, 'full')` when cached, else `await darkUrl(...)` under the existing `token` guard, then the same lines that set `next.width`, `next.height`, `next.src` and wait for `next.decode()`. While it waits the old layer stays fully drawn, as it does today while an image decodes. A `null` result falls back to `info.src`.
- The incoming layer gets `data-dk` when it is dark (removed otherwise), set where `next.src` is set. The box gets `data-dk` in `swap()` when the new front layer is dark.
- `retain(url)` when a dark URL is put on a layer; `release` the old layer's URL in `done()`, and both on unmount.
- A setting or theme change on the same slide is then an ordinary crossfade (not `mount`, so not instant, unless motion is reduced).
- A third element for print: `<img className="sl-print" alt="" aria-hidden="true">`, whose `src` is `info.src` while the front layer is dark and absent otherwise.
- `warm(key)` and `warmAround(key)`: when the variant is dark they call `warmDark(key)` (an idle `darkUrl(key, palette, 'full')`) and do not keep a decoded original.

**Thumbnails.** `SlideThumb({ k, ...imgProps })` renders one `<img>` with the slide's `width` and `height`. Original variant: `src={info.src}`. Dark: no `src` until `darkUrl(k, palette, 'thumb')` resolves (requested when the element is within 200 px of the viewport or its scroller, by one shared `IntersectionObserver`), then that URL with `data-dk`; it retains the URL while mounted. It never shows the white original as a placeholder. Used in three places:

- the scrubber hover thumbnail (`Scrubber` in `SlideRail.tsx`, the `<img src={SLIDES[hk].src}>` line);
- the filmstrip of the large view (`SlidePeek.tsx`, the `<img src={s.src} loading="lazy">` line);
- the slide link hover card (`SlideLinkCard` in `LinkLayer.tsx`, the `<img src={info.src}>` line).

**`SlidePeek`** needs nothing else: its stage is a `SlideImage`. **`SlideWindow`** needs nothing in its picture either: it renders `SlideImage` and `Scrubber`, and its `slideTone` store is driven by the wire (5.2).

**CSS (`styles/slides.css`).**

- `--sl-dark-bg: #1c1f23`, and `#131416` under `html[data-tone='night']`. `html[data-slides='dark'] { --sl-paper: var(--sl-dark-bg) }`. The four `background: #fff` of slide images (`.sl-img`, `.sl-thumb img`, `.sl-imgbox.sl-peek-img`, `.xcard-slide-thumb`) become `var(--sl-paper, #fff)`.
- The three filter rules (`html[data-theme='dark']`, `html[data-tone='night']`, and the Paper thumbnails) select `:not([data-dk])` images only.
- `.sl-imgbox[data-dk]::after { display: none }` (no cream overlay on a dark slide).
- `.sl-print { display: none }`. Under `@media print`: `.sl-imgbox[data-dk] .sl-img { display: none }` and `.sl-imgbox[data-dk] .sl-print { display: block; position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }`.

**First paint (`index.html`).** The inline script that sets `data-theme` also sets `data-slides="dark"` when the stored choice resolves to dark: it reads `%NOTES_STORE%:slidetone`, then the course blob's `sections.slides.tone`, and falls back to `%NOTES_SLIDE_TONE%` (a new placeholder that `vite.config.js` fills with the project default, or `off` when `slideDark` is `false`).

### 3.5 Fallbacks

| Case | What the reader gets |
|---|---|
| Canvas pixels blocked or altered | Originals with today's CSS; the Aa row disabled with its line. |
| `darkUrl` rejects for one slide (decode error) | That slide as the original; a `console.warn` once. |
| No `dark.json` (a project built before this) | Whole slide fold; a dark page is kept by the runtime test. Photographs inside light slides are tone flipped until `--dark-meta` is run, which is why its absence is a publish error (4.3). |
| `slideDark: false` | No row, no pipeline, no `data-slides`; exactly today's page. |

## 4. Data and build

### 4.1 `web-content/slides/dark.json`

A separate file, not fields of `index.json`. Reasons: `--dark-meta` can then rewrite it without touching `index.json` or any WebP; `content.ts` already bundles every `*.json` of that folder (`slideJsonFiles`), so no build config changes; and it stays one readable line per slide.

```json
{
 "v": 1,
 "stamp": "339:10484954",
 "source": { "L1": "pdf", "L4": "pdf", "N3": "pixels" },
 "slides": {
  "L1-1": "keep",
  "L1-2": {"img":[[0,0,1280,719],[928,0,307,73]],"cut":[[0,450,1280,270]]},
  "L1-3": {"img":[[928,0,307,73]]},
  "L1-7": {"img":[[928,0,307,73]],"box":[[650,379,525,224]]}
 }
}
```

- `v`: the classifier version (`DARK_VERSION` in `slideDark.ts`).
- `stamp`: `<slide count>:<totalBytes>` of the `index.json` it was made from. `check-content.ts` compares it.
- `source`: per deck, `pdf` or `pixels` (step 7 of 1.4).
- `slides`: one entry per slide that keeps anything. A slide with no entry is folded whole. Empty lists are left out. Integers, clipped to the slide.
- Written by hand formatted code: one slide per line, so a diff shows which slides changed.

### 4.2 `web-content/slides/notes.json` (hand written)

A new optional key beside `skip` and `titles`:

```json
"dark": {
  "L7-25": "keep",
  "L16-17": "fold",
  "L1-2": { "img": [[0, 0, 1280, 450]] }
}
```

- `"keep"`: the whole slide stays original (dimmed).
- `"fold"`: nothing is kept on this slide.
- an object: replaces the build's plan for the slide (a missing list is empty). To add one rectangle, copy the slide's line from `dark.json` and edit it.

The override is applied when the page loads (`content.ts`), with the same pure function the previews use (`resolvePlan`), so editing `notes.json` needs no rebuild of `dark.json`.

### 4.3 Project config and checks

`projects/types.ts`, `ProjectConfig`:

```ts
/** Dark slides (the reader's "Slide colours" row). false: no row and no pipeline. */
slideDark?: false | {
  default?: 'match' | 'original' | 'dark';   // the reader's starting choice; default 'match'
  decks?: Record<string, 'keep'>;            // a deck that is already dark: every slide kept whole
};
```

`scripts/project-env.ts` refuses an unknown `default` and a `decks` id that is not a configured lecture or source.

`scripts/check-content.ts`, new rule S10, when the project has slides and `slideDark` is not `false`:

- error: `dark.json` is missing, its `v` is not the current version, or its `stamp` does not match `index.json` ("run node web-app/scripts/build-slides.ts --dark-meta");
- error: a key of `dark.json` or of `notes.json` `dark` is not a slide of `index.json`; a rectangle is not four integers or lies wholly outside the slide; an override is not `"keep"`, `"fold"` or an object of `img`, `cut`, `box`.

### 4.4 `scripts/build-slides.ts`

A new module `scripts/slide-dark.ts` holds the work; `build-slides.ts` only calls it.

- **Full build** (no flag): after step 3 of the header (the budget loop) and before `index.json` is written, compute the plans and write `dark.json`. Skipped when `slideDark` is `false`.
- **`--dark-meta`**: read the existing `index.json`, compute the plans, write `dark.json`, print the report, exit. Nothing is rendered or encoded; `index.json` and the WebPs are not written. This is how comparc-a, comparc-b and every existing project get the file.
- **`--dark-previews`** (with either of the two): contact sheets per deck in `<paths.ratings>/slides/dark/<deck>-<n>.png`, 24 slides a sheet, each slide as original beside dark at 480 px wide, with `img` rectangles outlined in green, `cut` in yellow and `box` in blue, and the `notes.json` overrides applied. PNG is written with a small encoder on `node:zlib` (as in `proto/lib/img.mjs`).

How the plans are made:

1. **Pixels:** `dwebp -quiet <file> -ppm -o -` on the shipped WebP of each slide. (`dwebp` comes with `cwebp` in libwebp; the header's tool list gains it.) So the classifier sees exactly what the browser will decode, and no PNG reader is needed.
2. **PDF boxes:** per deck, one `pdftohtml -xml -q -enc UTF-8 <pdf> <tmp>/d` (no `-i`, so `<image>` elements are printed; the image files it writes go to the build's temporary folder and are deleted with it). Run with `stdio: 'ignore'` and a 120 s timeout: the colour agent saw the call hang twice with an open stdin. `parsePdfImages(xml, slideWidth)` reads each page's `width` and each `<image top left width height>`. The existing font call in `slide-text.ts` (`-i -stdout`) is not changed.
3. **Plan** per slide as in 1.4, slides in parallel through the existing `pool`. About 0.23 s a slide in the unoptimised reference, so about 80 s of CPU for this course.
4. **`slideDark.decks`**: every slide of a listed deck is `"keep"`.

Projects without PDFs, and sources:

- A deck whose PDF is missing (a machine that has only the committed `web-content`) or whose `pdftohtml` call fails: `--dark-meta` still works, from pixels only (step 7 of 1.4). `source` records `pixels` and the report warns. A full build still fails on a missing PDF, as today.
- Source documents (`config.sources` with `show: 'link'`, kind `pages`) go through the same code: they are PDFs. A scanned page is one full page image that is mostly paper, so it is folded; a page that is a photograph is kept.
- A project with no slides at all writes no `dark.json`, and the page shows no row.

Report lines (after the existing ones):

```
  dark: 339 slides: 9 kept whole (L1-1 L4-1 ...), 13 with kept pictures (L1-2 L1-4 ...), 4 with dark panels (L1-7 L16-16 ...), 330 with only the common box [928,0,307,73]
  dark: boxes from the PDF for L1 L4 L7 L10 L12 L13 L14 L16 L18; from pixels for: none
  dark: seen by pixels, not a picture in the PDF (folded; look at them): L1-42 L13-9 L14-12
  dark: overrides in notes.json: none
  dark.json: 11.6 KB
```

`scripts/publish.ts --qa-facts` gains one line for the browser checklist: a slide kept whole, a slide with a kept picture and a cut, a slide with a dark panel, a slide with coloured fills if one is known (`<keepslide>`, `<imgslide>`, `<boxslide>`), or "none" for each.

## 5. Interfaces

Before the engineers start, the orchestrator commits stub files with exactly these exports (bodies that throw), so each package compiles alone. Each file then has one owner.

### 5.1 `src/lib/slideDark.ts` (WP1)

```ts
export const DARK_VERSION = 1;
export type Rect = [x: number, y: number, w: number, h: number];
export interface SlideRects { img?: Rect[]; cut?: Rect[]; box?: Rect[] }
/** 'keep': the whole slide is left alone. undefined: the whole slide is folded. */
export type SlidePlan = 'keep' | SlideRects;
export type PlanOverride = 'keep' | 'fold' | SlideRects;
export type Palette = 'dark' | 'night';
export interface FoldParams {
  yDark: number; yLight: number; yPow: number; gamma: number; white: number; black: number;
  core0: number; core1: number; cover: number; toe: number; chromaGain: number; warp: [number, number][];
}
export const FOLD: FoldParams;
export const PALETTES: Record<Palette, { bg: string; fg: string; dim: number; fold: Partial<FoldParams> }>;
export function paramsFor(palette: Palette): FoldParams;
export function buildRim(p: FoldParams): Float64Array;                         // 1532 * 3
/** The pixel function of a palette: sRGB bytes in, 0xRRGGBB out. */
export function makeFold(palette: Palette): (r: number, g: number, b: number) => number;
type Pixels = Uint8Array | Uint8ClampedArray;
/** 1 where the pixel is left alone. step: 3 for RGB, 4 for RGBA. */
export function keepMask(px: Pixels, w: number, h: number, plan: SlideRects, step: 3 | 4): Uint8Array;
/** src and dst are RGBA of 4 * w * h bytes; they may be the same array. Throws on a wrong length. */
export type Darkener = (src: Pixels, dst: Pixels, w: number, h: number, plan: SlidePlan | undefined) => void;
/** One per palette, made on first use (builds the rim table, 65,536 entry memo). */
export function getDarkener(palette: Palette): Darkener;
/** 24 bit BMP, bottom up, rows padded to 4 bytes, from RGBA. */
export function encodeBmp(rgba: Pixels, w: number, h: number): Uint8Array;
/** A plan for a scaled copy of the slide: x0 and y0 floored, x1 and y1 ceiled, clipped. */
export function scalePlan(plan: SlidePlan | undefined, sx: number, sy: number, w: number, h: number): SlidePlan | undefined;
/** Median Rec. 601 luma under 110. */
export function isDarkPage(px: Pixels, w: number, h: number, step: 3 | 4): boolean;
export function resolvePlan(built: SlidePlan | undefined, over: PlanOverride | undefined): SlidePlan | undefined;
/** A plan or override read from JSON: the value, or null when it is malformed. Rectangles are rounded and clipped to w by h. */
export function parsePlan(v: unknown, w: number, h: number, allowFold: boolean): PlanOverride | undefined | null;
export function relLuminance(r: number, g: number, b: number): number;
export function contrastRatio(y1: number, y2: number): number;
```

The memo of `getDarkener`: before the fold, compare the packed colour with the previous pixel's; else look it up in a direct mapped table of 65,536 entries (`Int32Array` keys filled with -1, `Int32Array` values, index `Math.imul(key, 0x9e3779b1) >>> 16`); else compute and store. Reference: `final/scripts/pass.mjs`.

### 5.2 `src/lib/slideTone.ts` (WP4)

```ts
import type { Palette } from './slideDark';
export type SlideTone = 'match' | 'original' | 'dark';
export interface SlideToneState {
  tone: SlideTone;                  // the reader's choice
  dark: boolean;                    // the choice resolved against the theme on screen
  palette: Palette;                 // 'night' while html[data-tone='night']
  orig: Record<string, true>;       // slides the reader switched back
  ok: boolean;                      // false once the canvas canary failed
  touched: boolean;                 // the reader has pressed a button of the row
}
export const SLIDE_DARK_ON: boolean;          // HAS_SLIDES and project.slideDark !== false
export const slideTone: Store<SlideToneState>;
export function resolveDark(tone: SlideTone, themeDark: boolean): boolean;      // pure
export function setSlideTone(t: SlideTone): void;
export function toggleSlideTone(): void;                                        // Shift T
export function setSlideOriginal(key: string, on: boolean): void;
/** Whether this slide is shown dark now: s.dark, s.ok, SLIDE_DARK_ON, and not in s.orig. */
export function isDarkSlide(key: string, s?: SlideToneState): boolean;
export function setDarkUnavailable(): void;
/** The slides window: take the variant and the shown slide's flag from the notes window. */
export function setRemoteTone(dark: boolean, key: string, orig: boolean): void;
```

- Storage, in the pattern of `lib/figPrefs.ts`: the choice under `<storagePrefix>:slidetone` (a bare string) and in the course's shared preferences as section `slides`, fields `tone` and `hint` (`sharedLoad('slides', part, ['tone', 'hint'])`, `sharedSave`). The list under `<storagePrefix>:slideorig`. `store.ts` and `Settings` do not change.
- It watches `html[data-theme]` and `html[data-tone]` with a `MutationObserver` (as `figPrefs.ts` does) and writes `html[data-slides='dark']` or removes it on every change.
- In the slides window `setRemoteTone` is the only writer; storage is not read there.

### 5.3 `src/lib/slideDarkUrl.ts` and `SlideThumb` (WP3)

```ts
export type SlideSize = 'full' | 'thumb';
export function darkUrl(key: string, palette: Palette, size: SlideSize): Promise<string | null>;
export function peekDarkUrl(key: string, palette: Palette, size: SlideSize): string | null;
export function retain(url: string): void;
export function release(url: string): void;
export function warmDark(key: string): void;
/** What a slide element should show now, from slideTone. */
export function useSlideLook(key: string): { dk: boolean; palette: Palette };
// components/SlideThumb.tsx
export function SlideThumb(p: { k: string } & Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'>): JSX.Element | null;
```

`content.ts` (WP3): `SlideInfo` gains `dark?: SlidePlan` (`resolvePlan(parsePlan(dark.json entry), parsePlan(notes.json dark entry))`), and the module exports `HAS_DARK_META: boolean`.

### 5.4 `src/components/SlideTone.tsx` (WP4)

```ts
export function SlideColoursRow(): JSX.Element | null;          // the Aa row; null when !SLIDE_DARK_ON
export function SlideOrigToggle(p: { k: string; onToggle?: (on: boolean) => void }): JSX.Element | null;
```

`SlideOrigToggle` renders nothing unless the toggle applies (2.4). Without `onToggle` it calls `setSlideOriginal`; the slides window passes `onToggle` to send its message instead. WP3 places `<SlideOrigToggle k={shown} />` in `SlideCard` and `<SlideOrigToggle k={key} />` in `SlidePeek`; WP4 places it in `SlideWindow`.

### 5.5 The wire (`lib/slideLink.ts`, WP4)

- `WireState` gains `slides?: 'dark'` (present when the notes window shows dark slides) and `orig?: true` (the slide in `key` is one the reader switched back). `decodeState` accepts them absent, rejects any other value, and copies them through. `VERSION` stays 1: an older page ignores fields it does not know.
- A new body `{ t: 'orig'; key: string; on: boolean }`, in `DECK_SENDS`. `decode` accepts it only from the deck role, with a key that matches `SLIDE` and a boolean `on`. An older notes page drops it. `NotesApp` gains `orig(key: string, on: boolean): void`, and `DeckLink.intent` accepts the new body.
- `components/SlideWindow.tsx`: `snapshot()` adds the two fields from `slideTone`; `slideTone.subscribe(link.changed)` beside the other subscriptions in `startNotesLink`; the `orig` handler calls `setSlideOriginal` when `SLIDES[key]` exists; `applyRemote` calls `setRemoteTone(st.slides === 'dark', st.key, st.orig === true)` after `setTheme`.

### 5.6 `scripts/slide-dark.ts` (WP2)

```ts
import type { Rect, SlidePlan } from '../src/lib/slideDark.ts';
export interface Rgb { w: number; h: number; d: Uint8Array }                    // 3 bytes a pixel
export function readWebp(file: string): Rgb;                                    // dwebp -ppm
export function parsePdfImages(xml: string, slideW: number): Map<number, { x: number; y: number; w: number; h: number }[]>;
export function pdfImageBoxes(pdf: string, slideW: number, tmp: string): Promise<ReturnType<typeof parsePdfImages> | null>;
export interface BoxStats { n: number; paper: number; median: number }
export function boxStats(img: Rgb, box: { x: number; y: number; w: number; h: number } | null): BoxStats | null;
export function classifyBox(f: BoxStats | null): 'keep' | 'fold';
export function trimRect(img: Rgb, r: Rect): Rect;
export function paperPanels(img: Rgb, mask: Uint8Array): Rect[];
export interface Region { kind: 'photo' | 'dark' | 'lighton' | 'sat' | 'plain'; x: number; y: number; w: number; h: number; area: number }
export function analyse(img: Rgb): { darkDeck: boolean; regions: Region[] };
export function planSlide(img: Rgb, boxes: { x: number; y: number; w: number; h: number }[] | null): { plan: SlidePlan | undefined; pixelOnly: Rect[] };
export interface DarkJson { v: number; stamp: string; source: Record<string, 'pdf' | 'pixels'>; slides: Record<string, SlidePlan> }
export function buildDarkMeta(opts: { previews: boolean }): Promise<DarkJson>;  // reads index.json, writes dark.json, prints the report
```

`boxes: null` means "no PDF information" (pixel only rules); an empty array means "the PDF lists no image on this page".

## 6. Work packages

Four packages in parallel, then one step in sequence. No file has two owners.

### WP1: the transform

- **Files:** `src/lib/slideDark.ts`, `src/lib/slideDark.check.ts`, `scripts/fixtures/slide-dark/golden.json` (a copy of `final/golden.json`).
- **Input:** section 1.3, the mask rules of 1.4, section 5.1, and the reference `final/scripts/fold2.mjs`, `pass.mjs`, `merged.mjs` (`keepMask`), `golden.mjs` (the synthetic slide generator).
- **Output:** the module, pure, importable from node and from the app.
- **Acceptance (`node src/lib/slideDark.check.ts`, exit 0):**
  1. Every colour of `golden.json` `colours.dark` and `colours.night` maps exactly.
  2. The 13 rim anchors of `golden.json` `rim` within 0.01; the seven warp pairs of `golden.json` `warp` within 0.01.
  3. The synthetic slide (256 by 144, the generator of `golden.mjs`, the plan in `golden.json`) hashes to the four SHA-256 values of `golden.json` `synthetic.sha256`.
  4. Greys: white gives B and black gives F exactly; every grey from 250 to 255 gives B; over 0 to 255 the output luminance never rises as the input rises.
  5. Hue: for each of the 1531 rim entries (as floats), its OKLab hue is within 1.5 degrees of the warped hue of its source colour.
  6. Contrast, Dark: each ink of the first table of 1.5 is within 0.05 of its figure; each text on fill pair of the second table within 0.1. The same for Night against `final/contrast.txt`.
  7. Edges: 33 step ramps in gamma space from each of black, dark red, blue, navy and green to white are monotone in output luminance.
  8. Noise next to white: greys 246, 247, 248, 249 give a red channel of 32, 31, 30, 29 in Dark (within 1 of exact coverage); over 100,000 random pixels with every channel in 240 to 255, changing one channel by 4 levels moves no output channel by more than 8 (measured 8; it is 10 without the toe and 5 with exact coverage).
  9. Keep mask: inside of an `img` rectangle kept; a paper pixel on its outer ring not kept; `cut` clears; a `box` over a rounded dark panel on white keeps the panel and not the four corners; rectangles partly outside the slide are clipped without an error.
  10. The pass: `'keep'` equals the dim table; kept pixels equal the dim table; alpha is 255; a wrong buffer length throws; on 200,000 random colours the memo result equals `makeFold` (table collisions); `src === dst` works.
  11. BMP: the 54 byte header (size, offset 54, width, height, planes 1, 24 bits), blue green red order, bottom up rows, padding for a width of 5.
  12. `scalePlan`, `resolvePlan` (`fold` clears, `keep` wins, an object replaces), `parsePlan` (bad shapes give null).
  13. Speed guard: a 1280 by 720 buffer of 600 distinct colours in runs takes under 60 ms.

### WP2: build metadata

- **Files:** `scripts/slide-dark.ts`, `scripts/slide-dark.check.ts`, `scripts/build-slides.ts`, `scripts/check-content.ts`, `scripts/publish.ts`, `scripts/project-env.ts`, `projects/types.ts`, `scripts/fixtures/slide-dark/` (an XML fixture), and the generated `web-content/slides/dark.json` of comparc-a and comparc-b.
- **Input:** sections 1.4, 4 and 5.6; the reference `colour/scripts/regions.mjs`, `proto/lib/transforms.mjs` (`analyse`, `estimatePaper`, `fillHoles`, the constants `K`), `final/scripts/merged.mjs` (`planSlide`, `trimRect`, `PLAN`). It imports types and, for previews, `getDarkener` from WP1's module (the stub is enough until WP1 lands; previews are checked after).
- **Output:** `dark.json` for both parts, the three flags, rule S10, the config type, the `--qa-facts` line, and `publish.ts` running `src/lib/slideDark.check.ts`, `scripts/slide-dark.check.ts` and, when it exists, `src/lib/slideTone.check.ts` (the `fs.existsSync` pattern it already uses for `pinFit.check.ts`).
- **Acceptance:**
  1. `node scripts/slide-dark.check.ts`, on synthetic images only (so it runs in the template): a white page with a noise rectangle and a PDF box 3 px larger gives one `img` rectangle within 1 px of the noise; a full page photograph with a white panel holding three lines of text gives `img` plus one `cut` within 2 px of the panel; a navy bar with white marks gives a `box`; a lime box with dark marks gives none; a dark page gives `'keep'`; line art inside an image box gives nothing; `boxes: null` with a noise rectangle gives an `img` from pixels; `parsePdfImages` on the XML fixture (page scale, a page with no image, negative coordinates clipped).
  2. `node web-app/scripts/build-slides.ts --dark-meta` in comparc-a: the 13 slides of `golden.json` `plans` come out equal within 1 px, the counts equal the table of 1.4, and `git status` shows `dark.json` as the only changed file (every WebP and `index.json` byte identical).
  3. The same with the deck folder renamed away: it finishes, `source` says `pixels`, and the report warns.
  4. `--dark-meta --dark-previews`: sheets appear; the engineer reads the L1 and L16 sheets and confirms the outlines sit on the pictures and headers.
  5. `check-content.ts`: passes with the new file; fails with it removed, with a wrong `stamp`, with an unknown slide key in `notes.json` `dark`, and with a rectangle outside the slide.
  6. `publish.ts --dry-run` passes in comparc-a and comparc-b.

### WP3: runtime pipeline and the images

- **Files:** `src/lib/slideDarkUrl.ts`, `src/lib/slideDarkUrl.check.ts`, `src/components/SlideThumb.tsx`, `src/components/SlideRail.tsx`, `src/components/SlidePeek.tsx`, `src/components/LinkLayer.tsx`, `src/lib/content.ts`, `src/styles/slides.css`.
- **Input:** section 3, sections 5.1 to 5.4 (it calls WP1 and reads WP4's store through the stubs).
- **Output:** dark images in the five places a slide is drawn (`warm`, `SlideImage`, the scrubber thumbnail, the filmstrip, the link card), the print image, the CSS of 3.4, `SlideInfo.dark`.
- **Acceptance:**
  1. `node src/lib/slideDarkUrl.check.ts`: the cache core as a pure part (`createUrlCache(max, revoke)`): eviction order, no revoke while retained, revoke on release after eviction, shared in flight promises, a `null` result is not cached as a URL.
  2. `publish.ts --dry-run` passes (types, lint, the build, the size cap).
  3. With the setting forced to Original the built page's slide markup is unchanged from before except the new print image (compare the DOM of the slide card).
  4. The browser checks 79 to 96 of section 8 (run by the Codex agent).

### WP4: the setting, sync and shell

- **Files:** `src/lib/slideTone.ts`, `src/lib/slideTone.check.ts`, `src/components/SlideTone.tsx`, `src/components/Chrome.tsx`, `src/components/Icons.tsx`, `src/components/Help.tsx`, `src/lib/shortcuts.ts`, `src/lib/slideLink.ts`, `src/components/SlideWindow.tsx`, `src/styles/slide-window.css`, `src/styles.css` (the stacked row, if a rule is needed), `index.html`, `vite.config.js`, `src/lib/coursePrefs.ts` (the comment that lists shared settings).
- **Input:** section 2, sections 3.4 (first paint), 5.2, 5.4, 5.5.
- **Output:** the Aa row, the toggle component, `Shift T`, the Help row, storage and course sharing, the one time message, the wire fields and the `orig` message, `data-slides` before first paint.
- **Acceptance:**
  1. `node src/lib/slideTone.check.ts`: `resolveDark` over the six pairs; `decodeState` passes a state without the new fields, with `slides: 'dark'` and with `orig: true`, and rejects `slides: 'blue'` and `orig: 'yes'`; `decode` accepts `{ t: 'orig', key, on }` from the deck role only, rejects a bad key; the originals list caps at 400 and drops the oldest.
  2. `src/lib/courseCore.check.ts` still passes; a new case there: section `slides` migrates from a part's own value and is shared.
  3. `publish.ts --dry-run` passes.
  4. With `slideDark: false` in a scratch config: no row, no `data-slides`, no new key written.
  5. The browser checks 79 to 96 of section 8.

### After the four: integrate and port (in sequence, one engineer)

1. Merge, run `publish.ts --dry-run` in comparc-a and comparc-b, build the serve copy, hand the hash and the `--qa-facts` lines to the browser agent (section 8), fix what it finds.
2. Port to `skill/template/web-app`, run the template's regression fixture with `--dark-meta` first, and make the skill changes of section 9. Port file by file, not by copying the folder: the project and the template have drifted (today `scripts/check-content.ts`, `scripts/project-env.ts`, `scripts/publish.ts`, `scripts/explain-checks.ts` and the search and recap files under `src/` differ, and `scripts/promote*.ts` exists only in the project). comparc-b's `src/` is identical to comparc-a's, so it can take the same patch.

## 7. Risks

| Risk | What reduces it |
|---|---|
| A picture is misjudged | The preview sheets, the report's "seen by pixels" line, `notes.json`, the reader's toggle. Nothing in this course is misjudged; the margins are those of the colour proposal (folded boxes have a paper share of 0.54 or more, kept ones 0.39 or less). |
| A `blob:` BMP does not show in some browser, or its memory is too much | Check 93 and 94. Fallback: `toBlob('image/png')` behind the same function. |
| The pass blocks too long on a slow machine | Check 92. Fallback: row bands. |
| Canvas read blocked or altered | The canary; originals; the row says so. |
| `pdftohtml` hangs or misses pictures | Timeout and the pixel fallback; the report line. |
| A stale `dark.json` after a deck is rebuilt | The full build rewrites it; the stamp makes a stale file a publish error. |
| Two windows built at different times | The wire fields are optional and an unknown message is dropped. |
| The math functions of two JavaScript engines differ in the last bit | The rim table could differ by one part in 10^13, which can change a rounded byte only on an exact tie. The node hashes are for V8; the browser checks compare single pixels of flat colours, which are stable. |

## 8. Browser acceptance checks

For the separate Codex agent, in Helium through `cua`, on the served release build (`publish.ts --dry-run --serve-copy`, `python3 -I -m http.server`; Helium refuses `file://`). These continue the numbering of `skill/references/UI_ACCEPTANCE.md` (the last check there is 78). Clear `<prefix>:slidetone`, `<prefix>:slideorig` and the course preferences before each group. Slides on. `<plain>` is any text slide, `<keepslide>`, `<imgslide>` and `<boxslide>` come from `--qa-facts` (for comparc-a: L1-1, L1-2, L16-17).

To read a pixel of the slide on screen, paste this helper and call `px(x, y)` with slide coordinates:

```js
px = async (x, y) => { const im = document.querySelector('.sl-img.is-front'); await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return [...g.getImageData(x, y, 1, 1).data].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); }
```

**Slide colours**

79. Aa panel: a row "Slide colours" sits after Theme and before Diagram style (dark theme) with three buttons, "Match theme" pressed. Tab reaches each; each has a title. Pass: exactly one `aria-pressed="true"`.
80. Theme Light, Match theme: the front slide image has no `data-dk` and its `src` is not a `blob:` URL; `html` has no `data-slides`. Theme Dark: within 1 s the front image has `data-dk`, a `blob:` source, `html[data-slides="dark"]`, and on `<plain>` a pixel that is white in the original (use 20, 400) reads `1c1f23`. Theme Night: the same pixel reads `131416`.
81. The grid of 2.1: for each of Light, Paper, Dark, Night and each of the three choices, the front image's `data-dk` matches the table, and the pixel is `1c1f23`, `131416`, or the original's white (`ffffff`). In Paper with Dark, `getComputedStyle(box, '::after').display` is `none`; in Paper with Original it is not.
82. A dark image has `getComputedStyle(img).filter === 'none'` in every theme. An original image in the Dark theme still has `brightness(0.88)`.
83. Colours on a slide with coloured text (comparc-a: L12-8): by eye, headings are still red and bullets still blue, green and navy; every line is readable at the panel's size and in the large view. On a slide with a yellow or orange fill (L14-12, L18-38): the fill reads as amber or orange, not green or olive, and the text on it is readable.
84. `<keepslide>`: looks like the original, dimmed; no Original toggle is shown. `<imgslide>`: the photograph is unchanged (dimmed) and the panel below it is dark with light text, with no white band or rim between them. `<boxslide>`: the header rows keep their dark blue with white text; the body of the table is dark with light text. On a slide with book covers or a chart (L1-4, L1-8): no light rim around the pictures.
85. No white frame: record the slide box at 60 frames a second (or sample `px` of a paper pixel every animation frame) while switching Original to Dark, while stepping 20 slides with `]`, and across a reload in Dark. Pass: no sample of the box area is lighter than `#404040` once the first dark slide has shown, and on reload none before it either.
86. Crossfade: switching the row on the same slide fades over about 140 ms with both layers present (`.is-under` and `.is-front`); with reduced motion (if the extension can set it) it is instant.
87. Thumbnails in Dark: the scrubber hover thumbnail, every filmstrip item of the large view after scrolling the strip end to end, and the hover card of a `#slide:` link have `data-dk` and a `blob:` source; none shows a white image at any moment. Opening the large view on the largest deck stays responsive (no task over 200 ms in a performance recording).
88. The Original toggle: on `<plain>` in Dark press it: the slide shows the original, the button is pressed. Step away and back, reload: still original. Press again: dark. `localStorage['<prefix>:slideorig']` lists the key while it is on. The same button exists in the large view's bar.
89. `Shift T` with the slides shown switches Original and Dark and the row in the Aa panel follows; it does nothing with the slides hidden except the existing "slides are hidden" message. The Help sheet lists it.
90. The one time message: clear storage, theme Dark, turn Slides on: the line "Slides are dark to match the theme. Aa, Slide colours changes this." shows under the slide once; after a reload it does not show again. With theme Light it never shows.
91. Slides window (if a second window can be opened; else "not checked (extension limit)"): it opens in the same variant; changing the row or the site theme in the notes window changes it within 1 s; its Original button changes the notes window's card too; after a hop to the other part it keeps the variant.
92. Timing: in the console, `performance.now()` around `darkUrl` for an uncached `<plain>`, a lossy photo heavy slide (L1-40) and a diagram (L18-30), and the longest task in a performance recording of the same three. Report the numbers. Pass: longest task under 50 ms; under 120 ms with 4 times CPU throttling.
93. Memory: step through every slide of the page in Dark. Pass: no errors; the page stays responsive; if the extension exposes it, the JS heap settles and the count of live `blob:` URLs (expose `window.__slideDarkStats()` in the QA build only if that is cheap, else skip) stays at or under 8 full and 96 thumbnails plus those on screen.
94. `blob:` BMP support: in each browser available, a dark slide shows and `img.naturalWidth` equals the slide's width.
95. Blocked canvas: in the console, replace `CanvasRenderingContext2D.prototype.getImageData` with a function that returns zeros, reload in Dark. Pass: originals show with today's dimming, the row's buttons are disabled with the line "Dark slides are not available in this browser.", and the console has no repeating error.
96. Shared and first paint: set Dark in part 1, open part 2: its row shows Dark and `html[data-slides="dark"]` is present in the first frame (read it from an inline script breakpoint or a `MutationObserver` installed before load, if possible; else check that no white slide box is seen). Print preview of the slides window (if visible; else "not checked (extension limit)"): the original slide.

## 9. Skill and template changes (after acceptance)

| File | Change |
|---|---|
| `skill/template/web-app/**` | The feature's changes, applied file by file (the template has drifted from comparc-a in other files); rerun the regression fixture (run `build-slides.ts --dark-meta` in it first, and commit its `dark.json`). |
| `skill/template/README.md` | "Project config": `slideDark` with its two fields. "Commands": `build-slides.ts --dark-meta` and `--dark-previews`, and `dwebp` in the tool list. "Regression checks": `src/lib/slideDark.check.ts`, `scripts/slide-dark.check.ts`, `src/lib/slideTone.check.ts`, `src/lib/slideDarkUrl.check.ts`. A short section "Dark slides": what `dark.json` is, that it is generated, and the `notes.json` `dark` override. |
| `skill/SKILL.md` | Step 2 (scaffold): `--build-slides` now also writes `dark.json`; an existing project gets it with `--dark-meta`. Step 3 (brief and slide notes): run `--dark-meta --dark-previews`, read the sheets, read the report's "seen by pixels" line, and put overrides in `notes.json` `dark` (a slide the dark version makes worse: `"keep"`). Step 8: the QA brief carries the dark facts of `--qa-facts`. Constraints: nothing new to install; `dwebp` ships with `cwebp`. |
| `skill/references/UI_ACCEPTANCE.md` | A group "Slide colours" with checks 79 to 96; `<keepslide>`, `<imgslide>`, `<boxslide>` in "Project facts"; the new storage keys in the list to clear; in "Known limits", 91 (second window) and 96 (print preview). |
| `skill/references/UI_DECISIONS.md` | A section "Slide colours": the row, the default and why, Night, the Original toggle, print, and "one look: a dark image is never filtered by CSS". |
| `skill/references/MECHANICAL_CHECKS.md` | Rule S10. |
| `skill/references/CONTENT_FORMAT.md` | `notes.json` `dark`. |
| `skill/scripts/new-project.ts` | Nothing, if `--build-slides` calls the full build. Check that the scaffold's dry run gate still lists only the expected errors (S10 must not fire before any slide exists). |

## 10. The user's calls

1. **The default.** Match theme (recommended, with the one time message) or Original.
2. **How fills look.** Amber fills at this depth (`yLight` 0.13, the warp as given) are my choice from PNGs read through an image tool. Someone should look at `final/sheets/h2h-L14-12.png`, `h2h-L18-38.png` and `swatch-warm.png` on a real display in a dim room. The dials are `yLight` (0.11 to 0.16: deeper fills and stronger text, or brighter fills and lines) and the warp anchors.
3. **Dark panels kept as they are.** Dark blue table headers and the white on green box keep their original look, dimmed (E's behaviour). The alternative is to fold them like everything else (bright blue bars with dark text, a little more contrast).
4. **Muted highlight lines and dim green text.** Yellow, cyan and green paths on datapath slides are clearly visible but not vivid, and green text is 3.9:1 where red and blue are 5.5 or more. Making thin lines and text vivid again needs region knowledge at view time (to tell a line from a fill), which this design leaves out on purpose. If the user misses the glow, that is the next experiment; raising `yLight` to 0.16 is the cheap half step (green text 4.4, black on a green fill 3.0).
5. **The wording** "Slide colours" and "Match theme".

## 11. Files in `final/`

| File | What it is |
|---|---|
| `SPEC.md` | this document |
| `golden.json` | reference outputs, rim anchors, hashes and reference plans for the checks |
| `plans.json` | the plan of every slide of comparc-a, as `dark.json` `slides` would hold it |
| `contrast.txt` | the contrast tables for the fold, E and M, in Dark and Night |
| `scripts/fold2.mjs` | the pixel function and the rim table (reference for `slideDark.ts`) |
| `scripts/pass.mjs` | the RGBA pass with its memo, and the BMP encoder |
| `scripts/merged.mjs` | the build plan, the keep mask and the reference render |
| `scripts/hardset.mjs`, `compare.mjs` | the hard set and the head to head sheets |
| `scripts/all.mjs` | M on all 339 slides: plans, deck sheets, timings |
| `scripts/measure.mjs`, `golden.mjs`, `swatch.mjs`, `variants.mjs` | contrast tables, golden values and timings, the warp swatch card, constants side by side on one slide |
| `sheets/h2h-<key>.png`, `crop-<key>.png` | Original, Fold, E, M for the 28 slides of the hard set, half size and 1:1 |
| `sheets/h2h-<key>-night.png` | six of them in Night |
| `sheets/deck-<L>-M.png` | M on every slide, per deck |
| `sheets/swatch-warm.png` | fills with and without the hue warp |

The scripts import from `../colour/scripts` and `../proto/lib`, and `merged.mjs` reads the `pdftohtml` output that the colour agent left in `/tmp/pdfdark-colour/pdfxml/`. To run them after that folder is gone, make it again with `pdftohtml -xml -q <deck.pdf> /tmp/pdfdark-colour/pdfxml/<deck>/d` for each deck.
