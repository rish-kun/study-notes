# UI design reference: side panel, dividers, pin board (sizes and layout function)

The design the template app implements, copied from the design proposal (Fable, 2026-12-05) so the skill does not depend on the project it was developed on. `UI_DECISIONS.md` is the short list of decisions and wins where the two differ; this file holds the detail behind it: the parts, the layout function, the sizes per window width, the state table, the sketches, the CSS variables, the dividers, the pin board, and the defaults chosen for the user.

Audit findings S1 to S6 named in the text come from a browser audit of the old layout. Left out of the copy: the measurements of the old layout (proposal section a), the work packages (e), the browser checks (f, now `UI_ACCEPTANCE.md`) and the list of replaced rules (g, now `UI_DECISIONS.md` section A.2). Code paths are relative to `template/web-app/`. "Today" in the text means the layout before this design.

Developed on: the Operating Systems notes project (`OS/notes-kit/specs/UI_PROPOSAL.md` holds the full original).

## 0. The design in one page

1. **One side panel on the right, in every state.** The lecture slide and the pinned diagrams live in a panel to the right of the notes. The left rail goes back to one job: the contents, always 308px, never widened. Reference on the right, navigation on the left, and neither moves when Focus is switched.
2. **Two layouts only.** *Three columns* (contents, notes, panel) when the window is wide enough for the notes to keep at least 45 times the body size (about 788px) beside a 360px panel: from 1512px up at the medium text size. *Two columns* (notes, panel) otherwise: in Focus mode, and automatically below that width, where the contents fold into their existing drawer (menu button) for as long as the panel is open.
3. **Two-width reading layout kept.** Prose stays at `--measure`, cards at `--card-w` (or the reading area when that is narrower), both on one axis. In two columns the notes, a 28px gap and the panel form one centred group with equal outer margins, the mirror image of today's rule.
4. **Larger slide where there is room.** The automatic panel width is the larger of 30.5 percent of the window and "whatever is left after full width cards", up to 720px: 390 at 1280, 439 at 1440, 592 at 1680, 720 at 1920 (today 390, 439, 512, 560).
5. **Two dividers.** A column divider between the notes and the panel (width) and a row divider under the slide (height share of slide and pins). Drag, double click to reset, arrow keys when focused, ⌥⇧ arrows from anywhere, and ⌥ plus scroll over the panel: sideways for width, up and down for height. Sizes are saved per file.
6. **Pins become a pin board.** One selected diagram drawn as large as its pane allows (never clipped, never folded by the app), a tab strip at the bottom of the panel to switch, a One or All switch to compare, labelled controls (Explanation, Open large, Go to source), a remembered selection and an Undo after unpinning.
7. Nothing changes when the panel is closed: with Slides off and no pins the page is pixel identical to today.


## (b) Layout model

### b.1 Parts

| Part | Element | Where | Width |
|---|---|---|---|
| Contents rail | `nav.sidebar` (existing) | left, fixed | `--side-w: 308px`, always |
| Notes | `main.main` (existing) | between them | what is left |
| Side panel | `aside.side#side` (new) | right, fixed, under the top bar | `--sp-w`, adjustable |
| Column divider | `.sp-div-col` (new) | on the panel's left edge | 12px hit strip |

The panel exists while Slides are on in this window (not in the separate window) or at least one diagram is pinned: class `has-side` on `.app` (the same condition as today's `has-rail`). `has-slides` and `has-pins` keep their meaning. A new class `is-folded` means "the contents rail is not shown as a permanent rail": Focus on, or the automatic fold of b.2. `is-focus` keeps meaning "the reader switched Focus on".

Inside the panel, top to bottom:

1. the slide region `.sp-slide` (the existing slide card), or the one line "Slides are in a separate window" row;
2. the row divider `.sp-div-row`, only when the slide card and at least one pin are both present;
3. the pin board `.pin-board` (section d), only with pins;
4. the foot, 44px: the pin strip (tabs) when pins exist, an empty strip otherwise. Its right 92px are reserved for the Back to top and round Back buttons, which move there while the panel is open (b.6).

### b.2 The layout function

One pure function decides everything; CSS only consumes its results. It lives in `lib/panel.ts` and is also the tester's reference. `W` is `document.documentElement.clientWidth` (so a classic scrollbar is already subtracted), `fs` the body size in px (16, 17.5 or 19.5).

```js
const SIDE = 308, PAD = 28, GAP = 28, P_MIN = 320, P_COMFY = 360, P_CAP = 880;

function autoWidth(W, side, fs) {
  const card = 56 * fs;
  // the larger of 30.5 percent of the window and "what full width cards leave" (40px outer margins)
  let p = Math.min(720, Math.max(360, 0.305 * W, W - side - card - GAP - 80));
  // card snap: give up at most 6 percent of the panel if that brings the cards to full width
  const read = W - side - PAD - GAP - p;
  if (read < card && W - side - PAD - GAP - 0.94 * p >= card) p = W - side - PAD - GAP - card;
  return Math.round(p);
}

function panelLayout(W, fs, focus, savedW /* px or null */) {
  const card = 56 * fs, measure = 35 * fs, read3 = 45 * fs;
  // three columns only if the notes keep read3 beside a comfortable panel
  const three = !focus && W - SIDE - PAD - GAP - read3 >= P_COMFY;
  const side = three ? SIDE : 0;
  const max = Math.floor(Math.min(P_CAP, 0.55 * W, W - side - PAD - GAP - (three ? read3 : measure)));
  const auto = Math.min(autoWidth(W, side, fs), max);
  const p = Math.max(P_MIN, Math.min(max, savedW == null ? auto : savedW));
  let padL = PAD, right = 0;
  if (!three) {                       // two columns: notes, gap and panel as one centred group
    const fit = (W - p - GAP - card) / 2;
    padL = Math.max(PAD, fit);
    right = Math.max(0, Math.min(fit, 2 * fit - PAD));
  }
  padL = Math.round(padL); right = Math.round(right);
  return { three, folded: !three, tight: !three && !focus, p, auto, min: P_MIN, max, padL, right,
           read: W - side - padL - GAP - p - right };
}
```

Rules that follow from it:

- **Three columns** from `W >= 364 + 45 * fs + 360`: 1444 at the small text size, 1512 at medium, 1602 at large. The panel is flush right (`right` 0), the notes sit between rail and panel with 28px on each side, cards are centred in that area.
- **Two columns** otherwise. With Focus off this is the automatic fold (`tight`): the contents become the drawer, the menu button shows in the top bar exactly as in Focus mode, and the rail returns the moment the panel closes. The Focus button keeps showing the reader's own setting.
- **Centred group** in two columns: when full width cards and the panel leave room, it is split equally left of the cards and right of the panel. Below that, the panel is flush right and the cards take the reading area.
- **Leaving Focus always shows the contents if three columns fit at all**: a saved panel width larger than the three column maximum is clamped for display (the saved value is kept and returns in two columns).
- The fold test runs when the panel opens or closes, Focus changes, the window is resized or the text size changes. It never flips during a drag (the drag is clamped to `max`).

### b.3 Sizes per width (medium text, 4:3 deck, automatic width)

Slide image width is `p - 34`; the slide card is `(p - 34) / aspect + 100` tall.

Two columns (Focus on at any width; Focus off below 1512):

| Window | Panel | Slide image | Left pad, right margin | Reading area | Cards | Today in Focus (slide, cards) |
|---|---|---|---|---|---|---|
| 1280 | 390 | 356 by 267 | 28, 0 | 834 | 834 | 358 wide, 794 |
| 1440 | 439 | 405 by 304 | 28, 0 | 945 | 945 | 407 wide, 905 |
| 1470 | 434 (card snap) | 400 by 300 | 28, 0 | 980 | 980 | 416 wide, 926 |
| 1680 | 592 | 558 by 419 | 40, 40 | 980 | 980 | 480 wide, 980 |
| 1920 | 720 | 686 by 515 | 96, 96 | 980 | 980 | 528 wide, 980 |

Three columns (Focus off, 1512 and wider):

| Window | Panel | Slide image | Reading area | Cards | Today (slide, cards) |
|---|---|---|---|---|---|
| 1512 | 360 | 326 by 245 | 788 | 788 | 427 wide, 955 |
| 1680 | 512 | 478 by 359 | 804 | 804 | 480 wide, 980 |
| 1920 | 576 (card snap) | 542 by 407 | 980 | 980 | 528 wide, 980 |

Panel width limits: minimum 320 everywhere. Maximum in two columns 611 at 1280, 771 at 1440, 880 at 1680 and 1920; in three columns 528 at 1680, 768 at 1920.

The one cost: with the contents open at 1512 to about 1800, cards are narrower than today (804 against 980 at 1680), because the contents keep their own full height rail instead of being squeezed to 128px under the slide. Side by side figures need 860, so they stack there, as they already do at 1280 today. One press of Focus gives the 980 layout.

Panel closed (Slides off, no pins): no change from today in any mode.

### b.4 State table

| Slides | Pins | Focus | Window | Layout | Panel holds |
|---|---|---|---|---|---|
| off | none | off | any | today: rail 308, notes | no panel |
| off | none | on | any | today: notes centred | no panel |
| on | none | off | below 1512 | two columns, contents folded | slide, empty rest, foot |
| on | none | off | 1512 and up | three columns | slide, empty rest, foot |
| on | none | on | any | two columns | slide, empty rest, foot |
| off | 1 or more | off / on | as above | as above | pin board over the full height, strip |
| on | 1 or more | off / on | as above | as above | slide, row divider, pin board, strip |
| in separate window | none | any | any | today (no panel); the "separate window" row stays at the top of the contents rail | no panel |
| in separate window | 1 or more | any | as above | as above | "separate window" row, pin board, strip |

The panel is shown in the Notes, Practice and Revise views alike.

### b.5 Sketches

Horizontal rules are drawn with `=`. `::` marks a divider grip.

1440, Focus on (or Focus off, contents folded: the menu button shows), Slides on, two pins, One view:

```
+=====================================================================================================+
| [=] OS Notes  L9  Disk Scheduling > SCAN     [Notes|Practice|Revise] [Search] Solutions [Focus][Slides] () Aa |
+=====================================================================================================+
|28|                  reading area 945                         |28|        side panel 439            |
|  |                                                           |  |  +============================+  |
|  |          SCAN                                             |  |  |                            |  |
|  |          prose 612, centred in the 945                    |  |  |     slide 405 x 304        |  |
|  |          The head sweeps toward 0 ...                     |::|  |                            |  |
|  |                                                           |  |  +============================+  |
|  |  +=====================================================+  |  |  L9 52/60        <  >  []  ^  v  |
|  |  | Question 31                         card 945        |  |  |  ||||||||||:||||||||||||||||||   |
|  |  | Using the queue of Figure 41 ...                    |  |  |==============  ::  ==============| row divider
|  |  +=====================================================+  |  |  L9 Figure 41  SCAN head moves   |
|  |                                                           |  |  toward 0, total 236 cylinders   |
|  |          C-SCAN treats the cylinders as ...               |  |  [Explanation][Open large][Go to source] (z)(P)
|  |                                                           |  |  +============================+  |
|  |                                                           |  |  |    diagram 393 x 153       |  |
|  |                                                           |  |  +============================+  |
|  |                                                           |  |  (P) [Fig 40][Fig 41]  (1|all)(x)      (<)(^) | strip 44
+=====================================================================================================+
```

1280, same state: panel 390, reading area 834, slide 356 by 267, pin board 293px tall at 765 window height.

1680, Focus off, three columns, Slides on, no pins:

```
|      contents 308       |28|          reading area 804           |28|     side panel 512       |
|  Contents               |  |                                     |  | +======================+ |
|  v L9 Mass Storage      |  |   prose 612, cards 804              |::| |   slide 478 x 359    | |
|    > SCAN               |  |                                     |  | +======================+ |
|    C-SCAN               |  |                                     |  | L9 52/60    <  >  []  ^  |
|    ...  (full height)   |  |                                     |  | |||||||||:||||||||||||   |
|                         |  |                                     |  |                          |
|                         |  |                                     |  |                 (<)(^)   | foot 44
```

1680, Focus on, Slides on, no pins (one centred group):

```
|40|                cards 980                 |28|          side panel 592           |40|
|  |   ....prose 612 centred in the 980....   |  | +=============================+   |  |
|  |                                          |::| |      slide 558 x 419        |   |  |
|  |   +==================================+   |  | +=============================+   |  |
|  |   | Question 9                       |   |  | L9 52/60         <  >  []  ^      |  |
```

1920, Focus on, Slides off, three pins, All view (panel 720, margins 96 and 96):

```
|96|            cards 980             |28|              side panel 720               |96|
|  |                                  |  | L8 Figure 12  FIFO, 3 frames    (n)(o)(s)(P)  |
|  |                                  |  | +=====================================+   |  |
|  |                                  |::| |        diagram 674 x 150            |   |  |
|  |                                  |  | +=====================================+   |  |
|  |                                  |  | L8 Figure 13  FIFO, 4 frames    (n)(o)(s)(P)  |
|  |                                  |  | +=====================================+   |  |
|  |                                  |  | |        diagram 674 x 172            |   |  |
|  |                                  |  | +=====================================+   |  |
|  |                                  |  | L8 Figure 14  Belady's anomaly  (n)(o)(s)(P)  |
|  |                                  |  | |        diagram 674 x 210            |   |  |
|  |                                  |  | (P) [Fig 12][Fig 13][Fig 14] (1|all)(x) (<)(^)|
```

1920, Focus off, three columns: contents 308, reading area 980 (cards 980), panel 576.

### b.6 CSS: variables and rules

New file `styles/panel.css` (loaded after `slides.css`, before `pins.css`). Static tokens:

```css
.app {
  --sp-gap: 28px;           /* between the reading area and the panel; the column divider sits on its panel side */
  --sp-foot: 44px;          /* pin strip or empty foot */
  --sp-foot-reserve: 92px;  /* right part of the foot kept free for the two round buttons */
}
```

Set inline on `.app` by `lib/panel.ts` while the panel is open (px values from `panelLayout` and `rowLayout`): `--sp-w`, `--sp-right`, `--sp-pad-l`, `--sp-slide-h`.

```css
@media screen and (min-width: 1024px) {
  .side {
    position: fixed; top: var(--topbar-h); bottom: 0; right: var(--sp-right, 0px);
    z-index: 24; width: var(--sp-w);
    display: flex; flex-direction: column;
    background: var(--bg); border-left: 1px solid var(--border); font-family: var(--font-ui);
  }
  .app.has-side .main {
    padding-left: var(--sp-pad-l, 28px);
    padding-right: calc(var(--sp-right, 0px) + var(--sp-w) + var(--sp-gap));
  }

  /* the slide region; its height is managed only while pins share the panel */
  .sp-slide { flex: none; min-height: 0; }
  .side .sl-card { width: 100%; border-bottom: 0; }
  .app.has-slides.has-pins .sp-slide { height: var(--sp-slide-h); container-type: size; overflow: hidden; }
  /* the stage keeps the slide's aspect: full width, or as wide as the region's height allows */
  .app.has-slides.has-pins .side .sl-stage {
    width: min(calc(100% - 2px), calc((100cqh - 100px) * var(--sl-ar, 1.3333)));
    margin-inline: auto;
  }
  /* the slide folded to its bar: number, tools and scrubber only */
  .side[data-slide-bar] .sp-slide { height: 58px; }
  .side[data-slide-bar] :is(.sl-stage, .sl-state) { display: none; }
  .side[data-slide-bar] .sl-card { padding-top: 6px; }

  .sp-board { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; }
  .sp-foot { flex: none; height: var(--sp-foot); }   /* rendered only when there are no pins */

  /* Back to top and the round Back button sit in the foot while the panel is open */
  .app.has-side .to-top    { right: calc(var(--sp-right, 0px) + 12px); bottom: 6px; width: 32px; height: 32px; box-shadow: none; z-index: 27; }
  .app.has-side .back-mini { right: calc(var(--sp-right, 0px) + 52px); bottom: 6px; width: 32px; height: 32px; box-shadow: none; z-index: 27; }
}
@media print { .side, .sp-div-col { display: none !important; } }
```

Changes to existing rules:

- `styles.css` lines 586 to 598 and `styles/shell.css` line 16: every `.app:not(.is-focus)` becomes `.app:not(.is-folded)`.
- `styles/slides.css` lines 25 to 85 (the wide rail, `--sl-gap`, `--sl-fit`, `--sl-left`, the `.toc-scroll` 128px rule) are deleted; `html[data-sl-anim]` now animates `.side` (section c.7). `.sl-card { width: min(var(--side-w), 88vw) }` goes.
- `--side-w` is never overridden again.

Below 1024px (out of scope: the page is laptop only): the panel overlays the right edge of the notes at `min(360px, 88vw)` with `--shadow-lg`, no dividers.

### b.7 Alternatives rejected

- **Keep the left rail and only mirror it in Focus mode.** The slide would jump across the screen every time Focus is pressed.
- **Move the contents into the right panel under the slide.** Navigation would change sides whenever Slides is switched, and the old squeeze of the contents list (audit finding S3) would return on the right.
- **Three columns at every width.** At 1280 the notes would get 596px, below the prose measure.
- **A 68px strip right of the panel for the round buttons.** It costs 68px of width exactly where width is shortest; the foot costs 44px of height that the pin strip uses anyway.

## (c) The dividers

### c.1 Column divider (panel width)

- **Element**: `<div class="sp-div-col" role="separator" aria-orientation="vertical" tabindex="0" aria-label="Resize the side panel" aria-valuemin aria-valuemax aria-valuenow aria-valuetext="434 pixels wide">`. In the DOM just before the panel, so Tab reaches it after the top bar and the notes and before the panel's controls.
- **Hit area**: 12px wide, the full panel height, centred on the panel's left border (`right: calc(var(--sp-right) + var(--sp-w) - 6px)`), `z-index: 26`, `touch-action: none`.
- **Rest**: the panel's 1px `--border` line plus a grip, 4 by 36px, radius 2px, colour `color-mix(in srgb, var(--text-muted) 45%, var(--border))`, at the vertical centre. The grip is always visible (S2: "no visible resize grip").
- **Hover** (after 80ms, so passing over it does not flash): a 2px line over the full height in `color-mix(in srgb, var(--accent) 55%, var(--border))`, grip in `--accent`, cursor `col-resize`.
- **Dragging and keyboard focus**: 2px line in `--accent`, grip `--accent`. While dragging, `html[data-sp-drag='col']` forces `cursor: col-resize` everywhere, disables text selection and sets `pointer-events: none` on `.main` (no hover cards under the pointer).
- **Title**: "Drag to resize. ⌥ scroll also resizes. Double click to reset."

Drag behaviour:

1. `pointerdown` with the primary button: `setPointerCapture`, remember the start width and the reading anchor (`captureAnchor()` from `lib/anchor.ts`).
2. `pointermove`: width = start width + (start x minus current x), clamped to `[min, max]` of `panelLayout`. Within 8px of the automatic width it snaps to it. Applied at most once per animation frame: set `--sp-w`, `--sp-right`, `--sp-pad-l`, then `restoreAnchor()` so the block on the reading line stays where it is while cards rewrap.
3. If the first five frames average more than 32ms (a slow machine, a very tall page), the rest of the drag only moves the panel and the line; the notes take the new width on release.
4. `pointerup`: save. A release on the snapped automatic width saves `null`. `Escape` during the drag restores the start width. Losing the window focus ends the drag as a release.

Other inputs:

| Input | Effect |
|---|---|
| Double click on the divider, or Enter while it is focused | reset to the automatic width (saved as `null`), 160ms |
| ← / → while focused | divider moves 16px left / right (left makes the panel wider); with Shift 64px |
| Home / End while focused | widest / narrowest |
| ⌥⇧← / ⌥⇧→ from anywhere | divider moves 32px left / right |
| ⌥⇧0 from anywhere | both dividers back to automatic; toast "Panel sizes reset" |
| ⌥ + sideways scroll over the panel or the divider | width follows the fingers: `w += deltaX` |
| ⌥ + wheel directly over the column divider (a mouse without sideways scroll) | `w -= deltaY` (wheel up is wider) |

### c.2 Row divider (slide height against the pin board)

Present only when the slide card and at least one pin share the panel. With the slide alone there is nothing to trade height with: the slide takes its natural height and the rest of the panel stays empty.

- **Element**: `<div class="sp-div-row" role="separator" aria-orientation="horizontal" tabindex="0" aria-label="Resize the slide and the pinned diagrams" ...>` between `.sp-slide` and the board.
- **Hit area**: 9px tall, the panel width minus 16px on each side, cursor `row-resize`.
- **Looks**: rest: 1px `--border` line and a 36 by 4px grip at the centre; hover, drag and focus as for the column divider (2px line, accent grip).

Heights (`Hp` is the panel height, window height minus 52):

```js
function rowLayout(Hp, p, ar, share /* 0..1 or null */, bar /* slide folded to its bar */) {
  const inner = Hp - 44;                         // above the foot
  const natural = Math.min(inner, Math.round((p - 34) / ar) + 100);   // the slide at full panel width
  const min = 196;                               // 96px of slide image
  const max = Math.max(min, Math.min(natural, inner - 9 - 150));      // the board keeps 150px
  const auto = Math.min(natural, Math.round(0.58 * inner), max);
  if (bar) return { slideH: 58, bar: true, auto, min, max };
  const h = Math.max(min, Math.min(max, share == null ? auto : Math.round(share * inner)));
  return { slideH: h, bar: false, auto, min, max };
}
```

- Drag: slide height = start height + (current y minus start y), clamped. The value is saved as a share of `inner`, so it follows the window height.
- **The slide folded to its bar** (audit idea 3, "minimise the slide without closing the diagram"): dragging more than 40px above the minimum snaps the slide region to a 58px bar that keeps the lecture and slide number, the previous and next buttons and the scrubber; the picture and the state line hide. A fifth tool in the slide's meta row does the same: a chevron, title "Hide the slide picture" / "Show the slide picture", shown only while pins share the panel. Dragging down from the bar, the chevron, ⌥⇧↓ or a double click bring the picture back. With no pins the bar state is ignored and the slide shows in full.

| Input | Effect |
|---|---|
| Double click, or Enter while focused | reset to the automatic share and unfold the slide, 160ms |
| ↑ / ↓ while focused | divider moves 16px up / down; with Shift 64px |
| Home / End while focused | fold the slide to its bar / tallest slide |
| ⌥⇧↑ / ⌥⇧↓ from anywhere | divider moves 32px up / down; ⌥⇧↑ at the minimum folds the slide to its bar |
| ⌥ + up and down scroll over the panel | divider follows the fingers: slide height `-= deltaY` |

Automatic split with pins (4:3 deck): at 1280 by 765 slide 367 (full width), board 293; at 1440 by 865 slide 404, board 356; at 1680 by 965 slide 504 (image 539 by 404), board 356; at 1920 by 995 slide 521 (image 561 by 421), board 369.

### c.3 What the slide does when the panel is resized

It always keeps its aspect and is never cropped or letterboxed: the stage box hugs the picture. Width change: the stage is the panel width minus 34. When the row divider leaves less height than that needs, the stage is `(slide region height - 100) * aspect` wide and centred; the meta row, scrubber and state line stay at the full width. A deck with another aspect (L7, A4 landscape) uses its own `--sl-ar` in the same rule. The 140ms slide change fade is unaffected.

### c.4 What "via scroll" means

The user asked to adjust the split "via scroll, both horizontally and vertically". Two readings are both served:

1. dragging the two dividers (the usual meaning of sliding a split), and
2. literally scrolling: hold ⌥ with the pointer anywhere over the panel and scroll. Sideways changes the width, up and down changes the slide's height. One gesture, two directions, no small target to hit.

The modifier is required because a plain wheel over the panel must keep doing what it does today (scroll the list in All view or an explanation; over the slide it scrolls the notes). ⌥ scroll is free in Chrome and Helium, and Vimium does not take wheel events. Details: one listener on the panel and the dividers with `{ passive: false }`, acting only when `altKey` is set and Ctrl and Cmd are not; the dominant axis of each event wins; line mode deltas are multiplied by 16; each event is clamped to 64px; the result is saved 400ms after the last event.

### c.5 Keyboard summary (Option forms; nothing new uses a single letter)

| Keys | Action |
|---|---|
| ⌥⇧← ⌥⇧→ | Move the edge of the side panel left or right |
| ⌥⇧↑ ⌥⇧↓ | Move the divider under the slide up or down |
| ⌥⇧0 | Reset both to automatic |
| ⌥ scroll over the panel | Sideways: panel width. Up and down: slide height |
| Tab to a divider, then arrows, Home, End, Enter | Fine steps, limits, reset |

All handled in `lib/shortcuts.ts` by `e.code` (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, `Digit0`) inside the existing `altKey && shiftKey` branch, with `preventDefault()`, only while the panel is open, never while typing or while a dialog is open. On Windows the labels read Alt+Shift.

### c.6 Persistence

Key `<prefix>:panel` (the prefix is the project's `storagePrefix`, one per file), value `{ "v": 1, "w": 520, "split": 0.52, "bar": false, "hint": true }`. `w` is px or `null` (automatic), `split` a share or `null`, `hint` the one time toast flag. Read once at load and written 300ms after a change, both inside try/catch (`readJSON`, `writeJSON`); with storage blocked the sizes hold for the session. Values are clamped when used, never when stored, so a width set on a monitor returns there after a spell on the laptop. Not synced between tabs.

### c.7 Motion

| Event | Motion |
|---|---|
| Panel opens or closes (Slides, first pin, last unpin, slides to or from the separate window) | the panel slides in from the right (`transform: translateX(calc(100% + var(--sp-right)))` to none) while the column moves by the existing FLIP in `lib/slideSync.ts`; 220ms, `cubic-bezier(0.22, 1, 0.36, 1)` |
| Focus toggled with the panel open | existing column FLIP in `lib/motion.ts`; `flipRail` now measures `.side` |
| Automatic fold of the contents | the rail's existing drawer transition (220ms) |
| Reset by double click, Enter or ⌥⇧0 | `html[data-sp-anim]` for 200ms: panel width, right and slide height over 160ms, column by FLIP |
| Dragging, ⌥ scroll, arrow steps | immediate, no transition |

Under `prefers-reduced-motion` every row is instant; dragging is direct manipulation and is unchanged. All of them show in `?motion=debug` (`side-panel-slide`, `side-reset`).

### c.8 The separate slides window

The slides window is unchanged: one large slide, no dividers, no pins; the window frame is its split. While the slides are out, the notes window has a panel only if diagrams are pinned: the column divider works, the row divider is absent, and the saved `split` and `bar` wait untouched for the slide's return. Bringing the slides back opens the panel at its saved width.

### c.9 First use

The first time the panel opens after this change, one toast: "Drag the edge of the side panel to resize it. ⌥ scroll over it also resizes." The first automatic fold shows: "Contents are folded to make room. The menu button opens them." Each once (`hint`, `foldHint` in the panel key).

## (d) Pins redesign: the pin board

### d.1 Principles

1. A pinned diagram is always fully visible at the largest size its pane allows. The app never clips it, folds it or moves it by itself.
2. One diagram is the normal case and gets the whole pane. Comparing is a deliberate switch, not a side effect.
3. Controls say what they do. The label of a pin is a label.
4. Unpinning is as cheap as pinning and can be undone.

### d.2 Structure

```
.pin-board                      fills the board slot of the panel
  .pin-panes                    one pane (One view) or all panes (All view)
    .pin-pane[data-pin=id]      head, tools, picture, optional explanation
  .pin-strip                    44px, the panel's foot: tabs, view switch, Unpin all
```

**The strip** (bottom of the panel, like sheet tabs, so it never moves when the split changes): 16px left padding, right padding `var(--sp-foot-reserve)`.

- A 14px pin icon, `--text-muted`, as the row's label (`aria-hidden`).
- **Tabs** `.pin-tab`: one per pin in pinning order, oldest left, a new pin appended on the right. Text "Fig 22", 28px high, padding `0 8px`, radius 6px, 0.76rem, weight 600, tabular numbers, `--text-muted`; hover `--surface-2`; selected `--accent-soft` background, `--accent` text, border `color-mix(in srgb, var(--accent) 40%, var(--border))`. `title`: "Lecture 4, Figure 22: " plus the plain caption. When the tabs do not fit, the row scrolls sideways with 16px fade masks, and the selected tab is kept in view.
- **View switch** `.pin-view` (2 or more pins): one icon button, `aria-pressed` when All is on, title "Show all pinned diagrams (⌥⇧A)" / "Show one pinned diagram (⌥⇧A)".
- **Unpin all** `.pin-clear` (2 or more pins): icon button (pin with a slash), title "Unpin all (⌥⇧D)".
- **Undo chip** `.pin-undo`: see d.5.

In One view the tabs are a `role="tablist"` (arrow keys move between tabs, the pane is its `tabpanel`). In All view they are buttons that select a pane and scroll it into view.

### d.3 One pane

```
 L4  Figure 22   Gantt chart for round robin with a quantum of 20, showing
                 the six dispatches and the idle gap                          caption, up to 2 lines
 [Explanation] [Open large] [Go to source]                       (fill) (unpin)
 +=======================================================================+
 |                                                                       |
 |                 picture, fitted to the pane (contain)                 |
 |                                                                       |
 +=======================================================================+
 Reading the diagram                                                       explanation, on request
 The blue bars ...
```

- **Head**: lecture chip ("L4", the style of `.sl-lec`), "Figure 22" in bold, both plain text (not a link, W10), then the caption rendered with `<Inl>` inside `inert` (links in it stay inert, as today), wrapping to at most two lines with the full caption in `title`. 0.8rem, `--text-muted` for the caption.
- **Tools row**, 30px: text buttons in the look of `.fig-expand` (14px icon, 0.78rem, weight 600, radius 6px):
  - **Explanation** (`aria-pressed`): shows the "Reading the diagram" note under the picture. Not rendered for a figure without a note.
  - **Open large**: opens the figure peek (zoom, pan, previous and next), as a click on the picture does.
  - **Go to source**: `markJump()` then `goTo('fig-' + id, { focus: true })`; the normal Back chip returns.
  - right aligned icon buttons, 28px: **Fill height** (`aria-pressed`, only when it helps) and **Unpin**.
  - When the pane is narrower than 380px the three labels shorten to "Note", "Large", "Source" (a container query on the pane).
- **Picture** `.pin-stage.fig-paper > button.pin-pic > img`: the diagram in the current tone (`diagramUrl(id, tone)`, `markTone`, unchanged). Size: `width = min(stage width - 12, 2 * natural width, (stage height - 12) * aspect)`, centred both ways, `object-fit: contain`. The cap rises from 1.5 to 2px per pt, because a pane can now be large. The stage takes all the height the head, tools and explanation leave. Cursor `zoom-in`; click, Enter or Space open the peek.
- **Fill height** replaces the old magnifier. Offered when the fitted scale is under 1.2px per pt and filling would enlarge the picture by at least 15 percent (wide strips). Pressed: the picture is as tall as the stage (at most 2px per pt) and the stage scrolls sideways only, with a visible thin scrollbar, starting at the left, `overscroll-behavior: contain`. One scroll direction, the natural one for a timeline, and no nested vertical scroller (W8).
- **Explanation**: under the picture, 1px `--border` top, padding `8px 12px 10px`, 0.82rem, line height 1.5, at most 40 percent of the pane height (at least 4.5em), scrolling inside itself with a visible thin scrollbar. The picture refits in the height that remains, so pressing the button always shows the note (W9).

What the reader gets in One view with the slide at its automatic share (median diagram 408 by 159pt, and the tallest, 319 by 290pt):

| Window | Stage | Median diagram | Tallest diagram | Today, same state |
|---|---|---|---|---|
| 1280 by 765 | 344 by 229 | 344 by 134 (0.84) | 239 by 217 (0.75), whole | 99px of the picture visible in a 191px shelf |
| 1440 by 865 | 393 by 292 | 393 by 153 (0.96) | 308 by 280 (0.97), whole | 254px shelf, contents at 128 |
| 1680 by 965 | 546 by 292 | 546 by 213 (1.34) | 308 by 280 (0.97), whole | 256px shelf |
| 1920 by 995 | 674 by 305 | 674 by 263 (1.65) | 322 by 293 (1.01), whole | about 290px shelf |

To see more of a tall diagram the reader drags the row divider up or folds the slide to its bar; to see more of a wide one, drags the column divider left.

### d.4 Several pins

**One view (default).** The selected pin fills the board; the others are tabs. Pinning a new diagram appends its tab and selects it, which is the only thing that changes; the previous pin is one click or ⌥⇧[ away. No pin is ever folded.

**All view.** Every pin is a pane, in tab order, with a compact one line head (lecture chip, figure label, caption on one line with ellipsis, the tools as 28px icon buttons with titles). Heights are allocated so nothing is clipped (`allocStack` in `lib/pinFit.ts`):

1. each pane wants its picture at full pane width (capped at 2px per pt) plus 12px padding and the 32px head;
2. if the wants fit the board, every pane gets what it wants and the rest stays empty;
3. otherwise the pictures shrink in proportion, each no further than `max(72px, 0.6 * natural height)`;
4. only if even the minimums do not fit does the board scroll, with a visible thin scrollbar.

The selected pane has a 2px `--accent` rule on its left; keyboard actions go to it. A view is saved with the pins.

Examples at 1440 by 865 with Slides off (board 769 above the strip): a median diagram's pane wants about 197px at full width; four want 789, so each picture shrinks by about 3 percent and all four stay visible. With Slides on (board 356) two medians draw at 0.84px per pt instead of 0.96; the reader who wants both large folds the slide to its bar.

**Limit**: 8 pins. A ninth: toast "8 diagrams are pinned. Unpin one first."

**Order**: pinning order. No drag to reorder (unpin and pin again moves a figure to the end).

### d.5 Pin, unpin, undo

Pin routes are unchanged: the Pin button in a figure's caption bar and in the peek, ⌥D for the diagram on the reading line (or the one open in the peek). Copy changes only where it said "left rail":

| Place | Text |
|---|---|
| Pin button title | "Keep this diagram in the side panel (⌥D)" / "Unpin this diagram (⌥D)" |
| Pin button `aria-label` | "Pin Figure 41 to the side panel" |
| First pin, once | "Pinned diagrams stay in the panel on the right. ⌥D pins or unpins the diagram you are reading." |
| Keyboard pin and unpin | "Figure 41 pinned" / "Figure 41 unpinned" |

Unpin routes: the pane's Unpin button, the figure's Pin button, ⌥D, Unpin all, ⌥⇧D.

**Undo.** After an unpin that leaves at least one pin, the strip shows an Undo chip on its left for 10 seconds or until the next pin action: "Undo", `--accent` text on `--accent-soft`, 28px high. It puts the removed pin back at its old place and selects it. When the board becomes empty (the last pin, or Unpin all) the strip goes with it, so the toast carries the way back and stays 6 seconds: "Figure 41 unpinned. ⌥⇧D brings it back." (or "3 diagrams unpinned. ⌥⇧D brings them back."). ⌥⇧D with an empty board restores the last removed set, one pin or many, in its old order and selection; with pins on the board it unpins all, as today. Any new pin discards the kept set.

Selection after an unpin: the tab that takes its place, else the one before it. Focus after an unpin from the pane: that pane's Unpin button, else the Undo chip.

### d.6 State and persistence

Same key, `<prefix>:pins`, new version:

```json
{ "v": 2, "pins": [ { "k": "fig:p4-gantt-rr-q20", "note": false, "fill": false } ], "active": "fig:p4-gantt-rr-q20", "view": "one" }
```

- `pins` in pinning order, oldest first. `active` is the selected pin, `view` is `one` or `all`.
- A `v: 1` value is migrated on read: the list is reversed (it was newest first), `zoom` becomes `fill`, `open` is dropped, `active` is the newest pin, `view` is `one`. Written back as `v: 2` on the next change.
- Validation as today: unknown ids, malformed entries, duplicates and entries past the eighth are dropped silently; an unknown `active` falls back to the last pin.
- After a reload the same pin is selected, and in All view its pane is scrolled into view (S6).
- The `storage` listener stays, so a second tab of the same file follows.
- `settings.pinsHint` is reused for the first pin toast.

### d.7 Keyboard

| Keys | Action |
|---|---|
| ⌥D (single key `d` as today) | Pin or unpin the diagram on the reading line, or the one open large |
| ⌥⇧D | Unpin all; with an empty board, bring the last unpinned set back |
| ⌥⇧[ ⌥⇧] | Select the previous or next pinned diagram (mirrors ⌥[ ⌥] for slides) |
| ⌥⇧A | Show one or all pinned diagrams |
| ⌥⇧O | Open the selected pinned diagram large (mirrors ⌥O for the slide) |
| Tab into the strip, then ← → | Move between tabs (One view) |
| Enter or Space on a picture | Open it large |

The three new chords are handled by the pin board's own `keydown` listener (mounted while pins exist, by `e.code`, skipped while typing or while a dialog is open), so `lib/shortcuts.ts` needs no import from the pins code. None of them is a dead key on a Mac layout.

### d.8 Accessibility and motion

- Board: `<section class="pin-board" aria-label="Pinned diagrams">`. Tab order follows the DOM: panes (head tools, picture, explanation links), then the strip.
- Every control's accessible name contains the figure number: "Explanation for Figure 22", "Open Figure 22 large", "Go to Figure 22 in the notes", "Fill the height with Figure 22", "Unpin Figure 22". Explanation body: `role="note"`, `aria-label="Reading the diagram, Figure 22"`.
- A new pane fades in over 160ms (opacity and 4px rise, the existing `pin-in`). Switching tabs, the view switch, Explanation and Fill height are instant. Reduced motion: no animation. `pin-in` stays registered for `?motion=debug`.
- Print: the board and Pin buttons stay hidden.

### d.9 Not in scope, on purpose

No pins in the separate slides window. No pinning of widgets. Pinning a question's statement or a table (keeping the data of a numerical in view while reading its long solution) is the natural next step and the key format already allows it (`q:<key>`, `tbl:<id>`), but it is not part of this change.


## (h) Decisions for the user (defaults chosen; none blocks the build)

1. **Contents folding below 1512px while the panel is open.** Default: yes (the notes keep 834 to 980px). Alternative: three columns from 1296px, with cards as narrow as 612px.
2. **"Via scroll".** Default: drag, plus ⌥ scroll over the panel. Alternative: also resize with a plain wheel while the pointer rests on a divider (riskier: a page scroll that passes over the divider would resize).
3. **Automatic panel width at 1680 and 1920.** Default: larger than today (592 and 720). Alternative: today's 512 and 560 with wider outer margins.
4. **Pin tabs at the bottom of the panel.** Default: bottom, sharing the row with Back to top. Alternative: tabs directly under the row divider, and an empty 44px foot.
5. **Default pin view.** Default: One. Alternative: All.
6. **Pinning question statements and tables** (d.9): not built now; say so if wanted next.
