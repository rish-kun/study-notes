# Dark slides: colour science and prior art

Angle: how to darken a slide without inverting it, and what the maths should be.
Everything here was tested on the real slides of this course with the scripts in `scripts/`.
Where the transform runs (build time or in the browser) is left to the other proposals. This one defines a pure function of a pixel plus a short list of rectangles per slide, which either place can run.

## 1. Recommendation in short

1. **Split each pixel into paper, black ink and pure hue** (the HWB split: whiteness is the smallest channel, blackness is one minus the largest channel, the rest is a pure hue).
2. **Remap the three parts and mix them back with the same weights**, in gamma encoded sRGB:
   - paper becomes the dark background colour;
   - black ink becomes the light text colour;
   - the pure hue keeps its OKLab hue and gets a new luminance: dark hues (blue, red, purple) are lifted so they read as text on the dark background, bright hues (yellow, cyan, green) are lowered so light text on them still reads.
3. **Leave pictures alone.** A rectangle list per slide, made at build time, says which embedded images are photographs, dark pictures or brand colours. Those are only dimmed. Diagrams, charts and scans (at least half paper) are darkened like text.
4. **Leave dark slides alone.** A slide whose page is already dark is only dimmed.

I call the pixel function "the fold", because luminance is folded around the middle: light goes dark, dark goes light, and saturated colours of middle luminance barely move.

Why this beats an inversion:

- An anti-aliased edge between any ink and the paper comes out exactly as if the page had been drawn again in the new colours, because the mix is linear in the same space the rasteriser blended in. No halo, no thinning.
- Red stays red and blue stays blue (the hue is kept in OKLab, which does not push blue toward purple the way CIELAB and HSL do).
- Contrast is set by rule instead of by luck (section 4.3).

## 2. What the slides of this course contain

From contact sheets of all 339 slides (`out/sheets/light-0.png`, `light-4.png`):

| Kind | Examples | What it needs |
| --- | --- | --- |
| White page, black title, coloured bullets (dark red #c00000, blue #0070c0, green #00b050, navy #002060) | L12-8, L4-10 | readable coloured text on dark |
| Raster line art on white, often lossy | L18-30, L7-30 | darken like text, no noise |
| Scanned figure on a textured light blue ground | L7-12 | darken, keep the tint |
| Bright fills with dark text (lime, yellow, cyan, orange rows) | L7-11, L1-6, L14-12 | fill dark enough for light text |
| Mid fills with white text (green, blue table headers) | L1-6, L1-7, L16-20 | fill light enough for dark text |
| Thick bright highlight lines on a datapath (pure green, cyan, orange) | L13-16, L14-20 | stay visible and coloured |
| Photographs and book covers | L1-4 | leave alone |
| Pictures that are already dark (blue charts) | L1-8, L1-10, L1-11 | leave alone |
| Full page photograph with a white vector panel over it | L1-2, L4-2, L7-2, L10-2 | keep the photo, darken the panel |
| Title slide: photograph plus navy banner | L1-1 and every Lx-1 | leave alone |
| Raster logo banner (orange, sky blue, red) on every slide | all | leave alone |

## 3. Prior art

"Read" means I read the source code or the official page. "Search" means I only have search result summaries.

| Product | What it does | Images | Useful for us | Source |
| --- | --- | --- | --- | --- |
| **pdf.js `pageColors`** (Firefox high contrast) | An SVG filter on the canvas: channels made linear, grey by Rec. 709 weights (0.2126, 0.7152, 0.0722), then a 6 step table from the foreground colour to the background colour. The page becomes a two colour ramp. | Not spared. Issue 17826 reports colour images turned monochrome. | No: hue is thrown away. | Read: [dom_filter_factory.js](https://github.com/mozilla/pdf.js/blob/master/src/display/dom_filter_factory.js). Search: [PR 14874](https://github.com/mozilla/pdf.js/pull/14874), [issue 17826](https://github.com/mozilla/pdf.js/issues/17826) |
| **zathura `recolor`** | Lightness l = 0.30 R + 0.59 G + 0.11 B is mapped linearly between the two end colours. | With `recolor-reverse-video`, pixels inside the image boxes of the page are skipped. | Yes: skipping by image box is the same idea as our keep list. | Read: [render.c](https://github.com/pwmt/zathura/blob/master/zathura/render.c) |
| **zathura `recolor-keephue`** | Colour is lightness plus a hue vector (rgb minus l) times a saturation. Lightness is remapped, the hue vector is kept and scaled to the largest saturation that fits. Its slow path mixes the end colours with the weights (1 - max) and min of the channels, which are exactly the HWB weights used below. `recolor-adjust-lightness` adds a quartic curve. | as above | Yes, the closest ancestor of the fold. Its weakness: lightness is always flipped, so yellow becomes near black and mid reds stay dim. | Read: same file. Search: [commit](https://git.pwmt.org/pwmt/zathura/-/commit/c57463a053a7741c85d6a09857dbd3ae25a6b587), [man page](https://manpages.debian.org/unstable/zathura/zathurarc.5.en.html) |
| **Sioyek dark mode** | Shader: invert around 0.5 with a contrast factor, convert to HSV, rotate hue by 180 degrees. | Not spared | No: it is invert plus hue rotate. | Read: [dark_mode.fragment](https://github.com/ahrm/sioyek/blob/main/pdf_viewer/shaders/dark_mode.fragment) |
| **Sioyek custom colour mode** | Shader: one 4 x 4 matrix on RGB (white and black are sent to the chosen colours). | Not spared | No: a linear matrix cannot lift dark hues and lower bright ones. | Read: [custom_colors.fragment](https://github.com/ahrm/sioyek/blob/main/pdf_viewer/shaders/custom_colors.fragment) |
| **Okular colour modes** | Seven modes. Invert Lightness: HSL lightness flip done as m' = 255 - C - m (m is the smallest channel, C the chroma), hue and chroma untouched. Invert Luma: flip of luma in a stretched luma, chroma, hue bicone, with Rec. 709 weights or with equal weights ("symmetric", keeps colours more saturated). Also change dark and light colours, and hue shifts. | Not spared | Yes: the note that plain luma inversion is better for images and lightness inversion better for coloured text is the trade the fold tries to remove. | Read: [pagepainter.cpp](https://github.com/KDE/okular/blob/master/gui/pagepainter.cpp). Search: [handbook](https://docs.kde.org/trunk_kf6/en/okular/okular/configaccessibility.html) |
| **Skim** | "Invert colors in Dark Mode" checkbox. The white page becomes a dark grey, 40/255 by default (hidden preference `SKInvertedColorsBackgroundWhite`), not black. | Not known | Yes: a dark grey page, not black. | Search: [hidden preferences](https://sourceforge.net/p/skim-app/wiki/Hidden_Preferences/), [request 1618](https://sourceforge.net/p/skim-app/feature-requests/1618/) |
| **Adobe Acrobat "Replace Document Colors"** | Chosen page and text colours replace the document's. Options: only change black text or line art, and change line art as well as text. | Left as they are | Yes: recolour vector text and line art, leave images. Its weakness is white image boxes on a dark page. | Search: [admin guide](https://www.adobe.com/devnet-docs/acrobatetk/tools/AdminGuide/access.html), [walkthrough](https://www.makeuseof.com/tag/give-adobe-reader-a-dark-theme-for-easier-pdf-reading/) |
| **Foxit** | The same Replace Document Colors model (page background and text colour, an option to change only black and white content), plus a separate Night Mode. | Left bright under colour replacement | as Acrobat | Search: [guide](https://updf.com/read-pdf/foxit-reader-dark-mode/), [Foxit KB](https://kb.foxit.com/s/articles/How-to-resolve-the-issue-where-a-PDF-document-is-displaying-a-black-background-instead-of-white) |
| **KOReader night mode** | One inversion of the whole framebuffer. For EPUB the engine inverts images beforehand so the global flip restores them. For PDF and CBZ there is no such step, so pictures are negatives. | Negatives in PDF | A warning: users file this as a bug. | Search: [issue 9899](https://github.com/koreader/koreader/issues/9899), [crengine PR 677](https://github.com/koreader/crengine/pull/677) |
| **Kindle** | Not verified. I found no primary source. | | | |
| **Dark Reader, filter mode** | One colour matrix, "invertNHue": each channel plus (1 - 2 x mean). Lightness is flipped and RGB differences (so hue) are kept. Background is black. | Images and video get the inverse filter so they look normal (from memory, I did not read that part of the source) | Yes: the cheapest hue keeping inversion (it is a plain SVG `feColorMatrix`). | Read: [matrix.ts](https://github.com/darkreader/darkreader/blob/main/src/generators/utils/matrix.ts) |
| **Dark Reader, dynamic mode** | Each CSS colour is edited in HSL by its role. Backgrounds: lightness scaled so light ones end dark, at most 0.4. Text: lightness scaled to at least 0.55. Neutral colours (saturation under 0.12 for backgrounds, under 0.24 for text) take the theme's hue. Blue text hue 205 to 245 is squeezed to 205 to 220, because dark blue lifted in HSL turns violet. Yellow backgrounds are darkened a further 25 percent. | Analysed on a 32 x 32 sample: dark if 70 percent of pixels have lightness under 0.4, light if 70 percent over 0.7. Light, opaque images are inverted, large ones may be hidden. | Yes: role based rules (a floor for text, a ceiling for backgrounds) and special care for blue and yellow. We have no roles, only pixels, so the fold gets the same effect from luminance. | Read: [modify-colors.ts](https://github.com/darkreader/darkreader/blob/main/src/inject/dynamic-theme/modify-colors.ts), [image.ts](https://github.com/darkreader/darkreader/blob/main/src/inject/dynamic-theme/image.ts), [modify-css.ts](https://github.com/darkreader/darkreader/blob/main/src/inject/dynamic-theme/modify-css.ts) |
| **Chrome "Auto Dark Mode for Web Contents"**, colours | CIELAB with a D50 white: L* becomes min(110 - L*, 100), a* and b* kept. Greys between 18 and 32 are set to 18 (#121212, the Material dark surface). Selections are lightened by a search over L* until a contrast ratio is met. | see next row | Yes: the 110 offset keeps black from becoming pure white, and the contrast search is the same idea as our luminance floor. | Read: [dark_mode_color_filter.cc](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/graphics/dark_mode_color_filter.cc) |
| **Chrome image classifier** | Up to 1000 samples in a 10 x 10 grid of blocks. Features: is it colourful (over 1 percent of samples not grey), colour buckets (4 bits a channel, as a share of 4096, or 16 grey levels), transparency share, background share, share of light pixels (luma 96 or more), share of saturated pixels (chroma 80 or more), share of chromatic pixels (chroma 20 or more). Decision tree: few buckets (under 0.0151 of 4096, about 62) means "not a photo, invert"; many (over 0.0256, about 105) means "photo, leave"; a limited palette with over 30 percent saturated pixels, or light with over 10 percent saturated, or over 50 percent chromatic, is left alone (brand and sticker colours). In between, a small neural network decides. | Photos and saturated limited palette art are left, icons and line art are inverted | Yes: the model for our keep rule. Its comments also give noise numbers: anti-aliasing fringes and JPEG chroma noise stay under chroma 15. | Read: [dark_mode_image_classifier.cc](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/graphics/dark_mode_image_classifier.cc) |
| **Android force dark** | The same CIELAB rule, min(110 - L, 100), applied to a paint only when it makes the colour darker (or lighter, by role). A bitmap is sampled on a 10 x 10 grid: if its hue range is 20 degrees or less and its saturation range 0.1 or less, it is a "light" or "dark" palette by mean HSV value, and only a light palette on a dark theme is lightness inverted. Anything colourful is "unknown" and left. | Colourful bitmaps are never touched | Yes: "when unsure, leave the picture alone". | Read: [CanvasTransform.cpp](https://android.googlesource.com/platform/frameworks/base/+/master/libs/hwui/CanvasTransform.cpp), [Bitmap.cpp](https://android.googlesource.com/platform/frameworks/base/+/master/libs/hwui/hwui/Bitmap.cpp) |
| **Apple Smart Invert** | Inverts the display but skips views marked `accessibilityIgnoresInvertColors` (photos, video, app icons), and leaves interfaces that are already dark. In Safari `<img>` is spared and CSS background images are not. | Marked views are spared | Yes: the two exemptions we need (pictures, and content that is already dark). | Search: [Use Your Loaf](https://useyourloaf.com/blog/accessibility-smart-invert/), [WWDC20 notes](https://wwdcnotes.com/documentation/wwdc20-10020-make-your-app-visually-accessible/) |
| **OKLab** (Ottosson) | A perceptual space built so that hue stays constant when lightness or chroma change. CIELAB bends blue toward purple. | | Yes: the fold keeps hue in OKLab. | Search: [the post](https://bottosson.github.io/posts/oklab/) (matrices in `scripts/lib.mjs` are the 2021-01-25 revision, written from memory and checked by a round trip) |
| **WCAG 2 contrast and APCA** | WCAG: (L1 + 0.05) / (L2 + 0.05) on relative luminance. APCA: a polarity aware lightness contrast, Lc. | | The targets in section 4.3. | [WCAG](https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio), [APCA](https://github.com/Myndex/SAPC-APCA) |

Three lessons:

1. Every tool that only flips lightness (Chrome, Android, Okular, zathura, an OKLab flip) dims mid reds and blues, and makes yellow, cyan and green nearly invisible. See `out/prior-art/L12-8.png` and `out/prior-art/L14-12.png`.
2. The tools people like (Chrome, Android, Dark Reader, Smart Invert, zathura reverse video, Acrobat) all spare pictures, and they decide per image, not per pixel.
3. Nobody uses pure black for the page (Chrome #121212, Skim 40/255).

## 4. The recommended transform

### 4.1 Colours of the page

| Slide mode | Paper becomes (B) | Black ink becomes (F) | F on B | Kept pictures are multiplied by |
| --- | --- | --- | --- | --- |
| Dark | #1c1f23 | #e9e6e0 | 13.3 : 1, APCA Lc 90 | 0.90 |
| Night | #131416 | #d8d5ce | 12.6 : 1, APCA Lc 80 | 0.75 |

- These are the site's own `--surface` and `--text` of the Dark and Night themes (`web-app/src/styles.css`). A dark slide in the Dark theme then has the colour of the panel it sits in, and the existing 1px border draws its edge.
- The slide mode is the user's separate choice. When the site is in Night, dark slides use the Night pair. In every other site theme (Light, Paper, Dark) they use the Dark pair.
- The multiply for kept pictures matches what `styles/slides.css` does to whole slides today (0.88 in Dark, 0.7 in Night).

### 4.2 Per pixel maths

Input r, g, b are sRGB bytes. B and F are the two colours above, as bytes. All mixing is on gamma encoded values.

```
mx = max(r, g, b)      mn = min(r, g, b)      c = mx - mn            (0..255)

white point and black point (clean up of compression noise)
  w = min(1, (mn / 255) / 0.98)              whiteness: share of paper
  k = min(1, (1 - mx / 255) / 0.98)          blackness

grey result (used for neutral pixels)
  y   = (0.299 r + 0.587 g + 0.114 b) / 255
  ag  = min(1, (1 - min(1, y / 0.98)) / 0.98)        ink coverage
  grey = B + (F - B) * ag

chroma coring (compression noise must not become colour)
  s = 0                      if c <= 3
  s = smoothstep(3, 12, c)   otherwise      (t = (c - 3) / 9, s = t*t*(3 - 2t), 1 above 12)

pure hue of the pixel: the point on the rim of the RGB cube (max 255, min 0)
with the pixel's hue. Position along the rim, 0..1530, order R Y G C B M:
  mx = r:  g >= b ? 255 (g - mn) / c        : 1530 - 255 (b - mn) / c
  mx = g:  r >= b ? 510 - 255 (r - mn) / c  : 510 + 255 (b - mn) / c
  mx = b:  g >= r ? 1020 - 255 (g - mn) / c : 1020 + 255 (r - mn) / c
  Q = RIM[position]          (table of 1531 colours, linear interpolation)

ink value: 1 for the pure hue, 0 for black
  v = (c / 255) / (c / 255 + k)
  u = 1 - (1 - v) ^ 1.5
  ink = F + (Q - F) * u

chromatic result
  col = B + (ink - B) * (1 - w)

out = grey * (1 - s) + col * s          rounded and clamped to 0..255
```

The rim table. For each pure hue q on the rim:

```
Yq  = relative luminance of q                       (0.0722 for blue to 0.9278 for yellow)
rel = clamp((Yq - 0.0722) / (0.9278 - 0.0722), 0, 1)
Y'  = 0.13 + (0.40 - 0.13) * (1 - rel) ^ 2.5        target luminance
h   = OKLab hue of q,   Cq = OKLab chroma of q
RIM = the sRGB colour with OKLab hue h, luminance Y', and the largest chroma
      that fits in sRGB, but no more than Cq
```

(Found by two nested bisections: lightness for the luminance, chroma for the gamut. `hueAtLuminance` in `scripts/transforms.mjs`. The table is built once, in well under a second.)

The six corner anchors that come out, for reference:

| Pure hue | Becomes | Luminance |
| --- | --- | --- |
| red #ff0000 | #ff604f | 0.30 |
| yellow #ffff00 | #696900 | 0.13 |
| green #00ff00 | #007a00 | 0.14 |
| cyan #00ffff | #007272 | 0.13 |
| blue #0000ff | #7fa9ff | 0.40 |
| magenta #ff00ff | #f600f6 | 0.26 |

Constants, all in one place (`RECOMMENDED` in `scripts/dark.mjs`):

| Name | Value | Meaning |
| --- | --- | --- |
| yDark | 0.40 | luminance for the darkest hue (blue) |
| yLight | 0.13 | luminance for the brightest hues (yellow, cyan, green) |
| yPow | 2.5 | how fast the luminance falls between them |
| gamma | 1.5 | how fast a darkened hue goes toward the text colour |
| white | 0.98 | white point |
| black | 0.02 | black point |
| core0, core1 | 3, 12 | chroma coring range, in byte levels |

### 4.3 Why these numbers: contrast targets

Luminance of the dark background is 0.0135, of the text colour 0.793.

- **Ink on the background.** A colour that could carry text on white (4.5 : 1 or more against white) must reach about 4.5 : 1 on the dark background. Measured: every such colour in the table below gets 5.4 : 1 or more, and APCA Lc 43 or more.
- **Light text on a fill.** A bright fill that carried black text must leave 4 : 1 or more for the light text. This sets yLight: 0.13 gives 4.1 to 5.5 : 1.
- **Bright hues as lines.** They must still be visible on the background, about 3 : 1 (the WCAG level for graphics). yLight 0.13 gives 2.9 to 3.3 : 1. On white the same colours had 1.1 to 1.6 : 1.
- **Dark text on a mid fill.** White text on a mid fill becomes dark text on a lighter fill, 3.9 to 6.1 : 1.

yLight is the one real trade: raise it and highlight lines glow more, but text on yellow fills gets weaker. Measured: 0.16 gives 3.3 : 1 for a yellow line and 4.0 : 1 for text on yellow (3.6 on orange). 0.11 gives 2.5 : 1 and 5.2 : 1. 0.13 is the balance I recommend.

Measured with `node scripts/palette.mjs` (full tables in `out/contrast-dark.txt` and `out/contrast-night.txt`):

| Colour | In | Out | On white before | On dark after | APCA Lc after |
| --- | --- | --- | --- | --- | --- |
| black | #000000 | #e9e6e0 | 21.0 | 13.3 | 90 |
| grey 50% | #808080 | #828281 | 3.95 | 4.30 | 34 |
| dark red | #c00000 | #fc7161 | 6.48 | 6.04 | 48 |
| red | #ff0000 | #ff604f | 4.00 | 5.54 | 44 |
| blue | #0070c0 | #1d9af2 | 5.15 | 5.48 | 43 |
| navy | #002060 | #abc2f0 | 15.3 | 9.22 | 67 |
| pure blue | #0000ff | #7fa9ff | 8.59 | 7.11 | 54 |
| purple | #7030a0 | #a68dcd | 8.02 | 5.76 | 45 |
| green | #00b050 | #298c51 | 2.87 | 3.91 | 31 |
| dark green | #006400 | #70ae6b | 7.44 | 6.27 | 49 |
| orange text | #ed7d31 | #c0540c | 2.77 | 3.56 | 28 |
| orange | #ffc000 | #8d6900 | 1.64 | 3.27 | 25 |
| yellow | #ffff00 | #696900 | 1.07 | 2.85 | 21 |
| pure green | #00ff00 | #007a00 | 1.37 | 2.98 | 23 |
| cyan | #00ffff | #007272 | 1.25 | 2.87 | 22 |
| peach fill | #ffe4c4 | #402f1b | 1.22 | 1.29 | 0 |
| pale blue fill | #ddebf7 | #202d3c | 1.21 | 1.18 | 0 |

Text on a fill:

| Text on fill | Before | After | After colours |
| --- | --- | --- | --- |
| black on yellow | 19.6 | 4.66 | #e9e6e0 on #696900 |
| black on lime #92d050 | 11.4 | 5.50 | #e9e6e0 on #406421 |
| black on orange #ffc000 | 12.8 | 4.06 | #e9e6e0 on #8d6900 |
| black on peach | 17.2 | 10.3 | #e9e6e0 on #402f1b |
| white on green #00b050 | 2.87 | 3.91 | #1c1f23 on #298c51 |
| white on blue #0070c0 | 5.15 | 5.48 | #1c1f23 on #1d9af2 |
| white on header blue #005a9c | 7.14 | 6.12 | #1c1f23 on #39a4f2 |
| navy on lime | 8.26 | 3.82 | #abc2f0 on #406421 |
| dark red on pale blue | 5.34 | 5.11 | #fc7161 on #202d3c |
| **red on yellow** | 3.72 | **1.94** | #ff604f on #696900 |
| **blue on yellow** | 4.79 | **1.92** | #1d9af2 on #696900 |

The last two rows are the known weak spot (section 7).

The APCA figures use the 0.0.98G constants as I remember them. Treat them as a guide, and the WCAG ratios as the checked numbers.

### 4.4 Anti-aliased edges

- A rasteriser draws an edge pixel as a mix of ink and ground by coverage, on gamma encoded values. The fold is linear in the paper share w, so an edge between any ink and white paper comes out as the same mix of the new ink and the new paper. This is exact, not approximate.
- Checked with `node scripts/checks.mjs`: 33 step ramps between 17 pairs of colours (every ink against white, black and navy on fills, white on fills, red on yellow, orange on pale blue). **16 of 17 are monotone in luminance with 0 percent overshoot.** The exception is pure red against pure blue (a 1 pixel fringe that leaves the range of its end points by 29 percent of their gap), because that edge passes through purple, which gets its own luminance. Coloured ink directly on a strongly coloured fill of another hue is rare.
- Looked at 2x and 3x: `out/crops/text-edges.png` (coloured text), `out/crops/fill-with-text.png` (navy on lime with an orange rounded border), `out/crops/table-fills.png`.

### 4.5 Compression noise

Measured on five lossy slides (`node scripts/noise.mjs`): 76 to 92 percent of the near white pixels are exactly 255, most of the rest are within 4 levels, and their chroma is mostly under 5.

- The **white point 0.98** sends everything from 250 up to clean paper.
- The **black point 0.02** does the same for ink.
- **Chroma coring** from 3 to 12 levels keeps faint colour noise grey. Chrome's classifier comments give the same range for JPEG chroma noise (under 15).
- Noise gain, measured: a 4 level change of one input channel moves the output by 0 to 1 level near white, 2 at mid grey, 3 at near black, 4 on a pastel fill. Nothing is amplified.
- Looked at 2x: `out/crops/lossy-line-art.png` (L18-30). The dark result is clean.

### 4.6 What is left alone, and how it is found

Candidates come from the PDF, the decision comes from the pixels. This is the Chrome and zathura model.

1. **Candidate boxes.** `pdftohtml -xml` (poppler, already used by the build) lists every image of a page with its box. Scaled to slide pixels. All 9 decks gave boxes (464 in total).
2. **Statistics of the rendered slide inside each box** (`features` in `scripts/regions.mjs`): the share of paper pixels, where a paper pixel has Rec. 601 luma 180 or more and chroma (max minus min) 64 or less; and the median luma.
3. **Decision** (`classify`):
   - median luma under 100: **keep** (a picture that is already dark);
   - paper share 0.5 or more: **fold** (a diagram, a chart, a screenshot, a scanned page);
   - otherwise: **keep** (a photograph, or flat brand colours such as the logo).
4. **White panels over a kept picture** (`paperPanels`). Section slides here are a full page photograph with a white vector box over the lower half. Inside kept boxes: take pixels with all channels 245 or more, close with a 21 pixel square (fills the text), open with a 29 pixel square (removes highlights and clouds), and keep connected pieces that cover 3 percent or more of the slide and fill 85 percent or more of their bounding box. Those rectangles are folded. Radii are for 1280 pixel wide slides and scale with the width.
5. **Edges of a kept box.** The inside, one pixel in, is always kept. On the one pixel ring, where the picture is mixed with the paper, a pixel is kept only if it is not paper. This removed the thin outline the first version drew around book covers (`out/crops/rims.png`).
6. **A slide that is already dark.** Median luma of the whole slide under 110: keep the whole slide. For a dark deck from another course this is the main rule.
7. **Kept pixels** are multiplied by 0.90 (Dark) or 0.75 (Night). Never inverted.

Result on this course (`node scripts/all.mjs`):

| | Count |
| --- | --- |
| slides | 339 |
| kept whole (the 9 title slides) | 9 |
| slides with a kept picture besides the logo | 13 |
| white panels found over photographs | 4 |
| the logo banner | kept on every slide |
| every other embedded image (line art, charts, scans): 102 boxes | folded |

- The kept pictures are: the two book covers (L1-4), three dark blue charts (L1-8, L1-10, L1-11), four section slides, and five 28 pixel icons in L18.
- What the build would store: a rectangle list per slide. For the whole course it is 16.9 KB of JSON before compression, most of it the logo box repeated 330 times.
- **How wide the margin is.** The limit is a paper share of 0.5. Folded boxes have 0.62 or more, apart from a 6 pixel tall rule image at 0.54. Kept boxes larger than an icon have 0.39 or less, and that highest value is the section slide photograph, whose box includes the white panel drawn over it. The logo has 0.02 to 0.03. So nothing in this course is misjudged, but a photograph under a larger white panel would cross the limit and be folded. Measuring the paper share after removing the panels would widen the margin. I did not build that.
- The title slides have a median luma of 99, close to the box limit of 100 and under the page limit of 110. They are also caught by rule 3 (a full page image with 6 percent paper), so two independent rules agree on them.

### 4.7 Colours that carry meaning

- Hue is kept for every colour. Red text, blue text, green text and the orange, green and cyan highlight paths of the datapath slides keep their names (`out/pairs/L13-16.png`, `out/pairs/L14-20.png`).
- Table rows coloured yellow, cyan, green and orange stay four different colours (`out/pairs/L14-12.png`). In a lightness flip the yellow row turns black (`out/prior-art/L14-12.png`, second row left).
- What is not kept: lightness order. A light blue and a dark blue of the same hue swap. A chart and its legend change together, so they still match.

### 4.8 Cost

- The per pixel function takes 10 to 12 ms for a 1280 x 720 slide in node, one thread, plain typed arrays.
- The region plan takes about 0.3 s a slide in my unoptimised script, most of it decoding. It is build time work.
- The function is pure, so it can also be baked into a 3D table if a shader needs it.

## 5. Alternatives I rejected

| Alternative | Why not | Evidence |
| --- | --- | --- |
| CSS `invert(1) hue-rotate(180deg)` (Dark Reader filter, Sioyek) | Black page, bright decorations, photographs become negatives. Hue rotation in RGB is not hue keeping for all colours. Free to ship, so it is the fallback if everything else is cut. | `out/prior-art/*.png`, first row right |
| CIELAB flip, L* to 110 - L* (Chrome, Android) | Keeps contrast against the paper, so anything faint on white stays faint: green text 2.9 : 1, the yellow table row vanishes. Blue drifts toward purple. | second row left |
| zathura keephue | Same flip with RGB weights. Reds wash out to salmon. | second row right |
| OKLab lightness flip | Better hue than CIELAB, same contrast problem. Dark red comes out dim. | third row left |
| pdf.js two colour ramp | Throws hue away. | section 3 |
| **First version of the fold: every pure hue at one luminance (0.23)** | The most vivid of all. But two hues on top of each other lose all luminance contrast: red on yellow was 1.0 : 1. | found by `palette.mjs`, fixed by the falling luminance profile |
| Keep bright colours bright (yellow stays yellow) | Black text on a yellow fill would become light text on a bright fill. Unreadable, and no pixel rule can tell a fill from ink. | reasoning in section 4.3 |
| Region polarity: find fills and their text by connected components, keep dark fills with white text as they are | The ideal look for a blue table header. But a wrong decision shows as a patch, and textures, gradients and lossy noise make wrong decisions likely. One global function never produces patches. Possible later step. | not built |
| Photo detection from pixels alone (block statistics) | Needs a guess at where a picture ends. The PDF already knows. Keep it as the fallback for sources without structure. | not built |
| Chrome's bucket count as the photo test | On this course the count does not separate: folded line art has 10 to 131 buckets, the smooth sky photograph 63 to 65. The paper share does separate them (0.54 or more against 0.43 or less, see 4.6). | `node scripts/detect.mjs L1 L7` |
| A curve that strengthens faint grey lines (ink coverage to the power 0.8) | Hardly visible gain, and it breaks the exact edge property. Left in the code as `inkGamma`, off. | tried on L16-10 |

## 6. Before and after

All under `subjects/comparc-a/ratings/pdf-dark/colour/out/` (7.7 MB in total).

Pairs, original left and dark right, 640 pixel tiles:

| File | Shows |
| --- | --- |
| `pairs/L12-8.png` | red, blue, green and navy text |
| `pairs/L4-10.png` | bold red text, small table |
| `pairs/L18-30.png` | lossy raster line art |
| `pairs/L7-30.png` | lossy diagram with orange and blue |
| `pairs/L7-12.png` | scanned figure on a textured blue ground, peach boxes |
| `pairs/L7-11.png` | lime box with navy text |
| `pairs/L1-6.png` | lime box with black text, green box with white text |
| `pairs/L14-12.png` | table with yellow, cyan, green and orange rows |
| `pairs/L16-20.png` | blue table headers with white text |
| `pairs/L16-10.png` | state diagram, thin grey labels |
| `pairs/L13-16.png`, `pairs/L14-20.png` | datapaths with thick highlight paths |
| `pairs/L1-9.png` | grey chart image (folded) |
| `pairs/L1-8.png` | dark blue chart (kept) |
| `pairs/L1-4.png` | book covers (kept) beside folded text |
| `pairs/L1-2.png` | photograph kept, white panel folded |
| `pairs/L1-1.png` | title slide (kept whole) |

Others:

- `night/L12-8.png`, `night/L7-12.png`, `night/L18-30.png`, `night/L1-4.png`: the Night pair.
- `prior-art/L12-8.png`, `prior-art/L7-12.png`, `prior-art/L14-12.png`: six tiles. Row 1: original, invert plus hue rotate. Row 2: CIELAB flip, zathura keephue. Row 3: OKLab flip, the fold. (The pixel function only, so the logo is not spared in these.)
- `crops/`: details at 2x to 4x.
- `sheets/light-0.png` with `sheets/dark-0.png`, and `sheets/light-4.png` with `sheets/dark-4.png`: 48 slides each. `dark-2.png` and `dark-6.png` have no light partner here.
- `contrast-dark.txt`, `contrast-night.txt`: the full contrast tables.

How far I checked: all 339 slides were rendered. I looked at about 30 at tile size or larger and at two of the eight dark contact sheets (96 slides at thumbnail size). I did not look at the other 240 one by one. Nothing was viewed in a browser or on a real screen in a dark room.

## 7. Known failure cases

1. **Coloured text on a bright saturated fill.** Red or blue on yellow drops from 3.7 and 4.8 : 1 to 1.9 : 1. Hue contrast remains, luminance contrast is poor. Not seen in this course.
2. **Mid fills with white text** become mid fills with dark text. Readable (3.9 : 1 for #00b050, it was 2.9), but dull (`pairs/L1-6.png`, lower box). A blue table header becomes a bright blue bar (`pairs/L16-20.png`).
3. **Bright decorations are muted.** The orange, sky and red rule lines of this deck become amber, teal and coral. Vector logos and brand bars that are not images are folded like any other colour.
4. **Faint coloured marks stay faint.** The pale data points of the chart in L1-7 are about as weak as on white.
5. **Drop shadows and glows** turn into light halos. Inherent to any lightness change. None in this course.
6. **A cut-out picture on white inside an image that is half paper or more** is folded, so the object is tone flipped. The opposite case, a chart with large coloured areas (under half paper), is kept and stays a bright rectangle.
7. **A photograph that is mostly near white** (snow, a whiteboard) counts as paper and is folded.
8. **Images the PDF does not list as images**: pictures inside patterns or drawn as vectors, and possibly inline images and nested forms. I did not test how complete `pdftohtml -xml` is. A missed photograph is tone flipped.
9. **A mostly dark slide with one white picture** is kept whole, so the picture stays white (dimmed).
10. **Lightness order within one hue flips**, so "darker means more" in a heat map reads the other way round. The legend flips with it.
11. **An edge between two strongly coloured hues** (red on blue) gets a 1 pixel fringe.
12. **Mid tone page backgrounds** (a mid blue or grey template, median luma between 110 and about 180) are neither dark nor paper. The fold leaves the background near where it is and turns white text dark. Not tested on a real deck.

## 8. Open questions

1. **yLight.** 0.13 balances highlight lines against text on yellow fills. The range worth trying on screen is 0.11 to 0.16.
2. **Per slide override.** The classifier will be wrong on some deck. I suggest a "show original" control on each slide, and an optional list in the project config that forces keep or fold for a slide or a box.
3. **Is the text colour right?** F is the site's text colour. Black slide text then matches the notes. A slightly brighter F would give more room for everything else.
4. **Scanned sources** (kind 'pages'). A scan is one full page image with far more than half paper, so it folds. Not tested on a real scan: paper tone, show through and uneven lighting may need a stronger white point.
5. **Completeness of the image list** from `pdftohtml -xml` (failure 8). Also: two of my first runs did not return within the tool's time limit. A third, from local copies with input closed, finished at once for all 9 decks. I did not find the cause, so the build should run it with a time limit.
6. **A pixel only fallback** for sources with no usable structure is not built.
7. **Region polarity** (keep dark fills with white text as they are) would fix failure 2. Worth a separate experiment only if the bright header bars bother the user.
8. **Thumbnails.** The same function works at any size. Whether thumbnails are transformed or scaled from the dark slide is for the pipeline proposal.
9. **Kindle** is unverified, and the APCA constants are from memory.
10. **A human look.** Contrast and colour were judged from PNGs through an image reader. Someone should look at the pairs on a real display, in a dim room, in both Dark and Night.

## 9. Scripts

In `scripts/`. Plain node, no packages. They read the course's WebP slides with `dwebp` and write PNGs with `node:zlib`. `dark.mjs` and `detect.mjs` expect the `pdftohtml -xml` output of each deck in `/tmp/pdfdark-colour/pdfxml/<deck>/d.xml`.

| Script | Purpose |
| --- | --- |
| `lib.mjs` | image reading and writing, sRGB, OKLab, WCAG and APCA helpers |
| `transforms.mjs` | the fold (`makeFold`) and the prior art transforms for comparison |
| `regions.mjs` | image boxes from the PDF, statistics, keep or fold, white panels, keep mask |
| `dark.mjs` | the whole recipe for one slide (`plan`, `renderDark`), the recommended constants and the two colour pairs |
| `render.mjs` | before and after tiles: `node render.mjs <out.png> <dark or night> <tile width> <slide keys>` |
| `compare.mjs` | prior art side by side |
| `all.mjs` | every slide, contact sheets, and the summary of what was kept |
| `detect.mjs` | the decision for every embedded image, with its numbers |
| `palette.mjs` | the contrast tables |
| `checks.mjs` | edge ramps, noise gain, speed |
| `noise.mjs` | how dirty the paper white of a slide is |
| `crop.mjs`, `pairs.mjs`, `survey.mjs` | crops, quick pairs with other constants, contact sheets of the originals |
