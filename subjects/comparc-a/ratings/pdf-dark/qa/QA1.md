# Dark slides browser QA

**Helium result: 1 PASS, 10 FAIL, 7 not checked.** Tested both release HTML files on one origin at `127.0.0.1:8765` in Helium (Chromium 158, macOS). Verified SHA-256 prefixes `1c0f5cbd` for part 1 and `61626a83` for part 2. Temporary route aliases pointed to the same release files so that the native Part 2 link and window hop could run.

When either build requests dark pixels, Helium's canvas readback fails the build's exact-colour test. The documented fallback keeps the original WebP, removes `html[data-slides]` and disables the three Slide colours buttons. FAIL records a user-facing requirement contradicted in this session. Measurements that depend on a converted slide are marked not checked.

## Checks 79–96

| Check | Result | Browser evidence |
| --- | --- | --- |
| 79 · Aa row and keyboard | **FAIL** | Theme → Slide colours → Diagram style was the observed order in Dark. Match theme alone was pressed and all three titles matched the spec. With Slides on all three buttons were disabled. Tab from the last Theme button landed on Diagram style → Dark. |
| 80 · Match theme | **FAIL** | Light showed a `data:image/webp` front image with no `data-dk` or `html[data-slides]`, as expected. Dark and Night stayed in the same original-source state. On L12-8, a paper point near slide coordinate (20, 400) in the rendered JPEG measured `#e0e0e0` in Dark and `#b2b2b2` in Night. The requested palette values were `#1c1f23` and `#131416`. See the independent canary probe for the channel discrepancies that affected exact canvas pixel comparisons. |
| 81 · Theme × Slide colours matrix | **FAIL** | All 12 combinations retained original WebP and omitted `data-dk`. The six combinations that should have been dark failed. The Paper box's `::after` computed to `display: block` in both Paper + Original and Paper + Dark. The observed matrix is below. |
| 82 · CSS filters | not checked (no converted front image) | Original in Dark computed as `brightness(0.88)`. The four original combinations produced the expected filters and overlay. |
| 83 · Transformed text and fill colours | not checked (no converted pixels) | L12-8, L14-12 and L18-38 were captured in both views. Their displayed colours came from the original WebP. See the visual observations below. |
| 84 · Kept slide, photo, table and covers | **FAIL** | L1-1 showed the dimmed original without a per-slide Original toggle. L1-2 kept the photo and the bright lower text panel. L16-17 kept its blue headers and light table body. L1-4 showed the source book covers on bright paper. Photo seams and rims introduced by conversion could not be judged. |
| 85 · No white frame | not checked (no first dark slide) | Could not sample the Original → Dark transition or 20 dark steps. A seeded startup trace showed `data-slides="dark"` before the box existed, then an original front after the attribute cleared. This did not establish 60 fps or dark-reload acceptance. |
| 86 · Variant crossfade | not checked (no variant swap) | Selecting Dark left the original source in front and disabled the row. There was no converted incoming layer to time. Reduced-motion emulation was not checked (extension limit). |
| 87 · Dark thumbnails | **FAIL** | The largest deck, L18, had 62 filmstrip images with original WebP sources, zero `data-dk` and zero `blob:` sources, both on opening and after selecting the last item. Loaded widths rose from 20 to 35 items. Scrubber and link hover, and the 200 ms performance criterion, were not checked (extension limit). |
| 88 · Per-slide Original toggle | **FAIL** | On L12-8 with Dark selected, the per-slide Original button was absent from the card and large view. The UI did not provide an override to write to `comparcanotes:slideorig` and test across visits. |
| 89 · Shift T | **FAIL** | Shift+T left the slide and row unchanged. Option+Shift+T with Slides on showed “Dark slides are not available in this browser.” With Slides hidden it showed “The slides are hidden. ⌥L shows them.” Help lists both shortcuts. |
| 90 · One-time message | **FAIL** | In a clean test origin, selecting Dark theme and turning Slides on displayed the existing “The slide follows your reading” line. The new dark-slide hint never appeared. It also did not appear on reload or in clean Light. The canvas fallback was active in Dark. |
| 91 · Separate window and part hop | **FAIL** | The window opened and applied Night and Dark site themes within observed bounds of 419 ms and 815 ms, including automation latency. Filters changed to `brightness(0.7)` and `brightness(0.88)`. Both windows showed originals. The actual Part 2 link moved both windows to Part 2 and the popup showed L21-1. The popup Original toggle and converted variant were absent. |
| 92 · Uncached transform timing | not checked (canvas canary rejected the transform) | No dark transform ran for a plain slide, L1-40 or L18-30. CPU throttling and an equivalent performance recording were not checked (extension limit). |
| 93 · All-slide dark memory | not checked (no dark cache activity) | The instrumented release reported `{full:{entries:0,live:0},thumb:{entries:0,live:0},queued:0}`. A full traversal of originals would leave dark-cache behavior untested. |
| 94 · Blob BMP on a dark slide | not checked (no BMP generated by the release) | The displayed original had natural dimensions of 1280 × 720. No transformed Blob URL was generated. Helium was the available browser. |
| 95 · Blocked canvas fallback | **PASS** | A temporary same-origin test frame patched `getImageData()` before boot, returning zeroed `ImageData`. It was invoked once. Original WebP decoded to 1280 px, the filter was `brightness(0.88)`, all three buttons were disabled, and “Dark slides are not available in this browser.” appeared. The monitored frame recorded zero errors or warnings. Both release files remained unchanged. |
| 96 · Shared choice and first paint | **FAIL** | After seeding shared `sections.slides.tone` to `dark` on the test origin, top-level Part 2 pressed Dark. In an instrumented Part 2 load, the attribute appeared at 195.9 ms and the first sampled animation frame at 319.3 ms had `data-slides="dark"` with no slide box yet. The attribute cleared at 735.5 ms. The 745.1 ms frame showed an original WebP front. A UI-to-UI Dark handoff could not be verified because the feature became unavailable. Print preview was not checked (extension limit). |

### Settings matrix

All 12 cells used original WebP in Helium. “Disabled” means the build's canvas check ran and disabled the row.

| Site theme | Match theme | Original | Dark |
| --- | --- | --- | --- |
| Light | No filter | No filter | Disabled, no filter |
| Paper | Cream overlay | Cream overlay | Disabled, cream overlay |
| Dark | Disabled, brightness 0.88 | Brightness 0.88 | Disabled, brightness 0.88 |
| Night | Disabled, brightness 0.70 | Brightness 0.70 | Disabled, brightness 0.70 |

## Visual review

All 26 slide captures show the original fallback. The nine Dark, three Night and one Light with Dark selected pairs document the student experience on this profile. Panel crops are approximately 542 × 304 px. The enlarged image area is 1098 × 618 px. Converted-slide colour fidelity, noise, haloing and reading comfort remain unverified.

| Theme and slide | What is visible | Screenshots |
| --- | --- | --- |
| Dark · L12-8 | Red, blue, green and navy remain distinguishable. The smallest navy bullets and green italics are easier in large view. White paper dominates the card at 0.88. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L12-8-dark-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L12-8-dark-theme-original-large.jpg) |
| Dark · L14-12 | The yellow, blue, green and orange rows retain their original code. Black microtext in the blue ID and WB rows is difficult at panel size. Large view clarifies it, though the dark-on-blue contrast stays weak. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L14-12-dark-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L14-12-dark-theme-original-large.jpg) |
| Dark · L18-38 | Cyan, yellow and orange routes remain distinct. Small register labels compete with wire crossings at panel size. Large view improves label legibility. The surrounding white is still bright. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L18-38-dark-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L18-38-dark-theme-original-large.jpg) |
| Dark · L18-30 | The thin gray datapath and tiny signal labels are faint at panel size. Large view helps with the labels and arrowheads. The mostly white margins are brighter than the diagram. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L18-30-dark-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L18-30-dark-theme-original-large.jpg) |
| Dark · L1-2 | The clock-tower photo looks natural with uniform dimming. There is a clean straight seam to the large bright lower band. The title remains readable and the lower band causes glare. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L1-2-dark-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L1-2-dark-theme-original-large.jpg) |
| Dark · L1-4 | Red headings and navy lines read clearly. The two book covers retain their source colours and hard edges. Fine print on the covers needs large view and the surrounding white remains bright. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L1-4-dark-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L1-4-dark-theme-original-large.jpg) |
| Dark · L16-17 | The blue headers and white labels remain distinct. Small table cells and footnotes crowd together in the panel. Large view helps, with the original pale table body and bright surround still visible. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L16-17-dark-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L16-17-dark-theme-original-large.jpg) |
| Dark · L7-9 | The bit values and red examples are clear. The fine green sentence and orange emphasis over the green callout are weaker in the panel. The larger view makes the wording easier to read. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L7-9-dark-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L7-9-dark-theme-original-large.jpg) |
| Dark · L1-1 | The sky, logo and clock tower look natural and uniformly dimmed. The white course title on navy reads well. The small name and department line benefit from large view. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L1-1-dark-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L1-1-dark-theme-original-large.jpg) |
| Night · L12-8 | The paper falls to gray. Red and green still read as red and green, but the fine green italics and smaller navy bullets feel softer at panel size. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L12-8-night-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L12-8-night-theme-original-large.jpg) |
| Night · L18-38 | Cyan, orange and yellow remain distinguishable and the page glares less. Dense small labels still need the large view. The dimmed original paper remains much brighter than the Night page. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L18-38-night-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L18-38-night-theme-original-large.jpg) |
| Night · L1-2 | The sky and tower are darker throughout and the lower pale band remains. Its black heading stays legible. The tower retains its original colours. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L1-2-night-theme-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L1-2-night-theme-original-large.jpg) |
| Light + Dark selected · L12-8 | Source colours and the small blue/navy text are visible. The paper is full white and the requested dark canvas never appears. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L12-8-light-theme-explicit-dark-original-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/L12-8-light-theme-explicit-dark-original-large.jpg) |

## Findings in priority order

1. **P1 · Both releases fall back in Helium.** Serve the unchanged HTML files on one loopback origin. Open either in Helium with clean test preferences. Choose the Dark site theme, turn Slides on and open Aa. The row disables and the front image retains its original WebP. A same-origin probe drew the app's four canary colours into a 2 × 2 canvas with `willReadFrequently: true`. Helium changed channels in all four swatches even though both `Blob` and `URL.createObjectURL` were available. This is the release's documented response to altered readback and prevents acceptance of converted slides in this profile. [Part 1 options](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/helium-fallback-options.jpg) · [Part 2 options](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/part-2-helium-fallback-options.jpg)
2. **P2 · The slide can stay full-bright with Dark selected.** In a fresh Light session, turn Slides on, open L12-8 and choose Slide colours → Dark. Dark stays pressed but becomes disabled. The original keeps its white paper pixel (`#ffffff` in the rendered crop) and the page drops `data-slides`. The same sequence in Paper retains the cream overlay. This is the fallback from P1 with the slide colour chosen independently of the site theme. [Light options](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots/light-theme-explicit-dark-fallback-options.jpg)

| Canary swatch | Expected RGBA | Helium RGBA |
| --- | --- | --- |
| Red | 255, 0, 0, 255 | 253, 1, 0, 255 |
| Green | 0, 255, 0, 255 | 0, 254, 0, 255 |
| Blue | 0, 0, 255, 255 | 2, 0, 253, 255 |
| Custom | 18, 52, 86, 255 | 17, 51, 87, 255 |

The 2 × 2 readings were identical with `willReadFrequently: false`. The same four swatches in a 128 × 128 canvas also diverged. The zero-read test exercised the fallback independently.

## Console and cleanup

- Captured console logs included repeated `Error: Could not establish connection. Receiving end does not exist.` during extension navigation. The same message occurred on the standalone canvas probe, which loads no study-notes code. A final log read found no warnings or errors in either release tab. The instrumented frames recorded no warnings or errors.
- The loopback server logged a 404 for the standalone diagnostic page's `/favicon.ico`. Both release files and the part-hop URLs returned 200 responses. Conditional reloads returned 304.
- Closed the QA tabs and popup, cleared the scoped QA storage keys and stopped the server. No release or repository source was edited.
