// Dark slides: the runtime pipeline (ratings/pdf-dark/final/SPEC.md, 3.3;
// ratings/pdf-dark/impl/HELIUM-FIX.md). A slide shown dark is made here, in the
// page, from the shipped WebP: get its exact pixels, run the pass of
// lib/slideDark.ts (the fold, with the slide's plan of kept pictures and
// panels), write a 24 bit BMP and hand out an object URL. There is no second
// image set in the file and the page never analyses a slide beyond the pass.
//
// The pixels come one of two ways, chosen once by a canary on first use:
//
//   'decoder'       WebCodecs ImageDecoder decodes the WebP bytes (the data
//                   URI) to a frame, and lib/slidePixels.ts turns the frame
//                   into RGBA: packed formats are put in channel order, an
//                   I420 frame (a lossy WebP) goes through libwebp's own YUV
//                   to RGB. No canvas is read, so browsers that add noise to
//                   canvas readback (Helium, Brave, Firefox with fingerprint
//                   resistance) still get exact pixels. Its canary decodes a
//                   tiny lossless WebP of four known colours, which must come
//                   back exact, and a tiny lossy one, which must be within 3
//                   levels of dwebp. A thumbnail is the full size pixels
//                   averaged down to 384 wide in JS, before the pass.
//   'canvas'        no usable decoder: draw the image on a canvas and read it
//   'canvas-noisy'  back. Its canary is 16 by 16 blocks of four colours. Exact
//                   is 'canvas'; at most 4 levels off is 'canvas-noisy', used
//                   as it is, since the fold's white and black points absorb
//                   that much at paper and ink (measured on every slide in
//                   HELIUM-FIX.md). Noisy pixels go through M's pass (one rim
//                   for every pixel, getDarkenerM), not M2's: noise flips the
//                   classes of M2's region map (refine/PROPOSAL.md 6).
//   'off'           more noise, zeros, an exception, or no Blob: setDarkUnavailable()
//                   is called and every request resolves null, so the page
//                   shows the originals with today's CSS.
//
// Each slide is made once per palette and size, then answered from a cache:
// two LRU maps keyed "key|palette" (8 full size, 96 thumbnails). Elements
// that show a URL hold it (retain, release), so a URL is revoked only when it
// has left its map and nobody shows it any more.
//
// The jobs (lib/slideDarkQueue.ts): one runs at a time; the jobs elements are
// waiting for run by rank: a slide shown at full size first (newest first),
// then the thumbnails on screen in the order of their strip, then the ones
// just off screen (ratings/pdf-dark/impl/FILMSTRIP-FIX.md). Neighbours warmed
// ahead of time run only when the main thread is idle and nothing is waited
// for, at most 4 waiting. An element passes an AbortSignal and aborts it when
// it moves on, so a slide stepped past (or a thumbnail scrolled away) is
// dropped before it is decoded, or stopped at its next step if it is running.
//
// Main thread budget (ratings/pdf-dark/impl/PERF-FIX.md, M2-PORT.md): no
// step may hold the main thread for long, so a job yields to the event loop
// between its steps: the decode and conversion (about 5 ms; the decode itself
// is off the main thread), for a thumbnail the downscale (about 5 ms), the
// palette's pass setup when it is new (four rim
// tables, about 120 ms in all, built in slices of about 4 ms), the pass (M2's
// region map a step at a time, then the rows in bands: 12 ms for a median
// slide, so it yields every PASS_SLICE ms), the BMP (2 ms). The canaries and
// the rim tables of the palette on screen are done ahead of time, when the
// main thread is idle: the canaries as soon as the stored choice could show
// a slide dark, the rims as soon as it does. A first dark slide then costs
// what any other does. When the canaries have not run yet, the slide's own
// decode overlaps them.
//
// Memory: a job allocates almost nothing big. The frame copy and the RGBA are
// kept between jobs (a Scratch of lib/slidePixels.ts), the pass runs in place,
// the thumbnail's float rows are kept by areaDownscale, and the BMP is written
// into a buffer kept per size (the Blob copies it). Frames and decoders are
// closed on every path (decodeWebp's finally blocks).
//
// window.__slideDarkStats() reports the cache, the queue, the timings of the
// steps and which way the pixels come (source, with the canaries'
// deviations) for the browser checks. The pure parts are
// lib/slideDarkCache.ts and lib/slideDarkQueue.ts (checked by
// slideDarkUrl.check.ts) and lib/slidePixels.ts (checked by
// slidePixels.check.ts).

import { settings, useStore } from './store';
import { SLIDES } from './slides';
import { HAS_DARK_META } from './content';
import { getDarkener, getDarkenerM, isDarkPage, prepareRim, scalePlan } from './slideDark';
import type { Palette, SlidePlan, SteppedDarkener } from './slideDark';
import { SLIDE_DARK_ON, isDarkSlide, setDarkUnavailable, slideTone } from './slideTone';
import type { SlideToneState } from './slideTone';
import { isDarkLook, matchLook } from './slideToneCore';
import { toggledTheme } from './themes';
import { createUrlCache } from './slideDarkCache';
import type { UrlCache } from './slideDarkCache';
import { TIER, createJobQueue } from './slideDarkQueue';
import type { JobQueueStats, Rank } from './slideDarkQueue';
import { CANARY_COLOURS, areaDownscale, canaryBlocks, canvasVerdict, checkDecoder, dataUriBytes, decodeWebp, encodeBmpInto } from './slidePixels';
import type { DecoderCtor, Scratch } from './slidePixels';

export { createUrlCache, TIER };
export type { UrlCache, Rank };

export type SlideSize = 'full' | 'thumb';
export type PixelSource = 'decoder' | 'canvas' | 'canvas-noisy' | 'off';

/* ------------------------------------------------------------ the browser */

const FULL_MAX = 8; // 2.76 MB each at 1280 by 720: 22 MB
const THUMB_MAX = 96; // 249 KB each: 24 MB
const THUMB_W = 384;
const CANVAS_BLOCK = 16; // canvas canary: 16 by 16 pixels of each colour
const WARM_MAX = 4; // neighbours waiting to be made when idle (SlideRail warms 4)
const RIM_SLICE = 200; // rim entries a task (about 4 ms in node; 6124 for a palette's four tables)
const PASS_ROWS = 90; // rows of a pass step (an eighth of a full slide; the map's steps are whole)
const PASS_SLICE = 8; // ms of pass steps before the job yields

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const ms = (t0: number) => Math.round((now() - t0) * 10) / 10;

// Back to the event loop, so the steps of a job are separate tasks: the
// scheduler's yield where there is one (the job carries on before other
// queued tasks), else a message on a channel (no 4 ms timer clamp).
let chan: MessageChannel | null = null;
const yielders: (() => void)[] = [];
function yieldTask(): Promise<void> {
  const sc = (globalThis as unknown as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (sc && typeof sc.yield === 'function') return sc.yield();
  if (typeof MessageChannel !== 'function') return new Promise((r) => setTimeout(r, 0));
  if (!chan) {
    chan = new MessageChannel();
    chan.port1.onmessage = () => yielders.shift()?.();
  }
  return new Promise((r) => {
    yielders.push(r);
    chan!.port2.postMessage(0);
  });
}

const revokeUrl = (url: string) => {
  try {
    URL.revokeObjectURL(url);
  } catch {
    /* nothing to free */
  }
};
const caches: Record<SlideSize, UrlCache> = {
  full: createUrlCache(FULL_MAX, revokeUrl),
  thumb: createUrlCache(THUMB_MAX, revokeUrl),
};

const idOf = (key: string, palette: Palette) => `${key}|${palette}`;

interface Rgba { data: Uint8ClampedArray; w: number; h: number }

const decoderCtor = (): DecoderCtor | null => {
  const D = (globalThis as unknown as { ImageDecoder?: DecoderCtor }).ImageDecoder;
  return typeof D === 'function' ? D : null;
};

/** The bytes of a slide image: a data URI is decoded here, any other URL (the dev server) is fetched. */
async function bytesOf(src: string): Promise<Uint8Array> {
  return dataUriBytes(src) ?? new Uint8Array(await (await fetch(src)).arrayBuffer());
}

/* canaries: once, on first use; the decoder first, then the canvas */

interface Probe {
  source: PixelSource;
  canaryDev: number | null; // the chosen way's deviation (lossless canary or canvas canary); null when off
  decoder: { tried: boolean; dev: number | null; devLossy: number | null; format: string | null; error: string | null };
  canvas: { tried: boolean; dev: number | null; error: string | null };
}

let probed: Probe | null = null;
let probing: Promise<Probe> | null = null;
let probeMs: number | null = null;
const finite = (n: number) => (Number.isFinite(n) ? n : null);

async function probeDecoder(p: Probe): Promise<boolean> {
  const D = decoderCtor();
  p.decoder.tried = !!D;
  const v = await checkDecoder(D);
  p.decoder.dev = finite(v.dev);
  p.decoder.devLossy = finite(v.devLossy);
  p.decoder.format = v.format;
  p.decoder.error = v.error;
  return v.ok;
}

function probeCanvas(p: Probe): PixelSource {
  p.canvas.tried = true;
  try {
    const c = document.createElement('canvas');
    c.width = 4 * CANVAS_BLOCK;
    c.height = CANVAS_BLOCK;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g) {
      p.canvas.error = 'no 2d canvas';
      return 'off';
    }
    CANARY_COLOURS.forEach(([r, gg, b], i) => {
      g.fillStyle = `rgb(${r},${gg},${b})`;
      g.fillRect(i * CANVAS_BLOCK, 0, CANVAS_BLOCK, CANVAS_BLOCK);
    });
    const v = canvasVerdict(g.getImageData(0, 0, c.width, c.height).data, canaryBlocks(CANVAS_BLOCK));
    p.canvas.dev = finite(v.dev);
    return v.verdict;
  } catch (err) {
    p.canvas.error = String(err && (err as Error).message ? (err as Error).message : err);
    return 'off';
  }
}

/** Which way the pixels come, decided once. 'off' also turns the setting's row off. */
function probe(): Promise<Probe> {
  if (probed) return Promise.resolve(probed);
  probing ??= (async () => {
    const t0 = now();
    const p: Probe = {
      source: 'off',
      canaryDev: null,
      decoder: { tried: false, dev: null, devLossy: null, format: null, error: null },
      canvas: { tried: false, dev: null, error: null },
    };
    if (typeof Blob === 'function' && typeof URL.createObjectURL === 'function' && typeof document !== 'undefined') {
      if (await probeDecoder(p)) {
        p.source = 'decoder';
        p.canaryDev = p.decoder.dev;
      } else {
        p.source = probeCanvas(p);
        p.canaryDev = p.source === 'off' ? null : p.canvas.dev;
      }
    }
    probed = p;
    probeMs = ms(t0);
    if (p.source === 'off') {
      try {
        setDarkUnavailable();
      } catch {
        /* the setting's store is not there (a build without it): the null results are enough */
      }
    }
    return p;
  })();
  return probing;
}

function available(): boolean {
  if (!SLIDE_DARK_ON || typeof document === 'undefined') return false;
  if (!slideTone.get().ok) return false;
  return !probed || probed.source !== 'off';
}

/* buffers kept between jobs: one canvas per size (the canvas ways), the
   decoder's frame copy and RGBA, the thumbnail's pixels, a BMP per size */

interface Surface {
  c: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
}
const surfaces: Partial<Record<SlideSize, Surface>> = {};
const scratch: Scratch = {};
const smalls: Partial<Record<SlideSize, Uint8ClampedArray>> = {};
const bmps: Partial<Record<SlideSize, Uint8Array>> = {};

function surface(size: SlideSize, w: number, h: number): Surface {
  let s = surfaces[size];
  if (!s) {
    const c = document.createElement('canvas');
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g) throw new Error('no 2d canvas');
    s = { c, g };
    surfaces[size] = s;
  }
  // a resize clears the canvas, which is drawn over in full anyway
  if (s.c.width !== w) s.c.width = w;
  if (s.c.height !== h) s.c.height = h;
  return s;
}

function buffer(pool: Partial<Record<SlideSize, Uint8ClampedArray>>, size: SlideSize, n: number): Uint8ClampedArray {
  let b = pool[size];
  if (!b || b.length !== n) pool[size] = b = new Uint8ClampedArray(n);
  return b;
}

const thumbSize = (w: number, h: number) => {
  const cw = Math.min(THUMB_W, w);
  return { cw, ch: Math.max(1, Math.round((cw * h) / w)) };
};

/**
 * The slide's pixels at the size wanted, the decoder way: full size from the
 * frame, a thumbnail averaged down from it. With kept, the result is a kept
 * buffer (scratch.rgba or smalls.thumb), good until the next decode, and a
 * thumbnail's downscale is a task of its own (null when the job was stopped
 * at that yield); without, new buffers in one go (the decode that overlaps
 * the canaries, which may outlive its job).
 */
async function viaDecoder(src: string, size: SlideSize, kept: boolean, alive: () => boolean = () => true): Promise<Rgba | null> {
  const D = decoderCtor();
  if (!D) throw new Error('no ImageDecoder');
  const full = await decodeWebp(D, await bytesOf(src), kept ? scratch : undefined);
  if (size === 'full') return full;
  const { cw, ch } = thumbSize(full.w, full.h);
  if (!kept) return { data: areaDownscale(full.data, full.w, full.h, cw, ch), w: cw, h: ch };
  // the conversion of the whole frame was this task; the downscale is the next
  await yieldTask();
  if (!alive()) return null;
  return { data: areaDownscale(full.data, full.w, full.h, cw, ch, buffer(smalls, size, cw * ch * 4)), w: cw, h: ch };
}

/** The canvas ways: draw and read back (noise included on 'canvas-noisy'). */
async function viaCanvas(src: string, w: number, h: number, size: SlideSize): Promise<Rgba> {
  const im = new Image();
  im.decoding = 'async';
  im.src = src;
  await im.decode();
  const { cw, ch } = size === 'full' ? { cw: w, ch: h } : thumbSize(w, h);
  const s = surface(size, cw, ch);
  s.g.imageSmoothingEnabled = true;
  s.g.imageSmoothingQuality = 'high';
  s.g.drawImage(im, 0, 0, cw, ch);
  return { data: s.g.getImageData(0, 0, cw, ch).data, w: cw, h: ch };
}

// Projects built before dark.json: a slide with no plan that is already a
// dark page is kept whole. Tested once per slide, on the first size made.
const darkPage = new Map<string, boolean>();

// Which pass: M2 on exact pixels, M (one rim) on a noisy canvas. M needs
// only the first of the four rim tables.
type PassKind = 'm2' | 'm';
const kindOf = (source: PixelSource): PassKind => (source === 'canvas-noisy' ? 'm' : 'm2');
const tablesFor = (kind: PassKind) => (kind === 'm' ? 1 : 4);

// The passes this module has set up, and the main-thread time each palette's
// setup took (ms, the rim slices and the memos, summed over their tasks).
const passes = new Map<string, SteppedDarkener>();
const setupMs: Partial<Record<Palette, number>> = {};
const passId = (palette: Palette, kind: PassKind) => `${palette}|${kind}`;
const addSetup = (palette: Palette, t0: number) => {
  setupMs[palette] = Math.round(((setupMs[palette] ?? 0) + now() - t0) * 10) / 10;
};
/** The pass, once its rim tables are built (else getDarkener builds them in one go, about 120 ms). */
function passFor(palette: Palette, kind: PassKind): SteppedDarkener {
  const id = passId(palette, kind);
  let pass = passes.get(id);
  if (!pass) {
    const t0 = now();
    pass = kind === 'm' ? getDarkenerM(palette) : getDarkener(palette); // the memos: under 1 ms once the rims are built
    addSetup(palette, t0);
    passes.set(id, pass);
  }
  return pass;
}
/**
 * Builds the rim tables of a pass in tasks of about PASS_SLICE ms (slices of
 * RIM_SLICE entries until the time is up), then the pass. False when stopped
 * (alive turned false). One slice a task made a palette's 31 slices 31
 * yields, and a yield can wait behind a whole frame: right after a theme
 * switch restyles the page that put seconds on a cold job
 * (ratings/themes/impl/FIX1.md 2). next is the wait between tasks: a job
 * yields; the setup ahead of time waits for the next idle period, so it
 * never slows a slide someone is waiting for.
 */
async function setUp(palette: Palette, kind: PassKind, alive: () => boolean, next: () => Promise<void> = yieldTask): Promise<boolean> {
  for (;;) {
    const t0 = now();
    let done = false;
    do done = prepareRim(palette, RIM_SLICE, tablesFor(kind));
    while (!done && now() - t0 < PASS_SLICE);
    addSetup(palette, t0);
    if (done) break;
    await next();
    if (!alive()) return false;
  }
  passFor(palette, kind);
  return true;
}

interface Want { key: string; palette: Palette; size: SlideSize }

interface JobTimes {
  key: string;
  size: SlideSize;
  /** ms from start: the canaries, if they were waited for */
  probe: number;
  /** ms of wall time to the pixels (the decode is off the main thread; the conversion and a thumbnail's downscale are not) */
  pixels: number;
  /** ms of the palette's pass setup in this job (main thread, summed over its slices), 0 when it was ready */
  setup: number;
  /** ms of the pass (main thread, summed over its tasks), how many tasks, and the longest */
  pass: number;
  passTasks: number;
  passMax: number;
  /** which pass: 'm2', or 'm' on a noisy canvas */
  kind: PassKind;
  bmp: number;
  total: number;
}
let lastJob: JobTimes | null = null;

async function make({ key, palette, size }: Want, alive: () => boolean): Promise<string | null> {
  const info = SLIDES[key];
  if (!info || !info.src || !available()) return null;
  const t0 = now();
  const tm: JobTimes = { key, size, probe: 0, pixels: 0, setup: 0, pass: 0, passTasks: 0, passMax: 0, kind: 'm2', bmp: 0, total: 0 };
  // the canaries have not run yet: the slide's decode overlaps them (its
  // result is used only if the decoder passes; the frame is closed either way)
  const D = decoderCtor();
  const early = !probed && D ? viaDecoder(info.src, size, false).catch(() => null) : null;
  const { source } = await probe();
  tm.probe = ms(t0);
  if (source === 'off' || !available() || !alive()) return null;
  const t1 = now();
  const px = source === 'decoder' ? ((early && (await early)) ?? (await viaDecoder(info.src, size, true, alive))) : await viaCanvas(info.src, info.w, info.h, size);
  if (!px) return null; // stopped between the conversion and the downscale
  tm.pixels = ms(t1);
  const { data, w: cw, h: ch } = px;
  let plan: SlidePlan | undefined = info.dark;
  if (!plan && !HAS_DARK_META) {
    let dk = darkPage.get(key);
    if (dk === undefined) {
      dk = isDarkPage(data, cw, ch, 4);
      darkPage.set(key, dk);
    }
    if (dk) plan = 'keep';
  }
  // each step below is its own task, or several
  await yieldTask();
  if (!alive()) return null;
  const kind = kindOf(source);
  tm.kind = kind;
  if (!passes.has(passId(palette, kind))) {
    const before = setupMs[palette] ?? 0;
    if (!(await setUp(palette, kind, alive))) return null;
    tm.setup = Math.round(((setupMs[palette] ?? 0) - before) * 10) / 10;
    await yieldTask();
    if (!alive()) return null;
  }
  // in place: the pass may write over its source, and data is a kept buffer
  // (the decoder ways) or the canvas readback, used once. Steps of the region
  // map and bands of rows, yielding every PASS_SLICE ms; a job stopped here
  // leaves the run unfinished, and the next start() begins afresh.
  const run = passFor(palette, kind).start(data, data, cw, ch, scalePlan(plan, cw / info.w, ch / info.h, cw, ch));
  let sum = 0, t3 = now(), slice = t3;
  for (let done = false; !done; ) {
    const ts = now();
    done = run.step(PASS_ROWS);
    if (now() - ts > tm.passMax) tm.passMax = now() - ts;
    if (!done && now() - slice >= PASS_SLICE) {
      sum += now() - t3;
      tm.passTasks++;
      await yieldTask();
      if (!alive()) return null;
      t3 = slice = now();
    }
  }
  sum += now() - t3;
  tm.passTasks++;
  tm.pass = Math.round(sum * 10) / 10;
  tm.passMax = Math.round(tm.passMax * 10) / 10;
  await yieldTask();
  if (!alive()) return null;
  const t4 = now();
  const bmp = (bmps[size] = encodeBmpInto(data, cw, ch, bmps[size]));
  // the Blob copies the bytes, so the BMP buffer is free for the next job
  const url = URL.createObjectURL(new Blob([bmp as BlobPart], { type: 'image/bmp' }));
  tm.bmp = ms(t4);
  tm.total = ms(t0);
  lastJob = tm;
  return url;
}

/* the queue: one job at a time, waited for first, warm jobs when idle */

const jobId = (size: SlideSize, id: string) => `${size}:${id}`;

const whenIdle = (fn: () => void, timeout = 1000) => {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (typeof w.requestIdleCallback === 'function') w.requestIdleCallback(fn, { timeout });
  else window.setTimeout(fn, 50);
};

let warned = false;

const jobs = createJobQueue<Want>({
  make,
  idle: (fn) => whenIdle(fn),
  warmMax: WARM_MAX,
  // a job nobody wanted: the cache lets go of it, so the next request starts afresh
  onDrop: (_id, d) => caches[d.size].forget(idOf(d.key, d.palette)),
  onError: (d, err) => {
    // one slide that cannot be made shows its original (SPEC 3.5)
    if (!warned) {
      warned = true;
      console.warn(`dark slides: could not make ${d.key}; it shows as the original`, err);
    }
  },
});

/* ahead of time: the canaries, then the pass of the palette a slide would be
   made in next, each in an idle callback of its own, so a first dark slide
   finds them ready */

/**
 * The palette the next dark slide would be made in: the one on screen; while
 * Match theme shows a light look, the dark look of the theme a switch would
 * most likely go to (Option T's target: the reader's last dark theme, else
 * the pair of the theme on screen, else Dark). Null when no theme switch can
 * make the slides dark (an explicit light look).
 *
 * Before, the pass of a palette was set up ahead only while it was on
 * screen, so the first switch from a light theme to a dark one built the
 * four rim tables (about 120 ms in 31 slices) inside the slide's own job,
 * just as the theme switch restyled the whole page (FIX1.md 2).
 */
function nextPalette(s: SlideToneState = slideTone.get()): Palette | null {
  if (s.dark) return s.palette;
  if (s.tone !== 'match') return null;
  const st = settings.get();
  const look = matchLook(toggledTheme(st.theme, 'light', { light: st.themeLight, dark: st.themeDark }));
  return isDarkLook(look) ? look : null;
}

let probeAhead = false;
const setupAhead = new Set<Palette>();
function prepare(): void {
  if (!available()) return;
  const s = slideTone.get();
  // Match theme or a dark look could show a slide dark (a light look never does)
  if (!s.dark && s.tone !== 'match') return;
  if (!probed) {
    if (!probeAhead) {
      probeAhead = true;
      whenIdle(() => void probe().then(prepare), 2000);
    }
    return;
  }
  const kind = kindOf(probed.source);
  const palette = nextPalette(s);
  if (probed.source === 'off' || !palette || passes.has(passId(palette, kind)) || setupAhead.has(palette)) return;
  setupAhead.add(palette);
  // carries on while some slide could still be made dark, even when the
  // likely palette changed meanwhile (Light, Paper, Sepia, Dark in a row):
  // the tables are kept, and at most the four palettes are ever built
  const wanted = () => available() && nextPalette() !== null;
  whenIdle(() => {
    if (!wanted()) {
      setupAhead.delete(palette);
      return;
    }
    // the rim slices, each in an idle period of its own; a job that needs
    // them meanwhile builds the same tables (prepareRim carries on where
    // either stopped)
    void setUp(palette, kind, wanted, () => new Promise<void>((r) => whenIdle(r, 2000))).then((ok) => {
      if (!ok) setupAhead.delete(palette);
    });
  }, 2000);
}

/* ------------------------------------------------------------ the API */

/**
 * A blob: URL of the slide drawn dark in this palette and size, or null when
 * dark slides are unavailable (or the slide could not be made). Pass a signal
 * and abort it when the element no longer wants the slide: a job nobody wants
 * is dropped (its promise resolves null). rank places the job among the ones
 * waited for (lib/slideDarkQueue.ts): by default a full size slide is
 * TIER.slide and a thumbnail TIER.inView, order 0. A thumbnail passes its
 * place in its strip as order, and TIER.near while it is just off screen.
 */
export function darkUrl(key: string, palette: Palette, size: SlideSize, signal?: AbortSignal, rank?: Partial<Rank>): Promise<string | null> {
  if (!SLIDES[key] || !available() || (signal && signal.aborted)) return Promise.resolve(null);
  const id = idOf(key, palette);
  const jid = jobId(size, id);
  const p = caches[size].load(id, () => jobs.add(jid, { key, palette, size }, false));
  // the job just added, or the one in flight (a warm job becomes urgent)
  jobs.want(jid, signal, { tier: rank?.tier ?? (size === 'full' ? TIER.slide : TIER.inView), order: rank?.order ?? 0 });
  return p;
}

/** The cached URL, or null. Never starts a job. */
export function peekDarkUrl(key: string, palette: Palette, size: SlideSize): string | null {
  return caches[size].peek(idOf(key, palette));
}

/** An element shows url (a URL from darkUrl or peekDarkUrl); call release when it stops. */
export function retain(url: string): void {
  if (!caches.full.retain(url)) caches.thumb.retain(url);
}

export function release(url: string): void {
  if (!caches.full.release(url)) caches.thumb.release(url);
}

/** Make the slide's full size dark image ahead of time, when the main thread is idle (neighbours of the slide shown). */
export function warmDark(key: string): void {
  const s = slideTone.get();
  if (!SLIDES[key] || !isDarkSlide(key, s) || !available()) return;
  const id = idOf(key, s.palette);
  const c = caches.full;
  if (c.pending(id) || c.peek(id) !== null) return;
  void c.load(id, () => jobs.add(jobId('full', id), { key, palette: s.palette, size: 'full' }, true));
}

/** What a slide element should show now, from slideTone. */
export function useSlideLook(key: string): { dk: boolean; palette: Palette } {
  const dk = useStore(slideTone, (s) => isDarkSlide(key, s));
  const palette = useStore(slideTone, (s) => s.palette);
  return { dk, palette };
}

export interface SlideDarkStats {
  full: { entries: number; live: number };
  thumb: { entries: number; live: number };
  queued: number;
  /** The job queue: waiting (urgent of them), running, and counts of jobs made, dropped unrun, stopped mid way, failed. */
  jobs: JobQueueStats;
  /** The first 16 jobs waiting, in the order they would run now ("thumb:L7-12|dark"; warm ones last). */
  waiting: string[];
  /** ms: the canaries (null before they ran), each palette's pass setup, and the steps of the last slide made. */
  timing: { probe: number | null; setup: Partial<Record<Palette, number>>; last: JobTimes | null };
  /** How the pixels come; 'off' also before the first dark slide was asked for (probed false). */
  source: PixelSource;
  probed: boolean;
  /** The chosen way's canary deviation in levels: 0 for the decoder, 0 to 4 for the canvas; null when off. */
  canaryDev: number | null;
  decoder: Probe['decoder'] | null;
  canvas: Probe['canvas'] | null;
}

/** For the browser checks (SPEC 8, check 93; HELIUM-FIX.md): the caches, the queue and the pixel source. */
export function slideDarkStats(): SlideDarkStats {
  const p = probed;
  return {
    full: caches.full.stats(),
    thumb: caches.thumb.stats(),
    queued: jobs.stats().queued,
    jobs: jobs.stats(),
    waiting: jobs.order().slice(0, 16),
    timing: { probe: probeMs, setup: { ...setupMs }, last: lastJob },
    source: p ? p.source : 'off',
    probed: !!p,
    canaryDev: p ? p.canaryDev : null,
    decoder: p ? p.decoder : null,
    canvas: p ? p.canvas : null,
  };
}

/** Runs the canaries now if they have not run (they run on the first dark slide anyway), then the stats. */
export function slideDarkProbe(): Promise<SlideDarkStats> {
  if (!SLIDE_DARK_ON || typeof document === 'undefined') return Promise.resolve(slideDarkStats());
  return probe().then(() => slideDarkStats());
}

// Debug aids for the browser checks: window.__slideDarkStats() returns the
// stats above; window.__slideDarkProbe() runs the canaries first if needed
// and resolves to them. References to two functions, so they cost nothing.
if (typeof window !== 'undefined') {
  const w = window as unknown as { __slideDarkStats?: typeof slideDarkStats; __slideDarkProbe?: typeof slideDarkProbe };
  w.__slideDarkStats = slideDarkStats;
  w.__slideDarkProbe = slideDarkProbe;
  // the canaries and the palette's pass ahead of time: now, and whenever the
  // choice, the theme or the palette changes
  if (SLIDE_DARK_ON && typeof document !== 'undefined') {
    prepare();
    slideTone.subscribe(prepare);
  }
}
