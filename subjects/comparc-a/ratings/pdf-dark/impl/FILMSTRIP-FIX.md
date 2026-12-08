# Dark slides: the filmstrip fix (check 87, defect P2)

Engineer: Opus. Inputs:
- `qa/QA3.md`: check 87 and P2;
- `impl/PERF-FIX.md` and `impl/M2-PORT.md`.

Paths are under `web-app/` unless they say otherwise.

Ground rules kept:
- nothing committed or installed, and no browser used;
- `skill/` untouched;
- `src/lib/slideDark.ts` and `slideDark.check.ts` not edited;
- the `/tmp` serve copies not rebuilt;
- no em or en dashes in any file I wrote (scan: 0).

## 1. What the long tasks are, and why thumbnails were pending

### 1.1 The dark pipeline does not make long tasks

Every step of a dark job is its own task:
- bytes, then the decoder is set up;
- the conversion;
- the downscale (now its own task, section 2);
- the pass, cut every 8 ms;
- the BMP.

I replayed the large view on the largest deck of each part in node (section 3), in the order the page runs it: the big slide, then every thumbnail.
- **Longest task: 12 to 16 ms** on a quiet run (L18: 62 slides; L37 in comparc-b: 88).
- A thumbnail job costs **10 to 15 ms of main thread in all** (p95 15, max 25).

QA3's own check 92 agrees: six uncached full-size jobs in Helium, with no long task overlapping any of them.

A 367 ms task would need this work to run about 25 times slower than node. M2-PORT saw that once, when V8 kept dropping the optimised code of one large function (since fixed by splitting it). This bench saw no such spike in three orders: thumbnails after a full slide, thumbnails first, and Night.

### 1.2 The 367 ms task at opening is most likely not dark at all

In Dark, the task that opens the large view runs:
- React mounting the panel, the 62 strip buttons and their thumbnails;
- the Modal's `showModal()`;
- the stage's layout effect (a `getComputedStyle`);
- 62 layout effects, each with one or two `getComputedStyle` calls to find the scrolling box;
- the style and layout work that follows. A modal dialog makes the rest of a 20 MB notes page inert, which can restyle the whole document.

The only dark work inside that task is:
- the stage job's start: `dataUriBytes`, which takes 0.0 to 0.3 ms in node;
- constructing one `ImageDecoder` (browser time; I could not measure it).

A thumbnail in Dark has no `src` until its BMP exists, so nothing is decoded at mount. **Opening in Original does all of the above too, plus 62 image loads from data URIs** (about 6 MB of base64), since a browser may load data URIs at once whatever `loading` says.

So I expect Original to be at least as slow to open. Section 5 item 1 asks the browser agent to compare the two.

### 1.3 The scroll long tasks (up to 1286 ms) are not explained by this code

During a sweep, this code runs:
- IntersectionObserver callbacks (each one a few map operations);
- one dark job at a time (tasks of 16 ms at most in node);
- a one-component React render when a thumbnail arrives.

None of these scales to a second. Candidates I cannot test without a browser:
- a major garbage collection on the 385 MB heap QA3 measured;
- rendering work;
- QA's own instrumentation and screenshot capture in the same tab.

Section 5 asks for Long Animation Frame entries, whose `scripts` list names the script and function behind a long frame.

### 1.4 Why visible thumbnails were still pending after 4.5 s (the real defect)

This is a scheduling bug, found by reading the code. It explains P2's "20 to 24 still pending" and the low dark counts in the quick sweeps:

1. **A thumbnail was never cancelled when scrolled away.**
   - `SlideThumb` asked for its job once, when it first came within 200 px, then stopped watching.
   - The want was aborted only on unmount, and the strip stays mounted while the view is open.
   - So a sweep queued every thumbnail it passed: all 62 of L18, each one urgent.
2. **Newest first.**
   - Urgent jobs ran newest first, a rule made for stepping through slides.
   - In a strip, the thumbnails you sweep back to (20 to 24) were asked for early. So they waited behind everything queued after them, and the ones on screen filled in right to left.
3. **No order between kinds.**
   - A thumbnail asked for after the stage's slide ran before it (the same newest-first rule).
   - So on opening, the big slide could wait behind every thumbnail on screen.

At about 25 to 40 ms a thumbnail job in Helium (decode plus about 15 ms of main thread, plus yields), a queue of 40 to 60 thumbnails is 1.5 to 2.5 s of work. A thumbnail at the back waits that long, and longer while full slides keep jumping ahead.

### 1.5 The questions of the brief

| Question | Finding |
|---|---|
| Do thumbnail jobs run M2 on a 1280 px frame? | No. `viaDecoder` downscales to 384 × 216 before the pass. `make()` runs `getDarkener(palette)` at thumbnail size with `scalePlan`'s plan, as SPEC says. Measured pass: 2.6 to 4 ms mean, up to 10 ms. |
| Is the full slide decoded for each thumbnail? | Yes, and it must be: the WebP has no smaller copy, and `ImageDecoder` cannot decode WebP at a reduced size. The decode is off the main thread and takes 2 to 4 ms (dwebp, L18-1, L18-30, L18-38). The only pixels that could be shared are the stage slide's own thumbnail, one per opening, which is not worth the coupling. Overlapping the next decode with the current job would save at most those 2 to 4 ms per thumbnail, so I left it. |
| Do IntersectionObserver callbacks enqueue 62 jobs at once? | Not at opening: only the 15 or so within 200 px of the strip's visible area. A sweep did enqueue all 62, and never cancelled them (1.4). Fixed. |
| Is any per-job work not sliced? | Base64: 0.0 to 0.3 ms (max 1.1 on a loaded run). Decoder set-up: browser time, not measurable here. BMP and Blob: 0.3 ms mean, 3 to 5 ms max. **The downscale ran in the same task as the full-frame conversion**: 6.6 to 7.7 ms mean, 13 to 16 ms max on quiet runs, and up to 77 ms on a run competing with other processes. It is now its own task. |

## 2. Changes

The same in comparc-a and comparc-b: `diff -r comparc-a/web-app/src comparc-b/web-app/src` is empty.

| File | Change |
|---|---|
| `src/lib/slideDarkQueue.ts` | **Ranked wants.**<br>• `want(id, signal, rank)` takes `{ tier, order }`.<br>• `TIER.slide` (0): a full-size slide (the panel, the large view's stage, the slides window).<br>• `TIER.inView` (1): a thumbnail on screen.<br>• `TIER.near` (2): a thumbnail within 200 px.<br>• Urgent jobs run by the lowest tier, then the lowest order (the place in the strip), then the newest want. So slides stepped through still go newest first.<br>• A job wanted by several elements takes their best rank. When one want ends, the job falls back to the best of the rest (it is never dropped while someone still wants it).<br>• **Warm jobs** still wait for idle. When the idle callback fires, it now runs a waiting urgent job first, so a warm neighbour never runs ahead of a thumbnail.<br>• New `order()`, which lists the waiting ids in the order they would run (warm jobs last).<br>• Everything else is unchanged (drop, stop, warm limits, counts). |
| `src/lib/slideDarkUrl.ts` | • `darkUrl(key, palette, size, signal?, rank?)`. By default a full-size slide is `TIER.slide` and a thumbnail `TIER.inView`. SlideRail and SlideWindow are unchanged and keep the slide tier.<br>• **The thumbnail's downscale is its own task:** a `yieldTask()` and an `alive()` check sit between the full-frame conversion and `areaDownscale`. A thumbnail scrolled away during the conversion stops there.<br>• Stats gain `waiting`: the first 16 job ids in run order, for example `thumb:L18-20\|dark`.<br>• Header comment updated. |
| `src/components/SlideThumb.tsx` | **Watches where it is, for as long as it waits.** Two IntersectionObservers per scrolling box: one with the 200 px margin, one with none. It acts only once both have reported, so a thumbnail on screen is never first asked for as near. Its three states:<br>• **in view:** wanted at `TIER.inView` with its `order`;<br>• **near:** wanted at `TIER.near`;<br>• **away:** the want is aborted, so the job is dropped if it waits, or stopped if it runs.<br>A change of state wants the job at the new rank first and then aborts the old want, so the job is never let go in between. Once the image is there, it stops watching. A result is taken once only (a cache hit and the old want could both bring it), so the URL is held once.<br>**Original thumbnails asked for with `loading="lazy"`** (only the filmstrip) get their `src` only once near. That is the windowing of the strip's images (section 4). New optional `order` prop. |
| `src/components/SlidePeek.tsx` | Passes `order={i}` (the place in the strip) to each strip `SlideThumb`. Header comment updated. |
| `src/lib/slideDarkUrl.check.ts` | 153 cases, up from 107 (section 3.2). |
| `ratings/pdf-dark/impl/perf/filmstrip.bench.ts` (new, not run by publish) | The node replay of section 3.1. |

`slideDarkCache.ts` and `slidePixels.ts` were not changed. The pixels, the pass and the BMP are byte for byte as before; only the order and the task boundaries changed.

**What the large view does now on L18 in Dark:**
1. The stage's slide runs first (tier 0). A job already running ends first, at most one thumbnail job (about 15 ms).
2. The 10 or so thumbnails on screen follow, left to right.
3. Then the two or so near ones on each side.
4. Warm neighbours run only when nothing is waited for.

During a sweep, at most the on-screen and near thumbnails wait (14 in the check's model). Everything swept past is dropped unrun, or stopped at its next step.

## 3. Measurements and checks

### 3.1 Node replay of opening the large view (`filmstrip.bench.ts`)

`node ../comparc-a/ratings/pdf-dark/impl/perf/filmstrip.bench.ts web-app L18 dark`, from a subject folder. Node 26.14, this Mac.

**Caveat:** the machine was loaded throughout (load average 5.5 to 6.7, from other processes). One run of the four on L18 Dark was badly disturbed (a 68 ms conversion), and I report it apart. Times are ms, as mean / p95 / max.

| Task | L18 Dark (quiet run) | L18 Night | L37 Dark (comparc-b, 88 slides) |
|---|---|---|---|
| bytes (base64) | 0 / 0 / 0.2 | 0 / 0 / 0.2 | 0 / 0 / 0.3 |
| convert (full frame) | 4.1 / 6.8 / 8.9 | about the same | 3.4 / 6.2 / 7.7 |
| downscale (now its own task) | 3.8 / 5.4 / 7.4 | about the same | 3.2 / 3.7 / 5.7 |
| convert + downscale, **one task before the fix** | 7.7 / 11.0 / 13.4 | 6.7 / 8.9 / 13.2 | 6.6 / 9.6 / 13.4 |
| pass task (thumbnail and full) | 3.9 / 9.3 / 16.2 | n/a | 2.6 / 7.5 / 13.1 |
| BMP and Blob | 0.3 / 0.4 / 4.6 | 0.3 / 0.3 / 3.2 | 0.2 / 0.3 / 3.1 |
| **longest task of the run** | **16.2** (the full slide's pass) | **12.6** | **13.1** |
| the big slide, main thread in all | 58.5 | 47.5 | 43.5 |
| a thumbnail job, main thread in all | 11.6 / 15.2 / 25.0 | 10.0 / 13.6 / 16.9 | 9.2 / 12.8 / 17.5 |
| the first 13 thumbnails, main thread | 183 | 142 | 124 |

The disturbed L18 run had a longest task of 68 ms (a conversion), with convert plus downscale reaching 77 ms as one task. The same machine noise would hit the page. That is one more reason the downscale is now its own task.

**Thumbnails first** (`--thumbs-first`, so V8 meets 384 px before 1280 px): longest task 11.2 ms. That rules out a deopt spike in this order.

The rim set-up slices were 4.1 to 6.2 ms on quiet runs (one 16.9 and one 20.3 under load).

**Budget for the target (estimate):**
- The big slide: about 50 ms of main thread, plus its decode.
- The roughly 10 on-screen thumbnails: about 10 × (12 ms of main thread + 3 ms decode + yields), so about 0.2 s.

In node that adds up to about 0.3 s. At 1.5 to 2 times node's cost in Helium, it is 0.45 to 0.6 s, inside the 1 s target. Every dark task stays under 20 ms in node: far below 200 ms even at 4×.

### 3.2 Pure checks (`node src/lib/slideDarkUrl.check.ts`)

**153 passed, 0 failed** (in a and b). All 107 earlier cases still pass, including newest first for slides, warm jobs, drop and stop, and fast stepping over 60 slides. The new cases:

- **Tiers:** the stage's slide, asked for last, runs first. Then the on-screen thumbnails by strip order (asked for as 7, 3, 5, they run as 3, 5, 7). Then the near ones by order.
- **Ties:** slides newest first, and a thumbnail behind every slide.
- **Best rank:** a near thumbnail also wanted by a hover card moves up. When the hover card goes, it moves back but stays wanted.
- **Re-rank without a drop:**
  - near, then on screen: the job is not dropped in between, and `onDrop` is not called;
  - swept away while waiting: dropped unrun;
  - swept away while running: `alive()` turns false and the job is counted as stopped;
  - back in view: a new job.
- **Warm never first:**
  - warm jobs come last in `order()`;
  - an idle callback that fires while a thumbnail runs starts nothing;
  - the next thumbnail runs before any warm job;
  - warm jobs run only at idle.
- **A late idle callback** runs a waiting urgent job, not the warm one.
- **Sweep of a 62-slide strip** (10 on screen, 2 near on each side, steps of 4, one job ending per step):
  - at most 14 jobs wait at any step;
  - held on 20 to 29: the on-screen ones are first and in order, then only 18, 19, 30 and 31, and nothing away waits;
  - the queue empties within 15 jobs;
  - 20 or more of the swept-past jobs are dropped or stopped.

### 3.3 Publish and the rest

| Command | Result |
|---|---|
| `node scripts/publish.ts --dry-run --allow-unjudged` in comparc-a/web-app | exit 0, "dry run: every check passed". Dark checks: 760, 36, 34, **153**, 89, all with 0 failed. Built file **19.92 MB** of 22.0. |
| The same in comparc-b/web-app | exit 0, "dry run: every check passed". The same counts. Built file **16.62 MB** of 17.0. |
| `node src/lib/slidePixels.check.ts` (a and b) | 89 passed, 0 failed |
| `diff -r comparc-a/web-app/src comparc-b/web-app/src` | empty |

Both dry runs were run twice, the second time after my last edit. `slideDark.ts` was identical in a and b both times, and its checks passed. I saw no failure from the other engineer's work.

There is no TypeScript checker in `node_modules`. The vite builds strip the types and passed, and I reviewed the types by hand.

## 4. Choices I considered and did not make

- **Windowing the strip's DOM** (rendering only nearby buttons). In Dark, an off-screen strip item is a button with a source-less `<img>`: no decode, no request.
  - The 62 buttons keep the strip's scroll width, its keyboard focus target and its aria labels.
  - The image loads are what costs, and those are now windowed: Dark thumbnails are made only near or on screen, and lazy originals get their `src` only when near.
  - If the browser comparison (section 5 item 1) shows the React mount itself is large, the next step is to render the buttons as plain boxes and mount `SlideThumb` only when near. That change stays inside SlidePeek.
- **A cheaper thumbnail by a different downscale** (for example, averaging in YUV, or a decode at reduced size): rejected, because it changes the thumbnail's pixels.
  - The pass is unchanged: `getDarkener(palette)` at 384 px with `scalePlan`.
  - Fusing the I420 conversion with the horizontal half of the area average would give the same bytes and save perhaps 2 to 3 ms of the 12. It is not needed for the target, so I left it.
- **Overlapping the next job's decode** with the current job's pass would save 2 to 4 ms of decode per thumbnail. It would mean holding `VideoFrame`s across jobs that may be dropped. Not worth the risk.

## 5. What to re-measure in the browser (Helium)

Rebuild the serve copies first. That is the integrator's step (INTEGRATE.md section 4); I did not rebuild them. Use L18 in Part 1 and L37 in Part 2 (88 slides).

Observers, started before each action:
- `longtask`;
- `long-animation-frame` with `buffered: true`. For every entry over 100 ms, record `duration`, `blockingDuration`, `styleAndLayoutStart`, and each `scripts[i]` (`invoker`, `sourceFunctionName`, `sourceURL`, `duration`).

1. **Attribution of the opening task (the 367 ms).**
   - Open the large view on L18 three times in **Original**, then three times in **Dark** (close it in between; Slides on).
   - Expect a similar long frame in both modes, with the time in style and layout or in React's commit, not in a script named `make`, `viaDecoder`, `areaDownscale`, `i420ToRgba`, `step` or `encodeBmpInto`.
   - As a control, also time the figure Expand overlay, which uses the same Modal.
   - If Dark is clearly worse than Original, send me the LoAF `scripts` list.
2. **Order and speed on opening.** Fresh tab, Dark, palette set up (wait about 3 s), L18-30, and open the large view.
   - Read `__slideDarkStats().waiting` at once. Expect `full:L18-30|dark` first, if it was not cached, then the visible `thumb:` ids in increasing slide number.
   - Record the time until every thumbnail with a box inside the strip's visible area has `data-dk`. **Expect about 1 s or less** (node estimate 0.3 s).
   - Expect no long task over 200 ms that the LoAF entries put in dark code.
3. **Held sweep (P2's run).** Sweep the strip to the end and back, then hold on slides 20 to 24.
   - Expect them dark within about 0.5 s of coming into view.
   - Expect `waiting` never to hold more than about 15 thumbnail ids.
   - Expect `jobs.dropped` plus `jobs.stopped` to grow during the sweep, while `made` stays near the number of thumbnails actually seen.
4. **Quick sweeps.** Repeat QA3's two quick sweeps.
   - Expect the thumbnails on screen when the sweep stops to fill in left to right.
   - For any long task over 200 ms, record its LoAF attribution. If no dark script is named in it, it is outside this pipeline (garbage collection, rendering, or the test's own capture).
5. **Stepping in the large view** (Right held for a while).
   - The stage's slide still wins: `waiting` starts with the newest `full:` id.
   - The thumbnails fill in when stepping stops.
   - The four warm neighbours run only after the visible thumbnails (`waiting` lists them last).
6. **Original strip.** Open the large view in Original on L18.
   - Thumbnails far from the visible area have no `src` until scrolled near.
   - The ones on screen show at once, with no blank frame beyond the first.
7. **Regression pass:**
   - the scrubber's hover thumbnail and the slide-link hover card still turn dark (they now ask at the on-screen tier);
   - fast stepping in the panel (check 93's counts) is unchanged;
   - no console errors.

## 6. What I could not verify

- **The browser.** I could not measure Helium's long tasks or their attribution, the cost of mounting the Modal on the real page, the `ImageDecoder` construction time, or whether IntersectionObserver reports the strip as expected inside the modal dialog.
  - The design assumes the strip is the nearest scrolling ancestor. It is: `.sl-strip` has `overflow-x: auto`, and `.sl-strip-item` is `overflow: hidden`, which `scroller()` skips.
- **Idle-machine timings.** The load average was 5.5 to 6.7 throughout, so the node figures are, if anything, high.
- **Whether the 1286 ms sweep tasks came from the page at all** (section 1.3).
