# Comparc release browser QA 3

Date 2026-12-09. Both parts served on one loopback origin in Helium through its extension. Build hashes matched before and after testing. The release gate has a confirmed slides window timing failure.

## Failures and discrepancies

| Result | Reproduction and evidence |
| --- | --- |
| **FAIL** | **PORT 10.2 and UI 68, 91, 135 timing.** On Part A, show Slides, choose Theme Dusk and Slide colours Contrast, then open the separate window. Click Part 2 in the reader. The same window followed Part B and displayed its fully opaque slide with “Following your reading” after **1,726 ms**. Repeat from A with Paper slides and click the Continue card. The B slide was ready after **1,430 ms**. Press browser Back from B and the A slide was ready **2,130 ms** after the B document's pagehide event. The corresponding detached document navigations began at 1,031, 1,021 and 1,755 ms. All exceed the one-second limit before the new picture is ready. The timestamp runs used separate, same-origin diagnostic copies. The exact release builds also followed all three routes in the same detached window, with the theme and slide colour intact. |
| **FAIL** | **Phone top-bar labels, separate from the Aa panel fit.** On Part B at 360 × 800, turn Slides on and open Aa. “Notes”, “Practice” and “Revise” show ellipses. At 390 × 844, reload a saved position and open Aa while the resume chip is visible to reproduce more pronounced clipping. Both swatch grids and their value labels still fit. The earlier QA2 360-pixel Slides-on capture shows the same clipping on Part A. [B 360](shots/qa3-b-phone-360.jpg) · [B 390 with resume chip](shots/qa3-b-phone-390.jpg) · [B 360 with Slides off](shots/qa3-b-phone-360-slides-off.jpg) · [QA2 baseline](shots/qa2-360-slides-on.jpg) |
| **FAIL against the literal PORT 10.3 text colour** | On Part B open L37-26 large. Switch Slide colours from Original to Dusk or Contrast. The “Stall instruction” lettering switches from black to light while the fill becomes burnt orange. The lettering remains readable, so UI 83 and 132's readability criterion passes. The orange BMP values match PORT. [Original](shots/qa3-b-paper-original-large.jpg) · [Dusk](shots/qa3-b-l37-26-dusk.jpg) · [Contrast](shots/qa3-b-l37-26-contrast.jpg) |

## PORT section 10

| Item | Result | Evidence |
| --- | --- | --- |
| 10.1 Cross-part shared settings | PASS | A to B via the part switch showed Sepia, Dusk and Contrast. The first sampled frame of each diagnostic navigation already had the correct theme and slide look, including `data-slides="dark"` for Dusk and Contrast. B to A transferred Paper, Sepia, Dusk and Contrast slide colours. Dusk then Light on A, followed by Option T on B, restored Dusk. A course preference blob with theme `night` and slide tone `dark` loaded as Night plus Dark on B. |
| 10.2 Detached slides window and links | PASS for navigation and state. FAIL for timing. NOT CHECKED for native print preview. | The part switch, Continue, and history Back routed the reader and its existing slides window. Paper and Sepia overlays were correct. Dusk and Contrast used converted Blob images. The slides window kept Dusk theme and followed a Paper selection made on B. “Bring them back” returned the picture to the notes panel. Opened the separate window through the labeled button after the first Option Shift L attempt did not open it. [Detached Paper notes and Original slides](shots/qa3-b-deck-paper-original.jpg) |
| 10.3 Part B colours and special slides | PASS for paper, fill RGB, conversion, filters, keepslide and sampled thumbnails. FAIL for the literal black-letter requirement. | L37-26 had all expected BMP pixels and reached full opacity in under 500 ms per dark colour. L21-1 stayed visually intact and dimmed with no per-slide Original toggle. L30-57, “Multilevel On-Chip Caches”, kept the photograph with no added light rim in the inspected Dusk and Contrast views. L30-68 retained the blue panels and light text. Paper and Sepia tint the scrubber, filmstrip and inline link previews. Dusk and Contrast use dark converted thumbnails. End-to-end L37 filmstrip samples contained zero Original thumbnails. A second Dusk sweep filled all ten fully visible thumbnails at each stop within a 1,324 ms maximum upper bound including extension overhead. Final slide conversion queues drained with zero failures. [Kept slide](shots/qa3-b-l21-1-dusk.jpg) · [Photograph](shots/qa3-b-l30-57-dusk.jpg) · [Dark panels](shots/qa3-b-l30-68-contrast.jpg) · [Paper link preview](shots/qa3-b-link-preview-paper.jpg) · [Dusk link preview](shots/qa3-b-link-preview-dusk.jpg) · [Dusk filmstrip settled](shots/qa3-b-filmstrip-dusk-end-settled.jpg) |
| 10.4 Part B Paper plus Original | PASS | Notes stayed `#f4ecd8`. Side panel, large view, filmstrip, scrubber, link preview and detached window showed untouched WebP slides and normal image blending. Panel and slide persisted after reload. Original stayed unfiltered and untinted through all eight notes themes. [Side panel](shots/qa3-b-paper-original.jpg) · [Large view and filmstrip](shots/qa3-b-paper-original-large.jpg) |
| 10.5 Part B Aa at phone width | PASS for both Aa grids and fit. FAIL for the separate top-bar finding above. | Opened Aa with Enter at 390 × 844 and 360 × 800, with Slides shown and hidden. Both grids preserved four complete columns and “Match theme (Contrast)” remained visible. The panel fit without horizontal overflow. Also sampled 360 × 620. [390 with Slides hidden](shots/qa3-b-phone-390-slides-off.jpg) · [Short phone](shots/qa3-b-phone-360-short.jpg) |
| 10.6 CA favicon | PASS for DOM links and asset appearance. NOT CHECKED for the actual tab strip. | Both exact pages expose three `rel="icon"` PNG links, 64, 32 and 16 px. The original PNG byte headers match the declared dimensions. Rendering those exact assets in Helium showed a CA badge at each size for both parts. The extension's screenshot captures page content and omits browser chrome. [Both parts' favicon assets](shots/qa3-favicon-assets.jpg) |
| 10.6 No section pins | PASS | Neither part has the “Diagrams beside the text” option, the Option H Help row, or a section pin pane in the readings tested. |
| 10.6 Console and resume regression | PASS | On A go to L4, Memory Organization, Load and Store, and Array Translation. On B go to L37, Why Dynamic Scheduling. At 1120 × 720, scroll, leave a saved reading position and open without a fragment. The “Resumed where you left off” chip appeared beside the tight crumb and dismissed itself after 7.33 s on A and 7.31 s on B. From the slide stage use Option D to show “No diagram here to pin”, then let it expire. The section crumb returned on both parts. The B status transition recorded 16.7 ms from clearing the status to the tight crumb, A 41.5 ms in the sampled run. No exact frame count on A. No page or console errors, including no “ResizeObserver loop completed with undelivered notifications”, in either the resume runs, status dismissal, or normal switching runs. [A resume](shots/qa3-a-resume-visible.jpg) · [B resume](shots/qa3-b-resume-visible.jpg) |
| 10.6 Trusted-key switching, UI 143 | PASS | After the idle wait, 16 trusted Right presses from Match theme in Light on each part. There were zero Chromium Long Task entries on either part during the walk. The longest overlapping animation frames were 193.9 ms on A and 120.3 ms on B, with zero blocking time. A reported separate `Scheduler.yield.then` callbacks of about 8 to 9 ms. B reported `Promise.resolve` at 8.2 ms and `Scheduler.yield.then` at 18, 11.1 and 11.2 ms. Both ended on Match theme (Original), white paper, with queued 0 and failed 0 after settling. |

### Palette samples on B, L37-26

Timing starts on the first trusted click for each dark slide colour in the clean Light trial. “Decoded” is the first available decoded BMP front in the sampled frames. The colour data below come from the actual BMP bytes. The Night canvas paper read `131516`, one level above the BMP in green, consistent with QA2's Helium readback observation.

| Slide colour | Paper at (20, 400) | Fill at (720, 365) | Decoded | Fully opaque |
| --- | --- | --- | ---: | ---: |
| Original | `ffffff` | `f08009` | | |
| Paper | Overlay `rgb(244, 236, 216)`, multiply | Original beneath tint | | |
| Sepia | Overlay `rgb(232, 218, 187)`, multiply | Original beneath tint | | |
| Dark | `1c1f23` | `934000` | 198 ms | 352 ms |
| Dusk | `26211c` | `833900` | 346 ms | 490 ms |
| Night | `131416` | `833800` | 311 ms | 461 ms |
| Contrast | `000000` | `924000` | 317 ms | 469 ms |

### Part A regression

| Check | Result | Evidence |
| --- | --- | --- |
| 127 | PASS | L4-10 under Theme Paper and Slide colours Original was the white Original WebP with no filter, tint or `data-dk`. Notes remained cream. [Paper with Original](shots/qa3-a-paper-original.jpg) |
| 128 / 80 | PASS for the requested one cold Dark switch | At L4-10 with Slides on and Match, from Light through Paper and Sepia to Dark. The Dark BMP was decoded at about 250 ms and fully opaque at 422 ms. The paper BMP sample was `1c1f23`. |
| 131 | PASS for sampled scrubber and filmstrip | Exact multiply backgrounds for Paper and Sepia. Dusk and Contrast showed converted Blob thumbnails. NOT CHECKED for the A link thumbnail across all four looks. |
| 139 | PASS for Aa at 390 × 844 and 360 × 800 | Both Aa grids and Match theme (Contrast) fit. [390](shots/qa3-a-phone-390.jpg) · [360](shots/qa3-a-phone-360.jpg) |
| 62, 97, 143 | PASS for the requested error, pin UI and keyboard paths | See PORT 10.6 above. |

## UI_ACCEPTANCE coverage on B

| Check | Result | Evidence and limits |
| --- | --- | --- |
| 78, 79, 121, 126, 142 | PASS for visible pickers and named controls | Two radio groups, eight choices, two rows, one selected radio and one tab stop per group. Match text reflected the resulting palette. System was shown in the picker and selected in the Match walk. |
| 80, 128 | PASS for measured L37-26 conversion and all Match values. NOT CHECKED for the full six run matrix. | The timed clean trial used explicit Slide colours. Light through Contrast under Match gave the expected values. A separately exercised the cold Theme Dark path. |
| 81, 82, 127, 129, 130 | PASS | Tested all seven explicit slide colours independently of Light and Night notes. Original stayed unfiltered in all eight notes themes. Per-slide Original filters were `brightness(0.88)`, `brightness(0.85)`, `brightness(0.7)` and `none`. |
| 83, 84, 132 | PASS for the stated visual fixtures | The fill stayed burnt orange and readable, coloured labels remained distinct, photo and dark panels were kept. See the literal PORT wording discrepancy above. |
| 85 | NOT CHECKED | No continuous 60 fps capture across the 20-slide switching run. Startup box samples showed the correct dark background before a BMP existed. |
| 86 | PASS for observed ordinary fade. NOT CHECKED for reduced motion. | The sampled Dark, Dusk, Night and Contrast fronts reached opacity 1 approximately 144 to 154 ms after decoded detection. |
| 87, 131 | PASS for sampled thumbnails and required Dusk and Contrast end-to-end stops. NOT CHECKED for the full continuous Dark vs Original performance control. | Paper and Sepia had exact tile RGBs and multiply. The dark visibility samples showed converted thumbnails or dark placeholders only. |
| 88, 94 | PASS | Per-slide Original survived stepping away and back and a reload. Turning it off restored conversion. Converted fronts had `BM` headers and were 1280 × 720. |
| 89, 125, 133 | PASS for the Option shortcuts exercised. NOT CHECKED for plain T and Shift T or every hidden-slides shortcut branch. | Option T verified default Light/Dark, Paper/Night and Sepia/Dusk pairs plus a cross-part remembered Dusk. Option Shift T gave Dark/Original, Dark/Paper, Original/Night and the remembered Sepia/Dusk pair. Help used the expected shortcut labels. |
| 90 | PASS | After clearing scoped storage, choose Dark and turn Slides on. The dark-slide hint appeared once after the general slides hint, and was absent after reload. |
| 91, 135 | PASS for functional sync. FAIL for the timed hop. NOT CHECKED for native print and the deck-to-reader Original toggle. | See PORT 10.2. |
| 92, 93 | NOT CHECKED | No full memory walk over every slide, separate photo and diagram performance trials, or 4× CPU-throttled performance run. |
| 95, 134 | PASS for fallback rendering and radio state. NOT CHECKED for every fallback keyboard branch. | With ImageDecoder removed and canvas readback zeroed, the probe reported `off`, decoder `no ImageDecoder`, canvas deviation 255. Four dark options became disabled. Original was dimmed at 0.88 under Match and untouched when explicitly selected. The warning rendered. Paper and Sepia still tinted. No uncaught error or rejection. |
| 96, 123, 136 | PASS | On the first sampled cross-part frame, Sepia, Dusk and Contrast all had the expected data attributes. Separate reload samples showed Sepia's multiply tint and the correct Dusk and Contrast backgrounds before conversion. |
| 122 | PASS for arrow and endpoint exercises. NOT CHECKED for the complete Tab/focus-outline sequence. | Right and Left wrapped, Down and Up moved four choices, Home selected System, End selected Contrast. |
| 124 | PASS for CSS-token contrast. NOT CHECKED for every visual surface and exact settled link-token comparison. | Body, link and muted ratios respectively were Sepia 11.09 / 5.99 / 5.35, Dusk 11.56 / 8.18 / 5.13, Contrast 21.00 / 12.63 / 11.17. |
| 137 | PASS for the legacy course setting. NOT CHECKED for the full local migration and invalid-value matrix. | An older course preference with Night theme and Dark slides rendered correctly. |
| 138 | NOT CHECKED in full | A sampled Part B diagram carried the dark tone in Dusk and Contrast. Sepia's diagram paper token was `#f3ead4`. Did not audit SVG colour values, diagram pins, or every transition. |
| 139 | PASS for the required phone viewport and Aa content. NOT CHECKED for all auxiliary widths, font sizes and internal-scroll combinations. | See 10.5. Top-bar clipping is logged separately. |
| 140 | NOT CHECKED visually | Extension does not expose native print preview. Both exact builds contain print CSS resetting the notes background to white and text to `#111`, with print-only slide markup. |
| 141 | NOT CHECKED | Requires a separate dark-slides-off project. |
| 143 | PASS | See PORT 10.6. |
| 144 | PASS | A 20,933,275 bytes under 22 MB, B 17,465,677 bytes under 17 MB. PORT attributes 13,590 bytes to the themes and slide-colour change. |

## Builds and cleanup

- A SHA-256 `4385d81d468a5dcbf46882025a314bb27d958004e17890879678fbe2ea1f6785`
- B SHA-256 `0e90d61058e727f964164ce2b1ae6aa73ae3abf1c39c723c592c6a1a553146b3`

Normal interactions used the exact builds. Temporary diagnostic copies added measurement scripts for first frames, timing, readback, fallback and page events. The original builds were byte-identical throughout. No app source or course content was edited. The viewport override was reset, QA tabs closed, diagnostic copies removed, and the server stopped.
