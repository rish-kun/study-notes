# Dark slides QA round 4

**15 PASS, 2 FAIL, 1 not checked.** Check 83 still fails on L14-12’s smallest table formulas in the notes panel. Check 87 still fails on a 694 ms task attributed to the Dark decoder during the Part 1 filmstrip sweep. Thumbnail latency passed on both decks. L1-31 Dark was the only score drop, from 8 to 7.5.

Tested the loopback release copies through the Helium extension. SHA-256 prefixes were `8c7b94c5` for Part 1 and `bf2bd406` for Part 2. The filmstrip observations used the release HTML, a same-origin QA driver, and buffered Long Tasks and Long Animation Frames observers within the notes window. The driver cleared the scoped Part 1 and Part 2 storage keys and `comparc:course-prefs` for clean runs. [Round 3 report](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/QA3.md)

## Acceptance checks

| Check | Result | Round 4 evidence |
| --- | --- | --- |
| 79 · Aa panel and keyboard | **PASS** | Theme → Slide colours → Diagram style. Tab moved from Match theme to Original to Dark. Shift Tab returned to Original. Exactly one of the three enabled choices was pressed. Each had a title. |
| 80 · Match theme | **PASS** | Light used a white WebP with neither dark attribute. Dark set `html[data-slides="dark"]` and both image and box `data-dk`. The Dark match-theme selection reached the BMP in 7 ms in the warmed matrix run. Dark and Night paper bytes were exactly `#1c1f23` and `#131416`. |
| 81 · Theme and colour matrix | **PASS** | All 12 combinations matched. Light and Paper used white WebP for Match theme and Original. Dark and Night used palette BMPs for Match theme and white WebP for Original. Explicit Dark used palette BMPs in all four themes. Paper’s cream overlay computed to `block` with Original and `none` with Dark. |
| 82 · CSS filters | **PASS** | All six converted combinations computed to `filter: none`. Dark + Original used `brightness(0.88)` and Night + Original used `brightness(0.7)`. |
| 83 · Coloured text and fills | **FAIL** | L14-12’s IF reads bronze, MEM reads rust-orange, and EX reads green. The heavier formulas help in both palettes. At 350 px the tiny operands, register indices, and shifts in ID, EX, and MEM still require the large view. L12-8’s red, blue, green, and navy read correctly, and L18-38’s orange, amber, and cyan routes remain distinct. [Datapath panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L18-38-dark-panel.jpg) |
| 84 · Kept cover, photo, tables, and figures | **PASS** | L1-1 was evenly dimmed with no Original toggle. L1-2 retained the tower and clean seam into the dark caption. L16-17 kept white-on-blue headers and a dark table body. The book covers and chart had clean perimeters. [Cover](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L1-1-dark-panel.jpg) · [Photo](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L1-2-dark-panel.jpg) · [Table](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L16-17-dark-panel.jpg) · [Books](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L1-4-dark-panel.jpg) · [Chart](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L1-8-dark-panel.jpg) |
| 85 · No white frame | **PASS** | The outgoing Original was visible during the accepted fade. Across 104 sampled frames during 20 `]` steps, every front was a Blob, with zero WebP underlayers or white boxes. Both startup traces showed charcoal before the first BMP. |
| 86 · Crossfade | **PASS** | At 59 ms from the click the incoming BMP had opacity 0 and the outgoing WebP had opacity 1. The BMP reached opacity 1 at 196 ms. CSS reported `0.14s`. Reduced-motion behaviour was not checked (extension limit). |
| 87 · Dark thumbnails and responsiveness | **FAIL** | Both held sweeps rendered the entire deck. Every Dark opening or final visible segment finished within 1.46 s, and no Original thumbnail was sampled. One L18 14-step sweep recorded a 694 ms task attributed to the Dark decoder. The scrubber and slide-link handlers each rendered a Blob with `data-dk`. Physical pointer hover was not checked (extension limit). |
| 88 · Per-slide Original | **PASS** | On L12-8 the pressed toggle persisted across a step away and back and a reload. The large-view toggle was also pressed. Pressing it cleared `["L12-8"]` to `[]` and returned to the BMP. |
| 89 · Shift T | **not checked (extension limit)** | The plain shortcut yielded a trusted Shift event without a `KeyT`. Alt Shift T delivered a trusted `KeyT`. Injecting plain Shift T exercised Match theme → Original → Dark and preserved Dark with Slides hidden, showing the expected notice. Help listed both shortcuts. |
| 90 · One-time hint | **PASS** | Clean Dark showed the line 8.48 s after Slides was enabled and removed it 6.01 s later. Shared storage recorded the hint and the reload showed no repeat. Clean Light showed no dark-slide line in 16 s and stored no dark-slide hint flag. |
| 91 · Slides window and both part hops | **PASS** | Part 1 on L12-8 rendered Original, exact Dark, and exact Night in 39, 41, and 258 ms from the handler click. Part 2 on L21-2 showed the Original, Dark, and Night transitions within 407, 509, and 700 ms measured across extension input and readback. The popup Original override appeared on the returned Part 1 notes card. Native course links moved the live popup Part 2 → Part 1 → Part 2 while preserving Night. |
| 92 · Uncached transform timing | **PASS** | Neither cold run had a reported long task overlapping any of the six uncached requests, including the first request after load and L7-25. See timing table. CPU throttling at 4× was not checked (extension limit). |
| 93 · Traversal, memory, and cache | **PASS** | All 339 distinct Part 1 positions in 1.84 s, with the final 1280 px BMP at 2.15 s. The queue peaked at 5 and settled empty. Used heap fell from 549 MB on arrival to 531 MB after 5 s. There were 6 full live URLs after traversal, 8 after the sweeps, and up to 88 live thumbnails. No job failed. |
| 94 · BMP support | **PASS** | Helium displayed a Blob with signature `BM` and a 1280 × 720 header. The panel, large view, and linked slides window showed `naturalWidth = 1280`. |
| 95 · Blocked pixel paths | **PASS** | Removing ImageDecoder and returning zeroes from canvas readback before bootstrap produced `source: "off"` and canvas deviation 255. Dark showed original WebP with `brightness(0.88)`. All three choices were disabled, the unavailable label appeared, and the error/rejection observer stayed empty. |
| 96 · Shared preference, first paint, and print source | **PASS** | With shared Dark, Part 1 set `data-slides` at 169 ms before its first sampled frame at 318 ms. Part 2 set it at 118 ms before its first sample at 237 ms. The first boxes were charcoal and the first front images were BMPs. Converted slides in both popup parts supplied an original WebP for print. Native print preview was not checked (extension limit). |

The matrix used L12-8 at slide coordinate (20, 400). Converted pixels were read directly from the uncompressed BMP’s padded BGR rows before CSS filters. Original pixels came from canvas readback and were all [255, 255, 255]. The decoder reported `BGRX, lossy I420` with zero deviation in both canaries.

## Filmstrip measurements

The test opened the large view three times in Original and three times in Dark on each deck. Dark opening 1 used cold thumbnails and openings 2–3 reused their cache. The viewport was 1260 × 799 for L18 and 1920 × 1015 for L37, constant within each comparison. Opening times are measured from the click until all thumbnails intersecting the visible strip by more than 5 CSS px have decoded. The opening task window extends through the 3 s sample. `<50` means the Long Tasks observer returned no entry in that window. [Part 1 filmstrip](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/a-filmstrip.jpg) · [Part 2 filmstrip](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/b-filmstrip.jpg)

| Deck mode and run | Strip mount | Visible ready | Pending at 1 s / 3 s | Longest task | Long frames duration / blocking |
| --- | --- | --- | --- | --- | --- |
| A Original 1 | 139.7 ms | 197.4 ms | 0 / 0 | 101 ms | 109.1 / 58.9 ms |
| A Original 2 | 157.4 ms | 191.6 ms | 0 / 0 | 99 ms | 102.8 / 52.6 ms |
| A Original 3 | 70.1 ms | 121.1 ms | 0 / 0 | <50 ms | 211.7 / 0.0 ms |
| A Dark 1 | 108.0 ms | 1055.5 ms | 2 (29–30) / 0 | 107 ms | 123.0 / 67.8 ms |
| A Dark 2 | 62.4 ms | 62.8 ms | 0 / 0 | 53 ms | — |
| A Dark 3 | 134.8 ms | 137.3 ms | 0 / 0 | 80 ms | — |
| B Original 1 | 38.2 ms | 52.1 ms | 0 / 0 | 145 ms | 153.6 / 95.9 ms |
| B Original 2 | 32.7 ms | 47.5 ms | 0 / 0 | 144 ms | 144.2 / 94.2 ms |
| B Original 3 | 29.0 ms | 43.0 ms | 0 / 0 | 130 ms | 130.5 / 80.4 ms |
| B Dark 1 | 31.5 ms | 252.1 ms | 0 / 0 | 145 ms | 145.8 / 95.7 ms |
| B Dark 2 | 37.3 ms | 37.7 ms | 0 / 0 | <50 ms | — |
| B Dark 3 | 31.9 ms | 32.3 ms | 0 / 0 | <50 ms | — |

For the held sweep, each segment stayed in view until all its thumbnails were ready. The strip then returned to the start and held near slide 20, with slide 19 partly visible. The two quick sweeps used 8 intervals at 125 ms and 14 intervals at 625 ms, then held at the far end. The driver sampled the 1 s and 3 s points at opening and at the final held position. At intermediate held segments the visible thumbnails all finished in under 1 s. For quick sweeps, only the final held segment was timed to completion. The fast sweep can skip positions between stops.

| Sweep | Opening ready | Opening pending at 1 s / 3 s | Slowest timed scroll segment | Final view ready (slides) | Final pending at 1 s / 3 s | Longest opening / scroll task | Ready in whole strip at end |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A Dark held | 761.1 ms | 0 / 0 | 353.8 ms | 0.1 ms (19–28) | 0 / 0 | 215 ms / <50 ms | 62/62 |
| A Dark 8-step | 617.9 ms | 0 / 0 | 367.3 ms | 367.3 ms (54–62) | 0 / 0 | 69 ms / 59 ms | 55/62 |
| A Dark 14-step | 754.0 ms | 0 / 0 | 126.1 ms | 126.1 ms (54–62) | 0 / 0 | 59 ms / 694 ms | 62/62 |
| B Dark held | 196.4 ms | 0 / 0 | 153.8 ms | 0.1 ms (19–30) | 0 / 0 | 138 ms / <50 ms | 88/88 |
| B Dark 8-step | 208.5 ms | 0 / 0 | 152.7 ms | 152.7 ms (78–88) | 0 / 0 | 157 ms / <50 ms | 86/88 |
| B Dark 14-step | 316.6 ms | 0 / 0 | 78.1 ms | 78.1 ms (78–88) | 0 / 0 | 136 ms / <50 ms | 88/88 |
| A Dark 14-step repeat | 1456.3 ms | 4 (27–30) / 0 | 272.9 ms | 272.9 ms (54–62) | 0 / 0 | 129 ms / 812 ms | 62/62 |
| A Original 14-step control | 598.6 ms | 0 / 0 | 26.0 ms | 26.0 ms (54–62) | 0 / 0 | 140 ms / 314 ms | 62/62 |

### Long task attribution

- **L18 Dark, first 14-step sweep.** The 694 ms task overlapped a 698.1 ms Long Animation Frame with 647.5 ms blocking. The frame had one script, a `Promise.resolve` continuation, at character 20227087 of the release module. The UTF-16 offset maps to `ImageDecoder.decode({frameIndex:0})` in the Dark WebP path, which resumes into plane readback and conversion. The attribution places the stall in the decoder continuation. The trace cannot apportion the time among its JavaScript, browser work, and any garbage collection during the callback.
- **L18 Dark, held opening.** The 215 ms task began 3.5 ms before the click. Its 221.9 ms frame had 170.8 ms blocking and an anonymous `TimerHandler:setTimeout`. There was no Dark function in its script attribution. The figure Expand control, which also mounts an overlay, recorded one 96 ms task.
- **Matched L18 repeat and Original control.** At the same viewport the repeat Dark sweep reached 812 ms. Its 876.1 ms frame had 775.6 ms blocking and an empty script list. The Original control hit 314 ms with an empty script list and 264.8 ms frame blocking. These runs establish that a long scroll task can occur with either mode. The 694 ms Dark decoder attribution is the basis for the check 87 failure.
- **L37.** Original opening maxima were 130–145 ms. Dark opening maxima were below 50–157 ms, and there was no reported long task in any sweep after the opening interval.

### Queue and cache

Both held sweeps reached every thumbnail. Round 3’s L18 slides 20–24 remained pending after 4.52 s. In round 4 the final return to that range was already warm. The slowest cold held segments were 353.8 ms on L18 and 153.8 ms on L37. No WebP thumbnail was sampled in Dark. Original mounted with zero assigned thumbnail sources and filled the on-screen region via lazy loading.

End-of-sweep counters come from `__slideDarkStats()`. Queue peaks and peak `.waiting` samples were observed at animation-frame cadence. Both `jobs.queued` and `jobs.urgent` were 0 at the end of every run, `jobs.running` was null, and `.waiting` was `[]`. Viewport jobs generally appeared in slide order ahead of near neighbours, with warm full-size jobs trailing once the viewport observer had run.

| Sweep | Peak queued | Peak waiting length | Jobs made / dropped / stopped / failed | Full entries / live | Thumb entries / live | Last transform |
| --- | --- | --- | --- | --- | --- | --- |
| A Dark held | 16 | 16 | 82 / 34 / 2 / 0 | 8 / 8 | 62 / 62 | L18-62, m2, 14.2 ms |
| A Dark 8-step | 12 | 12 | 76 / 38 / 4 / 0 | 8 / 8 | 55 / 55 | L18-53, m2, 22.8 ms |
| A Dark 14-step | 13 | 13 | 83 / 34 / 1 / 0 | 8 / 8 | 62 / 62 | L18-62, m2, 30.8 ms |
| B Dark held | 12 | 12 | 99 / 14 / 1 / 0 | 8 / 8 | 88 / 88 | L37-88, m2, 13.4 ms |
| B Dark 8-step | 13 | 13 | 97 / 15 / 2 / 0 | 8 / 8 | 86 / 86 | L37-77, m2, 11.3 ms |
| B Dark 14-step | 13 | 13 | 98 / 14 / 2 / 0 | 8 / 8 | 88 / 88 | L37-88, m2, 15.2 ms |
| A Dark 14-step repeat | 16 | 16 | 83 / 34 / 1 / 0 | 8 / 8 | 62 / 62 | L18-62, m2, 78.1 ms |
| A Original 14-step control | 0 | 0 | 0 / 0 / 0 / 0 | 0 / 0 | 0 / 0 | — |

<details>
<summary>Peak waiting order by sweep</summary>

The lists show the pending IDs in actual queue order. One job can already be running.

```text
A Dark held
["thumb:L18-22|dark", "thumb:L18-23|dark", "thumb:L18-24|dark", "thumb:L18-25|dark", "thumb:L18-26|dark", "thumb:L18-27|dark", "thumb:L18-28|dark", "thumb:L18-29|dark", "thumb:L18-30|dark", "thumb:L18-21|dark", "thumb:L18-31|dark", "thumb:L18-32|dark", "full:L18-31|dark", "full:L18-29|dark", "full:L18-32|dark", "full:L18-28|dark"]

A Dark 8-step
["thumb:L18-22|dark", "thumb:L18-23|dark", "thumb:L18-24|dark", "thumb:L18-25|dark", "thumb:L18-26|dark", "thumb:L18-27|dark", "thumb:L18-28|dark", "thumb:L18-29|dark", "thumb:L18-30|dark", "thumb:L18-21|dark", "thumb:L18-31|dark", "thumb:L18-32|dark"]

A Dark 14-step
["thumb:L18-22|dark", "thumb:L18-23|dark", "thumb:L18-24|dark", "thumb:L18-25|dark", "thumb:L18-26|dark", "thumb:L18-27|dark", "thumb:L18-28|dark", "thumb:L18-29|dark", "thumb:L18-30|dark", "thumb:L18-20|dark", "thumb:L18-21|dark", "thumb:L18-31|dark", "thumb:L18-32|dark"]

B Dark held
["thumb:L37-21|dark", "thumb:L37-22|dark", "thumb:L37-23|dark", "thumb:L37-24|dark", "thumb:L37-25|dark", "thumb:L37-26|dark", "thumb:L37-27|dark", "thumb:L37-28|dark", "thumb:L37-29|dark", "thumb:L37-30|dark", "thumb:L37-31|dark", "thumb:L37-32|dark"]

B Dark 8-step
["thumb:L37-20|dark", "thumb:L37-21|dark", "thumb:L37-22|dark", "thumb:L37-23|dark", "thumb:L37-24|dark", "thumb:L37-25|dark", "thumb:L37-26|dark", "thumb:L37-27|dark", "thumb:L37-28|dark", "thumb:L37-29|dark", "thumb:L37-30|dark", "thumb:L37-31|dark", "thumb:L37-32|dark"]

B Dark 14-step
["thumb:L37-20|dark", "thumb:L37-21|dark", "thumb:L37-22|dark", "thumb:L37-23|dark", "thumb:L37-24|dark", "thumb:L37-25|dark", "thumb:L37-26|dark", "thumb:L37-27|dark", "thumb:L37-28|dark", "thumb:L37-29|dark", "thumb:L37-30|dark", "thumb:L37-31|dark", "thumb:L37-32|dark"]

A Dark 14-step repeat
["thumb:L18-22|dark", "thumb:L18-23|dark", "thumb:L18-24|dark", "thumb:L18-25|dark", "thumb:L18-26|dark", "thumb:L18-27|dark", "thumb:L18-28|dark", "thumb:L18-29|dark", "thumb:L18-30|dark", "thumb:L18-20|dark", "thumb:L18-21|dark", "thumb:L18-31|dark", "thumb:L18-32|dark", "full:L18-29|dark", "full:L18-32|dark", "full:L18-28|dark"]

A Original 14-step control
[]
```

</details>

<details>
<summary>All Long Animation Frames over 100 ms</summary>

Start is relative to the opening click. Layout start is relative to the start of the frame. All numeric columns use milliseconds.

| Run and interval | Start | Duration | Blocking | Layout start | Scripts |
| --- | --- | --- | --- | --- | --- |
| a-original-1 open | -0.9 | 109.1 | 58.9 | 102.4 | TimerHandler:setTimeout (101.4 ms) |
| a-original-2 open | -1.2 | 102.8 | 52.6 | 99.8 | TimerHandler:setTimeout (99.2 ms) |
| a-original-3 open | +354.9 | 211.7 | 0.0 | 211.7 | — |
| a-dark-1 open | +175.3 | 123.0 | 67.8 | 122.7 | Scheduler.yield.then · CompArch_Notes_L1_L20.html@20228844 (107.5 ms) |
| b-original-1 open | +428.0 | 153.6 | 95.9 | 153.5 | — |
| b-original-2 open | +433.8 | 144.2 | 94.2 | 144.0 | — |
| b-original-3 open | +428.2 | 130.5 | 80.4 | 130.3 | — |
| b-dark-1 open | +419.7 | 145.8 | 95.7 | 145.6 | — |
| a-held open | -3.5 | 221.9 | 170.8 | 219.0 | TimerHandler:setTimeout (215.3 ms) |
| a-quick8 open | +464.4 | 101.2 | 15.1 | 100.7 | Promise.resolve · CompArch_Notes_L1_L20.html@20227087 (56.4 ms)<br>Scheduler.yield.then · CompArch_Notes_L1_L20.html@20228844 (7.9 ms) |
| a-quick8 scroll | +5242.6 | 108.3 | 48.2 | 98.1 | TimerHandler:setTimeout (40.0 ms) |
| a-quick8 scroll | +5370.7 | 120.1 | 60.0 | 101.1 | TimerHandler:setTimeout (51.9 ms) |
| a-quick8 scroll | +5512.8 | 130.1 | 61.1 | 118.0 | TimerHandler:setTimeout (41.1 ms) |
| a-quick8 scroll | +5662.8 | 139.1 | 49.0 | 128.8 | TimerHandler:setTimeout (49.8 ms) |
| a-quick8 scroll | +5823.0 | 100.1 | 30.0 | 100.0 | TimerHandler:setTimeout (39.4 ms) |
| a-quick14 scroll | +11414.8 | 698.1 | 647.5 | 697.6 | Promise.resolve · CompArch_Notes_L1_L20.html@20227087 (694.1 ms) |
| a-quick14 scroll | +12406.8 | 101.2 | 20.9 | 82.2 | — |
| a-quick14 scroll | +12529.0 | 102.4 | 28.4 | 94.5 | TimerHandler:setTimeout (70.1 ms) |
| a-quick14 scroll | +14310.0 | 130.0 | 51.0 | 120.0 | TimerHandler:setTimeout (41.0 ms) |
| b-held open | +420.4 | 138.6 | 88.5 | 138.5 | — |
| b-quick8 open | +414.6 | 166.9 | 107.9 | 166.7 | — |
| b-quick14 open | +437.7 | 141.5 | 86.4 | 141.3 | — |
| a-quick14-dark-repeat open | +1016.8 | 131.6 | 80.2 | 131.4 | — |
| a-quick14-dark-repeat scroll | +3163.6 | 143.3 | 93.2 | 143.0 | — |
| a-quick14-dark-repeat scroll | +5351.2 | 132.7 | 82.7 | 132.6 | — |
| a-quick14-dark-repeat scroll | +6624.3 | 405.1 | 354.3 | 405.0 | — |
| a-quick14-dark-repeat scroll | +7098.0 | 129.6 | 78.7 | 129.0 | — |
| a-quick14-dark-repeat scroll | +10749.4 | 876.1 | 775.6 | 875.9 | — |
| a-quick14-dark-repeat scroll | +11685.2 | 276.5 | 226.4 | 276.3 | — |
| a-quick14-dark-repeat scroll | +12035.2 | 116.5 | 0.0 | 116.4 | Promise.resolve · CompArch_Notes_L1_L20.html@20227087 (21.4 ms)<br>Scheduler.yield.then · CompArch_Notes_L1_L20.html@20228844 (26.6 ms)<br>Scheduler.yield.then · CompArch_Notes_L1_L20.html@20228844 (8.4 ms) |
| a-quick14-dark-repeat scroll | +13703.5 | 457.4 | 407.3 | 457.3 | — |
| a-quick14-dark-repeat scroll | +14581.7 | 117.8 | 62.7 | 117.7 | — |
| a-quick14-dark-repeat scroll | +14699.6 | 522.3 | 467.4 | 520.7 | — |
| a-quick14-original-control open | +2833.3 | 141.1 | 90.9 | 140.8 | — |
| a-quick14-original-control scroll | +3679.1 | 314.7 | 264.8 | 314.7 | — |
| a-quick14-original-control scroll | +4400.8 | 125.1 | 75.1 | 125.0 | — |
| a-quick14-original-control scroll | +5740.8 | 111.1 | 61.0 | 111.0 | — |
| a-quick14-original-control scroll | +7069.0 | 183.4 | 0.0 | 183.2 | — |
| a-quick14-original-control scroll | +8403.8 | 123.3 | 68.3 | 123.3 | — |
| a-quick14-original-control scroll | +11245.9 | 116.0 | 66.0 | 116.0 | — |

</details>

## Uncached transform timings

The QA helper exposed the release module’s internal `darkUrl` and cache peek without changing the release copy. Each request was verified uncached. Both runs used a cold palette. The immediate run requested L12-8 at 787 ms after navigation and the settled run at 4215 ms. The first request included 108.9 ms or 118.7 ms of palette setup respectively. L7-25 remained under the task budget despite taking 73–79 ms end to end.

| Slide | First available run | Settled after load | Longest pass slice, immediate / settled |
| --- | ---: | ---: | ---: |
| L12-8 | 166.3 ms | 167.8 ms | 6.1 / 6.1 ms |
| L1-40 | 359.5 ms | 44.6 ms | 3.9 / 4.1 ms |
| L18-30 | 19.1 ms | 19.7 ms | 1.5 / 1.4 ms |
| L7-25 | 73.2 ms | 79.1 ms | 12.3 / 10.1 ms |
| L14-12 | 49.9 ms | 26.5 ms | 4.3 / 4.4 ms |
| L18-38 | 26.8 ms | 22.9 ms | 4.1 / 3.1 ms |

Every request used `m2`. Neither run recorded a Long Tasks entry overlapping a request. The immediate L1-40 spent 324.6 ms in the pixel acquisition stage with no overlapping Long Tasks entry.

## Visual scores

Scores out of 10 reflect reading in a dim room, with panel legibility weighted most. Round 4 slides rendered at 350 × 197 px in the notes panel and 851 × 479 px in the large view, close to the 350–355 px panel and 867 px large view in round 3. The screenshots trim a 1–2 px border. Round 3 reported no numerical Night score for L1-6.

| Palette | Slide | QA3 /10 | QA4 /10 | Panel and large-view judgment | Screenshots |
| --- | --- | ---: | ---: | --- | --- |
| Dark | L14-12 | 4 | **5** | Boldened ID, EX, and MEM type is easier to locate. At panel size I still lose small register indices and operators in the blue, green and rust rows. The large view resolves the formulas, including the EX branch and jump columns. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L14-12-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L14-12-dark-large.jpg) |
| Dark | L1-6 | 8 | **9** | The lime box reads green, and the lower quote takes less effort. The large view shows the original thin orange outline and the pale inner rim is gone. The small attribution remains tight against the bottom border. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L1-6-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L1-6-dark-large.jpg) |
| Dark | L7-9 | 6 | **7** | The greener callout separates the salmon emphasis from the fill. The small bit-column digits and italic emphasis still take attention at panel size. The bit columns and both callout colours read in the large view. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L7-9-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L7-9-dark-large.jpg) |
| Dark | L1-31 | 8 | **7.5** | The lighter, greener Sequence 1 block gives the salmon heading and the small CPI text slightly less separation at panel size. Its little square bullets are still faint. The table and both calculations read clearly enlarged. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L1-31-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L1-31-dark-large.jpg) |
| Dark | L12-8 | 7 | **7** | The red, blue, green, and navy retain their separation. The green italic words and small blue sub-bullets still take attention in the panel. Every line reads in the large view. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L12-8-dark-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L12-8-dark-large.jpg) |
| Night | L14-12 | 4 | **5** | The stronger lettering helps across the darker fills. The smallest ID and EX notation still needs enlargement. The bronze IF and orange-brown MEM remain distinct from the blue and green rows, and the equations resolve in the large view. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L14-12-night-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L14-12-night-large.jpg) |
| Night | L1-6 | Unscored | **9** | The upper fill is green and the lower quote is more legible than in round 3’s qualitative notes. The outline is thin and consistent. The attribution and smaller lines benefit from the large view. | [Panel](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L1-6-night-panel.jpg) · [Large](/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/qa/shots4/L1-6-night-large.jpg) |

## Defects in priority order

1. **P1 · L14-12 formulas still need enlargement (83).** Both themes gained one point. At panel size the ID register numbers, EX shift notation, and parts of the MEM formulas are still too small to read reliably. The large view resolves them.
2. **P2 · A fast L18 sweep can still stall (87).** One 694 ms task was attributed to the Dark decoder. The repeat reached 812 ms without script attribution, and the Original control reached 314 ms without script attribution. Visible thumbnails met the latency target in every run.
3. **P3 · L1-31’s left block lost some panel contrast.** The greener fill slightly reduces separation around the salmon Sequence 1 heading and small text. The score fell from 8 to 7.5. L18-38’s orange junctions also retain a bright edge and some pin labels still need enlargement.

## Console and cleanup

The Helium console returned zero errors and zero warnings for the two release parts, the slides windows, and the QA helper. Startup, blocked-path and traversal instrumentation returned no app errors or unhandled rejections. The loopback server logged a missing favicon from the initial helper load.

Scoped QA storage was cleared, the viewport override reset, the QA tabs closed, and both loopback servers stopped. The release HTML and repository source files were left intact.
