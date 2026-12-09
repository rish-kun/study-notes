# Graph browser QA

2026-12-09. GPT-6.2 Sol drove the Helium extension in a separate profile from the Ask AI QA session. Tests used localhost copies. The QA tabs were closed, viewport overrides were reset and ports 8771 through 8774 were stopped.

**Verdict: 2 failures, 27 passes, 5 not checked.** The two failures are in the layout. Graph values, interaction and keyboard navigation passed the checks below.

## Failures

1. **177, log axis labels overlap at 1440, 1280 and 390 px.** Open the graph fixture, set the viewport width and choose **Log Scales** in Contents (`#gx-log-sec`, Figure 6). Look along the x axis. At 1280 px, the bounding boxes of the last two labels overlap by 61.6 px. At 390 px, only four x ticks remain, but the last labels still print over one another. The SVG and plot width agree after the graph comes into view. **Severity: medium.** The reader cannot reliably read the upper x-axis values. [1440 px](shots/wide-log-label-overlap.jpg) | [1280 px](shots/log-1280-label-overlap.jpg) | [390 px](shots/mobile-log-label-overlap.jpg)
2. **178, the authored stacked plot is 32 px wider than the 720 px cap.** At 1440 px, choose **Area** in Contents (`#gx-area-sec`, Figure 9, `layout=stack`). Measure `.gr-plot.clientWidth` and its SVG's width. Both are 752 px on the 980 px figure card. The plot is centred and the note is below it. **Severity: low.** [Stacked layout](shots/stacked-layout.jpg)

## Builds

| Page | Port and served file | SHA-256 |
| --- | --- | --- |
| Graph fixture | 8771, `/tmp/graphs-fixture-qa/Graphs_Fixture.html` | `80e2418a2fb578853947fc7806016ee28e4f5842129d22514372e56dc8a9eddb` |
| Broken variant | 8772, `/tmp/graphs-broken-qa/index.html#gx-broken-sec` | `c6b6458ca0938823586d14653bac9f8e917459489ffff4f0ac378d0e413063e1` |
| Comparc B, L30 | 8773, `/tmp/comparcbnotes-graphs-qa/CompArch_Notes_L21_L43.html#l30a-block-size-miss-rate` | `f4811392be2c8df9e2c545c9721300410d1648aa4481d9b9324de111284f9070` |
| Comparc A, graph-free, supplemental dry run for 175 | 8774, `/tmp/comparcanotes-graphs-dormant-qa/CompArch_Notes_L1_L20.html` | `ab0351085f8de60265a53d369bce7e281d2045707bed6a3a861aa6fc9ca2482b` |

The first three hashes match the supplied implementation record. The graph-free build in that record had been removed from its temporary directory, so I ran a new dry run for the graph-free UI checks. Its file was 20,960,806 bytes. The 2 KiB delta below comes from the implementation record's paired builds of the same content, which used different candidate bytes from this supplemental build.

## Acceptance checks

| Check | Result | Observation |
| --- | --- | --- |
| 175 | PASS | On the supplemental graph-free build, zero `.gr` elements, no Graph colours group in Aa and no Graphs table in Help. Publish's renderer assertion passed. IMPL's paired build grew by 2,020 bytes, within 2,048. |
| 176 | PASS | `gx-curve` has `.fig-group[data-kind="graph"]`, Figure 1 in the card and link, Reading the graph, Pin and Open large. The next graph is Figure 2, the TikZ diagram is Figure 3 and the following graph is Figure 4. |
| 177 | FAIL | Log-axis labels collide at all three widths. On `gx-curve`, settled SVG and plot widths were 580, 496 and 309 px at 1440, 1280 and 390 px. Tick font was 12 px. At 390 px it had four ticks per axis and `gx-family` hid end labels. Document widths were 1425, 1265 and 375 px. |
| 178 | FAIL | `gx-curve` split was 62.4% graph at 1440 px. At 700 px its note was below a centred 596 px plot with a 0 px centre offset. The centred `gx-area` stack was 752 px at 1440 px. |
| 179 | PASS | One curve, five ramp lines and five end labels, five hues with circle, square, diamond and triangle markers, 24 px grouped bars with rounded tops and 2 px gaps, nine stacked segments with 2 px gaps, a faint area fill, a staircase, twelve scatter markers and a line, and a gap path with two subpaths. Bound and Alpha share a circle, with a dash and colour distinguishing Bound. Stack totals were 3.376, 2.376 and 4.752. |
| 180 | PASS | Curve showed a dashed limit at 5.00 and a ringed P = 16 at 4.00. Area showed `peak hours` and `night`. At `a=4` the Two Sliders figure showed `end value 12.6, off this scale` at the top with the reference line outside the frame. |
| 181 | PASS | Pointer at P = 16 put the hairline and ring on the curve and read `Improvement factor P 16. Speedup 4.00`. Pointer exit cleared them and restored the hint. Figure height was 740.94 px in all three states. |
| 182 | PASS | Data positions are 4, 16, 64 and 256 bytes. At 49% and 55% across the screen interval from 16 to 64, the readout snapped to 16 and 64 respectively. All five series read in legend order. |
| 183 | PASS | Espresso shaded its column and read 4096 entries 11%, Unlimited 5%. Stack read each constituent and the total for all three machines. |
| 184 | PASS | Physical focus had a solid outline. Home, Right, Shift+Right and End produced 1, 2, 12 and 64 with exact active readout and `aria-valuetext` equality. Down and Up moved the page 40 px each while the cursor held at 2. Escape cleared it. |
| 185 | NOT CHECKED | The extension exposed no touch emulation or touch input. |
| 186 | PASS | At x = 2, the gap read `Output no value` and the row header 2 had a `no value` cell. |
| 187 | PASS | Five Left presses on `f` changed 0.80 to 0.55, the path, limit 5.00 to 2.22 and the P = 16 annotation to 2.06. The y ticks stayed 1 through 6. Pointer drags redrew the curve too. [Readouts](shots/slider-readouts.jpg) |
| 188 | PASS | Reset restored `f=0.8`, removed itself and focused the range input. The small-part preset set `f=0.1` in one press. |
| 189 | PASS | Clicked the link with `data-xref="fig:gx-two?a=2&b=0.5"` in **Two Sliders**. The visible card stayed at scrollY 14141.5, changed to `a=2&b=0.5` and showed the slider highlight. From Plain Pages, activating the offscreen link brought the figure to 74 px from the viewport top and applied the same values and highlight. [Link and graph](shots/slider-value-link.jpg) |
| 190 | PASS | Reload restored `f=0.8` and all five series after hiding four. A saved pin could still be selected with the default slider value. Direct storage inspection was unavailable. |
| 191 | PASS | `f=0.70` was shared into the pin, then changing the pin to 0.75 updated inline and large. Home and End in large also updated both large and inline. |
| 192 | PASS | Data's buttons began pressed. Hiding 1 KB removed the path and kept focus and all other stroke colours. Pressing the last visible series kept it visible. Curve has no legend. Data's five separate hues deliberately use legend labels only under SPEC 4.3, so I verified the associated end-label removal on Family by hiding `f = 0.5`. |
| 193 | PASS | The table exposes a caption with axis and slider context, one column per series and row headers. The button toggles `aria-expanded`. P = 16 changed 3.37 to 2.91 as `f` moved from 0.75 to 0.70 while the table was open. The table closed on the next press. [Data table](shots/data-table.jpg) |
| 194 | PASS | The picker follows Slide colours and precedes Diagram style. Eight radios, two rows of four, each with a plot. Match was selected on the fresh origin with the theme named in the value. The Match swatch contains Aa. Right, Down, End and Home selected Light, Dusk, Contrast and Match in order. Escape closed Aa and returned focus. |
| 195 | PASS | Match walked all seven specified surfaces. `data-look` followed the theme ID, `data-kind` switched light/dark correctly, and the first line switched from `#00538f` to `#129fe7`. System resolved to Dark on this machine. |
| 196 | PASS | All seven overrides in Light and again in Night updated every inline graph, the pin and large view. Caption and note ink stayed with the page theme. |
| 197 | PASS | Measured ticks exceeded 5.5:1 and all five `gx-hues` strokes exceeded 3:1 in every look. Ratios below. |
| 198 | NOT CHECKED | Dusk stayed selected on reload, was present in the first observable render and applied to the L2 graphs in the fixture's shared document. The extension could not inspect storage or test an invalid stored value. Separate course parts and frame-by-frame reload were unverified. |
| 199 | PASS | Reviewed Hues and Family in all seven looks. Five hues and five ordered ramp steps were distinguishable once the lines separated. See the student notes for the closest pairs. |
| 200 | PASS | Figure 1 and TikZ Figure 3 had separate tabs. Figure 1 drew at 383 px, showed sliders and Explanation, took a cursor at P = 16 and had no Fill height control. The TikZ pane retained Fill height. Pin tabs survived reload. Unpin removed Figure 1 and Undo restored it. Exact local storage key contents were unverified. [Pin](shots/pinned-graph.jpg) |
| 201 | PASS | Far Pin and Cross Part showed Figure 1 tagged For this passage. Own Pin showed Figure 15. On the own-figure test with no other pane, 20 px stops had no pin at 0.602 inline visibility and a pin at 0.579. Returning upward kept the pin at 0.843 and dismissed it at 0.866. Cross Part's Hide removed its pane. Keep on Figure 15 made it a reader pin with Unpin available. [Section pin](shots/section-pin.jpg) |
| 202 | PASS | At 1440 px the inline SVG was 580 px and large was 907 px (1.56x), with the note on the right. Slider and cursor were live. The dialog exposed no zoom or Diagram style control. Next opened Figure 2. Right on the focused plot moved the cursor. First Escape cleared it, second Escape closed and restored Open large focus, with scrollY unchanged at 1098. [Large view](shots/large-view.jpg) |
| 203 | NOT CHECKED | Focusing the Figure 1 link showed the static card in the current look with caption and no controls inside the thumbnail. Physical hover on that link was unverified. Search for `Miss rate` produced Figure 4 under Figures and selecting it put the card 75 px from the viewport top. [Link card](shots/figure-hover-card.jpg) |
| 204 | PASS | With `ask=debug`, selecting graph-note text exposed Ask and the prompt path ended in Figure 1. Drags starting on a cleared plot, legend and slider left selection empty and Ask hidden. Selecting two data rows produced `\| 2 \| 1.43 \|` and `\| 4 \| 1.82 \|` as table rows. [Note](shots/ask-graph-note.jpg) and [Table selection](shots/ask-data-table.jpg) |
| 205 | NOT CHECKED | Draw timings passed: median 0.1 ms on 26 graphs and 0.9 ms total on the twelve L2 graphs. Over 3.175 seconds of end-to-end slider drags, pointer sweeps and regular navigation the app console had no errors or warnings. The evaluator did not expose `PerformanceObserver` or `performance`, so the 50 ms threshold and the comparison walk against a graph-free fixture were unverified. |
| 206 | PASS | Read every requested value from the fixture graph tables or cursors and all 20 L30 values from both the graph and notes. Every fixture slider changed its full SVG path at the two endpoints. Values below. |
| 207 | NOT CHECKED | The extension exposed no print-preview inspection, print media override or reduced-motion override. Loaded CSS specifies white paper, dark ink, distinct per-index line patterns, hidden graph controls, a printed parameter line and a static 2 px link-highlight outline in reduced motion. The open table is outside the hidden controls. Print layout and pagination were unverified. |
| 208 | PASS | Accessibility showed `Read values on Figure 1` as a slider, with a Line graph description, named range inputs, named series buttons and Graph colours. The broken card gave `This graph could not be drawn (gx-broken)`, Aa still worked and exactly one warning named `gx-broken`. [Broken graph](shots/broken-graph.jpg) |

The regular fixture and L30 tab logs had no app errors or warnings. The fixture HTTP server saw incidental requests for a missing `favicon.ico`. The broken variant's app warning was `[notes] graph gx-broken could not be drawn: Expected ',' or '}' after property value in JSON at position 141 (line 4 column 3)`.

## Pin board and view names

At 1440 by 920 the Figure 1 pin stage was 728 px tall and the graph was 383 by 255 px. At 1280 by 720 the stage was 528 px tall, the plot was 334 by 223 px and the slider ended at y = 470 px. There was no vertical overflow or clipping at either size. The pin leaves unused height under this one-slider graph by keeping the aspect ratio. [1280 by 720 pin](shots/pinned-1280x720.jpg)

Observed live `GraphView` instances were `inline`, `pin`, `peek` for **Open large**, and `doc` for the Shift-click figure-link peek. A keyboard-focused link also produced a static `.gr[data-view=card]` thumbnail. The `card` name in the docs refers to the thumbnail element. [Shift-click peek](shots/figure-link-peek.jpg)

## Contrast and student review

Measured WCAG contrast for tick text and the five `gx-hues` series, in legend order.

| Look | Ticks | Alpha | Beta | Gamma | Delta | Bound |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Light | 6.82 | 7.91 | 8.53 | 5.39 | 3.66 | 4.25 |
| Paper | 5.99 | 7.38 | 7.97 | 5.03 | 3.42 | 3.97 |
| Sepia | 7.13 | 6.66 | 7.19 | 4.54 | 3.08 | 3.58 |
| Dark | 6.43 | 5.62 | 3.29 | 6.39 | 5.81 | 3.18 |
| Dusk | 5.77 | 5.42 | 3.17 | 6.16 | 5.60 | 3.07 |
| Night | 5.58 | 6.27 | 3.67 | 7.12 | 6.48 | 3.54 |
| Contrast | 13.48 | 7.14 | 4.18 | 8.11 | 7.38 | 4.04 |

**Student rating: 8/10.** Moving `f` makes the Amdahl speedup and its ceiling change together, which makes it easy to connect the equation to the shape. Stacked-bar totals work as quick checks against the components. The slider's adjacent number and reset make it easy to explore and return to the worked example. The readout gives a precise comparison without estimating distances from the axis.

In each look the grid was quiet. The Family curves at `f = 0.5` and `f = 0.7` are closest to each other and harder to follow near their shared start, especially in Dark and Dusk. Their end labels resolve the tracing. The `f = 0.9` line stops at 32 while its label sits near the right edge, leaving a visible gap. In `gx-hues`, Alpha and Delta nearly touch around count 6 in every look, and the markers help identify them. In Log Scales the colliding labels make the large values unusable by eye. [Paper hues](shots/paper-gx-hues.jpg) | [Dusk family](shots/dusk-gx-family.jpg) | [Night hues](shots/night-gx-hues.jpg) | [Contrast family](shots/contrast-gx-family.jpg)

**Comparc B, L30, Figure 44.** The blue ramp is readable in the tested Dark look. At the bottom, the 64 KB and 256 KB traces are close and need their triangle and circle markers or end labels. The cursor shows the small-cache trough at 64 bytes and the nearly flat large-cache line. The text asks where 8 KB is lowest. The graph reads 64 bytes at 7.5%, the same as the notes table. Every cell matched. [L30 graph at 64 bytes](shots/l30-chart.jpg) | [L30 data table](shots/l30-data-table.jpg)

| Block size (bytes) | 1 KB | 8 KB | 16 KB | 64 KB | 256 KB |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | 37.5% | 16.0% | 11.5% | 5.5% | 2.5% |
| 16 | 22.0% | 10.0% | 6.0% | 3.0% | 1.0% |
| 64 | 18.5% | 7.5% | 5.0% | 2.0% | 1.0% |
| 256 | 27.0% | 8.0% | 6.0% | 2.0% | 1.0% |

## Fixture values

| Figure | Value verified |
| --- | --- |
| `gx-curve` | P = 16: 4.00. Authored limit 5.00. At `f=0.95`, limit 20.00. |
| `gx-family` | P = 16, `f=0.8`: 4. |
| `gx-data` | 8 KB minimum at 64 bytes: 7.5%. |
| `gx-hues` | Beta at 4: 4.4. |
| `gx-log` | 65 536 bytes: 1 ns. |
| `gx-bars` | Espresso, 4096 entries: 11%. |
| `gx-stack` | As given: 2.000 + 0.800 + 0.576 = 3.376. CPI 1: 2.376. Doubled clock: 4.752, of which 2.752 are stalls. |
| `gx-area` | Demand at hour 12: 80%. |
| `gx-step` | Four frames: 3. |
| `gx-points` | Size 12: Measured 27.9 ms, Model 25 ms. |
| `gx-two` | `a=2&b=0.5`, x = 10: 6.32. |
| `gx-break` | x = 3: 1. x = 2: no value. |
| `gx-own` | 128 KB: 2.1 ns. |
| `gy-g1` through `gy-g12` | At input 5 in order: 2.5, 6.71, 1.67, 7.17, 2.72, 1.25, 7.5, 0, 5, 3, 7.14, 1.89. |
| `gy-last` | At input 5: 25, the stated peak. |

## Graph screenshots

| Fixture figure | Light | Dark | Sepia |
| --- | --- | --- | --- |
| Function | [Light](shots/light-gx-curve.jpg) | [Dark](shots/dark-gx-curve.jpg) | [Sepia](shots/sepia-gx-curve.jpg) |
| Ramp | [Light](shots/light-gx-family.jpg) | [Dark](shots/dark-gx-family.jpg) | [Sepia](shots/sepia-gx-family.jpg) |
| Numeric data | [Light](shots/light-gx-data.jpg) | [Dark](shots/dark-gx-data.jpg) | [Sepia](shots/sepia-gx-data.jpg) |
| Five hues | [Light](shots/light-gx-hues.jpg) | [Dark](shots/dark-gx-hues.jpg) | [Sepia](shots/sepia-gx-hues.jpg) |
| Logarithmic scatter | [Light](shots/light-gx-log.jpg) | [Dark](shots/dark-gx-log.jpg) | [Sepia](shots/sepia-gx-log.jpg) |
| Grouped bars | [Light](shots/light-gx-bars.jpg) | [Dark](shots/dark-gx-bars.jpg) | [Sepia](shots/sepia-gx-bars.jpg) |
| Stacked bars | [Light](shots/light-gx-stack.jpg) | [Dark](shots/dark-gx-stack.jpg) | [Sepia](shots/sepia-gx-stack.jpg) |
| Area | [Light](shots/light-gx-area.jpg) | [Dark](shots/dark-gx-area.jpg) | [Sepia](shots/sepia-gx-area.jpg) |
| Step | [Light](shots/light-gx-step.jpg) | [Dark](shots/dark-gx-step.jpg) | [Sepia](shots/sepia-gx-step.jpg) |
| Scatter and line | [Light](shots/light-gx-points.jpg) | [Dark](shots/dark-gx-points.jpg) | [Sepia](shots/sepia-gx-points.jpg) |
| Two sliders | [Light](shots/light-gx-two.jpg) | [Dark](shots/dark-gx-two.jpg) | [Sepia](shots/sepia-gx-two.jpg) |
| Function gap | [Light](shots/light-gx-break.jpg) | [Dark](shots/dark-gx-break.jpg) | [Sepia](shots/sepia-gx-break.jpg) |
| Pin source | [Light](shots/light-gx-own.jpg) | [Dark](shots/dark-gx-own.jpg) | [Sepia](shots/sepia-gx-own.jpg) |
