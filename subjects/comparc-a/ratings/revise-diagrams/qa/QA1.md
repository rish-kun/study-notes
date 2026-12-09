# Revise diagrams QA 1

December 9, 2026. Helium extension via `cua`, GPT-6.2 Sol. Tested the loopback builds named in [IMPL.md](../IMPL.md) against UI Acceptance checks 209(a-j), 72 and 156.

## Failures

1. **209(i), Part 2, figure explanation omits its caption.** Open `/comparc-b/?ask=debug`, go to Revise, keep Diagrams on, and open **Reading the diagram** under Figure 1 in **Data Hazards in the Pipeline**. Select `Each row is one instruc` at the start of the explanation and click **Ask ChatGPT**. `data-ask-prompt` gives the topic ending in `Finding the Dependences` and surrounding text beginning `Each row is one instruction`, but omits `The text explains a figure captioned:` and the caption beginning `Slide 4 on a multiple clock cycle diagram`. Repeat after **Show in notes**. The Notes prompt is identical. Selecting caption words produced the same correct topic in both views.
2. **156, Part 1, selecting the entire question repeats it as context.** Open `/comparc-a/?ask=debug#l1-q-moore-doubling` in Notes. Select from `Suppose a microprocessor built in 1995` through the last words of (b), `even though transistor counts kept rising?`, and click **Ask ChatGPT**. `data-ask-prompt` includes a `Question:` block before `Text:` even though `Text:` holds the entire question body. This also reproduces starting the selection at the title `Estimating transistor growth under Moore's Law`. The selected text includes the `Figure 2` link. The duplicate question block omits that reference. Part 2 and the fixture suppressed the extra block for their whole-question samples.

## Check 209

| Check | Part 1 | Part 2 | Graph fixture | Evidence |
| --- | --- | --- | --- | --- |
| (a) Chips and filters | PASS | PASS | PASS | Five chips in order. Diagrams started pressed and recovered after deliberately turning it off and reloading. All counts 115, 93, 28. With Diagrams off there were zero figure items and the All totals went 168 to 53, 138 to 45, and 29 to 1. Every lecture button dropped by its figures. Selected L1 showed 10 figures and selected L21 showed 19. Fixture lecture totals went 16 to 1 and 13 to 0. Explicit storage clearing was NOT CHECKED. |
| (b) Order and Show in notes | PASS | PASS | PASS | All rendered items followed their Notes target order with answer hiding off. All figures had source rows. Compared numbers and captions on Figures 1 to 3 on each page. Consecutive items in the same section sometimes show only the Show in notes link in that row. The first links focused the matching Notes figure groups at `#b9`, `#b16`, and `#b3`. |
| (c) Figure appearance | PASS | PASS | PASS | Revise is stacked. Matching Notes and Revise raster tones in Light, Night with Diagram style Dark (`dark`), and Night with Paper (untinted). Paper and Sepia used `mix-blend-mode: multiply` in both views. Part 2's graph took `paper`; the fixture took `contrast` in Night. Visually sampled Light, Paper, Dark and Night. |
| (d) Reading toggle | PASS | PASS | PASS | All 115, 93 and 28 cards had a toggle. First card on each page started `aria-expanded=false` with no explanation text, opened, stayed open through Formulas off/on, then closed and removed the explanation. Opening five Part 1 notes by keyboard left all five expanded. Keyboard focus showed a solid 2 px outline. |
| (e) Pins and large view | PASS | PASS | PASS | Clicked Pin and used Option+D on the first figure at the reading line. Both produced the matching pin board pane. Open large contained the explanation and Escape restored focus to Open large. No section pane appeared during these Revise interactions. |
| (f) IDs | PASS | PASS | PASS | Zero `.revise [id^="fig-"]` and no duplicate page IDs. Rechecked after all 26 fixture graphs had drawn. |
| (g) Graphs | N/A | PASS | PASS | Part 2 Figure 44, `l30a-block-size-chart`: 0 drawn and 1 waiting at the top, then 1 drawn with `data-view="revise"` after reaching it. Keyboard cursor reported 4 and 16 bytes, the 1 KB legend switched off, Data table displayed five rows, and the plot was 720 px. This graph has no parameter slider. Fixture went from 13 drawn and 13 waiting to 26 drawn and 0 waiting after reaching the final graph. Verified keyboard cursor and legend on Figure 2 and table on Figure 1. Figure 1's slider changed `f=0.8` to `f=0.85`, and Notes showed `0.85`. |
| (h) Recall and Check | PASS | PASS | PASS | With Hide recap answers on, there were zero figures before Check, and all 115, 93 and 28 followed Check. The phase links and sampled recap answer controls worked. Marked echoes on Parts 1 and 2 were blurred and `aria-hidden`; the fixture has no marked echoes. See check 72 limits below. |
| (i) Ask AI | PASS | FAIL | PASS | Matching topics from selected caption words in both views. The Part 1 Moore's Law note and the fixture Curve note included their captions in Notes and Revise. The Part 2 Figure 1 note omitted its caption in both views. See reproduction above. |
| (j) Cost | NOT CHECKED for timing; PASS for scroll and image load sample | N/A | N/A | Waited 10 seconds after reload, switched to Revise, browser-scrolled from 0 to the bottom at about 84,529 px, and opened five explanations. All 115 raster images declared `loading="lazy"`; three Revise images were loaded at the top and 39 after the end-to-end scroll. The extension evaluator exposed neither `PerformanceObserver` nor `performance`, so the 50 ms threshold, Long Animation Frame attribution and continuous frame pacing are unverified. |

## Regression checks

| Check | Part 1 | Part 2 | Graph fixture | Evidence |
| --- | --- | --- | --- | --- |
| 72 | PASS | PASS | PASS | Part 1's first recap went Show answers (7 hidden), Show the rest (6 hidden), Hide answers (0 hidden), Show answers (7 hidden). Part 2 went 4, 3, 0, 4. The fixture's single blank went Show answers, Hide answers, Show answers. Confirmed Recall/Check order and navigation. Blank-free recap and disabled-switch cases were NOT CHECKED because each candidate has cloze content and no rendered blank-free recap was found. |
| 156 | FAIL | PASS | PASS | The sampled worked-solution and partial-question prompts matched between Notes and Practice on each page. Worked-solution context included the titled question and only the selected solution paragraph. The partial-question prompts had the question block without a Surrounding text line. The Part 1 whole-question selection kept a redundant Question block. All three Revise samples exported hidden words as `____`, with the recap's section and card title and without Summary of the topic or Paragraph before the text. The connected profile had the Study notes helper active, so the helper-free comparison of the slide attachment wording against `--qa-facts` was NOT CHECKED. All asks used `ask=debug`. |

## Student review and width

**8/10 desktop, 7/10 phone.** Captions and collapsed explanations make the diagrams easy to scan within a lecture. All in Part 1 is still a long page with 115 diagrams, so the lecture chips are useful. The sampled axes and figure labels were readable in Light, Paper, Dark and Night. Paper graphs remained readable in Night, and Contrast worked on the fixture. At 390 CSS px, some wide diagrams needed a sideways pan inside the card to read their far edge. Open large was useful for dense pipeline diagrams. The explainer stayed open during filtering. No unexpected visual jump was apparent in the sampled settled scroll positions. Continuous smoothness and the 50 ms threshold were unmeasured.

| Viewport | Part 1 | Part 2 | Graph fixture |
| --- | --- | --- | --- |
| 1280 CSS px | No page-wide horizontal overflow | No page-wide horizontal overflow | No page-wide horizontal overflow |
| 390 CSS px | Chip shows 115; 343 px figure, 341 px by 44 px toggle | Chip shows 93; 343 px figure, 341 px by 44 px toggle | Chip shows 28; 343 px figure, 341 px by 44 px toggle |
| 360 CSS px | Toggle fits, no page-wide horizontal overflow | Toggle fits, no page-wide horizontal overflow | Toggle fits, no page-wide horizontal overflow |

At 390 CSS px the browser reported `innerWidth=390` and `clientWidth=scrollWidth=375` with the vertical scrollbar. Wide images had wider content than their own 341 px inner scroll area. At 360 CSS px the corresponding page widths were both 345 px.

Helium reported zero console errors and zero warnings on all three test pages and the responsive tab. The HTTP server logs separately showed 404 responses for `/favicon.ico`. Both servers were restarted after the initial connection failures, and the candidate SHA-256 values matched IMPL.md. The QA tabs were closed and the restarted servers were stopped.

## Screenshots

- Desktop themes and controls: [Light](shots/part-1-light.jpg), [Paper](shots/part-1-paper.jpg), [Dark](shots/part-1-dark.jpg), [Night](shots/part-2-night.jpg), [1280 px chips](shots/part-1-desktop-chips.jpg), [open note](shots/part-1-reading-note.jpg), [keyboard focus](shots/part-1-focus-ring.jpg), [pin board](shots/part-1-pinned.jpg), [Open large](shots/part-2-open-large.jpg).
- Graphs: [Part 2 Paper graph with table in Night](shots/part-2-graph-paper.jpg), [fixture Contrast graph](shots/fixture-contrast-graph.jpg).
- 390 CSS px: [Part 1 chips](shots/part-1-phone-chips.jpg), [Part 1 figure](shots/part-1-phone-figure.jpg), [Part 2 chips](shots/part-2-phone-chips.jpg), [Part 2 figure](shots/part-2-phone-figure.jpg).
