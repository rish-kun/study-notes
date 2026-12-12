// Measurements for the perf fix of the dark slides (ratings/pdf-dark/impl/
// PERF-FIX.md). Not a check. From the subject folder (comparc-a or comparc-b):
//
//   node ../comparc-a/ratings/pdf-dark/impl/perf/pipeline.bench.ts [web-app dir]
//
// Needs dwebp. Times, in node, every main thread step a dark slide takes in
// the page on the decoder path (the decode itself is off the main thread and
// cannot be timed here):
//
//   bytes    the data URI to bytes (unbase64)
//   convert  the frame to RGBA: I420 planes (dwebp -yuv) through i420ToRgba
//            for a lossy slide, a BGRA copy through packedToRgba for a lossless one
//   setup    getDarkener of a palette, the first time (rim table and memo), in
//            a fresh process per palette, so it is cold as in the page
//   pass     the pass, in place
//   bmp      encodeBmpInto and the Blob
//   thumb    areaDownscale to 384 wide, its pass and its BMP
//
// and the memory churn of a fast traversal: every slide made once in deck
// order, full size and thumbnail, the old way (new buffers per slide, as
// before the fix) and the new way (kept buffers). The typed array
// constructors are wrapped to count the bytes they allocate: that is the
// garbage the page leaves for the collector (Blob bytes counted apart).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const mode = args[0] === '--cold' ? 'cold' : args[0] === '--churn' ? 'churn' : 'main';
const WEB = path.resolve(mode === 'main' ? args[0] || 'web-app' : args[1]);
const SLIDES_DIR = path.join(WEB, '../web-content/slides');
const px = await import(path.join(WEB, 'src/lib/slidePixels.ts'));

const order = (k: string) => {
  const m = /^L(\d+)-(\d+)$/.exec(k);
  return m ? Number(m[1]) * 10000 + Number(m[2]) : 0;
};
const keys = fs.readdirSync(SLIDES_DIR).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort((a, b) => order(a) - order(b));
const plans = JSON.parse(fs.readFileSync(path.join(SLIDES_DIR, 'dark.json'), 'utf8')).slides;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'darkperf-'));

interface Slide { key: string; w: number; h: number; uri: string; lossy: boolean; yuv?: Uint8Array; bgra?: Uint8Array; rgba: Uint8ClampedArray }
function load(key: string): Slide {
  const file = path.join(SLIDES_DIR, `${key}.webp`);
  const buf = fs.readFileSync(file);
  const lossy = buf.toString('latin1', 12, 16) === 'VP8 ';
  const ppm = path.join(tmp, 'a.ppm');
  execFileSync('dwebp', ['-quiet', file, '-ppm', '-o', ppm]);
  const b = fs.readFileSync(ppm);
  const head = b.toString('latin1', 0, 20).split(/\s+/);
  const w = Number(head[1]), h = Number(head[2]);
  const rgb = b.subarray(b.length - w * h * 3);
  const rgba = new Uint8ClampedArray(w * h * 4);
  const bgra = new Uint8Array(w * h * 4);
  for (let p = 0; p < w * h; p++) {
    rgba.set([rgb[p * 3], rgb[p * 3 + 1], rgb[p * 3 + 2], 255], p * 4);
    bgra.set([rgb[p * 3 + 2], rgb[p * 3 + 1], rgb[p * 3], 255], p * 4);
  }
  const s: Slide = { key, w, h, uri: `data:image/webp;base64,${buf.toString('base64')}`, lossy, rgba };
  if (lossy) {
    const yf = path.join(tmp, 'a.yuv');
    execFileSync('dwebp', ['-quiet', file, '-yuv', '-o', yf]);
    s.yuv = new Uint8Array(fs.readFileSync(yf));
  } else s.bgra = bgra;
  return s;
}

const scratch: { copy?: Uint8Array; rgba?: Uint8ClampedArray } = {};
// the frame to RGBA as frameRgba does it, into the kept RGBA (copyTo's own copy is the browser's)
function convert(s: Slide, out: Uint8ClampedArray) {
  const { w, h } = s;
  if (s.yuv) {
    const uw = (w + 1) >> 1, uh = (h + 1) >> 1;
    px.i420ToRgba({ data: s.yuv, offset: 0, stride: w }, { data: s.yuv, offset: w * h, stride: uw }, { data: s.yuv, offset: w * h + uw * uh, stride: uw }, w, h, out);
  } else px.packedToRgba(s.bgra, 0, w * 4, w, h, 'BGRA', out);
}

const now = () => performance.now();
const stat = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.reduce((a, b) => a + b, 0) / (s.length || 1);
  return { mean: +mean.toFixed(1), p95: +(s[Math.floor(s.length * 0.95)] ?? 0).toFixed(1), max: +(s[s.length - 1] ?? 0).toFixed(1) };
};

if (mode === 'cold') {
  // a fresh process: the first dark slide of a palette, step by step, as the page does it
  const palette = args[2] as 'dark' | 'night';
  const key = args[3];
  const s = load(key);
  const dark = await import(path.join(WEB, 'src/lib/slideDark.ts'));
  const r: Record<string, number> = {};
  let t = now();
  const bytes = px.dataUriBytes(s.uri);
  r.bytes = now() - t;
  scratch.rgba = new Uint8ClampedArray(s.w * s.h * 4);
  t = now();
  convert(s, scratch.rgba);
  r.convert = now() - t;
  t = now();
  const pass = dark.getDarkener(palette);
  r.setup = now() - t;
  t = now();
  pass(scratch.rgba, scratch.rgba, s.w, s.h, plans[key]);
  r.pass = now() - t;
  t = now();
  const bmp = px.encodeBmpInto(scratch.rgba, s.w, s.h);
  new Blob([bmp]);
  r.bmp = now() - t;
  r.bytesLen = bytes.length;
  console.log(JSON.stringify(r));
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(0);
}

if (mode === 'churn') {
  // a fast traversal, the old way or the new way; MB allocated in typed arrays
  const how = args[2];
  let bytes = 0;
  const g = globalThis as unknown as Record<string, unknown>;
  for (const name of ['Uint8Array', 'Uint8ClampedArray', 'Int32Array', 'Float32Array', 'Float64Array']) {
    const C = g[name] as { new (...a: unknown[]): ArrayBufferView; BYTES_PER_ELEMENT: number };
    g[name] = new Proxy(C, {
      construct(t, a) {
        const v = Reflect.construct(t, a) as ArrayBufferView;
        // a new buffer (a length or a copy), not a view of an existing one
        if (!(a[0] instanceof ArrayBuffer)) bytes += v.byteLength;
        return v;
      },
    });
  }
  const dark = await import(path.join(WEB, 'src/lib/slideDark.ts'));
  const pass = dark.getDarkener('dark');
  const slides = keys.map(load);
  bytes = 0;
  let blobBytes = 0;
  const bmps: Record<string, Uint8Array> = {};
  const smalls: Record<string, Uint8ClampedArray> = {};
  const t0 = now();
  for (const s of slides) {
    for (const size of ['full', 'thumb']) {
      px.dataUriBytes(s.uri);
      const n = s.yuv ? s.yuv.length : s.w * s.h * 4;
      let data: Uint8ClampedArray, w = s.w, h = s.h;
      if (how === 'old') {
        // frameRgba before the fix: a new copy buffer and a new RGBA per slide
        const copy = new Uint8Array(n);
        copy.set(s.yuv ?? s.bgra!);
        data = new Uint8ClampedArray(s.w * s.h * 4);
      } else {
        if (!scratch.copy || scratch.copy.length < n) scratch.copy = new Uint8Array(n);
        scratch.copy.set(s.yuv ?? s.bgra!);
        if (!scratch.rgba || scratch.rgba.length !== s.w * s.h * 4) scratch.rgba = new Uint8ClampedArray(s.w * s.h * 4);
        data = scratch.rgba;
      }
      convert(s, data);
      if (size === 'thumb') {
        w = 384;
        h = Math.round((384 * s.h) / s.w);
        // before the fix areaDownscale made its taps and float rows (sh * dw * 3) on every call
        if (how === 'old') new Float32Array(s.h * w * 3);
        data = px.areaDownscale(data, s.w, s.h, w, h, (smalls[size] ??= new Uint8ClampedArray(w * h * 4)));
      }
      const plan = dark.scalePlan(plans[s.key], w / s.w, h / s.h, w, h);
      let bmp: Uint8Array;
      if (how === 'old') {
        // the pass into a kept out buffer (pooled before too), then a new BMP
        const out = (smalls[`out${size}`] ??= new Uint8ClampedArray(data.length));
        pass(data, out, w, h, plan);
        bmp = dark.encodeBmp(out, w, h);
      } else {
        pass(data, data, w, h, plan);
        bmp = bmps[size] = px.encodeBmpInto(data, w, h, bmps[size]);
      }
      new Blob([bmp]);
      blobBytes += bmp.length;
    }
  }
  console.log(JSON.stringify({ how, slides: slides.length, jobs: slides.length * 2, typedArrayMB: +(bytes / 1e6).toFixed(0), perJobKB: Math.round(bytes / 1e3 / (slides.length * 2)), blobMB: +(blobBytes / 1e6).toFixed(0), ms: Math.round(now() - t0) }));
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(0);
}

/* ---------------------------------------------------------------- main */

const self = path.resolve(import.meta.filename);
const run = (a: string[]) => {
  const r = spawnSync(process.execPath, [self, ...a], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout.trim().split('\n').pop()!);
};

console.log(`web-app: ${WEB}, ${keys.length} slides`);
console.log('1. the first dark slide of a palette, in a fresh process (ms; 3 runs each):');
for (const palette of ['dark', 'night']) {
  for (const key of [keys.includes('L12-8') ? 'L12-8' : keys[0]]) {
    const rs = [0, 1, 2].map(() => run(['--cold', WEB, palette, key]));
    const f = (k: string) => rs.map((r) => r[k].toFixed(1)).join(' / ');
    console.log(`   ${palette} ${key}: bytes ${f('bytes')}; convert ${f('convert')}; setup ${f('setup')}; pass ${f('pass')}; bmp+blob ${f('bmp')}`);
  }
}

// steady state over every slide (warm JIT, palette ready), one shared pass per palette, deck order
const dark = await import(path.join(WEB, 'src/lib/slideDark.ts'));
const slides = keys.map(load);
const T: Record<string, number[]> = { bytes: [], convert: [], passDark: [], passNight: [], bmp: [], thumbDown: [], thumbPass: [], thumbBmp: [], longest: [], oldTask: [] };
let bmpFull: Uint8Array | undefined, bmpThumb: Uint8Array | undefined, small: Uint8ClampedArray | undefined;
const passes = { dark: dark.getDarkener('dark'), night: dark.getDarkener('night') };
for (const s of slides) {
  let t = now();
  px.dataUriBytes(s.uri);
  const tb = now() - t;
  T.bytes.push(tb);
  if (!scratch.rgba || scratch.rgba.length !== s.w * s.h * 4) scratch.rgba = new Uint8ClampedArray(s.w * s.h * 4);
  t = now();
  convert(s, scratch.rgba);
  const tc = now() - t;
  T.convert.push(tc);
  const src = scratch.rgba.slice();
  t = now();
  passes.night(scratch.rgba, scratch.rgba, s.w, s.h, plans[s.key]);
  T.passNight.push(now() - t);
  scratch.rgba.set(src);
  t = now();
  passes.dark(scratch.rgba, scratch.rgba, s.w, s.h, plans[s.key]);
  const tp = now() - t;
  T.passDark.push(tp);
  t = now();
  bmpFull = px.encodeBmpInto(scratch.rgba, s.w, s.h, bmpFull);
  new Blob([bmpFull]);
  const tw = now() - t;
  T.bmp.push(tw);
  // the longest task of a job now (steps split by yields) and the one task of before (all steps in one)
  T.longest.push(Math.max(tb + tc, tp, tw));
  T.oldTask.push(tc + tp + tw);
  const th = Math.round((384 * s.h) / s.w);
  t = now();
  small = px.areaDownscale(src, s.w, s.h, 384, th, small);
  T.thumbDown.push(now() - t);
  const plan = dark.scalePlan(plans[s.key], 384 / s.w, th / s.h, 384, th);
  t = now();
  passes.dark(small, small, 384, th, plan);
  T.thumbPass.push(now() - t);
  t = now();
  bmpThumb = px.encodeBmpInto(small, 384, th, bmpThumb);
  new Blob([bmpThumb]);
  T.thumbBmp.push(now() - t);
}
console.log('2. every slide, palette ready (ms mean / p95 / max):');
for (const [k, v] of Object.entries(T)) console.log(`   ${k}: ${JSON.stringify(stat(v.slice(1)))}`);

console.log('3. memory churn of a fast traversal (every slide, full and thumbnail):');
for (const how of ['old', 'new']) console.log(`   ${JSON.stringify(run(['--churn', WEB, how]))}`);
fs.rmSync(tmp, { recursive: true, force: true });
