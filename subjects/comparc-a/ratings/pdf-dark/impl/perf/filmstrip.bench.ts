// Measurements for the filmstrip fix (ratings/pdf-dark/impl/FILMSTRIP-FIX.md).
// Not a check. From the subject folder (comparc-a or comparc-b):
//
//   node ../comparc-a/ratings/pdf-dark/impl/perf/filmstrip.bench.ts [web-app dir] [deck] [palette] [--thumbs-first]
//
// Needs dwebp. Replays, in a fresh node process, the main thread work of
// opening the large view on one deck (default L18, 62 slides) in Dark: the
// palette's rims are set up first (as the idle prewarm does), then the big
// slide at full size, then every thumbnail of the deck in visual order, each
// cut into tasks the way lib/slideDarkUrl.ts make() cuts it:
//
//   bytes      the data URI to bytes (unbase64), then the decoder is set up
//   convert    the frame to RGBA at full size (I420 from dwebp -yuv, or BGRA)
//   downscale  areaDownscale to 384 wide (a thumbnail)
//   pass       the pass, run as start() plus step(PASS_ROWS) calls, a task
//              ending once PASS_SLICE ms have passed
//   bmp        encodeBmpInto and the Blob
//
// It reports every kind's mean and max, the longest task of the whole run,
// and the main thread time of the first N thumbnails (the ones in view).
// --thumbs-first runs the thumbnails before the big slide, so the 384 px
// size is the first one V8 sees (a deopt check).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const flags = args.filter((a) => a.startsWith('--'));
const pos = args.filter((a) => !a.startsWith('--'));
const WEB = path.resolve(pos[0] ?? 'web-app');
const DECK = pos[1] ?? 'L18';
const PALETTE = (pos[2] ?? 'dark') as 'dark' | 'night';
const thumbsFirst = flags.includes('--thumbs-first');
const SLIDES_DIR = path.join(WEB, '../web-content/slides');
const SD = await import(path.join(WEB, 'src/lib/slideDark.ts'));
const PX = await import(path.join(WEB, 'src/lib/slidePixels.ts'));
const urlSrc = fs.readFileSync(path.join(WEB, 'src/lib/slideDarkUrl.ts'), 'utf8');
const constant = (name: string) => Number(new RegExp(`const ${name} = (\\d+)`).exec(urlSrc)![1]);
const RIM_SLICE = constant('RIM_SLICE'), PASS_ROWS = constant('PASS_ROWS'), PASS_SLICE = constant('PASS_SLICE'), THUMB_W = constant('THUMB_W');
const IN_VIEW = 13; // thumbnails 128 px wide in a strip about 1250 px wide, plus a partial one

const order = (k: string) => {
  const m = /^[A-Z]+(\d+)-(\d+)$/.exec(k);
  return m ? Number(m[2]) : 0;
};
const keys = fs.readdirSync(SLIDES_DIR).filter((f) => f.startsWith(`${DECK}-`) && f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort((a, b) => order(a) - order(b));
const plans = JSON.parse(fs.readFileSync(path.join(SLIDES_DIR, 'dark.json'), 'utf8')).slides;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'filmstrip-'));

interface Slide { key: string; w: number; h: number; uri: string; yuv?: Uint8Array; bgra?: Uint8Array }
function load(key: string): Slide {
  const file = path.join(SLIDES_DIR, `${key}.webp`);
  const buf = fs.readFileSync(file);
  const lossy = buf.toString('latin1', 12, 16) === 'VP8 ';
  const ppm = path.join(tmp, 'a.ppm');
  execFileSync('dwebp', ['-quiet', file, '-ppm', '-o', ppm]);
  const b = fs.readFileSync(ppm);
  const head = b.toString('latin1', 0, 20).split(/\s+/);
  const w = Number(head[1]), h = Number(head[2]);
  const s: Slide = { key, w, h, uri: `data:image/webp;base64,${buf.toString('base64')}` };
  if (lossy) {
    const yf = path.join(tmp, 'a.yuv');
    execFileSync('dwebp', ['-quiet', file, '-yuv', '-o', yf]);
    s.yuv = new Uint8Array(fs.readFileSync(yf));
  } else {
    const rgb = b.subarray(b.length - w * h * 3);
    const bgra = new Uint8Array(w * h * 4);
    for (let p = 0; p < w * h; p++) bgra.set([rgb[p * 3 + 2], rgb[p * 3 + 1], rgb[p * 3], 255], p * 4);
    s.bgra = bgra;
  }
  return s;
}

const now = () => performance.now();
const slides = keys.map(load);
const tasks: Record<string, number[]> = { bytes: [], convert: [], downscale: [], pass: [], bmp: [] };
const combined: number[] = []; // convert plus downscale: one task before FILMSTRIP-FIX, two now
let convertMs = 0;
const longest = { ms: 0, what: '' };
const note = (kind: string, ms: number, key: string, size: string) => {
  tasks[kind].push(ms);
  if (ms > longest.ms) {
    longest.ms = ms;
    longest.what = `${kind} of ${key} (${size})`;
  }
};

// the palette set up as the idle prewarm does it (slices, then getDarkener)
let setupMax = 0;
for (;;) {
  const t = now();
  const done = SD.prepareRim(PALETTE, RIM_SLICE, 4);
  setupMax = Math.max(setupMax, now() - t);
  if (done) break;
}
const pass = SD.getDarkener(PALETTE);

const scratch: { rgba?: Uint8ClampedArray } = {};
let small: Uint8ClampedArray | undefined;
const bmps: Record<string, Uint8Array | undefined> = {};

/** One job, cut as make() cuts it. Returns its main thread ms. */
function job(s: Slide, size: 'full' | 'thumb'): number {
  let sum = 0;
  let t = now();
  PX.dataUriBytes(s.uri);
  let d = now() - t;
  note('bytes', d, s.key, size);
  sum += d;
  t = now();
  const n = s.w * s.h * 4;
  if (!scratch.rgba || scratch.rgba.length !== n) scratch.rgba = new Uint8ClampedArray(n);
  const full = scratch.rgba;
  if (s.yuv) {
    const uw = (s.w + 1) >> 1, uh = (s.h + 1) >> 1;
    PX.i420ToRgba({ data: s.yuv, offset: 0, stride: s.w }, { data: s.yuv, offset: s.w * s.h, stride: uw }, { data: s.yuv, offset: s.w * s.h + uw * uh, stride: uw }, s.w, s.h, full);
  } else PX.packedToRgba(s.bgra!, 0, s.w * 4, s.w, s.h, 'BGRA', full);
  d = now() - t;
  note('convert', d, s.key, size);
  convertMs = d;
  sum += d;
  let data = full, w = s.w, h = s.h;
  if (size === 'thumb') {
    t = now();
    w = Math.min(THUMB_W, s.w);
    h = Math.max(1, Math.round((w * s.h) / s.w));
    if (!small || small.length !== w * h * 4) small = new Uint8ClampedArray(w * h * 4);
    data = PX.areaDownscale(full, s.w, s.h, w, h, small);
    d = now() - t;
    note('downscale', d, s.key, size);
    combined.push(convertMs + d);
    sum += d;
  }
  const plan = SD.scalePlan(plans[s.key], w / s.w, h / s.h, w, h);
  t = now();
  const run = pass.start(data, data, w, h, plan);
  let slice = now() - t;
  for (let done = false; !done; ) {
    const ts = now();
    done = run.step(PASS_ROWS);
    slice += now() - ts;
    if (!done && slice >= PASS_SLICE) {
      note('pass', slice, s.key, size);
      sum += slice;
      slice = 0;
    }
  }
  note('pass', slice, s.key, size);
  sum += slice;
  t = now();
  const bmp = (bmps[size] = PX.encodeBmpInto(data, w, h, bmps[size]));
  void new Blob([bmp as BlobPart], { type: 'image/bmp' });
  d = now() - t;
  note('bmp', d, s.key, size);
  sum += d;
  return sum;
}

const big = slides[Math.min(29, slides.length - 1)];
const thumbMs: number[] = [];
let fullMs = 0;
if (!thumbsFirst) fullMs = job(big, 'full');
for (const s of slides) thumbMs.push(job(s, 'thumb'));
if (thumbsFirst) fullMs = job(big, 'full');

const r1 = (x: number) => Math.round(x * 10) / 10;
const stat = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.reduce((a, b) => a + b, 0) / (s.length || 1);
  return `${r1(mean)} / ${r1(s[Math.floor(s.length * 0.95)] ?? 0)} / ${r1(s[s.length - 1] ?? 0)}`;
};
console.log(`deck ${DECK}, ${slides.length} slides, palette ${PALETTE}${thumbsFirst ? ', thumbnails first' : ''}; node ${process.version}; load ${os.loadavg().map((x) => x.toFixed(1)).join(' ')}`);
console.log(`setup: longest rim slice ${r1(setupMax)} ms`);
for (const k of Object.keys(tasks)) console.log(`${k.padEnd(10)} tasks ${String(tasks[k].length).padStart(4)}  mean / p95 / max ms: ${stat(tasks[k])}`);
console.log(`convert + downscale as one task (before the fix): ${stat(combined)}`);
console.log(`longest task: ${r1(longest.ms)} ms (${longest.what})`);
console.log(`big slide ${big.key}: ${r1(fullMs)} ms of main thread`);
console.log(`thumbnail job, main thread ms: ${stat(thumbMs)}`);
console.log(`first ${IN_VIEW} thumbnails: ${r1(thumbMs.slice(0, IN_VIEW).reduce((a, b) => a + b, 0))} ms of main thread; all ${slides.length}: ${r1(thumbMs.reduce((a, b) => a + b, 0))} ms`);
fs.rmSync(tmp, { recursive: true, force: true });
