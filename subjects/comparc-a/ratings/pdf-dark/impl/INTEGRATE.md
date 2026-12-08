# Dark slides: integration report

Integrator: Opus. Spec: `ratings/pdf-dark/final/SPEC.md`. Inputs: `WP1.md` to `WP4.md`. Paths are under `web-app/` unless they say otherwise. Nothing was committed, and `skill/` was not touched: `git status --short skill` gives 22 lines before and after.

## 1. Review: bugs found and fixed

I read the whole diff of the four packages, focusing on the areas the brief lists. Four real defects, all fixed in comparc-a and then ported:

| # | Where | Defect | Fix |
|---|---|---|---|
| 1 | `src/components/SlideRail.tsx`, `SlideImage` `swap()` | In Paper, the cream overlay (`.sl-imgbox::after`, multiply) covers both crossfading layers. The box got `data-dk` at the start of the fade, so switching Original to Dark (or stepping from a kept original to a dark slide) lifted the cream from the outgoing original at once. For 140 ms the reader saw it pure white instead of cream, which is a white flash. | `data-dk` is now added to the box in `done()`, when the fade is over, or in `swap()` when the swap is instant. It is still removed at once when an original comes in, because cream over a dark image only darkens it slightly. While a dark slide fades in, the cream multiplies over it. On `#1c1f23` that is a change of 1 level per channel, which nobody can see. |
| 2 | `src/components/SlideThumb.tsx`, `whenNear` | One `IntersectionObserver` per scrolling box was kept in a module map keyed by the box element and never dropped. Each opening of the large view made a new filmstrip, and with it a new observer that kept the old, detached strip alive. That is a leak that grows with every opening. | The map now holds `{ io, n }`: a count of the elements still being watched. `unwatch()` unobserves an element, and when the count reaches 0 it disconnects the observer and deletes the entry. The stop function unwatches only while the element is still waiting, so nothing is unwatched twice. |
| 3 | `src/components/SlideThumb.tsx` | This was WP3's open item. A thumbnail already in the cache still rendered one frame with no `src` (`useEffect` runs after paint), so the scrubber's hover thumb flickered on fast hover. | The effect is now a `useLayoutEffect`. A cache hit calls `setGot` before paint, so the first frame shows the image. The URL is retained in the same effect, so a URL is never shown without being held. |
| 4 | `scripts/publish.ts`, `--qa-facts` | Two keys were missing from the storage keys line, the one that tells the browser agent what to clear. The first was the course preferences key, where the `slides` section, the shared theme and the one time flag live. Without clearing it, checks 79, 90 and 96 cannot start clean. The second was `<prefix>:slidehint`. | The line now lists `<prefix>:slidehint` and `and the course preferences <key>` (from `courseIdOf` and `coursePrefsKey` of `src/lib/courseCore.ts`). |

Also changed (not bugs):

- `src/lib/slideDarkUrl.ts`: `window.__slideDarkStats = slideDarkStats`, the leftover item of WP3 for check 93. It is one function reference, attached the way `glossary.ts` attaches `window.__glossary`, so it is in every build. It returns `{ full: { entries, live }, thumb: { entries, live }, queued }`. It is present in both built pages.
- `src/styles/slides.css`: `html[data-slides='dark'] :is(.sl-imgbox, .sl-strip-item) { background: var(--sl-paper) }`. Before, the selector named only `.sl-imgbox`. With this change, a filmstrip frame waiting for its dark thumbnail is dark paper rather than the light `--surface-2` of a Light theme (check 87).

### Reviewed and found correct (no change)

- **SlideImage token guard and races.** Every async step goes through the token guard: the `darkUrl` result, `decode().then(swap)`, and `done`. A change of slide, variant or palette mid-flight bumps the token, and the late result is dropped. Two kinds of change re-run the effect, and both are handled:
  - **A palette change on an original:** the effect runs again, its id is the same, so it returns early.
  - **A variant change on the same slide:** this is a normal crossfade; `consumeInstant` applies only to a new slide.
- **Retain and release.** The pairing holds on every path. Each layer has one slot (`held[i]`), and `hold()` retains the new URL before it releases the old one, so equal URLs are a no-op. The paths:
  - **Fast stepping:** a token change can skip `done()`, but the next load into that layer replaces its slot.
  - **Unmount:** bumps the token and releases both slots.
  - **A `null` result:** holds `''`.

  There is no window between a cache put and the caller's retain. Eviction happens only on a put. A put happens only when a job completes, and the next job always awaits a decode first.
- **No white flash.**
  - The box is dark paper from the first frame (`index.html`, then `apply()`).
  - The incoming layer is swapped in only after `decode()`.
  - While `darkUrl` runs, the old layer stays drawn.
  - Thumbnails have no `src` until the dark URL is there.
- **slideDarkUrl.**
  - **Queue:** one job at a time. Urgent jobs go to the front and run newest first; a warm job asked for by an element is moved to the front (`hurry`). The idle callback never stalls, because `run()` pumps again when a job ends.
  - **In flight:** one shared promise per id and size. A rejected or `null` job is not cached.
  - **LRU:** a URL is revoked only when it is out of the map and its count is 0.
  - **Canary:** runs once and lazily. On failure it sets `ok: false`, and every element falls back to the original.
  - **Shared canvas and `out` buffer per size:** safe. After `await im.decode()`, everything in `make()` is synchronous: `drawImage`, `getImageData` (a fresh buffer), the pass into `out`, `encodeBmp` (a new array) and `new Blob` (which copies). So no other job can touch the surface while a BMP is being written, and only one job runs at a time anyway. Full and thumb have separate surfaces.
- **slideTone.**
  - **The 15 pairs of SPEC 2.1:** `resolveDark(tone, data-theme === 'dark')`, with the palette `night` only under `data-tone='night'`. The CSS covers the rest: dimming of originals only on `:not([data-dk])`, and no cream on a `data-dk` box.
  - **The MutationObserver:** follows `data-theme` and `data-tone`, so System follows the OS live through `App.tsx`. In the slides window it updates only the palette.
  - **Shared preferences:** the course value wins over the part's own, in the same order in `index.html` and in `read()`. Nothing is written before a pick.
  - **The one time line:** only with tone `match`, untouched, dark, slides shown and not out. It waits for other messages, at most 12 times, and is flagged in the course section.
  - **Shift T:** no-op in the slides window, says so when the canary has failed, and is gated by `slidesShown`.
- **The wire.** The pieces are correct:
  - `decodeState` and `decode` are strict;
  - the `orig` intent is acked like the others;
  - `deckOrig` applies the change locally first;
  - `applyRemote` calls `setRemoteTone` after `setTheme`, and the observer then keeps the window's `dark` as the wire sets it.
- **First paint.** The `index.html` script resolves the same way as the runtime. `%NOTES_SLIDE_TONE%` is `off` with no `slides/index.json` or with `slideDark: false`. No quoted `data-slides`, so the storage key scan is not tripped.
- **CSS.**
  - All three filter rules carry `:not([data-dk])`.
  - `.sl-imgbox[data-dk]::after { display: none }` wins, because the Paper overlay rule sets no `display`.
  - The print rules hide the screen layers of a `data-dk` box and show `.sl-print`. `.sl-print` is outside every filter selector, so it prints undimmed.

### Leftover items from the reports

| Item | Status |
|---|---|
| WP3 1 and 2, WP4 1 and 2 (publish.ts key scan, running the slideTone and slideDarkUrl checks, the qa key list) | Already done by WP2 before this step; all four dark checks run in both dry runs. |
| WP3 4: `window.__slideDarkStats` | Done (above). |
| WP3: scrubber thumb flicker | Fixed (bug 3). |
| WP3 3: port `slideDarkCache.ts` | Ported to comparc-b. The template README is in `skill/`, out of scope here. |
| WP2: comparc-b L42 path | Fixed (section 2). |
| WP2: the template's intake fixture needs `dark.json` (stamp `5:20`) | Not done: `skill/` is out of scope for this step. Needed at the template port. |
| WP4: accessible name of "Original" | The code on disk has the fixed visible name "Original", with `aria-pressed` for the state and only `title` switching (WCAG 2.5.3). I left it. |

## 2. Port to comparc-b

- **Before.** `git archive HEAD` of both web-apps, then `diff -rq`: `src`, `scripts`, `projects`, `index.html` and `vite.config.js` were identical between comparc-a and comparc-b at HEAD. comparc-b's worktree `src` equalled its HEAD.
- **Copied.** I copied all 36 changed or new web-app files from comparc-a, and then compared each with `cmp`: all equal. After the copy, `diff -rq` of the two `src` folders is empty. Because every file was identical at HEAD, a copy file by file is the same as applying the patch. The 36 files:
  - `index.html`, `vite.config.js`, `projects/types.ts`;
  - `scripts/build-slides.ts`, `check-content.ts`, `project-env.ts`, `publish.ts`, `slide-dark.ts`, `slide-dark.check.ts`;
  - `scripts/fixtures/slide-dark/` (`golden.json`, `pages.xml`) and `scripts/fixtures/intake/web-content/slides/dark.json`;
  - 24 `src` files: the 14 changed (`Chrome`, `Help`, `LinkLayer`, `SlidePeek`, `SlideRail`, `SlideWindow`, `content`, `courseCore.check`, `coursePrefs`, `shortcuts`, `slideLink`, `styles.css`, `slide-window.css`, `slides.css`) and the 10 new (`SlideThumb`, `SlideTone`, `slideDark`, `slideDark.check`, `slideDarkCache`, `slideDarkUrl`, `slideDarkUrl.check`, `slideTone`, `slideTone.check`, `slideToneCore`).
- **`subjects/comparc-b/notes.config.ts`.** The L42 `pdf` is now `.../Comparc/lectures/Lec-41-43 Instruction Level Parallelism-II.pdf`; the file exists.
- **`node web-app/scripts/build-slides.ts --dark-meta`, run in comparc-b:**
  ```
  dark: 276 slides: 5 kept whole (L21-1 L25-1 L30-1 L37-1 L42-1), 1 with kept pictures (L30-57), 10 with dark panels (L25-25 L30-68 L42-11 ... L42-18), 271 with the common box [928,0,307,73] (260 with nothing else), 0 with nothing kept
  dark: boxes from the PDF for L21 L25 L30 L37 L42; from pixels for: none
  dark: seen by pixels, not a picture in the PDF (darkened; look at them): none
  dark: overrides in notes.json: none
  dark.json: 10.6 KB (15.3 s)
  ```
  The new `web-content/slides/dark.json` is byte identical to the one WP2 made through its scratch config.

## 3. Checks

| Check | comparc-a | comparc-b |
|---|---|---|
| `node scripts/publish.ts --dry-run --allow-unjudged` | exit 0, "dry run: every check passed" | exit 0, "dry run: every check passed" |
| dark checks inside it | transform 312/0, plans 36/0, slideTone 34/0, cache 49/0; courseCore 23/0 | the same |
| check-content S10 | passes (0 errors) | `dark.json ok (276 slides keep something)`, 0 errors |
| built file size | 19.90 MB of 22.0 MB | **16.59 MB of 17.0 MB** (0.41 MB of headroom: watch it) |
| every tracked `*.webp` and `index.json` under `web-content/slides` against the HEAD blob (`git hash-object` against `git ls-tree`) | 340 files, 0 differ | 277 files, 0 differ |
| `git status web-content` | only `?? web-content/slides/dark.json` | only `?? web-content/slides/dark.json` |

## 4. Built pages and serve copies

Both made with `node scripts/publish.ts --dry-run --allow-unjudged --serve-copy <dir>`. The hashes are the same as the plain dry runs, so the build is reproducible.

| Part | Serve copy | sha256 | Bytes |
|---|---|---|---|
| comparc-a (L1 to L20) | `/tmp/comparc-a-darkqa/CompArch_Notes_L1_L20.html` | `1c0f5cbdaff9468f3ea64df7ffe722a79ba6d4f3bbcc992ffdc742b559b25f28` | 20,862,153 |
| comparc-b (L21 to L43) | `/tmp/comparc-b-darkqa/CompArch_Notes_L21_L43.html` | `61626a8303bc4a448bccba5dc969a1b270f036d1fc57cc03e6cae480ee3f70e1` | 17,394,441 |

Copies of the same two files (same hashes) are also in **`/tmp/comparc-darkqa-both/`**, side by side.

### How the browser agent should serve them

Helium refuses `file://`, so serve over HTTP. Do it from one folder holding both parts: two ports are two origins, with separate `localStorage`. Check 96 (Dark set in part 1, read in part 2), the shared course preferences and the hop between parts all need one origin.

```sh
# pick a free port (no output from lsof means it is free)
lsof -nP -iTCP:8765 -sTCP:LISTEN
python3 -I -m http.server 8765 --bind 127.0.0.1 --directory /tmp/comparc-darkqa-both
# part 1: http://127.0.0.1:8765/CompArch_Notes_L1_L20.html
# part 2: http://127.0.0.1:8765/CompArch_Notes_L21_L43.html
```

Before reporting, confirm the hashes with `shasum -a 256 /tmp/comparc-darkqa-both/*.html`. Stop the server when done. I did not start one.

To clear before each group, use the keys of the first `qa` line below. That now includes the course preferences key `comparc:course-prefs`, which both parts share. `window.__slideDarkStats()` is available for check 93.

### Browser checks to watch

These are the things I could not verify without a browser:

- **Check 85:** in Paper, switching to Dark keeps the cream on the outgoing original (fix 1). In Paper with Dark, the box's `::after` should read `display: none` once the fade has ended, which is about 180 ms after the swap.
- **Check 87:** a pending dark thumbnail is an `<img>` with no `src` and `alt=""`. Whether Chrome paints its dark background, or collapses it to nothing over the frame's dark paper, needs a look. Either way it is not white.
- **Check 92:** the first dark slide of each palette also builds the rim table: about 40 ms in node (WP3).

## 5. QA facts (`node scripts/publish.ts --qa-facts`)

### comparc-a

```
qa    storage prefix comparcanotes: keys comparcanotes:v1, comparcanotes:scroll, comparcanotes:scroll-lec, comparcanotes:sol, comparcanotes:pins, comparcanotes:panel, comparcanotes:figdark, comparcanotes:slidetone, comparcanotes:slideorig, comparcanotes:slidehint, comparcanotes:study*, comparcanotes:slidelink*, and the course preferences comparc:course-prefs (shared by every part of the course: theme, text size, Slide colours and its one time line); channel comparcanotes-slides. Clear only these.
qa    deck L1 "Lectures 1 to 3": 1280 x 720, aspect 1.7778, 46 slides
qa    deck L4 "Lectures 4 to 6": 1280 x 720, aspect 1.7778, 41 slides
qa    deck L7 "Lectures 7 and 8": 1280 x 720, aspect 1.7778, 51 slides
qa    deck L10 "Lectures 10 and 11": 1280 x 720, aspect 1.7778, 14 slides
qa    deck L12 "Lectures 12 and 13": 1280 x 720, aspect 1.7778, 25 slides
qa    deck L13 "Lecture 13": 1280 x 720, aspect 1.7778, 31 slides
qa    deck L14 "Lectures 14 and 15": 1280 x 720, aspect 1.7778, 35 slides
qa    deck L16 "Lectures 16 and 17": 1280 x 720, aspect 1.7778, 34 slides
qa    deck L18 "Lectures 18 to 20": 1280 x 720, aspect 1.7778, 62 slides
qa    first unit: L1 ("Lectures 1 to 3"), the label a pinned figure's head shows
qa    figures in reading order (115): l1-moores-law-trend (2.24), l1-uniprocessor-perf (2.20), l1-five-components (2.43), l1-isa-layers (1.56), l1-elapsed-vs-cpu-time (3.64), l1-clock-signal (3.08), l1-perf-eq-breakdown (2.53), l1-cpi-seq-compare (2.31), l1-spec-geomean-props (2.89), l1-amdahl-bars (2.51), l4-reg-vs-mem (2.82), l4-byte-word-mem (2.38), ...
qa    wide strip candidates, aspect 2.5 or more (Fill height is decided from the stage size by src/lib/pinFit.ts fitOne): l1-elapsed-vs-cpu-time (3.64), l1-clock-signal (3.08), l1-perf-eq-breakdown (2.53), l1-spec-geomean-props (2.89), l1-amdahl-bars (2.51)
qa    near square candidates, aspect 0.8 to 1.25 (expect no Fill height): l7-twos-wheel (1.23)
qa    nine or more figures: the pin limit checks run on this build
qa    no source pages (config.sources): checks 58 to 61 are not applicable
qa    dark slides: keepslide L1-1 (kept whole), imgslide L1-2 (a kept picture and a cut), boxslide L16-17 (a dark panel); a slide with coloured fills is not recorded by the build: pick one from the --dark-previews sheets, or report check 83's fill half as not applicable
qa    output /Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/notes/CompArch_Notes_L1_L20.html (a published file exists: compare layout rects with it)
```

### comparc-b

```
qa    storage prefix comparcbnotes: keys comparcbnotes:v1, comparcbnotes:scroll, comparcbnotes:scroll-lec, comparcbnotes:sol, comparcbnotes:pins, comparcbnotes:panel, comparcbnotes:figdark, comparcbnotes:slidetone, comparcbnotes:slideorig, comparcbnotes:slidehint, comparcbnotes:study*, comparcbnotes:slidelink*, and the course preferences comparc:course-prefs (shared by every part of the course: theme, text size, Slide colours and its one time line); channel comparcbnotes-slides. Clear only these.
qa    deck L21 "Lectures 21 to 25": 1280 x 720, aspect 1.7778, 49 slides
qa    deck L25 "Lectures 25 to 27": 1280 x 720, aspect 1.7778, 43 slides
qa    deck L30 "Lectures 30 to 36": 1280 x 720, aspect 1.7778, 69 slides
qa    deck L37 "Lectures 37 to 41": 1280 x 720, aspect 1.7778, 88 slides
qa    deck L42 "Lectures 42 and 43": 1280 x 720, aspect 1.7778, 27 slides
qa    first unit: L21 ("Lectures 21 to 25"), the label a pinned figure's head shows
qa    figures in reading order (93): l21a-data-hazards-l21-4 (2.01), l21a-software-nops (2.38), l21a-hazard-conditions (2.27), l21a-forwarding-paths (2.11), l21a-forwarding-ex-muxes (1.03), l21a-datapath-forwarding (1.59), l21a-forwarding-trace (1.98), l21a-load-use-hazard (2.59), l21a-hazard-detection-datapath (1.30), l21a-stall-bubble-views (1.47), l21a-stalling-trace (2.17), l21b-branch-in-mem-datapath (2.22), ...
qa    wide strip candidates, aspect 2.5 or more (Fill height is decided from the stage size by src/lib/pinFit.ts fitOne): l21a-load-use-hazard (2.59), l21b-predict-not-taken-mem (2.83), l21b-branch-data-fwd (3.21), l21b-branch-data-1stall (3.21), l21b-branch-data-2stalls (3.37)
qa    near square candidates, aspect 0.8 to 1.25 (expect no Fill height): l21a-forwarding-ex-muxes (1.03), l25-accuracy-2bit (1.10), l25-one-one-predictor (1.13), l25-mn-predictor (1.22), l25-accuracy-correlating (0.97)
qa    nine or more figures: the pin limit checks run on this build
qa    no source pages (config.sources): checks 58 to 61 are not applicable
qa    dark slides: keepslide L21-1 (kept whole), imgslide L30-57 (a kept picture), boxslide L30-68 (a dark panel); a slide with coloured fills is not recorded by the build: pick one from the --dark-previews sheets, or report check 83's fill half as not applicable
qa    output /Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/notes/CompArch_Notes_L21_L43.html (a published file exists: compare layout rects with it)
```
