# Dark slides QA round 2

**13 PASS, 3 FAIL, 2 not checked.** The WebCodecs fix restores converted slides in Helium in both parts. The three failures are coloured-text and fill readability (83), the bright outgoing image during the Original-to-Dark transition (85), and the first uncached transform’s main-thread task (92).

Tested both served release files over the same loopback origin through the Helium extension. Verified SHA-256 prefixes `fc332e5c` for Part 1 and `42658674` for Part 2. Temporary route aliases exercised the native Part 2 link. The named QA storage keys for both parts, including `comparc:course-prefs`, were cleared between test runs that required clean preferences. Startup, fallback and direct transform timing used temporary same-origin instrumentation. Normal interactions used the served release pages.

## Decoder and pixel evidence

The complete initial Part 1 probe on L12-8 in Dark and the subsequent stats read were:

```json
{
  "probe": {
    "full": {"entries": 4, "live": 4},
    "thumb": {"entries": 5, "live": 5},
    "queued": 9,
    "source": "decoder",
    "probed": true,
    "canaryDev": 0,
    "decoder": {"tried": true, "dev": 0, "devLossy": 0, "format": "BGRX, lossy I420", "error": null},
    "canvas": {"tried": false, "dev": null, "error": null}
  },
  "stats": {
    "full": {"entries": 4, "live": 4},
    "thumb": {"entries": 9, "live": 9},
    "queued": 5,
    "source": "decoder",
    "probed": true,
    "canaryDev": 0,
    "decoder": {"tried": true, "dev": 0, "devLossy": 0, "format": "BGRX, lossy I420", "error": null},
    "canvas": {"tried": false, "dev": null, "error": null}
  }
}
```

The front and box both carried `data-dk`, and `html[data-slides="dark"]` stayed set. The actual diagnostic object uses `canvas.tried: false` when the decoder passes. Converted pixels below were read directly from the uncompressed BMP bytes. Original WebP was sampled before CSS filters or overlays with the canvas helper, allowing ±4 per channel. Every original matrix sample was [255, 255, 255]. The sampled pixel on L12-8 was (20, 400).

## Acceptance checks

| Check | Result | Evidence |
| --- | --- | --- |
| 79 · Aa settings and keyboard | **PASS** | In Dark, the group order was Theme → Slide colours → Diagram style. Tab reached Match theme, Original, then Dark. Match theme alone had `aria-pressed="true"`. All three were enabled and titles matched word for word. |
| 80 · Match theme | **PASS** | Light used the original WebP with neither dark attribute. Dark and Night used a front BMP Blob, both dark attributes, and exact paper of `#1c1f23` and `#131416`. In the instrumented same-slide switch, a decoded Dark BMP was front 48 ms after selection. |
| 81 · Theme and colour matrix | **PASS** | All 12 combinations matched the matrix below. Paper + Original had a visible cream overlay. Paper + Dark had `::after` display `none`. |
| 82 · CSS filters | **PASS** | Every converted combination computed to `none`. Dark + Original computed to `brightness(0.88)`, and Night + Original to `brightness(0.7)`. |
| 83 · Coloured text and fills | **FAIL** | Red, blue, green and navy remained distinguishable on L12-8, but the green italic phrases were hard to read at 350 px. On L14-12, the yellow IF row turned dull ochre and small pale characters on the blue, green and orange rows lost contrast. On L18-38 the code remained distinct, with some tiny labels difficult in the panel. |
| 84 · Kept slide, photo, tables and covers | **PASS** | L1-1 remained uniformly dimmed and hid the Original toggle. L1-2 preserved the photo and had a dark caption band with a clean seam. L16-17 retained blue headers and light text while the table body went dark. L1-4 retained both covers without a visible new light rim. |
| 85 · No bright frame | **FAIL** | L12-8 was Original in Dark before the switch. The incoming BMP was front at 48 ms with opacity 0 and its first nonzero sample at 67 ms had opacity 0.056. The outgoing WebP stayed at opacity 1 beneath it, leaving the paper area above `#404040` during the early fade. This is the outgoing original through the intended fade. There was no separate white placeholder. After the fade, 20 consecutive keyboard steps showed only Blob fronts and no Original underlayer. A Dark reload showed dark box background before the first Blob. |
| 86 · Crossfade | **PASS** | Both layers were present. Computed duration was `0.14s`, and sampled incoming opacity rose from 0 to 1 while the underlying image stayed opaque. Reduced motion was not checked (extension limit). |
| 87 · Dark thumbnails | **not checked (extension limit)** | A full L18 strip sweep produced all 62 BMP thumbnails with `data-dk`, zero sampled WebP filmstrip frames and 62 cached thumbnails. The scrubber hover handler and keyboard-focused L1-3 link preview both produced dark Blobs. Physical pointer hover on the link was not checked. An isolated opening peaked at 159 ms, with a 224 ms task in an earlier run after opening during the wider scroll and hover sequence. |
| 88 · Per-slide Original | **PASS** | L12-8 showed WebP with the toggle pressed. Storage contained `["L12-8"]`. Stepping away and back and reloading kept it original. The large view had the same pressed toggle, and pressing it cleared the list and brought back the Blob. |
| 89 · Shift T | **not checked (extension limit)** | Three plain Shift T input forms delivered trusted Shift events without a `KeyT` event, so the unchanged row cannot establish an app failure. Option Shift T delivered `KeyT` and changed Match theme → Original → Dark. With Slides hidden it left the setting alone and showed “The slides are hidden. ⌥L shows them”. Help listed both shortcuts. |
| 90 · First-use line | **PASS** | In clean Dark the generic Slides hint appeared first. The dark-slide line appeared 8.90 s after enabling Slides, remained 6.01 s, and persisted the shared hint flag. It did not recur on reload. A clean Light run showed only the generic hint and never set the dark-slide flag. |
| 91 · Slides window and cross-part hop | **PASS** | The popup opened on L12-8 as a 1280 px Dark Blob. In-page timing measured 71 ms to Original, 82 ms back to Dark, and 82 ms to the Night document state, followed by exact Night BMP pixels in the same run. The popup’s Original toggle wrote and cleared L12-8 in the notes override list. The actual Part 2 link moved both windows, with the popup showing L21-1 in Night and keeping the converted variant. |
| 92 · Uncached transform timing | **FAIL** | `performance.now()` around `darkUrl` measured 418.1 ms for first L12-8, 41.9 ms for L1-40 and 19.4 ms for L18-30. The longest transform-overlapping main-thread task was 62 ms, exceeding 50 ms. The first call includes the decoder canaries and palette initialization. Startup tasks finished before the timed call. The 4× CPU requirement was not checked (extension limit). |
| 93 · Full traversal and cache | **PASS** | Traversed all 339 distinct slides in Dark in 12.76 s with no missed swaps or console errors. Full cache peaked at 8 entries and 8 live URLs. Thumbnails were unmounted during the traversal. A separate browsing run reached 96 thumbnail entries. Heap read 1.85 GB at arrival on the final slide and 291 MB on a later sample in the same tab, with all eight full URLs still live. |
| 94 · BMP support | **PASS** | In the connected Helium profile the displayed BMP began with `BM` and had 1280 × 720 in the header. `naturalWidth` was 1280 in the panel, large view and separate window. |
| 95 · Both pixel paths blocked | **PASS** | Removing ImageDecoder and zeroing canvas readback before boot gave `source: "off"`, `decoder.error: "no ImageDecoder"` and `canvas.dev: 255`. The app showed a 1280 px WebP with `brightness(0.88)`, disabled all three settings buttons, and displayed “Dark slides are not available in this browser.” The monitored frame reported no repeating errors. Removing only ImageDecoder gave `canvas-noisy` with deviation 2 and a working Dark Blob. |
| 96 · Shared setting and first paint | **PASS** | Explicit Dark in Part 1 arrived pressed in Part 2. In a fresh instrumented Part 2 document, the attribute appeared at 132 ms and was present in the first animation sample at 197 ms. The slide box first appeared as `#1c1f23` at 727 ms and the first visible front image was a BMP at 1010 ms. L30-57 and L30-68 also displayed valid Night BMPs with exact `#131416` paper. The separate window carried a print-only original WebP while the screen used a Blob. Print preview was not checked (extension limit). |

### Observed matrix

Colours are the image’s paper pixel before any CSS treatment.

| Theme | Match theme | Original | Dark |
| --- | --- | --- | --- |
| Light | White WebP | White WebP | `#1c1f23` BMP |
| Paper | White WebP, cream overlay | White WebP, cream overlay | `#1c1f23` BMP, overlay hidden |
| Dark | `#1c1f23` BMP | White WebP, 0.88 brightness | `#1c1f23` BMP |
| Night | `#131416` BMP | White WebP, 0.70 brightness | `#131416` BMP |

## Visual review

Scores reflect the 350 × 196 slide panel and 867 × 488 enlarged view as captured in the QA window, with legibility weighted most heavily. Panel images occasionally include the browser pointer. Each Dark conversion was compared against the per-slide Original in Dark. L1-1 has no override because the entire image is kept, so its original comparison is the earlier Helium capture. The images are viewport screenshots cropped to the slide bounds.

| Theme and slide | Score | Student reading judgement | Screenshots |
| --- | --- | --- | --- |
| Dark · L12-8 | 6/10 | The charcoal background and red headings look designed. The green italic words “single” and “not practical” nearly disappear in the small panel. Blue and navy remain distinct but fine blue strokes are softer than on the original. The large view restores most of the reading comfort. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L12-8-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L12-8-dark-large.jpg) · [Original](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L12-8-dark-original-large.jpg) |
| Dark · L14-12 | 5/10 | IF, ID, EX, MEM and WB remain colour-coded, but IF’s yellow turns brownish ochre. The blue and green cells and the orange MEM row carry thin pale formula text with less contrast than the original’s dark lettering. The column headings and expressions are hard to parse in the panel and still take effort enlarged. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L14-12-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L14-12-dark-large.jpg) · [Original](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L14-12-dark-original-large.jpg) |
| Dark · L18-38 | 7/10 | Amber, orange and cyan routes remain traceable. Orange edges glow more against charcoal than on the original, which already has outlined routes. Register pin names and crossing labels need the large view. The overall hierarchy is clear and the diagram has much less glare. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L18-38-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L18-38-dark-large.jpg) · [Original](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L18-38-dark-original-large.jpg) |
| Dark · L18-30 | 5/10 | The title is crisp but hairline paths, arrowheads and labels near the register and memory are weak, especially in the panel. The source diagram is already faint. The transformation reduces glare but does little to rescue the signal labels. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L18-30-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L18-30-dark-large.jpg) · [Original](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L18-30-dark-original-large.jpg) |
| Dark · L1-2 | 9/10 | The tower and sky are naturally dimmed, matching the brightness and colours of the Dark-theme Original. The hard horizontal seam stays clean, with no pale rim, added speckle or halo visible. The soft clock detail is also present in the original. The new caption band reads cleanly in both views. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L1-2-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L1-2-dark-large.jpg) · [Original](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L1-2-dark-original-large.jpg) |
| Dark · L1-4 | 8/10 | Both covers retain their colours and clean rectangular edges. Verilog and the larger text read well, while author lines still need the enlarged view. The dark surround and light reading text feel intentional. The thin features at the cover tops also appear on the original. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L1-4-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L1-4-dark-large.jpg) · [Original](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L1-4-dark-original-large.jpg) |
| Dark · L16-17 | 8/10 | Blue headers and white labels remain distinct. The dark body has light cell values and grid lines. The subscript and 0/1/X values, especially the footnotes, need the large view. Small cells are easier to locate in the light original. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L16-17-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L16-17-dark-large.jpg) · [Original](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L16-17-dark-original-large.jpg) |
| Dark · L7-9 | 5/10 | Coral bullet points and the bit columns remain clear. The green explanation near the bottom is hard to read and the green callout becomes muddy, reducing contrast with its orange emphasis. The original distinguishes the emphasis more clearly. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L7-9-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L7-9-dark-large.jpg) · [Original](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L7-9-dark-original-large.jpg) |
| Dark · L1-1 | 9/10 | The logo, clock tower and white course title retain the original’s look with even dimming. The small campus and department text still benefit from enlargement. No visible colour shift, halo or added texture. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L1-1-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L1-1-dark-large.jpg) · [Original from QA1](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L1-1-dark-theme-original-large.jpg) |
| Dark · L13-16 | 7/10 | The green jump route remains easy to follow, especially enlarged. Blue control names and coral bit-width labels are less crisp than in the original, with several labels too small for the panel. Light outlines give the datapath structure without a bright field. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L13-16-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L13-16-dark-large.jpg) · [Original](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L13-16-dark-original-large.jpg) |
| Night · L12-8 | 6/10 | The lower paper luminance is comfortable and the larger type holds up. The green italics still fall away at panel size, and the darker brand blocks give less glare than the original. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L12-8-night-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L12-8-night-large.jpg) |
| Night · L14-12 | 5/10 | The ochre IF band and orange MEM band stay distinct, but white equations on blue and green are still harder to read than the original. Night does not recover the fine text. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L14-12-night-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L14-12-night-large.jpg) |
| Night · L18-38 | 7/10 | Orange and cyan remain distinct against the lower paper luminance. Orange edges feel brighter by contrast, and the pin labels still need the large view. The original is easier for tiny black labels and much brighter overall. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L18-38-night-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L18-38-night-large.jpg) |
| Night · L16-17 | 8/10 | The white-on-blue headers and lighter footnotes in large view remain usable. Cell values at panel size are still tiny. The darker surround is more comfortable than the pale original. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L16-17-night-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L16-17-night-large.jpg) |
| Light + Dark · L12-8 | 6/10 | The slide has the same Dark palette and green italic weakness. The light surrounding page makes the image feel inset, and its dark paper is much less bright than Original. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L12-8-light-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L12-8-light-dark-large.jpg) |
| Paper + Dark · L12-8 | 6/10 | The slide keeps the charcoal palette against the cream page. There is no cream tint over the slide. The green italics remain hard to read at panel size compared with Original. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L12-8-paper-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots2/L12-8-paper-dark-large.jpg) |

## Defects in priority order

1. **P1 · Low-contrast instructional text (83).** In Part 1 choose Dark and Match theme, turn on Slides and open L12-8. Compare “single” and “not practical” on the panel with the per-slide Original. Open L14-12 and compare the IF colour and ID, EX and MEM formula text with Original. L7-9’s green explanation and orange callout emphasis are the weakest additional examples.
2. **P2 · First uncached request exceeds the main-thread budget (92).** With a fresh Part 1 page and Slides off, call the release transform for L12-8 with Dark and full size. Time the promise with `performance.now()` and collect `longtask` entries overlapping that interval. The tested run took 418.1 ms with a 62 ms main-thread task. The next two uncached calls took 41.9 and 19.4 ms.
3. **P2 · The bright original persists under the Dark fade (85).** In Dark theme, show L12-8 and select Slide colours → Original. Then select Dark while sampling both layers on animation frames. The original remained opaque as the dark image began fading in, so paper exceeded the strict brightness threshold during the intended transition. Once settled, there were no sampled original frames during the 20 steps or the clean Dark startup.

## Console and cleanup

Extension console reads showed zero errors and zero warnings in the notes windows, popup and helper. Startup and fallback instrumentation recorded zero uncaught errors or unhandled rejections. Closed all QA tabs, cleared scoped QA storage, and stopped the loopback server. No release build or repository source was edited.
