# WP3: runtime pipeline and the images (report)

Engineer: WP3 (Opus). Spec: `ratings/pdf-dark/final/SPEC.md`, sections 3, 5.3, 6 (WP3). Paths below are under `subjects/comparc-a/web-app/`.

## Files changed

| File | Change |
|---|---|
| `src/lib/slideDarkUrl.ts` | Stub replaced. The pipeline of 3.3: canary (2 by 2, four colours, exact read back; on a mismatch or exception it calls `setDarkUnavailable()` and every later request resolves `null`), decode (`new Image`, `decoding = 'async'`, `decode()`), one canvas and one output buffer per size class (`full`: the slide's `w` by `h`; `thumb`: 384 wide), `getDarkener(palette)(data, out, cw, ch, scalePlan(...))`, `encodeBmp`, `URL.createObjectURL(new Blob(..., { type: 'image/bmp' }))`. Queue: one job at a time; a request from a waiting element goes to the front (and moves a queued warm job for the same slide to the front); warm jobs run from `requestIdleCallback` (fallback `setTimeout` 50 ms). Two caches: 8 full, 96 thumbs. Old metadata: with no `dark.json` (`HAS_DARK_META` false) a slide with no plan is tested once with `isDarkPage` and kept whole when dark. A job that throws resolves `null` (the slide shows its original) with one `console.warn` for the page. Exports `darkUrl`, `peekDarkUrl`, `retain`, `release`, `warmDark`, `useSlideLook` (as 5.3), plus `createUrlCache` (re-exported) and `slideDarkStats()` (entries and live URLs per size, queued jobs; not attached to `window`). |
| `src/lib/slideDarkCache.ts` | **New file, not in the WP3 list.** The pure cache core `createUrlCache(max, revoke)`. It has to be a separate file because `slideDarkUrl.ts` imports `content.ts` (`import.meta.glob`), so node cannot import it for the check. This follows the house pattern (`panelLayout.ts`, `courseCore.ts`, `widgetMemoryCore.ts`). The integrator should port it with the rest. |
| `src/lib/slideDarkUrl.check.ts` | New. 49 cases on the cache core. |
| `src/components/SlideThumb.tsx` | Stub replaced. Original: `src={info.src}` (same attributes as before: src, width, height first). Dark: no `src` until `darkUrl(k, palette, 'thumb')` resolves, then that URL with `data-dk`; a `null` result falls back to the original. The request starts when the element is within 200 px of the viewport or of its scrolling ancestor (one shared `IntersectionObserver` per scroll root: the viewport, or the filmstrip). It retains the URL while mounted, and on cleanup it releases the URL and clears its state, so a released URL is never shown again. |
| `src/components/SlideRail.tsx` | `SlideImage`: the shown id is `k|o`, `k|dark` or `k|night` (`useSlideLook`); the effect depends on `[k, look.dk, look.palette]`. Original is line for line today's path (see acceptance 3). Dark: `peekDarkUrl` hit is synchronous, else `await darkUrl` under the token guard, then the same width, height, src and `decode()` lines; `null` falls back to `info.src`. `data-dk` on the incoming layer where `src` is set, on the box in `swap()`. Per layer held URL: retain on assignment, release the replaced one; `done()` releases the layer that went under; unmount releases both and bumps the token, so a late result is never put on a detached layer. `instant` uses `consumeInstant(k)` only when the slide changes, so a change of variant on the same slide is an ordinary crossfade. Print image `<img class="sl-print" alt="" aria-hidden="true">`: `src = info.src` while the front layer is dark, removed otherwise. `warm()` calls `warmDark(key)` for a dark slide and keeps no decoded original. Scrubber thumbnail is a `SlideThumb`. `<SlideOrigToggle k={shown} />` is the first item of `.sl-tools` (prev, next, window and fold keep their places at the right). |
| `src/components/SlidePeek.tsx` | Filmstrip items are `SlideThumb`s (same props as before: `alt="" loading="lazy" decoding="async" draggable={false}`); `<SlideOrigToggle k={key} />` is the first item of `.peek-nav`. Header comment extended. |
| `src/components/LinkLayer.tsx` | `SlideLinkCard` thumbnail is a `SlideThumb`. Header line about slide links updated. |
| `src/lib/content.ts` | `SlideInfo.dark?: SlidePlan` = `resolvePlan(parsePlan(dark.json entry, w, h, false), parsePlan(notes.json dark entry, w, h, true))`. A malformed entry is left out with `warnOnce`. If the plan functions throw, every slide folds whole and one warning is printed, so the page never breaks at load. `dark` is set only on slides that have a plan, so other `SlideInfo` objects keep their shape. Exports `HAS_DARK_META` (true when `dark.json` has a `slides` object). |
| `src/styles/slides.css` | As 3.4: `--sl-dark-bg` (`#1c1f23`, `#131416` under `html[data-tone='night']`), `html[data-slides='dark'] { --sl-paper }`, the four `background: #fff` changed to `var(--sl-paper, #fff)`, the three filter rules limited to `:not([data-dk])`, `.sl-imgbox[data-dk]::after { display: none }`, `.sl-print { display: none }`, and the two print rules. One addition: `html[data-slides='dark'] .sl-imgbox { background: var(--sl-paper) }`, so the card's box is dark paper before the first dark slide paints. The card stage's own background is `var(--surface)`, which is light in a Light theme with Dark slides. |

I changed no file owned by another package. I made no temporary changes elsewhere: I did not force `isDarkSlide` (no browser to look at it).

## Acceptance

1. **`node src/lib/slideDarkUrl.check.ts`: PASS.**
   ```
   $ node src/lib/slideDarkUrl.check.ts
   slideDarkUrl cache: 49 passed, 0 failed
   ```
   Covered: LRU order (a hit and a `peek` count as a use), no revoke while retained (also when retained twice), revoke on the last release after eviction, immediate revoke when evicted with count 0, a URL still in the map is not revoked by a release, `retain` and `release` of an unknown or already revoked URL return false, one shared promise per id in flight (one `make` call for two requests), a rejected job is neither cached nor left in flight, a `null` result is not cached and takes no slot (the next request calls `make` again), and an id made again while its old URL is still shown keeps the old one alive until it is released.

2. **`publish.ts --dry-run`: NOT PASSING, because of another package's files.** Every step before the built file checks passes, including the vite build:
   ```
   ok    slide marker tests ... ok    pin fit tests ... ok    self-check ... (all)
   ok    check-content --strict --slides: ... 0 dash hits ...
   ok    dash scan: 311 files, 0 hits
   ok    vite build: built in 1.14s
   REFUSED storage keys outside the prefix comparcanotes: data
   ```
   The refusal comes from the storage key scan in `scripts/publish.ts` (WP2), which reads `` `data-slides` `` in `slideTone.ts` (WP4) as a key "data" with the tail `-slides`. The built code that matches is ``getAttribute(`data-slides`)``, ``setAttribute(`data-slides`, ...)`` and ``removeAttribute(`data-slides`)``. My files contain no such string literal: `data-slides` appears in my code only in CSS selectors, after `[`. The fix needed is below.
   I checked the steps after the scan by hand on my own build (`node_modules/.bin/vite build --configLoader native --outDir /tmp/pdfdark-wp3-build --emptyOutDir`; note that `node .../vite` fails because `.bin/vite` is a shell wrapper, so I ran it directly, as `publish.ts` does):
   - one file, `index.html`, 20,850 kB, under the project's `maxHtmlMB: 22`;
   - 0 hits for `/Users/rishit`;
   - no external `<script src=http...>`;
   - `image/bmp`, `willReadFrequently` and `sl-print` are in the bundle.
   No type checker is installed (no `tsc` in `node_modules`, and `publish.ts` has no types or lint step), so types were checked by reading, against the real `slideDark.ts` and `slideTone.ts` that have now landed.

3. **Original markup unchanged: by code reading only, NOT checked in a DOM** (that needs a browser). In Original (`look.dk` false):
   - `SlideImage` runs the same statements in the same order as before: `className`, `width`, `height`, `src`, `decode`, swap, done.
   - The new calls are all no-ops: `removeAttribute('data-dk')` on the layer and the box, `removeAttribute('src')` on the print image, and `hold(i, '')` with nothing held.
   - The only new markup is `<img class="sl-print" alt="" aria-hidden="true">` with no `src`.
   - `SlideThumb` renders `src`, `width` and `height` from `SLIDES[k]`, then the caller's props, with no `data-dk`. The scrubber and filmstrip attribute order is unchanged. The link card's order moves from `src alt decoding width height` to `src width height alt decoding`.
   - `SlideOrigToggle` renders nothing in Original.

   The browser agent should still diff the slide card DOM.

4. **Browser checks 79 to 96: not run** (no browser in this role).

## Other evidence

- Plans: `parsePlan` and `resolvePlan` (WP1, landed) accept all 339 entries of `final/plans.json`, with 0 malformed. For L1-2: `keep` and `fold` overrides behave as 4.2 says, `parsePlan('fold', ..., false)` is `null`, and `scalePlan` to 384 by 216 gives `{"img":[[0,0,384,216],[278,0,93,22]],"cut":[[0,135,384,81]]}`.
- Pixel step in node, with the same calls the page makes: RGBA from `dwebp -pam`, `getDarkener(palette)(rgba, out, ...)`, then `encodeBmp`. Paper pixel (20, 400) of L1-5, L18-30 and L1-40 becomes `1c1f23` in Dark and `131416` in Night. The BMP is 2,764,854 bytes at 1280 by 720.

  | Slide | Pass | BMP |
  |---|---|---|
  | L18-30 | 6.2 ms | 2.5 ms |
  | L1-40 | 9 to 13 ms | 2.5 to 3.1 ms |
  | L1-5 (first call of each palette, includes the rim table) | 40 to 43 ms | 2.5 to 3.3 ms |

  The first slide shown dark therefore costs about 40 ms once per palette. This should be watched in check 92; the spec's 50 ms bound holds in node.

## Not verified

- Everything in a browser: `blob:` BMP display, the canary, crossfade timing, IntersectionObserver behaviour in the filmstrip and in the portal card, print, memory, and the main thread cost of `drawImage` plus `getImageData`.
- Acceptance 3 as a real DOM diff.
- In the scrubber hover thumbnail, a slide whose thumb is cached still renders one frame with no `src` (dark paper) before the effect takes the cached URL. The thumb never shows white, but it may flicker on fast hover. If the agent sees it, the fix is to read `peekDarkUrl` during render.
- Urgent jobs run newest first, so the visible filmstrip items are made from the last one backwards. This is harmless, but visible as an order.

## Changes needed in other packages' files

1. **`scripts/publish.ts` (WP2), storage key scan.** The `-slides` tail matches the attribute name `data-slides`. Exclude it, for example:
   ```ts
   const foreign = found.filter((p) => p !== project.storagePrefix && p !== 'data');
   ```
   Without this, `publish.ts --dry-run` refuses every build that contains `slideTone.ts`. WP4 could instead build the name as `'data-' + 'slides'`, but that is a workaround: the scan is what is wrong.
2. **`scripts/publish.ts` (WP2): run my check.** WP2's list (`slideDark.check.ts`, `slide-dark.check.ts`, `slideTone.check.ts`) leaves out `src/lib/slideDarkUrl.check.ts`. Add, next to the others:
   ```ts
   if (fs.existsSync(path.join(WEB_APP, 'src/lib/slideDarkUrl.check.ts'))) step('dark slide URL cache tests', process.execPath, ['src/lib/slideDarkUrl.check.ts']);
   ```
3. **Integrator:** port `src/lib/slideDarkCache.ts` together with `slideDarkUrl.ts`, and list `src/lib/slideDarkUrl.check.ts` in the template README's "Regression checks" (SPEC 9 already names it).
4. **Optional, for check 93:** to expose the cache counts in a QA build, attach `slideDarkStats` from `lib/slideDarkUrl.ts` to `window.__slideDarkStats` wherever the QA build hooks live. Nothing does this today.
