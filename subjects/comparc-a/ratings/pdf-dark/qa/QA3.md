# Dark slides QA round 3

**15 PASS, 2 FAIL, 1 not checked.** Check 83 failed on coloured-text and fill legibility. Check 87 failed on filmstrip responsiveness. L14-12 was the only slide whose score fell, from 5/10 to 4/10 in both Dark and Night.

Tested through the Helium extension on the two loopback release pages. The SHA-256 prefixes were `de0fd349` for Part 1 and `745b2fe0` for Part 2. Interactions and visual captures used the served release HTML. A temporary same-origin helper measured the internal transform, observed startup, and disabled pixel paths for the fallback runs. Clean runs cleared the documented QA storage keys, including `comparc:course-prefs`.

## Decoder and pixels

Both `await __slideDarkProbe()` and `__slideDarkStats()` reported `source: "decoder"`, `canaryDev: 0`, `probed: true` and `timing.last.kind: "m2"`. The decoder reported `BGRX, lossy I420`, lossless and lossy canary deviations of zero, and no error. The canvas probe did not run on this path. All six timed full-size transforms also reported `kind: "m2"`.

I read converted colours directly from the uncompressed BMP at slide coordinate (20, 400), before CSS filters. In the BMP, rows run bottom to top, channels are BGR, and each row is padded to a multiple of four bytes. I used canvas readback for the original WebP with the same ±4-per-channel tolerance as round 2. All matrix WebP samples were exactly [255, 255, 255].

## Acceptance checks

| Check | Result | Evidence |
| --- | --- | --- |
| 79 · Aa settings and keyboard | **PASS** | The visible order was Theme → Slide colours → Diagram style. Tab from Match theme moved to Original and then Dark. Shift Tab returned to Original. Match theme was the only pressed choice. All three buttons were enabled and had the expected titles. |
| 80 · Match theme | **PASS** | Light displayed the original WebP with neither dark attribute. Dark put a BMP front in 14 ms in the matrix run and set both dark attributes and `html[data-slides="dark"]`. Dark and Night paper bytes were exactly `#1c1f23` and `#131416`. |
| 81 · Theme and colour matrix | **PASS** | All 12 combinations matched the matrix below. In Paper, the original's cream overlay computed to `block`; the dark BMP overlay computed to `none`. |
| 82 · CSS filters | **PASS** | All six converted combinations computed to `filter: none`. Dark + Original computed to `brightness(0.88)` and Night + Original to `brightness(0.7)`. |
| 83 · Coloured text and fills | **FAIL** | L12-8's green italics improved and red, blue, green and navy stayed distinct. Its smallest green strokes still need close attention at panel size. L14-12's bronze IF and rust-orange MEM retained their colour code, but tiny formulas on blue, green and orange remained hard to read. ID, MEM and WB also felt heavier than in round 2. L18-38's orange, amber and cyan paths remained traceable. |
| 84 · Kept slide, photo, tables and covers | **PASS** | L1-1 was evenly dimmed with no Original toggle. L1-2 retained the photo and had a clean transition into its dark caption band. L16-17 retained white-on-blue headers above a dark, light-lettered body. L1-4's book covers and L1-8's chart had no new pale rim. |
| 85 · No white frame | **PASS** | The outgoing original was bright during the intended 140 ms Original-to-Dark fade, as accepted for round 3. All 128 sampled frames across 20 `]` steps showed a BMP front, no original underlayer and no white box. The reload trace showed a charcoal box before the first BMP and no WebP frame. |
| 86 · Crossfade | **PASS** | At 34 ms the incoming BMP was front at opacity 0 with the outgoing WebP under it at opacity 1. The incoming layer reached opacity 1 at 177 ms. CSS reported `0.14s`. Reduced motion was not checked (extension limit). |
| 87 · Dark thumbnails and responsiveness | **FAIL** | The scrubber and slide-link preview rendered a dark Blob with `data-dk` in the event-handler run, and no WebP thumbnail was sampled. In the held-segment sweep on L18, a 367 ms main-thread task overlapped opening. The 20–24 group still had five placeholders after 4.52 s in view. At the end of that sweep, 61 of 62 thumbnails had a dark Blob and two jobs were still queued. Physical pointer hover over the link was not checked (extension limit). |
| 88 · Per-slide Original | **PASS** | Enabling Original on L12-8 displayed WebP, pressed the toggle and saved `["L12-8"]`. Stepping away and back and reloading carried the override. The large-view button was also pressed. Pressing it restored the BMP and saved `[]`. |
| 89 · Shift T | **not checked (extension limit)** | The extension's plain Shift T inputs delivered trusted Shift events without a trusted `KeyT`. Option Shift T delivered a trusted `KeyT`. An injected plain Shift T exercised the actual handler, moving Match theme → Original → Dark, then leaving the setting unchanged with Slides hidden and showing “The slides are hidden. ⌥L shows them”. Help listed both shortcuts. |
| 90 · First-use hint | **PASS** | In clean Dark, the dark-slide line first appeared 8.74 s after enabling Slides, lasted 6.05 s, and set the shared hint flag. It did not recur on reload. In clean Light, the dark-slide line was absent throughout the 16 s observation and the dark-slide hint flag was absent. |
| 91 · Separate window and cross-part hop | **PASS** | Part 1 on L12-8 showed Original, Dark and exact Night pixels in 139, 132 and 428 ms. Part 2 on L21-2 took 32, 61 and 252 ms. The popup Original toggles wrote and cleared the part-specific keys. The Part 1 notes card returned with the popup's override pressed and the original displayed. The native course links carried the popup from Part 1 to L21-1 in Part 2 and back to L1-3 in Part 1, with the Night dark variant retained. |
| 92 · Uncached transform timing | **PASS** | All six uncached post-load requests were below the Long Tasks API reporting threshold in both the prewarmed and cold-palette runs. The separate immediate-startup attempt did overlap a 603 ms task on the first request. See the timing table for end-to-end measurements and startup context. CPU throttling at 4× was not checked (extension limit). |
| 93 · Traversal, memory and cache | **PASS** | A clean rapid traversal reached all 339 distinct positions in 1.28 s. The final 1280 px BMP was up at 1.78 s. The queue peaked at 5 pending jobs. The settled stats showed 6 full live URLs, zero jobs failed and 333 dropped. A slower traversal with populated caches reached 8 full cache entries and 10 live full URLs during a swap, returning to 8 live after it settled. Browsing reached 96 live thumbnails. See the memory measurements below. |
| 94 · BMP support | **PASS** | In Helium the display Blob began with `BM`, declared 1280 × 720, and had `naturalWidth = 1280` in the panel and popup. The same converted slide rendered in the large view. |
| 95 · Both pixel paths blocked | **PASS** | With ImageDecoder removed and canvas readback returning zeroes before bootstrap, the diagnostic reported `source: "off"`, `decoder.error: "no ImageDecoder"` and `canvas.dev: 255`. The app displayed the original WebP with `brightness(0.88)`, disabled all three choices, and showed “Dark slides are not available in this browser.” No repeating app error was recorded. Removing just ImageDecoder produced `canvas-noisy`, deviation 2, and a dark BMP using pass `m`. |
| 96 · Shared preference and first paint | **PASS** | Explicit Dark carried to Part 2. Part 1 set `data-slides` at 327 ms, before the first sampled frame at 655 ms. Part 2 set it at 232 ms, before the first frame at 461 ms. The first slide box was charcoal in both, and the first front image was a BMP. Both popups supplied a WebP in the print-only image. Print preview was not checked (extension limit). |

### Observed matrix

Colours are the source image's paper pixel before CSS treatment.

| Theme | Match theme | Original | Dark |
| --- | --- | --- | --- |
| Light | White WebP | White WebP | `#1c1f23` BMP |
| Paper | White WebP with cream overlay | White WebP with cream overlay | `#1c1f23` BMP, overlay hidden |
| Dark | `#1c1f23` BMP | White WebP, 0.88 brightness | `#1c1f23` BMP |
| Night | `#131416` BMP | White WebP, 0.70 brightness | `#131416` BMP |

### Check 92 timing

Each measurement used `performance.now()` around the release build's full-size `darkUrl` call and `PerformanceObserver` for `longtask` with `buffered: true`. All requests were verified uncached. The prewarmed run waited about 3 s with Slides off. The decoder probe took 3.7 ms and the Dark setup summed to 128.3 ms before the first requested slide. The cold run waited about 3 s with Original stored, leaving the probe and palette uninitialized. Its first request summed 141 ms across setup slices. “None” means the observer reported no task overlapping the interval.

| Slide | Prewarmed end-to-end | Prewarmed longest overlapping task | Cold-palette end-to-end | Cold-palette longest overlapping task | Cold longest pass slice |
| --- | ---: | --- | ---: | --- | ---: |
| L12-8 | 40.0 ms | None | 188.9 ms | None | 7.1 ms |
| L1-40 | 45.7 ms | None | 48.4 ms | None | 3.4 ms |
| L18-30 | 20.3 ms | None | 21.3 ms | None | 1.4 ms |
| L7-25 | 74.9 ms | None | 91.3 ms | None | 9.3 ms |
| L14-12 | 24.8 ms | None | 33.6 ms | None | 5.0 ms |
| L18-38 | 21.5 ms | None | 29.2 ms | None | 4.5 ms |

The immediate-startup attempt called the hook as soon as it became available, while the document was still starting. L12-8 ran from 788 to 1610 ms. A 603 ms task starting at 794 ms overlapped it and the measured M2 pass slice peaked at 7.1 ms. The first request took 822.2 ms. Its next five calls took 368.4, 55.3, 114.0, 52.1 and 47.4 ms in the order above, with no overlapping Long Tasks entry for any of the five. The post-load verdict uses the two settled runs. L7-25 used seven pass slices in the cold-palette run and six in the prewarmed run.

### Check 93 memory and jobs

| Sample | Used JS heap | Queued | Running | Made | Dropped | Stopped | Failed | Full live | Thumbnail live |
| --- | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Before rapid traversal | — | 3 | none | 1 | 0 | 1 | 0 | 1 | 0 |
| Arrival at L18-62 | 384.7 MB | 4 | L1-2 | 1 | 333 | 1 | 0 | 1 | 0 |
| Five seconds after final BMP | 393.5 MB | 0 | none | 6 | 333 | 1 | 0 | 6 | 0 |
| Later sample in the same tab | 387.7 MB | 0 | none | 6 | 333 | 1 | 0 | 6 | 0 |

The rapid run used the deck label together with the slide number to identify each visited position. It issued the next step as soon as the new position committed, so most superseded pixel jobs never ran. At arrival, one queued job was urgent. The separate slower traversal reached the final position in 8.69 s with 256.9 MB at arrival and 255.0 MB five seconds after the final BMP. Round 2 reported 1.85 GB at arrival and 291 MB on a later sample. These are browser heap samples around normal garbage collection.

## Visual review

Scores reflect reading in a dim room and weight panel legibility most heavily. The panel crops range from 350–355 × 197–200 px, close to the 350 px panel in round 2. The scored large views are 867 × 488 px. Round 2 scores come from the prior report. L1-6 and L1-31 were added in round 3. [Round 2 report](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/QA2.md)

| Theme | Slide | QA2 /10 | QA3 /10 | Student reading judgement | Screenshots |
| --- | --- | ---: | ---: | --- | --- |
| Dark | L12-8 | 6 | 7 | The green “single” and “not practical” stand out more against charcoal, particularly enlarged. Blue and navy are distinct. The small green italic strokes still take concentration in the panel. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L12-8-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L12-8-dark-large.jpg) |
| Dark | L14-12 | 5 | 4 | Bronze IF and rust-orange MEM preserve the code. ID and WB blue are much darker and MEM is browner. Tiny blue, green and orange row formulas remain pale and soft, and I lose several operators in the panel. Enlarging helps, but the equations take more effort than in round 2. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L14-12-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L14-12-dark-large.jpg) |
| Dark | L18-38 | 7 | 7 | Amber, orange and cyan routes remain traceable. Orange tracks still have a bright edge and heavier-looking intersections. Small register pins and crossing labels need the large view. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L18-38-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L18-38-dark-large.jpg) |
| Dark | L18-30 | 5 | 5 | The headline is crisp. Hairline arrows, paths and memory labels are faint at panel size and require zoom or the large view. The original is already fine-lined. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L18-30-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L18-30-dark-large.jpg) |
| Dark | L1-2 | 9 | 9 | The blue sky and tower read naturally with even dimming. The picture-to-caption seam stays clean, and the caption is easy to read in both views. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-2-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-2-dark-large.jpg) |
| Dark | L1-4 | 8 | 8 | The two rectangular covers and the surrounding lesson text hold up. Larger cover titles are readable, author lines need enlargement, and neither cover gains a pale rim. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-4-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-4-dark-large.jpg) |
| Dark | L16-17 | 8 | 8 | The preserved blue headers and white labels remain distinct. Both table bodies are dark with light grid lines and values. Small 0/1/X values and footnotes still need enlargement. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L16-17-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L16-17-dark-large.jpg) |
| Dark | L7-9 | 5 | 6 | The green overflow explanation is brighter and easier to distinguish. The green callout is still olive and close to the pale orange emphasis at panel size. Enlarged, the bit columns and callout read. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L7-9-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L7-9-dark-large.jpg) |
| Dark | L1-1 | 9 | 9 | The cover is evenly dimmed. The logo and title retain their separation. The small department text still benefits from enlargement. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-1-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-1-dark-large.jpg) |
| Dark | L13-16 | 7 | 7 | The green jump route is easy to trace. Small blue control labels and coral bit widths are distinct enlarged. The blue labels still crowd the wiring in the panel. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L13-16-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L13-16-dark-large.jpg) |
| Night | L12-8 | 6 | 7 | The green italic words read more easily enlarged, and the darker paper improves separation. The smallest green strokes in the panel still need close attention. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L12-8-night-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L12-8-night-large.jpg) |
| Night | L14-12 | 5 | 4 | Bronze IF and orange-brown MEM remain distinct from the blue and olive rows. Deeper fills make the table flatter at panel size, and several thin operators and subscripts need the large view. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L14-12-night-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L14-12-night-large.jpg) |
| Night | L18-38 | 7 | 7 | Orange and cyan remain distinct against the darker paper. Bright rims where orange paths turn or join remain visible, and small labels need enlargement. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L18-38-night-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L18-38-night-large.jpg) |
| Night | L16-17 | 8 | 8 | Blue header colour, white text and body grid retain structure. Footnotes and the smallest values still need enlargement. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L16-17-night-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L16-17-night-large.jpg) |
| Light + Dark | L12-8 | 6 | 7 | The charcoal slide matches Dark and the enlarged green italic words are easier to read. The bright surrounding page still reduces comfort in a dim room. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L12-8-light-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L12-8-light-dark-large.jpg) |
| Paper + Dark | L12-8 | 6 | 7 | The green and blue improvements match Dark. Cream stays outside the slide and reduces the sharp contrast between slide and page compared with Light. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L12-8-paper-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L12-8-paper-dark-large.jpg) |
| Dark | L1-6 | — | 8 | Both green quote boxes have readable light text enlarged. The upper fill is muddy olive, and both boxes have a thin amber outline at their rounded edges. The smaller lower quote still takes effort at panel size. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-6-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-6-dark-large.jpg) |
| Dark | L1-31 | — | 8 | The table and CPI equations read enlarged. Green and navy blocks distinguish the sequences. The green is heavy, and the tiny yellow-green square bullets are faint. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-31-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-31-dark-large.jpg) |

Supplemental Night inspection of L7-9, L1-6 and L1-31 found the same issues as Dark. L7-9's green explanation reads clearly enlarged, while the two kinds of emphasis in the green callout are harder to separate in the panel. L1-6's amber outlines and olive upper fill are prominent against Night paper. L1-31's small square bullets are weakest in the left green block. The additional chart inspection showed a clean perimeter around the kept graphic. [L1-8 panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-8-dark-panel.jpg) · [L1-8 large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots3/L1-8-dark-large.jpg)

## Defects in priority order

1. **P1 · Instruction formulas lose readability (83).** Open L14-12 in both Dark and Night. The ID and WB cyan/blue sections are substantially deeper than they were in round 2. The IF bronze is recognizable, but the olive EX and rust MEM lose separation, and fine formula operators, indices and superscripts are hard to recover in the panel. Both views scored one point lower. L12-8's green italics and L7-9's orange-on-green callout remain the next weakest text examples even with improved green strokes.
2. **P2 · The largest filmstrip stalls (87).** In Dark, use L18 and open the large view. The controlled run logged a 367 ms task straddling opening and a 251 ms maximum during the held-segment sweep. Slides 20–24 were still pending after 4.52 s in view. Two quicker sweeps ended with 35/62 and 23/62 dark thumbnails in the fixed observation windows. They also had long scroll tasks outside opening, up to 1,286 ms. The dark placeholders avoided a white flash throughout the recorded sweeps.
3. **P3 · Bright edges and heavy fills remain distracting.** L18-38's orange routes have a bright rim at junctions and around the ALU area. L1-6's thin amber outlines stand out around both green quote boxes. The upper quote and L1-31's green block look muddy in both dark palettes. The screenshots showed some roughness on thin coloured glyphs, with no broad new speckle in the paper, photo, or book covers.

## Console and cleanup

The release notes tab and both popup runs recorded zero console errors and zero warnings. Startup, blocked-path and traversal instrumentation recorded zero app errors or unhandled rejections, including no buffer-ownership error. The helper tab captured one browser connection error, “Could not establish connection. Receiving end does not exist.” It appeared during the extension run and did not recur in the release tabs. No console warnings were captured in the helper.

I cleared the scoped QA storage, reset the temporary viewport override, closed the QA tabs and stopped the loopback server. No release file or repository source was edited.
