# Dark slides: the Helium fix

Engineer: Opus. Input: `qa/QA1.md` (P1: Helium adds about 2 levels of noise to canvas readback, so the exact canary in `slideDarkUrl.ts` turned dark slides off). Paths are under `web-app/` unless they say otherwise. Nothing was committed, nothing was installed, no browser was used, and `skill/` was not touched (`git status --short skill` gives 22 lines, as before).

## 1. What I built

The pixels of a dark slide now come one of four ways. A canary picks the way once, on the first dark slide asked for:

| Source | How the pixels are read | Canary that picks it |
|---|---|---|
| `decoder` (first choice) | WebCodecs `ImageDecoder` decodes the slide's WebP bytes, taken from the data URI with `atob` (or fetched in dev), into a frame. No canvas is read. Then by frame format:<br>• `RGBA` / `RGBX` / `BGRA` / `BGRX`: `copyTo` and put the channels in order.<br>• `I420` / `I420A` (lossy WebP): `copyTo` the planes and convert in JS with libwebp's own arithmetic, its "fancy" chroma upsampler and its 14 bit BT.601 matrix.<br>• Any other format: `copyTo(buf, { format: 'RGBA' })`.<br>Frame and decoder are always closed (`finally`). A thumbnail is the full size RGBA area averaged down to 384 x 216 in JS, before the pass. | Decodes an embedded lossless WebP (8 x 2, blocks of red, green, blue and 18,52,86), which must come back exact. Decodes an embedded lossy WebP (16 x 12, chroma edges and a grey ramp), which must be within 3 levels of `dwebp -ppm`; the reference RGB is embedded too. |
| `canvas` | Draw and read back, as before. | No usable decoder, and a canvas canary of 16 x 16 blocks of the four colours (64 x 16) reads back exact. |
| `canvas-noisy` | The same, and the noisy pixels go through the pass as they are. | Canary off by at most 4 levels, alpha included. |
| `off` | `setDarkUnavailable()`; every request resolves null and the originals show, as before. | More than 4 levels, all zeros, an exception, or no `Blob` / `createObjectURL`. |

On the noisy path, I did not snap. Section 2 shows it helps neither the error nor the time, so the snap lives only in the bench, as the measured alternative.

Why my own YUV conversion and not `copyTo({ format: 'RGBA' })` first, as the brief's order put it: the browser's I420 to RGBA conversion (libyuv in Chromium) uses its own chroma upsampling and rounding. That does not match what the canvas shows for the same WebP, and could fail the lossy canary at chroma edges. My conversion is libwebp's, and is byte exact against `dwebp` on all 188 lossy slides of both parts (section 2). The browser conversion is still there, for frame formats I do not handle, and the canary guards it.

### Files (comparc-a and comparc-b; `src` and `scripts` identical)

| File | Change |
|---|---|
| `src/lib/slidePixels.ts` (new, pure) | `yuvToRgb`, `i420ToRgba` (libwebp `EmitFancyRGB` row rules and `UpsampleRgbaLinePair`), `packedToRgba`, `areaDownscale`, `maxDeviation`, `canaryBlocks`, `canvasVerdict` (`canvas` / `canvas-noisy` / `off`, `NOISE_MAX = 4`), `decoderVerdict` (`LOSSY_TOL = 3`), the two canary WebPs and the lossy reference RGB as base64, `frameRgba`, `decodeWebp`, `dataUriBytes`, `checkDecoder`. The ImageDecoder class is passed in, so node can test with a stand-in. |
| `src/lib/slidePixels.check.ts` (new) | 60 cases, section 3. |
| `src/lib/slideDarkUrl.ts` | Header rewritten. The sync `canvasWorks()` is replaced by `probe()` (async, memoised, decoder then canvas). `make()` awaits it, then takes `viaDecoder` or `viaCanvas`. Output and thumbnail buffers are pooled per size. Stats extended, plus `slideDarkProbe`. Cache, queue, BMP output, retain/release and SlideRail's token guard are unchanged. |
| `src/lib/slideTone.ts` | Two comments only ("pixel canaries", not "canvas canary"). |
| `scripts/publish.ts` | Runs `src/lib/slidePixels.check.ts` as "dark slide pixel tests". Header list updated. |
| `scripts/slide-pixels.bench.ts` (new) | The measurements of section 2; not run by publish. Needs `dwebp`. |

**Behaviour change: the first request.** The canary is now async. The first dark request waits for it (two tiny decodes), and only then can the Aa row go disabled. Before, that happened synchronously on the first request. When the decoder passes, nothing is disabled at all.

### Diagnostics

`window.__slideDarkStats()` now returns:

```js
{ full:{entries,live}, thumb:{entries,live}, queued,
  source: 'decoder'|'canvas'|'canvas-noisy'|'off',   // 'off' also before the canary ran: see probed
  probed: boolean,
  canaryDev: number|null,       // chosen way's deviation: decoder lossless canary, or canvas canary
  decoder: { tried, dev, devLossy, format, error } | null,   // format e.g. "BGRA, lossy I420"
  canvas:  { tried, dev, error } | null }                     // tried only when the decoder failed
```

`window.__slideDarkProbe()` runs the canaries if they have not run yet, then resolves to the same object.

## 2. Node measurements (`node scripts/slide-pixels.bench.ts`)

Machine: this Mac, node 26.14. Every slide was decoded with `dwebp`. "Noise" is uniform integer noise of plus or minus n on every channel of every pixel, seeded and clamped. That is harsher than Helium's reading, which was 2 levels off on some channels. Each condition uses one shared pass over the slides in deck order, as in the page. Pixel counts are over all slides.

**I420 to RGB (the decoder path) against `dwebp -ppm`:**

| | comparc-a | comparc-b |
|---|---|---|
| lossy slides | 107 | 81 |
| largest channel difference | **0** | **0** |
| channels that differ | 0 | 0 |
| conversion ms per 1280 x 720 slide | mean 5.0, p95 5.5, max 9.7 | mean 5.3, p95 6.7, max 9.2 |

**Canvas noise of plus or minus 2: output against the noiseless output**

| Part / palette | max channel diff | mean channel diff | paper pixels no longer exactly the background | pixels moved more than 8 / 16 / 32 levels |
|---|---|---|---|---|
| a, dark | 172 | 0.135 | 159,584 of 264.3 M (0.060 %) | 271,388 / 5,443 / 246 of 312.4 M |
| a, night | 140 | 0.121 | 156,063 (0.059 %) | 198,488 / 1,372 / 246 |
| b, dark | 98 | 0.104 | 128,179 of 222.2 M (0.058 %) | 23,265 / 2,496 / 55 of 254.4 M |
| b, night | 82 | 0.095 | 124,657 (0.056 %) | 11,529 / 522 / 55 |

**Canvas noise of plus or minus 4 (the acceptance limit), comparc-a**

| Palette | max | mean | paper lost | over 8 / 16 / 32 |
|---|---|---|---|---|
| dark | 196 | 0.254 | 0.184 % | 1,018,835 / 44,758 / 1,834 |
| night | 160 | 0.228 | 0.182 % | 972,124 / 14,655 / 750 |

Where the error comes from. I sorted the large differences by cause:

- **Over 32 levels (246 pixels in all of comparc-a):** these are `keepMask` boundaries. Noise moves the "paper reaching in from a side" scan of a `box` rectangle by a pixel or so, so a pixel flips between kept (dimmed original) and folded. That is the 172.
- **The fold itself:** across every colour of the worst slides with every plus or minus 2 neighbour, the fold never moves more than 28 levels. The worst case is saturated blue fills such as (0,88,156), where noise lifts the 0 channel. That shows as faint grain on a light blue fill (red channel 58 to about 76) on about 5 % of that fill's pixels. Grey and near-grey pixels move by at most 2.
- **Paper and ink are stable.** 99.94 % of paper stays exactly the background. Grey ink stays the text colour, because the fold's white point (0.98) and black point absorb the noise.

**Pass timings, ms per 1280 x 720 slide (mean / p95 / max)**

| | clean | noisy (as shipped) | snapped (not shipped) | snap itself |
|---|---|---|---|---|
| a, dark, noise 2 | 3.9 / 5.2 / 11.7 | 5.8 / 7.2 / 10.4 | 4.3 / 6.0 / 9.1 | 3.8 / 4.4 / 6.1 |
| a, night, noise 2 | 3.8 / 5.1 / 7.1 | 5.8 / 7.2 / 10.0 | 4.4 / 5.9 / 9.4 | 3.9 / 4.5 / 6.5 |
| b, dark, noise 2 | 4.4 / 5.4 / 8.2 | 6.6 / 8.0 / 13.3 | 4.9 / 6.2 / 9.5 | 4.2 / 5.2 / 7.3 |
| b, night, noise 2 | 4.3 / 5.3 / 7.4 | 6.6 / 8.2 / 10.6 | 4.9 / 6.3 / 8.9 | 4.2 / 5.3 / 6.5 |
| a, dark, noise 4 | 3.9 / 5.1 / 10.5 | 6.3 / 8.3 / 11.7 | 6.9 / 8.5 / 13.1 | 6.6 / 7.3 / 9.1 |

Noise costs the memo about 2 ms a slide, far under the 30 ms threshold, so the brief's cheap fix is not needed. Snapping also does not pay for itself: snap plus pass is slower than the noisy pass alone (about 8 ms against 6), and it does not lower the error (the mean is the same, the paper loss slightly higher, the over 16 count 15 % lower). It is not shipped.

**Thumbnails, decoder path:** `areaDownscale` 1280 x 720 to 384 x 216 takes mean 3.4 ms (p95 3.8, max 5.8). The pass on the thumbnail takes mean 0.5 ms (max 1.9).

**Decoder path total per slide:** decode, plus I420 conversion (5 ms), plus pass (4 ms), plus BMP. Thumbnails add 3.4 ms of averaging and need a full size decode each.

## 3. Checks run

| Command | Result |
|---|---|
| `node src/lib/slidePixels.check.ts` (a and b) | **60 passed, 0 failed**. Covers:<br>• `yuvToRgb` ends and greys;<br>• `i420ToRgba` exact against dwebp on an odd 15 x 11 fixture and on the 16 x 12 canary, also with padded strides and planes in another order, at 1 x 1 and 2 x 2;<br>• the four packed formats;<br>• downscale: box average, fractional weights, flat colour exact, an edge in the right column, mean kept, buffer reuse, errors;<br>• `canvasVerdict`: exact, Helium's QA1 readings (noisy, dev 2), 4 levels, 5 levels (off), zeros, null, wrong length, alpha;<br>• `decoderVerdict`;<br>• the canary WebPs' RIFF headers, and that dwebp decodes them to the embedded pixels;<br>• a fake ImageDecoder (built on dwebp) handing out frames as Chromium does: BGRA for lossless, padded I420 with V first for lossy; then NV12 through `copyTo` RGBA, a decoder 1 level off, and a decoder that throws. Every frame and decoder closed. A real lossy slide equals dwebp through it. |
| `node src/lib/slideDarkUrl.check.ts` | 49 passed, 0 failed (cache unchanged) |
| `node scripts/publish.ts --dry-run --allow-unjudged` in comparc-a/web-app | exit 0, "dry run: every check passed"; dark slide pixel tests 60/0; built file 19.90 MB of 22.0 MB |
| the same in comparc-b/web-app | exit 0, "dry run: every check passed"; 16.60 MB of 17.0 MB (was 16.59: the fix adds about 8 KB; 0.40 MB of headroom left) |
| `diff -r comparc-a/web-app/src comparc-b/web-app/src` and the same for `scripts` | empty |
| dash scan of every file I wrote | 0 em or en dashes (publish's own scan: 0 hits) |

## 4. New serve copies and hashes

Built with `node scripts/publish.ts --dry-run --allow-unjudged --serve-copy /tmp/comparc-a-darkqa` (and `-b-`), then both copied into `/tmp/comparc-darkqa-both/`, as INTEGRATE.md section 4 describes. The old files there were replaced.

| Part | File in `/tmp/comparc-darkqa-both/` | sha256 | Bytes |
|---|---|---|---|
| comparc-a (L1 to L20) | `CompArch_Notes_L1_L20.html` | `fc332e5c0695bc7e8b319dae6227e378bb74a16e56212941b0d43b2abec34c01` | 20,870,314 |
| comparc-b (L21 to L43) | `CompArch_Notes_L21_L43.html` | `4265867482c16f0f0be96dc998fe8723cc742d481b742e756778cb7323a895d7` | 17,402,619 |

The same files, with the same hashes, are in `/tmp/comparc-a-darkqa/` and `/tmp/comparc-b-darkqa/`. Serve them as before, on one origin:

```sh
lsof -nP -iTCP:8765 -sTCP:LISTEN     # no output: the port is free
python3 -I -m http.server 8765 --bind 127.0.0.1 --directory /tmp/comparc-darkqa-both
```

## 5. What the browser agent should check in Helium

Confirm the hashes first: `shasum -a 256 /tmp/comparc-darkqa-both/*.html`. Clear the storage keys of the `qa` line in INTEGRATE.md section 5 (they have not changed).

1. **Which path runs.**
   - Open part 1. Choose the Dark site theme, turn Slides on, and show L12-8.
   - In the console, run `await window.__slideDarkProbe()` and record the whole object.
   - Expected: `source: 'decoder'`, `canaryDev: 0`, `decoder.dev: 0`, `decoder.devLossy` 0 (at most 3), `decoder.error: null`, and `decoder.format` such as `"BGRA, lossy I420"`. Record the exact string: it tells which branch converts the slides. `canvas` is `null`, because the canvas is not tried when the decoder passes.
2. **If `source` is not `'decoder'`:** record `decoder.error` and `decoder.dev` / `devLossy`.
   - `'canvas-noisy'` with `canaryDev` 2 is the expected fallback in Helium; dark slides should still work.
   - `'off'` means both failed: record `canvas.dev` and `canvas.error`.
3. **Dark slides are on:**
   - `html[data-slides='dark']` stays set;
   - the slide box has `data-dk`;
   - the front `<img>` has a `blob:` src;
   - the Slide colours row is enabled;
   - `__slideDarkStats().full.entries` is 1 or more.
4. **Exact paper colour, read without a canvas.** The image is an uncompressed BMP, so read the bytes:
   ```js
   const img = [...document.querySelectorAll('.sl-imgbox img')].find(i => i.src.startsWith('blob:'));
   const b = new Uint8Array(await (await fetch(img.src)).arrayBuffer());
   const dv = new DataView(b.buffer), w = dv.getInt32(18, true), h = dv.getInt32(22, true), row = (w * 3 + 3) & ~3;
   const px = (x, y) => { const o = 54 + (h - 1 - y) * row + x * 3; return [b[o + 2], b[o + 1], b[o]]; };
   [w, h, px(20, 400)]   // expect 1280, 720, [28, 31, 35] (#1c1f23); in Night [19, 20, 22] (#131416)
   ```
   On the decoder path, paper should be exactly the background. On `canvas-noisy`, nearly all of it will be (0.06 % in node).
5. **Thumbnails:** open the filmstrip of L18. Its images get `blob:` srcs and `__slideDarkStats().thumb.entries` grows; `source` stays the same.
6. **Then rerun QA1's failed checks 79 to 96** against the new hashes. Check 92 now times the decoder path: decode, plus about 5 ms I420 conversion, plus about 4 ms pass in node.
7. **Check 95 (blocked canvas fallback) needs a new setup.** Patching `getImageData` alone no longer turns dark slides off when the decoder works, and that is correct now. To test the full fallback, the same-origin test frame should also remove the decoder before boot: `delete window.ImageDecoder` (or set it to `undefined`), then patch `getImageData` to return zeros.
   - Expected: `source: 'off'`, `decoder.error: 'no ImageDecoder'`, `canvas.dev: 255`, the row disabled, and the "not available" message.
   - With only `ImageDecoder` removed and the canvas unpatched, Helium should report `'canvas-noisy'` with `canaryDev` 2 and still show dark slides. That covers the tolerant path in the real browser.

## 6. What I could not verify

- **Without a browser, I could not check:**
  - Helium's actual `ImageDecoder` behaviour: the frame format it hands out, whether fingerprint protection also touches WebCodecs, and whether `isTypeSupported('image/webp')` is true;
  - that the lossy canary comes within 3 levels in Chromium.

  The fake decoder in the check mimics the formats I expect from Chromium (BGRA for lossless, I420 for lossy), but that is an assumption. The stats object reports what really happens.
- **How canvas noise really looks.** The noise model is uniform per pixel. Helium's real noise may be structured (QA1 shows fixed offsets per colour), and that would usually be kinder to the memo.
- **Thumbnail resampling differs between paths.** Decoder-path thumbnails are an exact area average. The canvas path's thumbnails use the browser's high-quality smoothing, so thumbnails can differ slightly between the two paths. This is not visible, but it is not pixel identical either.
