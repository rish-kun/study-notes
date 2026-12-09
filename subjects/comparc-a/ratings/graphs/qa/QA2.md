# Graph browser QA recheck

2026-12-09. GPT-6.2 Sol drove Helium through the browser extension. Both QA1 fixes pass. The layout spot check found one additional issue at 390 px.

## Failure

**181, narrow readout changes Figure 1 height by 13.80 px.** In the fixture at 390 × 920, open Curve (`#gx-curve-sec`). Leave the pointer outside the plot. With the default affected fraction of 0.80, move the pointer into the plot above the 16 tick, then move it outside again. In both Light and Dark, the idle hint wraps to two lines (34.80 px) and the active readout fits on one line (21.00 px). The card changes from 936.06 to 922.27 and back to 936.06 px. The readout itself is correct: `Improvement factor P 16. Speedup 4.00`. The 1440 px acceptance case passes, with a stable 740.94 px card in both themes. The 390 px case extends the check beyond its default viewport. The previous build was not compared at 390 px for this behavior. [Idle hint](shots/qa2-dark-mobile-readout-hint.jpg) | [Active readout](shots/qa2-dark-mobile-readout-value.jpg)

## Verified builds

| Page | Port | Served file | SHA-256 |
| --- | ---: | --- | --- |
| Graph fixture | 8771 | `/tmp/graphs-fixture-qa/Graphs_Fixture.html` | `98c67596c636e528f9fb4175ee767d323f3ce9ecda1956a1bf8caa0c6e86a334` |
| Comparc B, L30 | 8772 | `/tmp/comparcbnotes-graphs-qa/CompArch_Notes_L21_L43.html` | `ca342f100c7fa433ff8db61878fa8ed3153d73c86a454766d9f04c4d40a8230b` |

Both hashes matched before serving. I used 920 px height for the width sweep to match QA1, and 720 px height for the smaller pin board measurement. The test tabs were closed, the viewport override reset and both servers stopped.

## 177 · Drawn to the box

Measured rendered SVG text bounds on every one of the 26 fixture graphs and the L30 chart (`#l30a-block-size-miss-rate`) at each width, with 81 graph and viewport combinations. I brought offscreen graphs into view to settle their redraw before measuring. No label bounds overlapped or extended outside the SVG or paper. SVG widths matched plot client widths within 1 px, ticks computed to 12 px, and document widths were 1425, 1265 and 375 px respectively with no horizontal scroll. At 390 px each axis had at most five ticks and the series end labels were hidden. At 1440 px the fixture's all-graph label sweep also passed in Dark.

| Requested width | Figure 6 plot | Figure 6 x ticks | Figure 6 y ticks | L30 plot |
| ---: | ---: | --- | --- | ---: |
| 1440 px | 580 px | 10², 10⁴, 10⁶, 10⁸, 10¹⁰, 10¹², 10¹⁴ | 10⁻¹, 10¹, 10³, 10⁵, 10⁷ | 580 px |
| 1280 px | 496 px | 10², 10⁴, 10⁶, 10⁸, 10¹⁰, 10¹², 10¹⁴ | 10⁻¹, 10¹, 10³, 10⁵, 10⁷ | 496 px |
| 390 px | 309 px | 10², 10⁶, 10¹⁰, 10¹⁴ | 10⁻¹, 10¹, 10³, 10⁵, 10⁷ | 309 px |

In Figure 6 the powers rendered with superscript glyphs and both endpoint labels survived on both axes at all three widths. [1440 px](shots/qa2-log-1440.jpg) | [1280 px](shots/qa2-log-1280.jpg) | [390 px](shots/qa2-log-390.jpg) | [Dark at 1440 px](shots/qa2-dark-log-1440.jpg) | [L30 at 390 px](shots/qa2-l30-390.jpg)

## 178 · Layout

| Layout and reproduction | Result |
| --- | --- |
| Stacked, open Area (`#gx-area-sec`, Figure 9) at 1440 px | 720 px plot centred in 978 px paper, 0 px offset, note below. [Stacked](shots/qa2-area-1440.jpg) |
| Split, open Curve at 1440 px | 580 px plot. The graph column is 612 of 980 px, or 62.4%, with the note on the right. [Split](shots/qa2-split-1440.jpg) |
| Wrapped split, open Curve and set width to 700 or 1185 px | Centred 596 and 716 px plots respectively, 0 px offset, note below. At 1186 px the note moved alongside. The computed body cap was 720 px throughout. [700 px](shots/qa2-wrapped-700.jpg) | [1185 px](shots/qa2-wrapped-1185.jpg) |
| Link peek, Shift-click the Figure 9 link in the Area paragraph at 1440 px | `data-view=doc`, centred 720 px plot in 765 px paper, 0 px offset, note below. [Link peek](shots/qa2-area-link-peek.jpg) |
| Pin Curve and open it large at 1440 px | Pin 383 × 255 px and large 907 px wide, matching QA1. Large is 1.56 times inline width and exceeds the inline cap. Both views computed `max-width: none` on the graph body. [Pin](shots/qa2-light-pin.jpg) | [Large](shots/qa2-light-large.jpg) |
| Curve pin at 1280 × 720 | Plot 334 × 223 px, matching QA1. Stage scroll and client height both 528 px, slider ended at y = 470 px inside the stage. [Smaller pin board](shots/qa2-dark-pin-1280.jpg) |

## Layout regression spot checks

| Check | Result |
| --- | --- |
| 176, 208, names | Figure 1 retained its numbered link, caption, Reading the graph note, Pin, Open large, named plot slider and graph description. Series buttons and the Graph colours group were present. The broken variant was outside this recheck. |
| 181, 184, pointer and keys | At 1440 px in Light and Dark, P = 16 read 4.00 with the default slider value and the hint returned on pointer exit. Home, Right and Escape moved and cleared the cursor, and the active readout matched `aria-valuetext`. The card height was stable at desktop width. [Light pointer](shots/qa2-light-pointer.jpg) | [Dark pointer](shots/qa2-dark-pointer.jpg) |
| 186, gap | In Dark at 390 px, Home followed by two Shift+Right presses on Figure 13 read `Input x 2. Output no value`. Enter on Data table opened it and row 2 showed `no value`. |
| 187 to 189, sliders and link | Slider output and SVG path updated in both themes. Reset restored `f=0.8` and focused the range. In Dark, following the visible link in Two Sliders applied `a=2&b=0.5` with scroll position unchanged at 14126.5 px. |
| 191, 200, 201, pins | The pin inherited the slider value and edits propagated back inline in both themes. The Light pin showed the readout and Explanation, with no Fill height control. Dark Far Pin and Cross Part showed Figure 1 with For this passage and Keep. [Dark pin](shots/qa2-dark-pin.jpg) |
| 192, legend | The Dark Figure 4 button for 1 KB toggled its pressed state to false. |
| 193, table | In Light, Figure 1 row P = 16 changed from 4.00 to 3.37 as the slider moved from 0.80 to 0.75. In Dark it changed from 2.91 to 3.37 as the slider moved from 0.70 to 0.75. The caption and expanded state tracked the table, and the plot stayed 580 px wide. [Light](shots/qa2-light-table-slider.jpg) | [Dark](shots/qa2-dark-table-slider.jpg) |
| 195, 202, themes and large view | Match followed Light and Dark. The large view had the note to the right with an active cursor, and exposed neither zoom nor Diagram style. In Light, Escape cleared the cursor and a second press returned focus to Open large. In Dark, the slider changed the inline copy, Next reached Figure 2, and closing returned focus at the same reading position (1118 px). [Dark large](shots/qa2-dark-large.jpg) |

The recheck sampled layout and interaction. It did not rerun the full acceptance suite. Touch, print, reduced motion, storage internals, the graph-free build and the broken variant were not part of this run.
