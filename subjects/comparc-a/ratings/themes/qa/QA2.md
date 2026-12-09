# Themes and slide colours QA 2

Page A in Helium. The phone layout, six cold Dark switch trials, and L7-19 passed. The settled picker walk still recorded tasks over 50 ms. The exact Dusk browser pixel check also missed by one blue level, although the converted image contains the specified RGB. Print preview was unavailable through the extension.

## Failures

### 143. Tasks over 50 ms in the settled picker walk

Clear the five preference keys. Open L4-10 with Slides on, Theme Light and Slide colours Match theme. Wait 10 s once L4-10 and the picker are ready. Focus Match and step Right through all eight choices twice. Let each picture settle before proceeding, including a new Blob source on dark-to-dark changes. Observe Long Tasks and Long Animation Frames. Sample the canvas only after the measured intervals.

The repeat recorded these Long Tasks. Each Long Task's own attribution said `unknown` in the page window. The overlapping Long Animation Frame supplied the callback details below. Blank source URLs left the timer owner unresolved. Source positions are browser-reported character offsets in the instrumented copy of the built page.

| Cycle | Step | Task | Overlapping animation-frame attribution |
| --- | --- | ---: | --- |
| 1 | Paper to Sepia | 56 ms | `TimerHandler:setTimeout` 56.5 ms, blank URL |
| 1 | Dark to Dusk | 59 ms | `Scheduler.yield.then` 59.9 ms, built page at character 20231190 |
| 1 | Dark to Dusk | 59 ms | `TimerHandler:setTimeout` 59.9 ms, blank URL |
| 1 | Dusk to Night | 56 ms | `TimerHandler:setTimeout` 56.6 ms, blank URL |
| 1 | Night to Contrast | 51 ms | `TimerHandler:setTimeout` 51.2 ms, blank URL |
| 1 | Contrast to Match theme | 57 ms | `TimerHandler:setTimeout` 57.4 ms, blank URL |
| 2 | Match theme to Original | 56 ms | `TimerHandler:setTimeout` 56.8 ms, blank URL |
| 2 | Original to Paper | 55 ms | `TimerHandler:setTimeout` 55.6 ms, blank URL. The frame also listed a 7.3 ms `Promise.resolve` at character 20229433 |
| 2 | Paper to Sepia | 52 ms | `TimerHandler:setTimeout` 52.7 ms, blank URL |
| 2 | Dark to Dusk | 55 ms | `TimerHandler:setTimeout` 55.9 ms, blank URL |
| 2 | Dusk to Night | 61 ms | `TimerHandler:setTimeout` 61.3 ms, blank URL |
| 2 | Night to Contrast | 71 ms | `TimerHandler:setTimeout` 71.3 ms, blank URL |

An earlier settled walk recorded 54 ms during Night to Contrast in cycle 1 and 54 ms during Sepia to Dark in cycle 2. Both overlapped unattributed timers. The settled fixture polled the slide DOM and computed opacity per frame, so the result includes the cost of this observation.

In a separate walk after a full 10 s wait, Helium sent sixteen trusted Right presses about 42 to 180 ms apart, with no per-frame layout or canvas reads in the fixture. Both cycles recorded zero Long Tasks. Two frames of 118 and 103.7 ms overlapped initial dark selections and listed multiple separate `Scheduler.yield.then` callbacks of about 8 to 11 ms with zero reported blocking time. OS held-key autorepeat was unverified. Both the repeat settled walk and the trusted walk finished on Match theme (Original), with pixel `#ffffff` and zero queued or failed jobs. A `ResizeObserver loop completed with undelivered notifications` browser error was captured in the instrumented walks. It did not stop the selection or conversion.

### 128. Exact Dusk canvas pixel

On L4-10, leave Slide colours at Match theme and choose Theme Dusk. Once the front is an opaque converted Blob, draw it to a canvas and sample (20, 400). The browser returned `#26211b` on three reruns, including when drawing the entire 1280 × 720 image before sampling. The same pixel in the Blob's 24-bit BMP bytes was `#26211c`, and the slide box was `rgb(38, 33, 28)`. The Original read `#ffffff`. The mismatch is in the browser's canvas readback of the converted BMP. Dusk was visually settled in 509 to 600 ms in the three completed reruns.

## Passed rechecks

### 139. Phone panel

With Theme Contrast and Match theme, opened Aa using Enter. At both phone sizes, both pickers showed four full columns, the complete Match theme (Contrast) value, and full Notes, Practice and Revise labels. The layouts fit with Slides shown and hidden. Focus was absent from the phone bar and toggled successfully from the panel.

| Viewport | Aa x bounds | Panel x bounds | Panel y bounds | Result |
| --- | --- | --- | --- | --- |
| 390 × 844 | 335 to 367 | 71 to 367 | 56 to 697 | Print visible at default size |
| 360 × 800 | 305 to 337 | 41 to 337 | 56 to 697 | Print visible at default size |
| 360 × 620 | 305 to 337 | 41 to 337 | 56 to 612 | Inside scrolled 85 px and exposed Print. Page stayed at 0 |
| 600 × 900 | 545 to 577 | 281 to 577 | 56 to 697 | Fixed panel under the bar |
| 1280 × 720 | 1217 to 1249 | 953 to 1249 | 49.5 to 602.5 | Anchored panel fits |
| 1024 × 600 | 961 to 993 | 697 to 993 | 49.5 to 577.5 | Inside scrolled 113 px to Print. Page position held |

[390 with Slides on](shots/qa2-390-slides-on.jpg) · [390 with Slides hidden](shots/qa2-390-panel.jpg) · [360 with Slides on](shots/qa2-360-slides-on.jpg) · [360 with Slides hidden](shots/qa2-360-slides-hidden.jpg) · [360 short-height scroll](shots/qa2-360-scrolled.jpg) · [600 panel](shots/qa2-600-panel.jpg) · [1280 panel](shots/qa2-1280-panel.jpg) · [1024 scrolled to Print](shots/qa2-1024-scrolled.jpg)

### 128 and amended 80. Cold Dark switch

L4-10, Slides on, Match theme. For the light start, seeded Light after clearing the five keys and waited 3 s before passing through Paper and Sepia to Dark. For the dark start, System resolved to Dark. The fixture picked Light as soon as the slide and picker were available, before the initial converted slide appeared, then picked Paper, Sepia and Dark. Two runs logged the Light selection 200 and 231 ms after the page load event. In the third, Light was selected before load-event completion. This timing is relative to the load event, which follows initial navigation.

The instrumented copy used in-page picker clicks and sampled the actual front image. The first column of timings is when the decoded converted image first yielded `#1c1f23`, followed by when its fade first made that image visible, and when it reached full opacity. All times and job metrics are milliseconds except for pass task count.

| Start | Trial | Pixel available | First visible sample | Fully opaque | Job setup | Decode | Pass | Pass tasks |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Light | 1 | 334 | 398 | 530 | 0 | 63.0 | 61.7 | 6 |
| Light | 2 | 319 | 394 | 484 | 0 | 64.3 | 30.5 | 4 |
| Light | 3 | 438 | 506 | 635 | 0 | 74.5 | 22.9 | 3 |
| System Dark | 1 | 85 | 191 | 288 | 110.8 | 4.0 | 23.5 | 3 |
| System Dark | 2 | 93 | 220 | 327 | 128.4 | 4.8 | 21.6 | 2 |
| System Dark | 3 | 202 | 325 | 376 | 113.7 | 4.4 | 24.7 | 3 |

Light-start stats listed Dark in `timing.setup` before Dark was selected. The dark-start job metrics describe the job begun during startup and reused on return. Every trial ended with zero queued and failed jobs after the background work drained. The exploratory dark-start run was also within 1 s, but used shorter settling waits and is omitted from the six trials above.

Match labels and the settled Paper and Sepia overlays were correct. Both used multiply, with RGB `244, 236, 216` and `232, 218, 187`. Night read `#131416` and finished the fade in 586 ms. Contrast read `#000000` and finished in 599 ms. The Dusk readback discrepancy is above.

### 132. L7-19 fill

The IEEE 754 formula box was orange in Original and deep burnt orange in Dusk and Contrast. The field box stayed green and the formula was readable in all three at large size. Dark was also readable. Dusk's softer text was still legible over the formula fill, and Contrast gave the clearest superscript. This round rechecked the corrected fill fixture from check 132. The other examples have their observations in QA 1. [Original](shots/qa2-L7-19-original.jpg) · [Dark comparison](shots/qa2-L7-19-dark.jpg) · [Dusk](shots/qa2-L7-19-dusk.jpg) · [Contrast](shots/qa2-L7-19-contrast.jpg)

### 127. Paper notes with Original slides

With Theme Paper and Slide colours Original, the notes stayed `#f4ecd8`. The white Original was visible in the side panel, large view, filmstrip, scrubber preview, keyboard-opened slide-link preview, and separate slides window. Settled Original images used WebP, filter `none`, normal blending and no `data-dk`. The active slide box had no tint overlay. The same front-image properties held through all eight themes with Original selected. Paper and Original persisted on reload. The instrumented first-frame sample recorded no tint.

[Side panel](shots/qa2-paper-original-panel.jpg) · [Large view and filmstrip](shots/qa2-paper-original-large-filmstrip.jpg) · [Scrubber](shots/qa2-original-scrubber.jpg) · [Link preview](shots/qa2-original-link-preview.jpg) · [Slides window](shots/qa2-paper-original-slides-window.jpg)

### 131. Thumbnail regression

In Paper and Sepia, scrubber, filmstrip and link thumbnails used the exact matching RGB backgrounds and `multiply` on the images. The slide and thumbnails had the same apparent paper colour. Dusk and Contrast produced `data-dk` Blob thumbnails on all three surfaces. On end-to-end L1 filmstrip sweeps, sampled visible items showed converted images or dark placeholders. Zero sampled visible items showed an Original image. Sampling did not capture every intervening frame.

[Paper filmstrip](shots/qa2-paper-filmstrip.jpg) · [Sepia filmstrip](shots/qa2-sepia-filmstrip.jpg) · [Dusk scrubber](shots/qa2-dusk-scrubber.jpg) · [Dusk link preview](shots/qa2-dusk-link-preview.jpg) · [Dusk end of filmstrip](shots/qa2-dusk-filmstrip-end.jpg) · [Contrast link preview](shots/qa2-contrast-link-preview.jpg)

### 136. First paint

The first instrumented animation frame already had the stored look. With Dusk, it also had `data-slides="dark"`. The first Dusk slide box sample at 1595 ms had `rgb(38, 33, 28)` before a converted front was available. A converted front was present at 1673 ms. The first Sepia slide box had a multiply overlay at `rgb(232, 218, 187)`. The Paper and Original startup sample had no tint.

## Print and ratings

**140 print preview unverified.** Helium exposed no print-preview inspection or print-media emulation. The loaded CSSOM resets the notes to white and `#111` text in print, hides the tint overlay, resets image filters and blend modes, and swaps to the Original image for a converted slide in the slides window.

**Student ratings.** No QA 1 score changed in these rechecks. Match theme was quicker to reach Dark. The phone fix made both pickers readable, and the L7-19 comparison did not change the reading scores for Original, Dark, Dusk or Contrast.

## Scope

Part A ran at `http://127.0.0.1:8762/CompArch_Notes_L1_L20.html` through the Helium extension. The served app's SHA-256 before and after was `085f3e002e8294245a59bf29912b6672db4890c63dd60974ab286306bc1f3a8c`. Temporary fixture copies seeded or cleared `comparcanotes:v1`, `comparcanotes:slidetone`, `comparcanotes:slideorig`, `comparcanotes:slidehint` and `comparc:course-prefs`, then sampled the app in Helium. The original build and source were untouched. Page B was out of scope. The viewport override was reset, the test tabs closed, the temporary fixtures removed, and the local server stopped.
