# Themes and slide colours: design spec

Status: design only. No app, content or skill file was changed. Everything here was checked against the code of `subjects/comparc-a/web-app` (comparc-b holds the same files; the skill template is the same app plus section pins). Numbers come from the scripts in `calc/` of this folder, which run the shipped transform and the shipped diagram recolouring. Nothing was opened in a browser; `swatch-sheet.png` is drawn by a script.

The request: "when I change the theme to paper mode, the slides also change to the paper mode. However I want an option where I can keep the notes in paper and the slide in the light mode itself as the original. No such option exists. Make the slide picker also similar to the theme picker and also add a few more themes and slide colours".

## 0. Decisions in one page

1. **Two independent choices.** The notes theme and the slide colour are separate settings. The slide colour no longer depends on the theme except through "Match theme".
2. **Original is the untouched slide in every theme.** No cream, no dimming, no filter, no overlay. Notes in Paper with white slides is: Theme Paper, Slide colours Original.
3. **Seven slide colours and Match theme.** Original, Paper, Sepia (light kind, a CSS multiply tint over the original image), Dark, Dusk, Night, Contrast (dark kind, the existing M2 transform with that colour's paper and ink). "Paper" is today's cream look as a choice of its own. Night gets its own swatch, which replaces the rule that the dark palette follows the theme.
4. **Three new notes themes**: Sepia (tan page, brown ink, light kind), Dusk (warm dark, softer contrast, dark kind), Contrast (black page, white text, visible borders, dark kind). With System, Light, Paper, Dark and Night that is eight swatches.
5. **Both pickers are the same control**: a grid of four columns and two rows of swatches, light kinds on the top row and dark kinds on the bottom row, so the slide colour that goes with a theme sits at the same place in its grid. Theme: System, Light, Paper, Sepia, then Dark, Dusk, Night, Contrast. Slide colours: Match, Original, Paper, Sepia, then Dark, Dusk, Night, Contrast.
6. **Match theme stays the default** and maps each theme to its namesake: Light to Original, Paper to Paper, Sepia to Sepia, Dark to Dark, Dusk to Dusk, Night to Night, Contrast to Contrast. For Light, Paper, Dark and Night that is exactly what readers see today. A line beside the label says what it resolves to: "Match theme (Paper)".
7. **Each picker is a radio group** with one tab stop and arrow keys, not sixteen pressed buttons.
8. **Keys.** Option T switches between the reader's light theme and dark theme (the last one of each kind they used; Paper and Night, Sepia and Dusk, Light and Dark pair by default). Option Shift T switches between a light and a dark slide colour, starting from what is on screen, and returns to the one it left.
9. **Old saved values keep working**: `match`, `original` and `dark` are still valid slide choices and `system`, `light`, `paper`, `dark`, `night` valid themes. Two looks change on purpose (section 6.5).
10. **Cost**: about 10 KB added to each page (limit of this change: 16 KB). Part B goes from 16.62 MB to about 16.63 MB of 17 MB.

## 1. What is there today (read from the code)

- Theme: `settings.theme` in `lib/store.ts`, one of `system`, `light`, `paper`, `dark`, `night`. `App.tsx` and the inline script of `index.html` write `html[data-theme]` (`light` or `dark`) and `html[data-tone]` (`paper` or `night`). Tokens are in `styles.css` (`:root`, `[data-theme='dark']`, `[data-tone='paper']`, `[data-tone='night']`). The picker is five buttons with `aria-pressed` in one row (`.theme-picks`, `.theme-swatch-*`).
- Slide colours: `lib/slideTone.ts` holds `match`, `original` or `dark`, resolved to a boolean `dark` and a `palette` that is `night` while `html[data-tone='night']` and `dark` otherwise. `html[data-slides='dark']` marks dark slides. The row is three text buttons (`components/SlideTone.tsx`).
- **The cause of the complaint.** `styles/slides.css` ties three looks of an original slide to the theme, not to the slide choice: `html[data-tone='paper'] .sl-imgbox::after` multiplies `#f4ecd8` over the slide, `html[data-theme='dark']` images get `brightness(0.88)` and `html[data-tone='night']` images `brightness(0.7)`. So "Original" in Paper is still cream.
- The transform (`lib/slideDark.ts`) takes its paper and ink from `PALETTES[palette]` (`bg`, `fg`, `dim`, `fold`), builds its rim tables per palette on first use, and the image cache is keyed `key|palette` (`lib/slideDarkCache.ts`). Nothing in it assumes there are only two palettes except the `Palette` type and one line that picks the Night rim constants (`m2Lums`).
- Diagrams: light SVG on `--paper` in light themes; in Paper `mix-blend-mode: multiply` lets the drawing take the page colour (`styles/figures.css`). In dark themes with Diagram style Dark, `lib/figTone.ts` rewrites every SVG colour from the fixed pair `DARK_SURFACE #1c1f23`, `DARK_TEXT #e9e6e0`, and `--paper` becomes `var(--surface)`. Night uses the same pair on its darker surface.
- The slides window gets `theme`, `tone`, `slides: 'dark'` and `orig` in every state message (`lib/slideLink.ts` `WireState`), and derives the palette from its own `data-tone`.
- The Aa panel is 296px wide with no maximum height.

## 2. The model

### 2.1 Names and kinds

| Id | Kind | Notes theme | Slide colour | How the slide colour is made |
|---|---|---|---|---|
| `light` / `original` | light | Light | Original | the shipped image, nothing applied |
| `paper` | light | Paper | Paper | multiply `#f4ecd8` |
| `sepia` | light | Sepia (new) | Sepia (new) | multiply `#e8dabb` |
| `dark` | dark | Dark | Dark | M2, paper `#1c1f23`, ink `#e9e6e0` (shipped) |
| `dusk` | dark | Dusk (new) | Dusk (new) | M2, paper `#26211c`, ink `#dcd2c2` |
| `night` | dark | Night | Night | M2, paper `#131416`, ink `#d8d5ce` (shipped) |
| `contrast` | dark | Contrast (new) | Contrast (new) | M2, paper `#000000`, ink `#ffffff` |

Theme choices: `system` plus the seven ids (`light` for Light). Slide choices: `match` plus the seven looks (`original` for Original). The same word is used for a theme and its slide colour because they are the same colours: a tint is the theme's `--bg`, a dark paper is the theme's `--surface`, a dark ink is the theme's `--text`.

No name is a product or brand name. Not included, and why: a grey "dimmed original" (the per slide Original keeps its dim inside a dark colour, section 4.3, so the look still exists where it is needed), a black on white high contrast theme (Light is already 16:1; see the open question), a cool grey light theme (a fourth row for little gain).

### 2.2 What Match theme gives

| Theme on screen | Match theme shows | Same as today |
|---|---|---|
| Light | Original | yes |
| Paper | Paper | yes |
| Sepia | Sepia | new |
| Dark | Dark | yes |
| Dusk | Dusk | new |
| Night | Night | yes |
| Contrast | Contrast | new |
| System | Original or Dark, following the system live | yes |

Every other slide choice shows its own colour in every theme. That is 8 by 8 pairs with one rule, so no table of pairs is needed.

### 2.3 What changes for a reader who touches nothing

Nothing, with a stored or default `match`. With a stored `original`: in Paper the slides turn from cream to white (the request), in Dark and Night they are no longer dimmed (section 6.5).

## 3. The pickers

`swatch-sheet.png` shows both blocks in four states. `mockup.html` is the same in real markup and CSS (written by hand, not opened in a browser here).

### 3.1 Layout

```
Theme                                   System (Dark)
[System] [Light ] [Paper ] [Sepia   ]
[Dark  ] [Dusk  ] [Night ] [Contrast]

Slide colours                    Match theme (Paper)
[Match ] [Original] [Paper] [Sepia   ]
[Dark  ] [Dusk    ] [Night] [Contrast]
```

- Each block: a head line (label left, the current value right) and a grid of 4 columns, column gap 6px, row gap 8px. In the 296px panel a column is 61.5px, so "Original" and "Contrast" fit at the 12px label size (they would not in five columns of 48px).
- A swatch is the column's width by 34px, radius `--r-md`, the same grey hairline and the same accent ring when chosen as today's theme swatch. Label under it, `--t-micro`.
- Order of the blocks in the panel is unchanged: Text size, Theme, Slide colours, Diagram style (dark kinds only), then the switches.
- The value line: Theme shows the theme's name, or "System (Light)" / "System (Dark)". Slide colours shows the colour's name, or "Match theme (Paper)" and so on. It is `aria-hidden` (the radios carry the state).
- The panel grows by about 145px (to about 560px in a dark theme, 600px in the template with the section pin switch), so it gets a maximum height and scrolls inside: `max-height: calc(100dvh - var(--topbar-h) - 20px); overflow-y: auto; overscroll-behavior: contain` (with a `100vh` line before it for older browsers).
- The Slide colours block is shown on every page with slides (`HAS_SLIDES`). On a project with `slideDark: false` it shows only its first row (Match, Original, Paper, Sepia); see 6.6.

### 3.2 The swatches

Theme swatches are as today: the theme's page colour with "Aa" in its ink; System is the diagonal split of Light and Dark.

| Theme swatch | Background | "Aa" |
|---|---|---|
| Sepia | `#e8dabb` | `#2e2316` |
| Dusk | `#1e1a16` | `#dcd2c2` |
| Contrast | `#000000` | `#ffffff` |

A slide swatch is a tiny slide in that colour: the paper, a blue heading bar, three ink lines and a gold box, so the reader sees what happens to paper, text, a coloured heading and a fill. The four colours of each are the real results for a white paper, the ink `#1d1c1a`, a blue heading `#0070c0` and a gold fill `#ffc000` (`calc/tints.txt`, `calc/palettes.txt`):

| Slide swatch | `--p` paper | `--i` ink | `--h` heading | `--f` fill |
|---|---|---|---|---|
| Original | `#ffffff` | `#1d1c1a` | `#0070c0` | `#ffc000` |
| Paper | `#f4ecd8` | `#1c1a16` | `#0068a3` | `#f4b200` |
| Sepia | `#e8dabb` | `#1a1813` | `#00608d` | `#e8a400` |
| Dark | `#1c1f23` | `#e9e6e0` | `#72b7fb` | `#814d00` |
| Dusk | `#26211c` | `#dcd2c2` | `#5dacf7` | `#734400` |
| Night | `#131416` | `#d8d5ce` | `#5cacf9` | `#734400` |
| Contrast | `#000000` | `#ffffff` | `#75baff` | `#814d00` |

The Match swatch shows the notes beside the slide, as the page does: a 20px strip in the theme on screen (`var(--bg)`, "Aa" in `var(--text)`, a `var(--border)` line) and to its right the tiny slide in the colour Match resolves to now. In Paper both halves are cream, which is the meaning.

### 3.3 Markup

One component for both, `components/SwatchPicker.tsx`:

```tsx
export interface SwatchItem<T extends string> {
  v: T;
  label: string;        // under the swatch
  name?: string;        // accessible name when it is longer than the label ("Match theme")
  tip: string;          // title
  swatch: ReactNode;    // the aria-hidden picture
  disabled?: boolean;
}
export function SwatchPicker<T extends string>(p: {
  labelId: string; value: T; items: SwatchItem<T>[]; onPick: (v: T) => void; describedBy?: string; cols?: number;
}): JSX.Element
```

```html
<div class="opt-themes">
  <div class="opt-head">
    <span class="opt-label" id="opt-slidecol">Slide colours</span>
    <span class="opt-value" aria-hidden="true">Match theme (Paper)</span>
  </div>
  <div class="swatch-grid" role="radiogroup" aria-labelledby="opt-slidecol">
    <button type="button" class="swatch-pick" role="radio" aria-checked="true" tabindex="0"
            aria-label="Match theme" title="Match theme: the slide colour that goes with the theme">
      <span class="swatch match-swatch" aria-hidden="true">
        <span class="match-notes">Aa</span>
        <span class="slide-swatch slide-swatch-paper is-narrow"></span>
      </span>
      <span class="swatch-label">Match</span>
    </button>
    <button type="button" class="swatch-pick" role="radio" aria-checked="false" tabindex="-1"
            title="Original: the slides as the lecturer made them, in every theme">
      <span class="swatch slide-swatch slide-swatch-original" aria-hidden="true"></span>
      <span class="swatch-label">Original</span>
    </button>
    ...
  </div>
</div>
```

Labels and titles:

| Theme | Title |
|---|---|
| System | Follow the system setting |
| Light | Light |
| Paper | Paper: warm cream page |
| Sepia | Sepia: tan page, brown ink |
| Dark | Dark |
| Dusk | Dusk: warm dark page, softer text |
| Night | Night: near black, softer text |
| Contrast | Contrast: black page, white text, strong borders |

| Slide colour | Label | Title |
|---|---|---|
| `match` | Match | Match theme: the slide colour that goes with the theme |
| `original` | Original | Original: the slides as the lecturer made them, in every theme |
| `paper` | Paper | Paper: cream paper |
| `sepia` | Sepia | Sepia: tan paper |
| `dark` | Dark | Dark: charcoal paper, light ink |
| `dusk` | Dusk | Dusk: warm dark paper |
| `night` | Night | Night: near black paper, softer ink |
| `contrast` | Contrast | Contrast: black paper, white ink |

### 3.4 CSS (`styles.css`, replacing `.theme-picks`, `.theme-pick`, `.theme-swatch` and the `.opt-stack .seg-fill` rules)

```css
.options-panel {
  max-height: calc(100vh - var(--topbar-h) - 20px);
  max-height: calc(100dvh - var(--topbar-h) - 20px);
  overflow-y: auto;
  overscroll-behavior: contain;
}
.opt-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.opt-value {
  color: var(--text);
  font-size: var(--t-small);
  white-space: nowrap;
}
.swatch-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px 6px;
}
.swatch-pick {
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 0;
  color: var(--text-muted);
  font-size: var(--t-micro);
  font-weight: 500;
}
.swatch-pick:hover,
.swatch-pick[aria-checked='true'] {
  color: var(--text);
}
.swatch-pick[aria-disabled='true'] {
  opacity: 0.45;
  cursor: default;
}
.swatch {
  display: grid;
  place-items: center;
  width: 100%;
  height: 34px;
  border-radius: var(--r-md);
  box-shadow: inset 0 0 0 1px rgba(128, 128, 128, 0.35);
  overflow: hidden;
  font-family: var(--font-body);
  font-size: 0.95rem;
  font-weight: 600;
}
.swatch-pick[aria-checked='true'] .swatch {
  box-shadow:
    inset 0 0 0 1px rgba(128, 128, 128, 0.35),
    0 0 0 2px var(--surface),
    0 0 0 4px var(--accent);
}
/* keyboard focus is always on the chosen swatch, so it needs its own mark outside the ring */
.swatch-pick:focus-visible {
  outline: none;
}
.swatch-pick:focus-visible .swatch {
  outline: 2px solid var(--text);
  outline-offset: 4px;
}
.theme-swatch-system { background: linear-gradient(135deg, #fbfaf7 50%, #15171a 50%); color: transparent; }
.theme-swatch-light { background: #fbfaf7; color: #1d1c1a; }
.theme-swatch-paper { background: #f4ecd8; color: #3a2e21; }
.theme-swatch-sepia { background: #e8dabb; color: #2e2316; }
.theme-swatch-dark { background: #15171a; color: #e9e6e0; }
.theme-swatch-dusk { background: #1e1a16; color: #dcd2c2; }
.theme-swatch-night { background: #0b0b0c; color: #d8d5ce; }
.theme-swatch-contrast { background: #000000; color: #ffffff; }

/* a tiny slide: heading bar, three lines, a filled box */
.slide-swatch {
  --p: #ffffff; --i: #1d1c1a; --h: #0070c0; --f: #ffc000;
  background:
    linear-gradient(var(--h), var(--h)) 6px 6px / 26px 4px no-repeat,
    linear-gradient(var(--i), var(--i)) 6px 14px / 30px 2px no-repeat,
    linear-gradient(var(--i), var(--i)) 6px 19px / 22px 2px no-repeat,
    linear-gradient(var(--i), var(--i)) 6px 24px / 26px 2px no-repeat,
    linear-gradient(var(--f), var(--f)) right 6px top 13px / 13px 13px no-repeat,
    var(--p);
}
.slide-swatch.is-narrow {
  background:
    linear-gradient(var(--h), var(--h)) 5px 6px / 14px 4px no-repeat,
    linear-gradient(var(--i), var(--i)) 5px 14px / 16px 2px no-repeat,
    linear-gradient(var(--i), var(--i)) 5px 19px / 12px 2px no-repeat,
    linear-gradient(var(--i), var(--i)) 5px 24px / 14px 2px no-repeat,
    linear-gradient(var(--f), var(--f)) right 5px top 13px / 9px 9px no-repeat,
    var(--p);
}
.slide-swatch-paper { --p: #f4ecd8; --i: #1c1a16; --h: #0068a3; --f: #f4b200; }
.slide-swatch-sepia { --p: #e8dabb; --i: #1a1813; --h: #00608d; --f: #e8a400; }
.slide-swatch-dark { --p: #1c1f23; --i: #e9e6e0; --h: #72b7fb; --f: #814d00; }
.slide-swatch-dusk { --p: #26211c; --i: #dcd2c2; --h: #5dacf7; --f: #734400; }
.slide-swatch-night { --p: #131416; --i: #d8d5ce; --h: #5cacf9; --f: #734400; }
.slide-swatch-contrast { --p: #000000; --i: #ffffff; --h: #75baff; --f: #814d00; }
.match-swatch {
  grid-template-columns: 20px 1fr;
  place-items: stretch;
}
.match-notes {
  display: grid;
  place-items: center;
  border-right: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 0.68rem;
}
```

The swatch colours are fixed values, so a swatch looks the same in every theme (as today). Only the Match swatch's notes strip uses live tokens.

## 4. Slide colours: how each is made

### 4.1 One attribute

`html[data-slide-look]` holds the colour on screen after Match is resolved: `paper`, `sepia`, `dark`, `dusk`, `night` or `contrast`; absent for Original. Set through `document.documentElement.dataset.slideLook`. `html[data-slides='dark']` stays and keeps its meaning (the slides are shown dark, and the pipeline can make them), so every existing rule and check that reads it still holds. The quoted string `data-slide-look` is safe for `publish.ts` (its key scan looks for a name ending in `-slides`).

No rule in `styles/slides.css` reads `html[data-theme]` or `html[data-tone]` for a slide image any more. The slide's look depends only on `data-slide-look`, `data-slides` and `data-dk`.

### 4.2 Light colours: a multiply tint over the original

Original has no rule at all. Paper and Sepia multiply the theme's page colour over the original image, as Paper does today, so white becomes the page colour and every hue warms by the same amount. No pixels are made, no pipeline, no memory.

`styles/slides.css`, replacing the block from `:root { --sl-dark-bg }` to the Paper thumbnail rule (lines 38 to 49 and 139 to 169 today):

```css
:root {
  --sl-dark-bg: #1c1f23;
}
html[data-slide-look='dusk'] { --sl-dark-bg: #26211c; }
html[data-slide-look='night'] { --sl-dark-bg: #131416; }
html[data-slide-look='contrast'] { --sl-dark-bg: #000000; }
html[data-slide-look='paper'] { --sl-tint: #f4ecd8; }
html[data-slide-look='sepia'] { --sl-tint: #e8dabb; }
html[data-slides='dark'] {
  --sl-paper: var(--sl-dark-bg);
}
html[data-slides='dark'] :is(.sl-imgbox, .sl-strip-item) {
  background: var(--sl-paper);
}

/* an original shown inside a dark slide colour (a slide the reader switched
   back, or every slide when the browser cannot make dark ones) takes that
   colour's dim; a dark image (data-dk) is never filtered */
html[data-slide-look='dark'] :is(.sl-img, .sl-thumb img, .sl-strip-item img, .xcard-slide-thumb img):not([data-dk]) {
  filter: brightness(0.88);
}
html[data-slide-look='dusk'] :is(.sl-img, .sl-thumb img, .sl-strip-item img, .xcard-slide-thumb img):not([data-dk]) {
  filter: brightness(0.85);
}
html[data-slide-look='night'] :is(.sl-img, .sl-thumb img, .sl-strip-item img, .xcard-slide-thumb img):not([data-dk]) {
  filter: brightness(0.7);
}

/* light tints: the tint multiplied over the slide (the box is isolated, so
   the backdrop behind it never matters) */
html:is([data-slide-look='paper'], [data-slide-look='sepia']) .sl-imgbox {
  isolation: isolate;
}
html:is([data-slide-look='paper'], [data-slide-look='sepia']) .sl-imgbox::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 3; /* over both crossfading images (1 and 2) */
  background: var(--sl-tint);
  mix-blend-mode: multiply;
  pointer-events: none;
  transition: background-color 140ms var(--ease-std);
  animation: sl-tint-in 140ms var(--ease-std);
}
@keyframes sl-tint-in {
  from { opacity: 0; }
}
/* no tint over a dark slide (the outgoing one, for the length of a switch) */
.sl-imgbox[data-dk]::after {
  display: none;
}
/* thumbnails: the same multiply, against the thumbnail's own box */
html:is([data-slide-look='paper'], [data-slide-look='sepia']) :is(.sl-thumb-img, .sl-strip-item, .xcard-slide-thumb) {
  background: var(--sl-tint);
  isolation: isolate;
}
html:is([data-slide-look='paper'], [data-slide-look='sepia']) :is(.sl-thumb-img, .sl-strip-item, .xcard-slide-thumb) img:not([data-dk]) {
  mix-blend-mode: multiply;
}
```

Also: add `html:is(...) .sl-imgbox::after { transition: none; animation: none }` to the reduced motion block, and to the print block of the same file:

```css
@media print {
  .sl-imgbox::after { display: none !important; }
  :is(.sl-img, .sl-print, .sl-thumb img, .sl-strip-item img, .xcard-slide-thumb img) {
    filter: none !important;
    mix-blend-mode: normal !important;
  }
}
```

Notes for the engineer:

- `--sl-paper` is not set for a light tint. The image's own background stays white and the overlay tints it, so the letterbox margins of a slide match its paper. Setting `--sl-paper` to the tint would tint them twice.
- Thumbnails are exact now. Today's `sepia(0.3) brightness(0.95)` turns white into `#f2f2ee`, not the cream `#f4ecd8` (`calc/tints.txt`), and for Sepia a filter would give `#e0e0d9` against `#e8dabb`. The filmstrip item (`.sl-strip-item`) and the hover card (`.xcard-slide-thumb`) already are boxes that hold only the image. The scrubber's hover thumbnail needs one wrapper: in `SlideRail.tsx`, `<SlideThumb .../>` inside `.sl-thumb` becomes `<span className="sl-thumb-img"><SlideThumb .../></span>`, with `.sl-thumb-img { display: block; border-radius: 4px; overflow: hidden; }`. If the browser check finds a problem with the blend on thumbnails, the fallback is the old filter rule for thumbnails only; the main slide, the large view and the slides window do not depend on it.
- Contrast is not dimmed (no `brightness` rule): nothing is softened in that colour.

Measured (WCAG 2 ratio of an ink on the slide's paper, `calc/tints.txt`):

| Ink | Original | Paper | Sepia |
|---|---|---|---|
| black | 21.0 | 17.8 | 15.2 |
| dark red `#c00000` | 6.5 | 5.9 | 5.4 |
| red `#ff0000` | 4.0 | 3.7 | 3.4 |
| blue `#0070c0` | 5.2 | 5.1 | 5.0 |
| purple `#7030a0` | 8.0 | 7.6 | 7.1 |
| green `#00b050` | 2.9 | 2.8 | 2.8 |
| orange text `#ed7d31` | 2.8 | 2.6 | 2.5 |

A tint lowers every ratio a little, the most for red (4.0 to 3.4 in Sepia). Text that was weak on white stays weak; nothing that was readable becomes unreadable. This is the known cost of a tint and the reason Original exists.

### 4.3 Dark colours: the existing transform with another paper and ink

Never a CSS invert or any filter on a dark image: `data-dk` images stay unfiltered in every theme, as today.

`lib/slideDark.ts` changes (three places, arithmetic untouched):

```ts
export type Palette = 'dark' | 'night' | 'dusk' | 'contrast';

export const PALETTES: Record<Palette, { bg: string; fg: string; dim: number; fold: Partial<FoldParams>; rims?: Partial<M2Rims> }> = {
  dark: { bg: '#1c1f23', fg: '#e9e6e0', dim: 0.88, fold: {} },
  night: { bg: '#131416', fg: '#d8d5ce', dim: 0.7, fold: { yDark: 0.33, yLight: 0.1 } },
  // Dusk's ink is as dim as Night's (luminance 0.652 against 0.666), so it takes Night's hue luminances
  dusk: { bg: '#26211c', fg: '#dcd2c2', dim: 0.85, fold: { yDark: 0.33, yLight: 0.1 }, rims: { sLo: 0.3, sHi: 0.5, fY: 0.078, lLo: 0.37, lHi: 0.54 } },
  contrast: { bg: '#000000', fg: '#ffffff', dim: 1, fold: {} },
};

// in m2Lums:
const n: M2Rims = palette === 'night' ? { ...C, ...C.night } : { ...C, ...(PALETTES[palette].rims ?? {}) };
```

`M2.night` stays where it is and Night keeps its own branch, so the numbers of Dark and Night are bit for bit what they are now and `golden.json` needs no change. This was run: `calc/cand.ts` is the shipped file with exactly these edits, and `calc/palettes.mjs` reports "Dark and Night through the scratch copy equal the shipped file: yes".

What the new palettes give (`calc/palettes.txt`; text and lines under 7px, against the palette's paper):

| Ink | On white | Dark (shipped) | Night (shipped) | Dusk | Contrast |
|---|---|---|---|---|---|
| black | 21.0 | 13.3 | 12.6 | 10.7 | 21.0 |
| grey 50% | 3.95 | 5.24 | 4.81 | 4.44 | 6.75 |
| dark red `#c00000` | 6.48 | 7.34 | 7.31 | 6.35 | 9.69 |
| red `#ff0000` | 4.00 | 6.84 | 6.91 | 5.98 | 8.68 |
| blue `#0070c0` | 5.15 | 7.78 | 7.66 | 6.61 | 10.22 |
| purple `#7030a0` | 8.02 | 6.16 | 6.01 | 5.29 | 7.99 |
| green `#00b050` | 2.87 | 9.40 | 9.16 | 7.85 | 12.41 |
| orange text `#ed7d31` | 2.77 | 5.61 | 5.52 | 4.91 | 6.74 |
| gold line `#ffc000` | 1.64 | 8.54 | 8.44 | 7.30 | 10.84 |

Black text on a flat fill (the fill it becomes, then the ratio of the palette's ink on it):

| Fill | Dark (shipped) | Night (shipped) | Dusk | Contrast |
|---|---|---|---|---|
| yellow `#ffff00` | `#735400` 5.63 | `#664a00` 5.63 | `#664a00` 5.52 | `#735400` 7.01 |
| gold `#ffc000` | `#814d00` 5.63 | `#734400` 5.61 | `#734400` 5.49 | `#814d00` 7.01 |
| orange `#ff9900` | `#8c4600` 5.64 | `#7d3e00` 5.59 | `#7d3e00` 5.48 | `#8c4600` 7.02 |
| lime `#92d050` | `#1c5808` 6.89 | `#174c05` 6.91 | `#1b4f06` 6.48 | `#165100` 9.50 |
| green `#00b050` | `#00682b` 5.59 | `#005c25` 5.60 | `#005c25` 5.49 | `#00682b` 6.97 |
| sky `#00b0f0` | `#006085` 5.60 | `#005576` 5.59 | `#005576` 5.48 | `#006085` 6.97 |
| pale blue `#ddebf7` | `#182837` 12.06 | `#101d29` 11.65 | `#20282e` 10.00 | `#000e19` 19.50 |

Reading: Dusk is a little under Night everywhere because its paper is lighter and its ink dimmer (that is what "softer" means); its weakest ink is 50% grey at 4.44, which is 3.95 on white. Contrast is above Dark everywhere. Sample slides through all four palettes are in `calc/sheets/` (L12-8 coloured bullets, L1-6 green fills (L7-19 is the orange fill of check 132), L1-4 photographs, L7-25 the known weak table, and four more). Seen there: hues are kept, fills stay amber and green, photographs are left alone, and L7-25 is weak in the same way in all four, so the new palettes add no new failure. The limits of M2 (the dark slide spec, 1.6, and refine2) apply to them unchanged.

Runtime notes:

- `slideTone` gives `palette` = the dark look itself (`dark`, `dusk`, `night`, `contrast`); `useSlideLook`, `darkUrl`, the caches and the queue need no change. Each palette a reader actually uses in a session builds its four rim tables once (about 120 ms, sliced in idle time as today) and keeps five memos (about 2.6 MB). A reader who tries all four holds about 10 MB until the page closes. Not worth a purge.
- The per slide Original toggle is shown as today (a dark colour on screen, the pipeline available, the slide not kept whole). The slide it switches back shows the original with the dim of the dark colour around it (0.88, 0.85, 0.7, none), exactly as kept pictures inside a dark slide are dimmed. So the picker's Original is the untouched slide, and Original on one slide inside Night is still a dimmed page, not a white flash in a dark room.
- When dark slides cannot be made (`ok` false), a dark look shows every slide as the original with that dim: what happens today.

### 4.4 Switching

- Light to light (Original, Paper, Sepia): CSS only, no image work. The tint fades in over 140 ms or changes colour over 140 ms; removing it is instant. Reduced motion: instant.
- To or between dark colours: the existing 140 ms crossfade to the new image. For the length of that fade the outgoing original has already lost its tint or taken the new dim, as happens today when the theme changes; this is the intended fade, not a flash.
- Dark to light: the dark image stays until the original has decoded, the box's `data-dk` keeps the tint off it, then the usual crossfade.

## 5. Notes themes

### 5.1 Structure

`html[data-theme]` stays `light` or `dark` (the kind) and `html[data-tone]` carries every theme that is not plain Light or Dark: `paper`, `sepia`, `dusk`, `night`, `contrast`. So every rule written for the dark theme also applies to Dusk and Contrast, and every light rule to Sepia. Print already resets all tokens for `[data-tone]`.

### 5.2 Tokens (`styles.css`, after `[data-tone='night']`)

Generated from `calc/tokens.mjs` (`calc/tokens.css.txt`).

```css
/* Sepia: a tan page and dark brown ink, dimmer than Paper, for long sessions
   in a bright room (data-theme="light"). */
[data-tone='sepia'] {
  --bg: #e8dabb;
  --surface: #efe4ca;
  --surface-2: #dccba6;
  --text: #2e2316;
  --text-muted: #594a36;
  --border: #c9b68f;
  --accent: #1a527a;
  --accent-soft: #d0d6cb;
  --ok: #2f5a29;
  --ok-soft: #d3d8ae;
  --warn: #8f2f1f;
  --warn-soft: #e8c6ad;
  --amber: #6b4504;
  --amber-soft: #e5ce98;
  --violet: #57427d;
  --violet-soft: #ddcfc0;
  --hit: #cbd5a9;
  --fault: #e3bda2;
  --shadow-sm: 0 1px 2px rgba(70, 50, 20, 0.1), 0 2px 8px rgba(70, 50, 20, 0.07);
  --paper: #f3ead4;
  --paper-ink: #2e2316;
  --paper-border: #c9b68f;
  --shadow-lg: 0 12px 40px rgba(60, 42, 14, 0.22), 0 2px 8px rgba(60, 42, 14, 0.12);
  --mark: #e6bb45;
  --on-accent: #ffffff;
  --scrim: rgba(45, 32, 12, 0.5);
  --switch-thumb: #fff8ea;
}

/* Dusk: a warm dark page with softer text than Dark, for the evening
   (data-theme="dark", so every dark rule applies). */
[data-tone='dusk'] {
  --bg: #1e1a16;
  --surface: #26211c;
  --surface-2: #302a24;
  --text: #dcd2c2;
  --text-muted: #a69a88;
  --border: #40382f;
  --accent: #93b7d1;
  --accent-soft: #25303a;
  --ok: #86bd8f;
  --ok-soft: #202e20;
  --warn: #e39484;
  --warn-soft: #3b221d;
  --amber: #d9aa5e;
  --amber-soft: #362b15;
  --violet: #b5a5dd;
  --violet-soft: #2c2638;
  --hit: #263b25;
  --fault: #4b2721;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35), 0 2px 8px rgba(0, 0, 0, 0.26);
  --paper: #ece4d5;
  --paper-ink: #1d1c1a;
  --paper-border: #473e34;
  --shadow-lg: 0 12px 40px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.35);
  --mark: #6a4f08;
  --on-accent: #12181d;
  --scrim: rgba(8, 6, 4, 0.55);
  --switch-thumb: #efe7d8;
}

/* Contrast: black page, white text, borders that can be seen (4.9:1), no
   soft shadows (data-theme="dark"). */
[data-tone='contrast'] {
  --bg: #000000;
  --surface: #000000;
  --surface-2: #1a1a1a;
  --text: #ffffff;
  --text-muted: #cfcfcf;
  --border: #7a7a7a;
  --accent: #8fd0ff;
  --accent-soft: #0b2a40;
  --ok: #7ee2a0;
  --ok-soft: #062b15;
  --warn: #ffa198;
  --warn-soft: #3d100c;
  --amber: #ffc857;
  --amber-soft: #352500;
  --violet: #cbbcff;
  --violet-soft: #211845;
  --hit: #0e3a1e;
  --fault: #521612;
  --shadow-sm: none;
  --paper: #ffffff;
  --paper-ink: #000000;
  --paper-border: #7a7a7a;
  --shadow-lg: 0 0 0 1px #7a7a7a;
  --mark: #6b5000;
  --on-accent: #000000;
  --scrim: rgba(0, 0, 0, 0.75);
  --switch-thumb: #ffffff;
}
```

Notes: Sepia keeps the blue accent of the other light themes, a shade deeper for the darker page. Dusk keeps a blue link, slightly greyed, because amber is already the "warning" colour. In Contrast the page and the cards are both black, so cards, the top bar and floating panels are told apart by their borders; `--shadow-lg` is a 1px edge for the few floating surfaces that rely on a shadow.

### 5.3 Contrast (WCAG 2, `calc/contrast.txt` has all 30 pairs for all seven themes)

| Pair | Light | Paper | Sepia | Dark | Dusk | Night | Contrast |
|---|---|---|---|---|---|---|---|
| Body text on the page | 16.3 | 11.2 | 11.1 | 14.4 | 11.6 | 13.4 | 21.0 |
| Body text on a card | 17.0 | 11.9 | 12.1 | 13.3 | 10.7 | 12.6 | 21.0 |
| Body text on the second surface | 15.1 | 10.2 | 9.6 | 11.9 | 9.5 | 11.6 | 17.4 |
| Muted text on the page | 6.6 | 5.5 | 6.2 | 7.0 | 6.3 | 6.0 | 13.5 |
| Muted text on a card | 6.9 | 5.8 | 6.8 | 6.4 | 5.8 | 5.6 | 13.5 |
| Muted text on the second surface | 6.1 | 5.0 | 5.3 | 5.8 | 5.1 | 5.2 | 11.2 |
| Link on the page | 6.6 | 5.8 | 6.0 | 8.2 | 8.2 | 8.0 | 12.6 |
| Link on a card | 6.8 | 6.2 | 6.6 | 7.6 | 7.5 | 7.5 | 12.6 |
| Link on its soft tint | 5.8 | 5.4 | 5.6 | 6.4 | 6.4 | 6.7 | 8.9 |
| Weakest label on its tint | 3.2 | 4.8 | 5.1 | 6.2 | 6.2 | 6.2 | 8.5 |
| Body text on the weakest tint | 12.5 | 8.9 | 8.8 | 9.7 | 8.1 | 9.7 | 12.8 |
| Body text on a search mark | 13.2 | 8.4 | 8.4 | 5.0 | 5.1 | 6.2 | 7.6 |
| Button label on the accent | 6.8 | 6.8 | 8.3 | 8.3 | 8.5 | 7.7 | 12.6 |
| Border against the page | 1.3 | 1.3 | 1.4 | 1.5 | 1.5 | 1.6 | 4.9 |

Light, Paper, Dark and Night are the shipped values, shown as the baseline. In the three new themes body text is AAA (7:1) on every surface and tint, muted text, links and every coloured label are AA (4.5:1) on every surface they are used on, and none of the 30 pairs is under its target. Contrast also passes 7:1 for muted text and links, and its border passes 3:1 (WCAG 1.4.11). Seen in passing, not part of this change: shipped Light has two label pairs under 4.5 (`--amber` on `--amber-soft` 3.2 and on a card 3.6, `--ok` on `--ok-soft` 4.3).

### 5.4 Diagrams

| Theme | Diagram drawn as | `--paper` |
|---|---|---|
| Light | the light SVG | `#fffefb` |
| Paper | the light SVG, multiplied onto the page | `#fbf6e8` |
| Sepia | the light SVG, multiplied onto the page | `#f3ead4` |
| Dark, Diagram style Dark | recoloured, surface `#1c1f23`, text `#e9e6e0` | `var(--surface)` |
| Night, Diagram style Dark | the same recolouring as Dark (unchanged) | `var(--surface)` |
| Dusk, Diagram style Dark | recoloured, surface `#26211c`, text `#dcd2c2` | `var(--surface)` |
| Contrast, Diagram style Dark | recoloured, surface `#000000`, text `#ffffff` | `var(--surface)` |
| Dusk, Diagram style Paper | the light SVG, `brightness(0.9)` | `#d3cab9` |
| Contrast, Diagram style Paper | the light SVG, no filter | `#ffffff` |

Why Dusk and Contrast need their own recolouring: the fixed Dark pair would paint a diagram's white boxes blue grey (`#1c1f23`) on a warm brown card, and in Contrast dark grey on black with ink that is not white.

- `lib/figTone.ts`: `toneDark(c, pal = FIG_PALETTES.dark)` and `darkSvg(src, pal = FIG_PALETTES.dark)`, with `export const FIG_PALETTES = { dark: { surface: [0x1c, 0x1f, 0x23], text: [0xe9, 0xe6, 0xe0] }, dusk: { surface: [0x26, 0x21, 0x1c], text: [0xdc, 0xd2, 0xc2] }, contrast: { surface: [0, 0, 0], text: [255, 255, 255] } }` (as 0..1 values like today's constants). `DARK_SURFACE` and `DARK_TEXT` stay exported as the `dark` pair. The memo inside `darkSvg` is already per call.
- `lib/content.ts`: `DiagramTone = 'light' | 'dark' | 'dusk' | 'contrast'`; `diagramUrl(id, tone)` keeps one URL cache per tone (a `Map<DiagramTone, Map<string, string>>`), each made on first use.
- `lib/figPrefs.ts`: the small theme store also reads `data-tone` (add it to the observer's `attributeFilter`); `diagramTone()` and `useDiagramTone()` return `'light'` unless the theme is dark and the style is `invert`, then `'dusk'` in Dusk, `'contrast'` in Contrast, `'dark'` otherwise (Dark and Night). `markTone` marks any of the three dark tones with `data-tone="dark"` on the image, so the CSS that keys on that mark is unchanged.
- `styles/figures.css`: the Paper multiply rule becomes `html:is([data-tone='paper'], [data-tone='sepia']) :is(.fig-paper img, .peek-stage img, img.fig-art)`. After the Night rules add:

```css
html[data-tone='dusk'][data-fig-dark='paper'] { --paper: #d3cab9; }
html[data-tone='dusk'][data-fig-dark='paper'] :is(.fig-paper img, .peek-stage img, img.fig-art) { filter: brightness(0.9); }
html[data-tone='contrast'][data-fig-dark='paper'] { --paper: #ffffff; --paper-ink: #000000; }
html[data-tone='contrast'][data-fig-dark='paper'] :is(.fig-paper img, .peek-stage img, img.fig-art) { filter: none; }
```

Measured over all 59 colours that occur in the 115 diagrams of parts A and B (`calc/figures.txt`): in Dusk the weakest stroke or text hue is 5.9:1 against the surface and text on the weakest pastel fill 5.0:1; in Contrast 7.8 and 5.7; shipped Dark 6.2 and 5.0. The recolouring's own loops (4.5 for strokes, 5 for fills) hold with the new pairs.

The "Diagram style" row and its two labels stay as they are, shown in the four dark kinds.

### 5.5 First paint (`index.html`)

The inline script, whole (it replaces today's):

```html
<script>
  (function () {
    var theme = 'system', fs = '2', slides = {};
    try {
      var s = JSON.parse(localStorage.getItem('%NOTES_STORE%:v1') || '{}');
      if (s.theme) theme = s.theme;
      if (s.fs) fs = String(s.fs);
      // a course's shared settings win (src/lib/coursePrefs.ts)
      var ck = '%NOTES_COURSE_PREFS%';
      var c = ck ? JSON.parse(localStorage.getItem(ck) || '{}') : {};
      var cs = (c.sections && c.sections.settings) || {};
      if (cs.theme) theme = cs.theme;
      if (cs.fs) fs = String(cs.fs);
      slides = (c.sections && c.sections.slides) || {};
    } catch (e) {}
    // themes and slide colours: keep in step with src/lib/themes.ts and
    // src/lib/slideToneCore.ts (themes.check.ts compares the lists). 0 light kind, 1 dark kind
    var kinds = { light: 0, paper: 0, sepia: 0, dark: 1, dusk: 1, night: 1, contrast: 1 };
    var looks = { original: 0, paper: 0, sepia: 0, dark: 1, dusk: 1, night: 1, contrast: 1 };
    var known = kinds.hasOwnProperty(theme);
    var dark = known ? kinds[theme] === 1 : !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var id = known ? theme : dark ? 'dark' : 'light'; // the theme on screen
    var root = document.documentElement;
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (id !== 'light' && id !== 'dark') root.setAttribute('data-tone', id);
    root.setAttribute('data-fs', fs);
    // slide colours (src/lib/slideTone.ts): the slide box has its paper from
    // the first frame. The course's choice wins over the part's own; else the
    // project default ('off': this page makes no dark slides)
    var tone = '%NOTES_SLIDE_TONE%', canDark = tone !== 'off';
    if (!canDark) tone = 'match';
    var valid = function (v) { return v === 'match' || (looks.hasOwnProperty(v) && (canDark || looks[v] === 0)); };
    try {
      var own = localStorage.getItem('%NOTES_STORE%:slidetone');
      if (valid(own)) tone = own;
    } catch (e) {}
    if (valid(slides.tone)) tone = slides.tone;
    var look = tone === 'match' ? (id === 'light' ? 'original' : id) : tone;
    if (look !== 'original') root.dataset.slideLook = look;
    if (canDark && looks[look] === 1) root.dataset.slides = 'dark'; // data-slides (not named as a string: publish.ts)
  })();
</script>
```

An unknown stored theme (a value from a newer build) falls back to the system setting, as an unknown value does today. `<meta name="color-scheme" content="light dark">` stays.

## 6. Persistence and wiring

### 6.1 The pure lists: `lib/themes.ts` (new, no DOM, no imports)

```ts
export type ThemeId = 'light' | 'paper' | 'sepia' | 'dark' | 'dusk' | 'night' | 'contrast';
export type ThemeChoice = 'system' | ThemeId;
export type ThemeKind = 'light' | 'dark';
/** The picker's order after System. */
export const THEME_IDS: readonly ThemeId[] = ['light', 'paper', 'sepia', 'dark', 'dusk', 'night', 'contrast'];
export const THEME_KIND: Record<ThemeId, ThemeKind> = { light: 'light', paper: 'light', sepia: 'light', dark: 'dark', dusk: 'dark', night: 'dark', contrast: 'dark' };
export const THEME_NAME: Record<ThemeChoice, string> = { system: 'System', light: 'Light', paper: 'Paper', sepia: 'Sepia', dark: 'Dark', dusk: 'Dusk', night: 'Night', contrast: 'Contrast' };
/** The other kind's partner, used until the reader has used a theme of that kind. */
export const THEME_PAIR: Record<ThemeId, ThemeId> = { light: 'dark', dark: 'light', paper: 'night', night: 'paper', sepia: 'dusk', dusk: 'sepia', contrast: 'light' };
export const isThemeId = (v: unknown): v is ThemeId => typeof v === 'string' && (THEME_IDS as readonly string[]).includes(v);
export const isThemeChoice = (v: unknown): v is ThemeChoice => v === 'system' || isThemeId(v);
/** html[data-tone] of a theme, or null (System, Light, Dark). */
export function themeTone(theme: ThemeChoice): ThemeId | null;
/** The theme on screen from html[data-theme] and html[data-tone]. */
export function themeOnScreen(dataTheme: string | null, dataTone: string | null): ThemeId;
/** Option T: the theme to go to. shown is the kind on screen; last holds the reader's last theme of each kind. */
export function toggledTheme(cur: ThemeChoice, shown: ThemeKind, last: { light?: ThemeId; dark?: ThemeId }): ThemeId;
```

`toggledTheme`: the target kind is the other one. If `last[target]` is a theme of that kind, that; else if `cur` is not `system`, `THEME_PAIR[cur]`; else `dark` or `light`.

### 6.2 Settings (`lib/store.ts`)

- `ThemeChoice`, `isThemeChoice`, `themeTone` come from `lib/themes.ts` (re-exported, so importers do not change). `ThemeTone` becomes `Exclude<ThemeId, 'light' | 'dark'>`.
- Two new optional fields: `themeLight?: ThemeId` and `themeDark?: ThemeId`, the last theme of each kind the reader chose. Read with `isThemeId` and a kind test, else undefined. Added to `SHARED_SETTINGS`, so they travel with the theme across the parts of a course. No new storage key: they live in `<prefix>:v1` and in the `settings` section of the course preferences.
- `setTheme(v: ThemeChoice)`: sets `theme`, and for a theme that is not `system` also the field of its kind. The picker calls it.
- `resolveTheme(theme)`: `THEME_KIND[theme]` for a theme, the system query for `system`.
- `toggleTheme()` (Option T and `t`): `const cur = settings.get().theme; const next = toggledTheme(cur, resolveTheme(), { light: s.themeLight, dark: s.themeDark })`, then one `settings.set` that writes `theme: next`, the field of `next`'s kind, and (when `cur` is not `system`) the field of `cur`'s kind. So the first press from Paper goes to Night and the next comes back to Paper, as today; after the reader has picked Dusk once, Paper and Dusk are the pair.
- `cycleTheme` is unused; delete it.
- `App.tsx`: the theme effect uses `resolveTheme` and `themeTone` (no theme names of its own).

### 6.3 The slide choice (`lib/slideToneCore.ts`, `lib/slideTone.ts`)

```ts
// slideToneCore.ts (pure)
export type SlideLook = 'original' | 'paper' | 'sepia' | 'dark' | 'dusk' | 'night' | 'contrast';
export type SlideTone = 'match' | SlideLook;
/** The picker's order after Match. */
export const SLIDE_LOOKS: readonly SlideLook[] = ['original', 'paper', 'sepia', 'dark', 'dusk', 'night', 'contrast'];
export const SLIDE_TONES: readonly SlideTone[] = ['match', ...SLIDE_LOOKS];
export const LOOK_NAME: Record<SlideTone, string> = { match: 'Match theme', original: 'Original', paper: 'Paper', sepia: 'Sepia', dark: 'Dark', dusk: 'Dusk', night: 'Night', contrast: 'Contrast' };
/** A dark look is a palette of lib/slideDark.ts by the same name. */
export const isDarkLook = (l: SlideLook): l is 'dark' | 'dusk' | 'night' | 'contrast' => l === 'dark' || l === 'dusk' || l === 'night' || l === 'contrast';
export const isSlideLook: (v: unknown) => v is SlideLook;
export const isSlideTone: (v: unknown) => v is SlideTone;
/** Match theme: the slide colour of a theme (Light gives Original, every other theme its namesake). */
export function matchLook(theme: ThemeId): SlideLook;
/** The choice resolved against the theme on screen. */
export function resolveLook(tone: SlideTone, theme: ThemeId): SlideLook;
/** Option Shift T: the look to go to from the one on screen. last holds the look of each kind this session. */
export function toggledLook(onScreen: SlideLook, theme: ThemeId, last: { light?: SlideLook; dark?: SlideLook }): SlideLook;
```

`resolveDark` and `toggledTone` go (their callers move to `resolveLook` and `toggledLook`). `toggledLook`: the target kind is the other one; `last[target]` if set; else `matchLook(theme)` when that is of the target kind; else `dark` or `original`. `projectTone` accepts any `SlideTone` as the project default.

`lib/slideTone.ts`:

```ts
export interface SlideToneState {
  tone: SlideTone;   // the reader's choice
  look: SlideLook;   // the choice resolved against the theme on screen
  dark: boolean;     // isDarkLook(look): kept, so isDarkSlide, SlideOrigToggle and the hint read as today
  palette: Palette;  // the dark look when dark, else the last one (never read while light)
  orig: Record<string, true>;
  ok: boolean;
  touched: boolean;
}
/** The page has slides: the Slide colours block is shown. */
export const SLIDE_TONE_ON: boolean = HAS_SLIDES;
/** As today: the page has slides and the project has not turned dark slides off. */
export const SLIDE_DARK_ON: boolean;
```

- The theme on screen is `themeOnScreen(attr('data-theme'), attr('data-tone'))`; the `MutationObserver` on those two attributes recomputes `look`, `dark`, `palette` (in the notes window; the slides window takes them from the wire).
- `apply()`: `dataset.slideLook = look` unless it is `original` (then delete); `dataset.slides = 'dark'` only when `SLIDE_DARK_ON && dark && ok`. Runs whenever the page has slides.
- `setSlideTone(t)`: as today with `look` and friends recomputed; writes `<prefix>:slidetone` and `sharedSave('slides', { tone: t }, FIELDS)`. It also remembers the look the new choice resolves to, under its kind, in the session's `last` (module memory, not stored; a choice of Match is remembered as what it resolves to).
- `toggleSlideTone()` (Option Shift T): if the target is a dark look and `ok` is false, the toast "Dark slides are not available in this browser." as today. Else remember the look on screen under its kind and `setSlideTone(toggledLook(...))`. From Match in Paper: Dark, then Paper again. From Match in Night: Original, then Night again. In Light and Dark: Original and Dark, as today.
- `setRemoteTone(look: SlideLook, canDark: boolean, key: string, orig: boolean)` for the slides window: sets `look`, `dark = isDarkLook(look) && canDark`, `palette`, and the one slide's flag.
- `isDarkSlide`, `setSlideOriginal`, `setDarkUnavailable`, the originals list and the one time line are unchanged. The line still reads "Slides are dark to match the theme. Aa, Slide colours changes this." and shows only for a dark look that came from Match.

Storage, unchanged in shape:

| Where | Key or field | Value |
|---|---|---|
| per part | `<prefix>:slidetone` | a bare string: `match` or one of the seven looks |
| course | section `slides`, field `tone` | the same |
| course | section `slides`, field `hint` | as today |
| per part | `<prefix>:slideorig`, `<prefix>:slidehint` | as today |
| per part and course | `theme`, `themeLight`, `themeDark` in the settings | theme ids |

No new storage key, so the key list of `publish.ts` and `--qa-facts` does not change. `lib/coursePrefs.ts` needs no code change (update its header comment: the slide colour and the reader's light and dark theme are shared).

### 6.4 The slides window (`lib/slideLink.ts`, `components/SlideWindow.tsx`)

`VERSION` stays 1. `WireState`:

```ts
theme: 'light' | 'dark';
tone?: 'paper' | 'sepia' | 'dusk' | 'night' | 'contrast'; // the theme's tone over its base
slides?: 'dark';        // unchanged: the notes window shows slides dark and can make them
look?: 'paper' | 'sepia' | 'dark' | 'dusk' | 'night' | 'contrast'; // the slide colour on screen; absent: Original
orig?: true;            // unchanged
```

- `decodeState` accepts the five tones and the six looks, rejects anything else, and copies `look` through.
- Notes window `snapshot()`: `tone` from `themeTone` of the theme on screen; `look` when `slideTone.look` is not `original`; `slides: 'dark'` as today (`SLIDE_DARK_ON && d.dark && d.ok`).
- Slides window `applyRemote`: `setTheme(st.theme, st.tone)`, then `setRemoteTone(look, st.slides === 'dark', st.key, st.orig === true)` with `look = st.look ?? (st.slides === 'dark' ? (st.tone === 'night' ? 'night' : 'dark') : st.tone === 'paper' ? 'paper' : 'original')`. The fallback reproduces today's picture for a state without `look`.
- The slides window sets `data-slide-look` through the same `apply()`, so the tint, the dim and the dark paper are the same CSS as in the notes window. It still never reads the setting from storage and has no Option Shift T.
- The slides window and its notes window are the same file, so they always speak the same version. A slides window left open across a rebuild of the file must be reloaded (an old one would drop a state that carries a new tone); the same is true of any app update today.

### 6.5 Saved values from before

| Stored | After the update | Change in what is seen |
|---|---|---|
| theme `system`, `light`, `paper`, `dark`, `night` | the same theme | none |
| slide choice `match` (or nothing stored) | Match theme | none |
| slide choice `original` | Original | Paper: slides turn from cream to white (the request). Dark and Night: the slides are no longer dimmed to 0.88 or 0.7. |
| slide choice `dark` | Dark | Light, Paper, Dark: none. Night: the slides use Dark's paper `#1c1f23`, where they used Night's `#131416`. |
| no `themeLight` / `themeDark` | unset | Option T pairs as today until the reader picks a theme |
| anything unknown | the default (System, Match theme) | as today |

No migration code is needed: every old value is a valid new value. The two changed looks are deliberate. A reader in Night who had pressed "Dark" gets the Night look back with Match theme or the Night swatch. A reader in a dark theme who wants the original but not a white page can use Paper or Sepia slides.

A page built before this change that meets a new value (a part of the course not rebuilt yet) falls back to System and Match theme, and writes its own values back when the reader next changes a setting there. Build and publish both parts from the same app version.

### 6.6 Project config

- `slideDark.default` accepts `match` and the seven looks (`scripts/project-env.ts` line 142 and its message, `projects/types.ts`). `vite.config.js` already passes `projectTone(...)` through to `%NOTES_SLIDE_TONE%`.
- `slideDark: false` still means no dark slides: no pipeline, no `data-slides`, no `dark.json`. The Slide colours block then offers Match, Original, Paper and Sepia only (one row); a dark look, from Match in a dark theme or from the course preferences, shows the originals with that look's dim, which is what such a page does today. A stored dark choice reads as Match there.

### 6.7 Keys and Help

| Keys | Today | After |
|---|---|---|
| Option T, `t` | Light and Dark, Paper and Night | the reader's light theme and dark theme (6.2); the same four pairs until they pick another |
| Option Shift T, Shift T | Original and Dark, from what is on screen | a light and a dark slide colour, from what is on screen, returning to the one it left (6.3) |

Both still act as today otherwise (Shift T only while the slides are shown; neither shows a toast on success). `lib/shortcuts.ts` needs only its comments updated; it already calls `toggleTheme` and `toggleSlideTone`.

Help sheet (`components/Help.tsx`): "Switch between light and dark" becomes "Switch between your light and dark theme"; "Slide colours: original or dark" becomes "Slide colours: light or dark". The row is listed when the page has dark slides, as today.

### 6.8 Print

- Notes page: unchanged (tokens are reset for `[data-tone]`, the slide card is hidden).
- Slides window: always the original. A dark slide prints its print only original image as today; a tinted slide prints without the tint and without any filter (the print rule of 4.2). Diagrams print as today.

## 7. Accessibility

- **Radio groups, not pressed buttons.** One of several, exactly one chosen, is a radio group; and sixteen separate tab stops would stand between Text size and the switches. Each picker is `role="radiogroup"` named by its label (`aria-labelledby`), each swatch a `<button type="button" role="radio" aria-checked>`.
- **Keyboard.** One tab stop per picker: the chosen swatch has `tabindex="0"`, the others `-1`. Right and Left move to the next and previous enabled swatch and wrap; Down and Up move one row when there is an enabled swatch there; Home and End go to the first and last. Moving chooses (the page restyles at once, which is the preview). Space and Enter choose the focused swatch. Escape closes the panel as today and returns focus to the Aa button.
- **Names.** The accessible name is the visible label, except Match, whose name is "Match theme" (it contains the visible word, WCAG 2.5.3). The `title` gives the longer description. The swatch picture and the value line are `aria-hidden`.
- **Focus mark.** Focus sits on the chosen swatch, which already has the accent ring, so keyboard focus adds a second outline in the text colour outside the ring (3.4).
- **Not by colour alone.** Every swatch has a text label; the chosen one has a ring and the value line names it.
- **Unavailable dark slides.** The four dark slide swatches get `aria-disabled="true"`, are skipped by the arrow keys and do nothing on click; the three light ones and Match keep working. The line "Dark slides are not available in this browser." stays under the grid and is the group's `aria-describedby`. (Today the whole row is disabled.)
- **Nothing is announced** when a choice changes; the checked radio is the feedback, as the pressed button is today.
- **Motion.** The tint's 140 ms fade and the crossfade are off under reduced motion.
- **Contrast theme.** Body 21:1, muted 13.5:1, links 12.6:1, borders 4.9:1; focus outlines use `--accent` on black (12.6:1). Forced colours mode is not handled specially: the system colours win there, as today.

## 8. Files and what changes in each

| File | Change |
|---|---|
| `src/lib/themes.ts` (new) | 6.1 |
| `src/lib/themes.check.ts` (new) | node check: the lists, `toggledTheme`, and that `index.html` names every theme id and every look |
| `src/lib/store.ts` | 6.2 |
| `src/App.tsx` | theme effect through `resolveTheme` and `themeTone` |
| `index.html` | 5.5 |
| `src/lib/slideToneCore.ts`, `slideTone.check.ts` | 6.3; the check's cases for `resolveLook`, `toggledLook`, `isSlideTone`, `projectTone`, and the wire fields |
| `src/lib/slideTone.ts` | 6.3 |
| `src/lib/slideDark.ts`, `slideDark.check.ts` | 4.3; the check also asserts for `dusk` and `contrast`: white gives the palette's `bg`, black its `fg`, and the stroke and fill colours of the two tables in 4.3 (exact hex values in `calc/palettes.txt`) |
| `src/lib/slideDarkUrl.ts` | none expected (it takes the palette from the store); read `prepare()` once to confirm |
| `src/lib/slideLink.ts` | 6.4 |
| `src/components/SlideWindow.tsx` | 6.4 |
| `src/lib/figTone.ts`, `src/lib/content.ts`, `src/lib/figPrefs.ts` | 5.4 |
| `src/styles.css` | tokens (5.2), pickers and panel (3.4); delete the old picker rules |
| `src/styles/slides.css` | 4.2 |
| `src/styles/figures.css` | 5.4 |
| `src/components/SwatchPicker.tsx` (new) | 3.3, 7 |
| `src/components/Chrome.tsx` | the Theme block through `SwatchPicker` and `setTheme`; the value line |
| `src/components/SlideTone.tsx` | `SlideColoursRow` through `SwatchPicker`; shown for `SLIDE_TONE_ON`; `SlideOrigToggle` unchanged |
| `src/components/SlideRail.tsx` | the `.sl-thumb-img` wrapper (4.2) |
| `src/components/Help.tsx`, `src/lib/shortcuts.ts` | 6.7 |
| `scripts/project-env.ts`, `projects/types.ts` | 6.6 |
| `scripts/publish.ts` | the `--qa-facts` line that names the Slide colours checks (79 to 96, now also 121 to 144) |

## 9. Browser acceptance checks

### 9.1 Existing checks that change

- **78** becomes: Aa panel, Theme: eight swatches in two rows of four (System, Light, Paper, Sepia; Dark, Dusk, Night, Contrast), each in its own colours, the chosen one ringed and named on the right of the label. Paper is a cream page with the blue accent. The chosen theme survives a reload with no flash of another, applies to every part of the course and to the separate slides window. ⌥T pairs Light with Dark, Paper with Night and Sepia with Dusk when storage is cleared before each pair (check 125).
- **79** becomes check 126.
- **80** holds as written.
- **81** becomes check 129 (the palette of "Dark" is `1c1f23` in every theme, Night included).
- **82** becomes: a dark image has `getComputedStyle(img).filter === 'none'` in every theme. With Slide colours Original, an original image has filter `none`, `mix-blend-mode: normal` and no overlay in every theme (check 127).
- **88**: add: the slide switched back shows `brightness(0.88)` in Dark, `0.85` in Dusk, `0.7` in Night and no filter in Contrast (check 130).
- **89** becomes check 133.
- **91**: add: the slides window follows a light tint as well as a dark colour (check 135).
- **95**: the buttons disabled are the four dark swatches (`aria-disabled="true"`); Match, Original, Paper and Sepia still work (check 134). The rest holds.
- **96**: add `data-slide-look` beside `data-slides` (check 136).
- **49 and 115**: add Sepia, Dusk and Contrast to the themes walked.

### 9.2 New checks, after the template's 120

**Themes and slide colour pickers** (Slides on. Clear `<prefix>:v1`, `<prefix>:slidetone`, `<prefix>:slideorig`, `<prefix>:slidehint` and, with a course, `<course id>:course-prefs` before each group. `px` is the helper above check 79. `look = () => document.documentElement.dataset.slideLook || 'original'`. `box` is `.sl-imgbox` of the slide card, `front` is `.sl-img.is-front`. `ov = () => getComputedStyle(box, '::after')`. Where the evaluator cannot read `localStorage`, check a stored value through the picker after a reload.)

121. **Theme picker.** Aa panel: an element with `role="radiogroup"` named "Theme" holds eight `role="radio"` buttons in this order: System, Light, Paper, Sepia, Dark, Dusk, Night, Contrast, in two rows of four (the first four share one `top`, the last four another). Exactly one has `aria-checked="true"` and `tabindex="0"`; the other seven have `tabindex="-1"`. From cleared storage System is checked and the text right of the label reads "System (Light)" or "System (Dark)".
122. **Theme keys.** Tab from Text size lands on the checked swatch; one more Tab leaves the group. Right moves the check to the next swatch and the page restyles at once; Right on Contrast wraps to System; Left goes back; Down from Light checks Dusk; Up returns; Home checks System; End checks Contrast. The focused swatch shows an outline outside the accent ring.
123. **Each new theme.** Choose Sepia: `html` has `data-theme="light"` and `data-tone="sepia"` and `getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()` is `#e8dabb`. Dusk: `data-theme="dark"`, `data-tone="dusk"`, `--bg` `#1e1a16`. Contrast: `data-theme="dark"`, `data-tone="contrast"`, `--bg` `#000000`. In each: the value text names the theme; after a reload the theme is the same and the first sampled frame already has it (no light or other frame first); with a course another part opens in it.
124. **Contrast of the new themes.** Paste `cr = (a, b) => { const L = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }; const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }` and `tok = (n) => { const p = document.body.appendChild(document.createElement('i')); p.style.color = 'var(' + n + ')'; const c = getComputedStyle(p).color; p.remove(); return c; }`. Read `cr(tok('--text'), tok('--bg'))`, `cr(tok('--accent'), tok('--bg'))` and `cr(tok('--text-muted'), tok('--surface-2'))`. Pass: Sepia at least 11.0, 5.9, 5.3; Dusk at least 11.5, 8.1, 5.1; Contrast 21, at least 12.6, at least 11.1. Then confirm on the page that a body paragraph's `color` equals `tok('--text')` and a link's equals `tok('--accent')`. By eye in each theme: callouts, a question card, a table, code, the contents and the top bar are all readable, and in Contrast every card, the top bar and the Aa panel have a visible edge.
125. **⌥T.** Clear storage before each of the three runs. Run 1: choose Light; ⌥T gives Dark, again Light. Run 2: choose Paper; ⌥T gives Night, again Paper; choose Sepia; ⌥T gives Night (the reader's dark theme is now Night), again Sepia; choose Dusk, then Light; ⌥T gives Dusk, again Light; after a reload ⌥T from Light still gives Dusk. Run 3: choose Sepia; ⌥T gives Dusk. The picker and the value text follow each press. (A plain `t` may not reach the page through the extension; report it as an extension limit.)
126. **Slide colours picker.** After Theme and before Diagram style: a radiogroup named "Slide colours" with eight radios in two rows of four: Match (accessible name "Match theme"), Original, Paper, Sepia, Dark, Dusk, Night, Contrast. From cleared storage Match is checked and the text right of the label reads "Match theme (Original)" in Light. Each has a `title`. The same keys as 122 work. Each swatch other than Match draws a small slide (a paper colour, a bar, lines and a box); the Match swatch shows "Aa" on the page colour beside a small slide.
127. **The request.** Theme Paper, Slide colours Original. Pass: `look()` is `original`; `front` has no `data-dk` and its `src` is not a `blob:` URL; `getComputedStyle(front).filter === 'none'`; `ov().content === 'none'` (no overlay); `--bg` is still `#f4ecd8`; the slide's paper is white beside the cream notes. The same in the large view (⌥O), in the scrubber's hover thumbnail, in the filmstrip and in the hover card of a `#slide:` link: each image has filter `none` and `mix-blend-mode: normal`. After a reload: the same, with no cream frame on the slide at any moment. Then with Original chosen walk all eight themes: in each, filter `none`, no overlay, no `data-dk`.
128. **Match theme in every theme.** Slide colours Match. For Light, Paper, Sepia, Dark, Dusk, Night, Contrast: `look()` is `original`, `paper`, `sepia`, `dark`, `dusk`, `night`, `contrast`, and the value text reads "Match theme (<name>)". In Paper and Sepia: `ov().backgroundColor` is `rgb(244, 236, 216)` and `rgb(232, 218, 187)`, `ov().mixBlendMode` is `multiply`, `html` has no `data-slides`. In the four dark themes: `html[data-slides="dark"]`, the front image has `data-dk` and a `blob:` source within 1 s, and on `<plain>` the pixel that is white in the original reads `1c1f23`, `26211c`, `131416`, `000000` with `px`. The Match swatch's small slide changes with the theme.
129. **Every colour in every theme.** In Light and in Night, choose each of the seven colours in turn: `look()` and the picture are the colour's own (the values of 128), whatever the theme. Dark reads `1c1f23` in Night too. In a light tint no image has `data-dk`; in a dark colour `ov().display` is `none` once the fade has ended.
130. **An original inside a dark colour.** On `<plain>` in each of Dark, Dusk, Night and Contrast press the slide's own Original: the front image is not a `blob:` and `getComputedStyle(front).filter` is `brightness(0.88)`, `brightness(0.85)`, `brightness(0.7)`, `none`. Press again: dark again.
131. **Thumbnails.** In Paper and Sepia slides: the scrubber's hover thumbnail (`.sl-thumb-img`), a filmstrip item (`.sl-strip-item`) and a slide link hover card (`.xcard-slide-thumb`) each have `background-color` equal to the tint and their image `mix-blend-mode: multiply`; by eye each thumbnail's paper is the colour of the large slide beside it, not grey and not white. In Dusk and Contrast: each has `data-dk` and a `blob:` source, and scrolling the filmstrip end to end shows no white or original image at any moment (as check 87).
132. **By eye, Dusk and Contrast slides.** On `<colourslide>`: headings and bullets keep their hues and every line reads in the large view. On `<fillslide>` (in comparc-a L7-19, the orange box behind the formula; L1-6 has green boxes and is not a fill slide): the orange fill stays orange (a deep burnt orange, `#843501` in Dusk and `#923b00` in Contrast), not green, olive or brown grey, and the formula on it is readable; the green box above it stays green. On `<imgslide>` and `<boxslide>`: pictures and dark panels are left as they are, with no light rim. In Dusk the paper is warm, in Contrast black with white text. Report any slide that is worse than in Dark.
133. **⌥⇧T** (slides shown; clear the slide keys and reload before each of the four runs, since the look it returns to is remembered for the page's lifetime only). Theme Light, Match: ⌥⇧T gives Dark, again Original. Theme Paper, Match (cream slides): ⌥⇧T gives Dark, again Paper (cream again, and the Paper swatch is checked, not Match). Theme Night, Match: ⌥⇧T gives Original (white, not dimmed), again Night. Theme Light: choose Sepia slides, ⌥⇧T (Dark), choose Dusk, ⌥⇧T: Sepia; ⌥⇧T: Dusk. With the slides hidden it changes nothing and the "slides are hidden" message shows. The Help sheet's Slides table reads "Slide colours: light or dark" and its first table "Switch between your light and dark theme".
134. **Dark slides unavailable.** With the blocked pixel paths of check 95, theme Dark, Match: the four dark swatches have `aria-disabled="true"` and the arrow keys skip them; the line "Dark slides are not available in this browser." shows; slides are originals with `brightness(0.88)`; Paper and Sepia can be chosen and tint the slide; Original shows it untouched. ⌥⇧T from a light colour shows the same line as a top bar message and changes nothing.
135. **Slides window.** Open it (⌥⇧L). For Original, Paper, Sepia, Dusk and Contrast chosen in the notes window: within 1 s the slides window's `html` has the same `data-slide-look` (none for Original) and its slide the same picture (overlay colour, or the `px` paper value read in that window). Changing the theme with Match does the same. Its window follows the new themes (`data-tone`). With a course, after a hop to another part it keeps the colour. Its print preview shows the original slide with no tint.
136. **First paint.** With Sepia slides stored, reload: `html[data-slide-look="sepia"]` is set before the first frame and no white slide frame shows. With Dusk: `data-slide-look="dusk"` and `data-slides="dark"` before the first frame and the slide box is `#26211c` before the first slide. With a course, set Contrast slides in one part and open another: the same from its first frame.
137. **Saved values from before.** Set `<prefix>:slidetone` to `dark` by hand (and remove the course's `slides` section), reload: the Dark swatch is checked. The same with `original` and `match`. Set the theme in `<prefix>:v1` to `night`, then `paper`: the picker shows it. Set the slide value to `banana`, reload: Match is checked and nothing breaks. With a course, the course's `tone` wins over the part's key.
138. **Diagrams in the new themes.** Sepia: a figure's image has `mix-blend-mode: multiply` and its paper is `#f3ead4`. Dusk and Contrast with Diagram style Dark: the image has `data-tone="dark"`; `(await (await fetch(img.src)).text()).match(/<svg[^>]*fill="([^"]+)"/)[1]` (the ink every drawing starts from) is `rgb(86.275%, 82.353%, 76.078%)` in Dusk and `rgb(100%, 100%, 100%)` in Contrast, and in Dark and Night it is `rgb(91.373%, 90.196%, 87.843%)` as before; on a diagram with a white box the text also contains the surface, `rgb(14.902%, 12.941%, 10.98%)` in Dusk and `rgb(0%, 0%, 0%)` in Contrast; by eye no box of a diagram stands out from its card as a different grey. Diagram style Paper: `--paper` is `#d3cab9` in Dusk and `#ffffff` in Contrast. Pinned diagrams and a section pane show the same image as the inline figure. Switching between any two themes shows no unfiltered frame.
139. **The panel fits.** At 1280 by 720 and 1024 by 600, in a dark theme (so Diagram style shows): the Aa panel's bottom edge is inside the window, it scrolls inside itself to "Print or save as PDF", the page behind does not scroll with it, and `document.documentElement.scrollWidth <= W`. At small, medium and large text no swatch label is cut off or touches its neighbour, and "Match theme (Contrast)" fits on the label's line.
140. **Print.** Print preview of the notes page in Sepia, Dusk and Contrast: white page, black text, as in Light (extension limit when the preview cannot be inspected: check that `@media print` resets `--bg` to `#fff` with `matchMedia('print')` emulation where available).
141. **A project without dark slides** (`slideDark: false`; only where `--qa-facts` says "dark slides: off"): the Slide colours block shows four swatches (Match, Original, Paper, Sepia); in theme Dark with Match the slides are originals with `brightness(0.88)` and `html` has no `data-slides`; Paper tints the slide.
142. **Names.** In the accessibility tree the two groups are radio groups named "Theme" and "Slide colours", every radio's name is its label and the first slide radio is "Match theme"; no `role="status"` element changes when a swatch is chosen.
143. **Cost of switching.** With a Long Tasks observer, hold Right in the Slide colours picker so it walks all eight twice: no task over 50 ms after the first visit of each dark colour (the first visit builds that palette's tables in idle slices), `__slideDarkStats().jobs` ends with `queued` 0 and `failed` 0, and the picture on screen is the last colour chosen.
144. **Size.** `publish.ts` reports each part under its limit; the built file is at most 16 KB larger than the build before this change.

Known in advance, to report with numbers and not as new problems: the limits of the dark transform (checks 83 and 87 of the first release) hold for Dusk and Contrast as for Dark; a plain `t` or Shift T may not reach the page through the extension.

## 10. Work breakdown

One engineer, in this order, in `subjects/comparc-a/web-app`. Each step ends with `node` on the named check files and a build.

1. **Pure lists.** `lib/themes.ts`, `lib/themes.check.ts`; `lib/slideToneCore.ts` and the first half of `slideTone.check.ts`. Nothing imports the new names yet.
2. **Transform.** `lib/slideDark.ts` (three edits) and `slideDark.check.ts`. Pass: every existing golden case unchanged; the new palette cases equal `calc/palettes.txt`.
3. **Diagram palettes.** `lib/figTone.ts`, `lib/content.ts`, `lib/figPrefs.ts`.
4. **Theme state.** `lib/store.ts`, `App.tsx`, `index.html`. From here the three new themes can be set by hand in storage.
5. **Theme tokens and diagram CSS.** `styles.css` tokens, `styles/figures.css`.
6. **Slide state.** `lib/slideTone.ts`; `lib/slideLink.ts` and the wire half of `slideTone.check.ts`; `components/SlideWindow.tsx`.
7. **Slide CSS.** `styles/slides.css`, the wrapper in `components/SlideRail.tsx`.
8. **Pickers.** `components/SwatchPicker.tsx`, `Chrome.tsx`, `SlideTone.tsx`, the picker and panel CSS in `styles.css`.
9. **Keys, Help, config.** `Help.tsx`, comments in `shortcuts.ts`, `scripts/project-env.ts`, `projects/types.ts`, `scripts/publish.ts`.
10. **Checks and size.** All `*.check.ts`, `check-content.ts --strict --slides`, `publish.ts --dry-run` for part A; record the size against the build before.
11. **Part B.** Copy the changed and new files to `subjects/comparc-b/web-app` (the two apps hold identical copies of every file in section 8 today), run the same checks, build, and confirm the size is under 17 MB before anything else.
12. **Browser acceptance** on both parts (a Codex agent through Helium, as the acceptance file says): checks 121 to 144, the amended 78 to 96, and a regression pass of 49 and 115.
13. **Template port**, after acceptance. The same edits in `skill/template/web-app`. Files that differ there from comparc-a today and need a merge, not a copy: `components/Chrome.tsx` (the "Diagrams beside the text" row), `lib/store.ts` (`secPins`, `secPinsHint` in the settings and in `SHARED_SETTINGS`; add `themeLight` and `themeDark` beside them), `components/Help.tsx` (the pin rows), `lib/shortcuts.ts`, `lib/slideDarkUrl.ts`, `lib/slideDark.check.ts`, `scripts/publish.ts`, `App.tsx`. Every other file of section 8 is identical in the template today and can be copied. Then the skill's documents: `references/UI_DECISIONS.md` (a new section A.6 "Themes and slide colour pickers"; A.4 rules 1, 3 and 4 amended; the line "light, dark and system themes" in section B), `references/UI_ACCEPTANCE.md` (9.1 and 9.2 of this spec), and wherever `slideDark.default` is documented.

Steps 1 to 3 touch only pure modules and can be reviewed from their node checks alone. Steps 4 to 9 need the browser.

## 11. Size

The page is one HTML file with everything inline, so every byte of CSS and script counts once per part, unminified text shrinking roughly by a third in the build.

| Part of the change | Estimate in the built file |
|---|---|
| Three token blocks (5.2) | 2.1 KB |
| Picker and panel CSS, minus the rules it replaces (3.4) | 1.6 KB |
| Slide look CSS, minus the block it replaces (4.2) | 0.9 KB |
| Diagram CSS (5.4) | 0.3 KB |
| `themes.ts`, `store.ts` changes | 0.9 KB |
| `SwatchPicker`, the two lists of items, value lines | 2.0 KB |
| `slideToneCore.ts`, `slideTone.ts` changes | 1.0 KB |
| Two palettes, diagram palettes, tone plumbing | 0.5 KB |
| Wire, slides window, Help, inline script | 0.7 KB |
| **Total** | **about 10 KB** |

No image, no font, no second slide set: the new slide colours are made in the page (dark) or by CSS (light). Part B: 16.62 MB plus about 0.01 MB is 16.63 MB of 17 MB, leaving about 0.37 MB. Limit for this change: 16 KB (check 144). If the build shows more, the first things to cut are the titles of the swatches and the narrow variant of the swatch drawing.

## 12. Risks and known limits

| Risk | How it is held |
|---|---|
| A new palette breaks the numbers of Dark or Night | Night keeps its own branch and constants; the scratch copy with these exact edits gives identical colours; the golden check must pass unchanged |
| Dusk or Contrast reads worse than Dark on some slide | Measured tables in 4.3 and eight sample slides in `calc/sheets/`; the same M2 limits as Dark; check 132; the per slide Original stays |
| The multiply blend on thumbnails misbehaves in a browser | Check 131; fallback to the filter rule for thumbnails only (4.2) |
| The taller Aa panel does not fit a short window | Maximum height with inner scroll; check 139 |
| A reader loses the dimmed original in a dark theme | Deliberate (6.5); the per slide Original keeps its dim; Paper and Sepia slides are the softer light choices |
| Memory when a reader tries every dark colour | About 2.6 MB per palette used, 10 MB at most; only palettes used are built |
| A part of the course built before this change meets a new value | It falls back to System and Match theme (6.5); build both parts together |
| A tint lowers the contrast of weak slide text a little | Table in 4.2; Original is one press away |
| The radio group changes how the pickers are operated | Standard pattern; clicks work as before; checks 121, 122, 126, 142 |

Not verified here: nothing was run in a browser, so the CSS of sections 3.4 and 4.2 and `mockup.html` are unrendered. The palette, tint, token and diagram numbers are computed, and the sample slides were rendered through the real transform and looked at.

## 13. Open questions for the user

1. **Contrast is white on black.** Light is already 16:1 black on cream, so a dark high contrast theme adds more. If a black on pure white theme is wanted as well (or instead), it is one more token block and one more swatch, which would make a ninth swatch and a third row.
2. **Three new themes and three new slide colours** (Sepia, Dusk, Contrast). If that is one too many, Contrast is the one to drop: the grids become seven swatches and nothing else in this spec changes.

Decided here without asking, say so if any is wrong: Night gets its own slide swatch and a stored "Dark" means Dark's paper in every theme; Original on one slide inside a dark colour stays dimmed while the picker's Original is the untouched slide; ⌥T and ⌥⇧T remember the reader's last light and dark choice.

## 14. Files in this folder

| File | What it is |
|---|---|
| `SPEC.md` | this document |
| `swatch-sheet.png` | the two pickers in four states, drawn by `calc/swatches.mjs` |
| `mockup.html` | the pickers in real markup and CSS with a sample page and slide (hand written, not opened in a browser here) |
| `calc/tokens.mjs` | the token sets of all seven themes (the source of 5.2) |
| `calc/contrast.mjs`, `calc/contrast.txt` | the 30 contrast pairs of every theme |
| `calc/emit.mjs`, `calc/tokens.css.txt` | the CSS blocks and the table of 5.3, generated |
| `calc/cand.ts` | scratch copy of `slideDark.ts` with the edits of 4.3 |
| `calc/palettes.mjs`, `calc/palettes.txt` | the dark palettes through the transform: inks, fills, swatch colours |
| `calc/tints.mjs`, `calc/tints.txt` | the light tints: inks, swatch colours, what the old thumbnail filter gives |
| `calc/figures.mjs`, `calc/figures.txt`, `calc/figcand.ts` | the diagram recolouring with the new surfaces |
| `calc/sheets/` | eight slides in Dark, Dusk, Night and Contrast, and two in Original, Paper and Sepia |
| `calc/swatches.mjs` | draws `swatch-sheet.png` |
