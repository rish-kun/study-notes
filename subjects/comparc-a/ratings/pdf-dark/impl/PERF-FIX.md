# Dark slides: the perf fix (checks 92 and 93)

Engineer: Opus. Inputs: `qa/QA2.md` (92 FAIL: the first uncached dark slide took 418 ms with a 62 ms main-thread task; 93: the heap read 1.85 GB after a fast traversal), `impl/HELIUM-FIX.md` and `impl/INTEGRATE.md`. Paths are under `web-app/` unless they say otherwise.

Ground rules kept:
- nothing committed or installed, and no browser used;
- `skill/` untouched (`git status --short skill` gives 22 lines, as before);
- `src/lib/slideDark.ts` and `slideDark.check.ts` not edited (the hook I need there is in section 5);
- the `/tmp` serve copies not rebuilt.

## 1. What was wrong

**Check 92.** After `copyTo` resolved, everything else ran in one task: the I420 conversion, `getDarkener` (on first use it builds the rim table), the pass and the BMP. Awaiting a promise that is already resolved does not give the event loop a turn. In node that task is 3.9 + 27.6 + 5.7 + 2.9 = 40 ms; Helium measured 62 ms. Two more costs came before it, one after the other:
- the canaries: two `ImageDecoder` decodes, run in sequence;
- the slide's own decode, which waited for the canaries.

**Check 93.** Two causes:
1. **Garbage per slide.** Each slide left about 10.3 MB of typed arrays for the collector:
   - the frame copy (1.4 MB for I420, 3.7 MB for BGRA);
   - a new RGBA (3.7 MB);
   - a new BMP (2.76 MB);
   - for a thumbnail, the downscale's float rows (3.3 MB) and its taps.

   A fast traversal of 339 slides allocates about 7 GB, so a heap reading taken before the collector runs can be very high.
2. **Superseded jobs were never dropped.** Every slide stepped past stayed queued as an urgent job and was decoded later. Every neighbour warmed along the way also waited, with no limit, and ran once the page was idle. Nobody was looking at those slides.

## 2. What changed (comparc-a and comparc-b; `src` identical, `diff -r` empty)

| File | Change |
|---|---|
| `src/lib/slideDarkQueue.ts` (new, pure) | The job queue, taken out of `slideDarkUrl.ts` so node can check it.<br>• One job at a time.<br>• Urgent jobs run newest first.<br>• Warm jobs run only when the page is idle, at most `warmMax` (4) of them waiting; a new one drops the oldest.<br>• `want(id, signal)` registers a waiting element and moves the job to the front. When every signal has aborted, a waiting job is **dropped** and resolves null. A running job sees `alive()` turn false and **stops** at its next step.<br>• A warm job that an element wanted and then let go becomes warm again.<br>• A want without a signal keeps the job for good.<br>• Counts for the stats: `made`, `dropped`, `stopped`, `failed`. |
| `src/lib/slideDarkCache.ts` | New `forget(id)`. When the queue drops a job, the cache forgets the job in flight, so a request that arrives before that job settles starts a new job instead of sharing its null. A forgotten promise never removes a newer entry for the same id. If it still produces a URL, the URL is cached, never lost. |
| `src/lib/slideDarkUrl.ts` | **Steps as separate tasks.** `make()` yields (`scheduler.yield()` where it exists, else a `MessageChannel` message) at three points:<br>• after the decode and conversion;<br>• after the palette's pass setup, when that ran in this job;<br>• after the pass, before the BMP.<br>Between steps it checks `alive()`.<br>**Ahead of time (`prepare()`, subscribed to `slideTone`).** The canaries run in an idle callback as soon as the stored choice could show a slide dark (tone `match` or `dark`). The pass of the palette on screen (`getDarkener`) gets an idle callback of its own as soon as a slide resolves dark, and again when the palette changes.<br>**The first slide's decode overlaps the canaries** when they have not run yet. It uses its own buffers, so it can never write into the kept ones. Its result is used only if the decoder passes; the frame is closed either way.<br>**Memory.**<br>• One `Scratch` (the frame copy and the RGBA) is reused across slides.<br>• The pass runs **in place**, so the `outs` pool is gone.<br>• The BMP goes into a kept buffer per size (`encodeBmpInto`; the Blob copies the bytes).<br>**API.** `darkUrl(key, palette, size, signal?)`. Stats gain `jobs` and `timing`. |
| `src/lib/slidePixels.ts` | • `Scratch`, and `frameRgba(frame, scratch?)` / `decodeWebp(D, bytes, scratch?)` reuse its buffers.<br>• `checkDecoder` runs the two canary decodes **in parallel** (`Promise.all`); each one still closes its own frame and decoder.<br>• `areaDownscale` keeps its taps and float rows for the last size pair.<br>• `encodeBmpInto(rgba, w, h, out?)` gives the same bytes as `slideDark.ts` `encodeBmp`, and zeroes row padding when it reuses a buffer.<br>• `unbase64` uses `Uint8Array.fromBase64` where it exists, with no binary string in between; `unbase64Atob` is the fallback. |
| `src/components/SlideRail.tsx` | `SlideImage` keeps one `AbortController`. It aborts the controller when the shown id changes (at the token bump) and on unmount, and passes the signal to `darkUrl`. |
| `src/components/SlideThumb.tsx` | One `AbortController` for each run of the effect, aborted in the cleanup (new slide, new palette, unmount). A thumbnail hovered past on the scrubber is not made. |
| `src/lib/slideDarkUrl.check.ts` | 107 cases, up from 49: `forget`, plus the queue cases in section 4. |
| `src/lib/slidePixels.check.ts` | 89 cases, up from 60: the kept buffers, `encodeBmpInto`, base64, and the pass run in place. |
| `ratings/pdf-dark/impl/perf/pipeline.bench.ts` (new, not run by publish) | The measurements of section 3. Run it from a subject folder: `node ../comparc-a/ratings/pdf-dark/impl/perf/pipeline.bench.ts web-app`. |

The transform's maths and the exports of `slideDark.ts` are unchanged. Is it safe to run the pass in place? The `Darkener` contract says src and dst may be the same array (the mask is built before anything is written). The new check confirms it on a real lossy slide in both palettes and on a slide with a `box` (L1-7), with a max deviation of 0.

### Verification of the frees (audit list of the brief)

| Item | Status |
|---|---|
| VideoFrame / ImageDecoder `close()` | Unchanged: `try/finally` around both, on every path. New checks cover decodes into a Scratch, an NV12 frame, a decoder that throws, and two canaries in parallel with one throwing. `open === 0` after each. |
| A superseded job's frames | A dropped job never constructs a decoder. A stopped job returns at a checkpoint after `decodeWebp` has already closed everything. |
| `fetch(dataUri)` ArrayBuffers | Not used for data URIs (the built page): `dataUriBytes` decodes the base64 directly, about 50 to 150 KB per slide, and is collected at once. `fetch` is only for the dev server's file URLs. |
| Typed arrays per job | Now kept (Scratch, smalls, bmps, the downscale's rows). What is left per job is the WebP bytes and `keepMask`'s `Uint8Array(w * h)` inside `slideDark.ts` (0.9 MB for a full slide with an `img` or `box` plan): see section 5. |
| BMP after the Blob | The kept BMP buffer is overwritten by the next job. The Blob holds its own copy, which the URL caches revoke as before (8 full, 96 thumbs). |
| Superseded queued jobs | Dropped (section 2, `slideDarkQueue.ts`); covered by the fast-stepping check in section 4. |
| Canvas path | Unchanged: `getImageData` returns a fresh array, now passed in place and then dropped. The `Image` is not kept. |

## 3. Measured budget (node 26.14, this Mac)

`node ../comparc-a/ratings/pdf-dark/impl/perf/pipeline.bench.ts web-app`. The decode itself happens off the main thread in the page and cannot be timed in node. Its main-thread part is the conversion.

**The first dark slide of a palette, fresh process (ms, 3 runs):**

| Step (now its own task) | a: L12-8, dark | a: L12-8, night | b: L21-1, dark | b: L21-1, night |
|---|---|---|---|---|
| bytes (data URI to bytes) | 0.0 | 0.0 | 0.0 | 0.0 |
| convert (I420 or BGRA to RGBA) | 3.6 to 3.9 | 3.9 to 4.0 | 7.5 to 7.6 | 7.5 to 7.7 |
| setup: `getDarkener`, first use (rim table and memo) | **27.3 to 27.8** | **27.7 to 28.0** | **28.0 to 28.6** | **28.3 to 28.7** |
| pass, in place (cold memo) | 5.6 to 5.8 | 5.7 | 2.7 | 2.7 |
| BMP and Blob | 2.8 to 3.0 | 2.9 to 3.0 | 2.9 | 2.9 to 3.0 |

**Every slide, palette ready, ms (mean / p95 / max; a has 339 slides, b has 276):**

| Step | comparc-a | comparc-b |
|---|---|---|
| convert | 3.0 / 5.1 / 5.9 | 2.9 / 5.1 / 5.4 |
| pass, dark | 3.6 / 4.9 / 7.6 | 3.7 / 4.6 / 7.0 |
| pass, night | 3.7 / 5.0 / 9.0 | 3.7 / 4.6 / 6.5 |
| BMP and Blob | 1.9 / 2.0 / 2.6 | 1.9 / 2.0 / 2.6 |
| thumbnail: downscale / pass / BMP | 2.9 / 0.4 / 0.2 (max 4.9 / 0.9 / 0.6) | 2.9 / 0.4 / 0.2 (max 4.3 / 1.4 / 0.5) |
| **longest task of a job, now** | **3.9 / 5.1 / 7.6** | **3.9 / 5.2 / 7.0** |
| the one task of a job, before | 8.5 / 11.6 / 14.4 | 8.5 / 11.6 / 11.9 |

**The budget per job, now:**

| Task | Node | 4× CPU (estimate) | When |
|---|---|---|---|
| canaries | 2 tiny decodes, in parallel | small | idle, after load (or overlapping the first slide's decode) |
| palette setup | 28 ms | **about 112 ms** | idle, as soon as the palette shows dark (or inside the first job, as its own task, if a slide is asked for first) |
| convert (plus downscale for a thumbnail) | at most 6 ms (11 ms for a thumbnail) | 24 ms (44 ms) | the decode's task |
| pass | at most 9 ms | 36 ms | own task |
| BMP and Blob | at most 3 ms | 12 ms | own task |

At 1× every task is under 30 ms, against the 40 ms target. At 4× every per-slide task stays under 50 ms. The palette setup is the one step that does not: one task of about 28 ms, which would be about 112 ms at 4×. Splitting it needs the hook in section 5. Until then, it runs at idle time. A first slide meets it inline only when the slide is asked for before the page has been idle for one callback since the palette went dark (for example, a Shift T pressed straight after load).

**Memory churn of a fast traversal** (every slide made once at full size and once as a thumbnail; the typed-array constructors are wrapped to count bytes allocated; `--churn`):

| | comparc-a, 678 jobs | comparc-b, 552 jobs |
|---|---|---|
| before | 6,992 MB, **10,312 KB a job** | 5,724 MB, 10,370 KB a job |
| now | 347 MB, **512 KB a job** | 288 MB, 521 KB a job |

About 20 times less garbage. What remains is almost all `keepMask`'s mask (section 5). The Blob bytes are the same both ways (2.76 MB a full slide, 0.33 MB a thumbnail), and they are freed on revoke. On top of this, slides stepped past are no longer made at all: the fast-stepping check makes 1 slide plus at most 4 neighbours out of 60 steps.

## 4. Checks run

| Command | Result |
|---|---|
| `node src/lib/slideDarkUrl.check.ts` (a and b) | **107 passed, 0 failed.** New cases:<br>• `forget`: a new job after forget; the old job's null does not touch the new one; a forgotten URL is still cached.<br>• Queue order: one at a time, newest urgent first.<br>• Dropping: a job is dropped unrun when its signal aborts; a running job sees `alive()` false and is counted as stopped; two wanters keep the job; a want without a signal keeps it; an already-aborted signal adds no want; a job let go and wanted again carries on.<br>• Warm jobs: they wait for idle; at most `warmMax`, the oldest dropped; a wanted warm job jumps the queue and becomes warm again when let go.<br>• A `make()` that throws gives null, and the queue goes on.<br>• **Fast stepping over 60 slides, as SlideRail does:** only s0 (stopped) and the slide stepped to start while stepping; at most 4 warm jobs wait; at most 5 are made; the rest are dropped or stopped; every promise settles.<br>• Cache plus queue: a slide asked for again right after its job was dropped gets a new job and its URL. |
| `node src/lib/slidePixels.check.ts` (a and b) | **89 passed, 0 failed.** New cases:<br>• `encodeBmpInto` against `encodeBmp`, byte for byte, at 1×1, 3×2, 5×3, 7×1 (padded rows), 384×216 and 1280×720, also into a reused buffer with other pixels.<br>• `unbase64` against the atob path (the canaries, a slide, padding).<br>• Kept downscale rows: the same thumbnails after other sizes.<br>• Scratch decodes equal dwebp, again after another size, and reuse both buffers; NV12 into the kept copy; a throwing decode; every frame closed.<br>• The pass in place equals the pass into a buffer: L1-1 in dark and night, and L1-7 (a `box`). |
| `node scripts/publish.ts --dry-run --allow-unjudged` in comparc-a/web-app | exit 0, "dry run: every check passed"; dark checks 312, 36, 34, 107, 89, all 0 failed; built file **19.91 MB** of 22.0 MB |
| the same in comparc-b/web-app | exit 0, "dry run: every check passed"; the same counts; built file **16.60 MB** of 17.0 MB (unchanged at this precision; 0.40 MB of headroom) |
| `diff -r comparc-a/web-app/src comparc-b/web-app/src` | empty |
| em or en dash scan of every file I wrote | 0 |

There is no TypeScript checker in `node_modules`. The vite builds strip the types and passed. I reviewed the types by hand.

## 5. Requests for the `slideDark.ts` owner (exact)

These are not blocking. Each one keeps the maths and the existing exports as they are.

1. **An incremental rim build, so the palette setup can be split across idle slices** (28 ms in node, about 112 ms at 4× CPU). Add:

   ```ts
   /**
    * Builds the rim table of a palette `count` entries at a time (1531 in all),
    * for idle time. Returns true once the table is complete and cached, so that
    * getDarkener(palette) then only allocates the memo. The entries are the
    * same numbers as buildRim's.
    */
   export function prepareRim(palette: Palette, count: number): boolean
   ```

   Implementation:
   - Move the body of `buildRim`'s loop into `rimEntry(p: FoldParams, i: number, rim: Float64Array): void`, and use it from both `buildRim` and `prepareRim`. That keeps `buildRim`'s output identical, so `golden.json` does not move.
   - Keep `const partial: Partial<Record<Palette, { p: FoldParams; rim: Float64Array; next: number }>> = {}`.
   - Each call fills entries `next` to `min(1530, next + count - 1)`.
   - Past 1530, write the spare copy, set `rims[palette] = rim`, delete the partial, and return true.
   - If `rims[palette]` already exists, return true at once.

   A check: `prepareRim` in slices of 1, 7 and 256 gives a table equal to `buildRim(paramsFor(palette))`.

   In `slideDarkUrl.ts`, `prepare()` would then run `while (!prepareRim(palette, 200)) await yieldTask()` in idle time. That is about 3.6 ms a slice at 1× and 15 ms at 4×. Then `getDarkener(palette)` costs under 1 ms. It is about six lines in `prepare()` and in `make()`'s setup step. I did not import it speculatively, because a named import of a missing export fails the build.
2. **No new mask per slide.** In `createDarkener`'s pass, keep one `Uint8Array` per closure and reuse it when `w * h` matches. That means `keepMask(px, w, h, plan, step, into?: Uint8Array)`, which runs `into.fill(0)` and uses `into` when its length is `w * h`. Results are unchanged. It saves 0.9 MB of garbage per full slide with an `img` or `box` plan, which is almost all of the 512 KB a job that is left.

## 6. What the browser agent should re-measure (in Helium)

Rebuild the serve copies first. That is the integrator's step, after the transform change. Then use `window.__slideDarkStats()`, which now also reports:

```js
jobs:   { queued, urgent, running, made, dropped, stopped, failed },
timing: { probe: ms|null, setup: { dark?: ms, night?: ms },
          last: { key, size, probe, pixels, setup, pass, bmp, total } }   // ms; pass, setup and bmp are main-thread spans
```

1. **Check 92, as QA2 ran it.** Fresh Part 1, Dark site theme, Slides off. Wait about 3 s, then record `timing.probe` and `timing.setup`: both should be set, from the idle prewarm.
   - Time `darkUrl` for L12-8 with `performance.now()`, collecting `longtask` entries.
   - **Expect:**
     - total about decode plus 15 ms, down from 418 ms;
     - no long task over 50 ms overlapping the call;
     - `timing.last.setup` is 0.
   - The idle setup task itself should show as one task of about 30 ms after load. Record it if a `longtask` observer was running from the start (it should be under 50 ms at 1×).
2. **Check 92, cold variant (nothing prewarmed).** Fresh Part 1 with the Original choice stored, so the canaries do not run ahead. Choose Dark and show a slide at once.
   - Record `timing.last`. Expect `probe` small, since the slide's decode overlaps the canaries, and `setup` about 30 ms.
   - Expect the longest task overlapping the call to be about that `setup`, under 50 ms. The other steps should each be under 10 ms.
3. **Check 92 at 4× CPU, if the extension can throttle.** Expect every per-slide task under 50 ms, but the setup task at about 110 ms, until request 1 lands. Report it as known.
4. **Check 93.** Traverse all 339 slides fast in Dark, as before. Read `performance.memory.usedJSHeapSize` on arrival and again about 5 s later, and record `__slideDarkStats().jobs`.
   - Expect a much lower peak than 1.85 GB: the garbage per slide is 20 times smaller.
   - Expect `made` to be far below 339 (the slides that were actually waited for, plus a few neighbours), with `dropped` plus `stopped` making up most of the rest.
   - Expect `queued` at most 5 at any time, and `full.entries` at most 8, as before.
5. **Regression pass.**
   - Normal stepping: every dark slide still appears; the next slide is warm, so stepping one ahead after a pause is instant (`peek` hit).
   - Switching the palette to Night: the new palette is set up at idle, and its first slide follows.
   - Original on one slide, the Original/Dark crossfade (85), the filmstrip, and the scrubber hover thumbnails (fast hover across ticks should leave `jobs.dropped` growing, not `made`).
   - The slides window.
   - No console errors.
   - `source` and `canaryDev` as in QA2.

## 7. What I could not verify

- **The real browser.** Without one, I could not measure:
  - Helium's main-thread cost of constructing `ImageDecoder` and of `copyTo`;
  - whether `scheduler.yield` exists there (the fallback is a `MessageChannel`);
  - whether the idle prewarm lands before a reader's first slide in practice.

  The new `timing` stats report all three.
- **How much of the 1.85 GB was garbage rather than retained memory.** The reading of 291 MB later in the same tab points to garbage. The node count shows the churn is gone, but heap readings are the browser agent's to confirm.
- **The first ImageDecoder in a page may start a decoder process.** If that costs main-thread time in Helium, it now happens during the idle prewarm. I could not measure it.
