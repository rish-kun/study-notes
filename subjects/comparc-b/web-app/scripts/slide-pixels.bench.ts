// Measurements for the Helium fix of the dark slides (ratings/pdf-dark/impl/
// HELIUM-FIX.md). Not a check: publish.ts does not run it. From web-app:
//
//   node scripts/slide-pixels.bench.ts [--noise 2] [--limit 0]
//
// Needs dwebp (libwebp). For every shipped slide of this project:
//
//   1. a lossy slide: dwebp -yuv gives its I420 planes, lib/slidePixels.ts
//      i420ToRgba() turns them into RGB, and that is compared with dwebp -ppm
//      (libwebp's own RGB). This is the decoder path's conversion.
//   2. canvas noise: the slide's RGB plus uniform integer noise of plus or
//      minus --noise on every channel (seeded), through the pass of
//      lib/slideDark.ts with the slide's plan from dark.json, compared with the
//      noiseless output: largest and mean channel difference, and how many
//      paper pixels (exactly the palette's background without noise) are no
//      longer exactly the background; how many pixels move by more than 8, 16
//      and 32. The same with snapEnds() (below) first.
//   3. timings: the pass on clean, noisy and snapped pixels (one shared pass
//      per condition, slides in deck order, as a reader would step), the
//      I420 conversion and the thumbnail downscale.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createDarkener, PALETTES, scalePlan } from '../src/lib/slideDark.ts';
import type { Palette, SlidePlan } from '../src/lib/slideDark.ts';
import { areaDownscale, i420ToRgba } from '../src/lib/slidePixels.ts';

// The fix tried for noisy canvas pixels: a channel within tol of 0 or 255 is
// put back at 0 or 255. Measured here, not used by the page (it helps neither
// the error nor the time; HELIUM-FIX.md).
function snapEnds(px: Uint8ClampedArray, tol = 2): void {
  const hi = 255 - tol;
  for (let i = 0; i < px.length; i += 4) {
    for (let c = i; c < i + 3; c++) {
      const v = px[c];
      if (v <= tol) px[c] = 0;
      else if (v >= hi) px[c] = 255;
    }
  }
}

const args = process.argv.slice(2);
const opt = (name: string, def: number) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const NOISE = opt('--noise', 2);
const LIMIT = opt('--limit', 0);

const SLIDES_DIR = path.resolve(import.meta.dirname, '../../web-content/slides');
const dark = JSON.parse(fs.readFileSync(path.join(SLIDES_DIR, 'dark.json'), 'utf8')).slides as Record<string, SlidePlan>;
const order = (k: string) => {
  const m = /^L(\d+)-(\d+)$/.exec(k);
  return m ? Number(m[1]) * 10000 + Number(m[2]) : 0;
};
let keys = fs.readdirSync(SLIDES_DIR).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort((a, b) => order(a) - order(b));
if (LIMIT) keys = keys.slice(0, LIMIT);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'slidepx-'));

function readPpm(file: string): { w: number; h: number; rgba: Uint8ClampedArray } {
  const b = fs.readFileSync(file);
  let i = 0;
  const tok: string[] = [];
  while (tok.length < 4) {
    while (/\s/.test(String.fromCharCode(b[i]))) i++;
    let s = '';
    while (!/\s/.test(String.fromCharCode(b[i]))) s += String.fromCharCode(b[i++]);
    tok.push(s);
  }
  i++;
  const w = Number(tok[1]), h = Number(tok[2]);
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let p = 0; p < w * h; p++) {
    rgba[p * 4] = b[i + p * 3];
    rgba[p * 4 + 1] = b[i + p * 3 + 1];
    rgba[p * 4 + 2] = b[i + p * 3 + 2];
    rgba[p * 4 + 3] = 255;
  }
  return { w, h, rgba };
}

const isLossy = (file: string) => fs.readFileSync(file).subarray(12, 16).toString('latin1') === 'VP8 ';

// mulberry32
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const stat = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.reduce((a, b) => a + b, 0) / (s.length || 1);
  return { mean: +mean.toFixed(2), p95: +(s[Math.floor(s.length * 0.95)] ?? 0).toFixed(2), max: +(s[s.length - 1] ?? 0).toFixed(2) };
};

/* ------------------------------------------------------------ load */

interface Slide { key: string; w: number; h: number; rgba: Uint8ClampedArray; lossy: boolean; yuvMs?: number; yuvDev?: number; yuvDiff?: number }
const slides: Slide[] = [];
for (const key of keys) {
  const file = path.join(SLIDES_DIR, `${key}.webp`);
  const ppm = path.join(tmp, 'a.ppm');
  execFileSync('dwebp', ['-quiet', file, '-ppm', '-o', ppm]);
  const ref = readPpm(ppm);
  const s: Slide = { key, w: ref.w, h: ref.h, rgba: ref.rgba, lossy: isLossy(file) };
  if (s.lossy) {
    const yf = path.join(tmp, 'a.yuv');
    execFileSync('dwebp', ['-quiet', file, '-yuv', '-o', yf]);
    const yuv = new Uint8Array(fs.readFileSync(yf));
    const { w, h } = ref;
    const uw = (w + 1) >> 1, uh = (h + 1) >> 1;
    const out = new Uint8ClampedArray(w * h * 4);
    const t0 = performance.now();
    i420ToRgba({ data: yuv, offset: 0, stride: w }, { data: yuv, offset: w * h, stride: uw }, { data: yuv, offset: w * h + uw * uh, stride: uw }, w, h, out);
    s.yuvMs = performance.now() - t0;
    let dev = 0, diff = 0;
    for (let i = 0; i < out.length; i++) {
      const e = Math.abs(out[i] - ref.rgba[i]);
      if (e) diff++;
      if (e > dev) dev = e;
    }
    s.yuvDev = dev;
    s.yuvDiff = diff;
  }
  slides.push(s);
}
fs.rmSync(tmp, { recursive: true, force: true });

const lossy = slides.filter((s) => s.lossy);
console.log(`slides: ${slides.length} (${lossy.length} lossy, ${slides.length - lossy.length} lossless), from ${SLIDES_DIR}`);
console.log(
  `1. I420 to RGB against dwebp -ppm: largest channel difference ${Math.max(0, ...lossy.map((s) => s.yuvDev ?? 0))}, ` +
    `channels that differ ${lossy.reduce((a, s) => a + (s.yuvDiff ?? 0), 0)}; ms per slide ${JSON.stringify(stat(lossy.slice(1).map((s) => s.yuvMs ?? 0)))}`,
);

/* ------------------------------------------------------------ noise */

const noisy = (src: Uint8ClampedArray, seed: number) => {
  const r = rng(seed);
  const out = new Uint8ClampedArray(src.length);
  for (let i = 0; i < src.length; i += 4) {
    out[i] = src[i] + Math.floor(r() * (2 * NOISE + 1)) - NOISE;
    out[i + 1] = src[i + 1] + Math.floor(r() * (2 * NOISE + 1)) - NOISE;
    out[i + 2] = src[i + 2] + Math.floor(r() * (2 * NOISE + 1)) - NOISE;
    out[i + 3] = 255;
  }
  return out;
};

for (const palette of ['dark', 'night'] as Palette[]) {
  const bg = PALETTES[palette].bg;
  const B = [parseInt(bg.slice(1, 3), 16), parseInt(bg.slice(3, 5), 16), parseInt(bg.slice(5, 7), 16)];
  // one pass per condition, shared across slides (as in the page); a warm up run first for the JIT
  const warm = createDarkener(palette);
  const tmpOut = new Uint8ClampedArray(slides[0].rgba.length);
  warm(slides[0].rgba, tmpOut, slides[0].w, slides[0].h, dark[slides[0].key]);
  const passes = { clean: createDarkener(palette), noisy: createDarkener(palette), snapped: createDarkener(palette) };
  const t: Record<keyof typeof passes, number[]> = { clean: [], noisy: [], snapped: [] };
  const blank = () => ({ max: 0, sum: 0, n: 0, paper: 0, paperLost: 0, px: 0, over8: 0, over16: 0, over32: 0 });
  const cmp = { noisy: blank(), snapped: blank() };
  const snapMs: number[] = [];
  slides.forEach((s, idx) => {
    const plan = dark[s.key];
    const base = new Uint8ClampedArray(s.rgba.length);
    let t0 = performance.now();
    passes.clean(s.rgba, base, s.w, s.h, plan);
    t.clean.push(performance.now() - t0);
    const nz = noisy(s.rgba, 1000 + idx);
    const sn = nz.slice();
    t0 = performance.now();
    snapEnds(sn);
    snapMs.push(performance.now() - t0);
    for (const cond of ['noisy', 'snapped'] as const) {
      const src = cond === 'noisy' ? nz : sn;
      const out = new Uint8ClampedArray(s.rgba.length);
      t0 = performance.now();
      passes[cond](src, out, s.w, s.h, plan);
      t[cond].push(performance.now() - t0);
      const c = cmp[cond];
      for (let i = 0; i < out.length; i += 4) {
        let pe = 0;
        for (let k = 0; k < 3; k++) {
          const e = Math.abs(out[i + k] - base[i + k]);
          c.sum += e;
          c.n++;
          if (e > c.max) c.max = e;
          if (e > pe) pe = e;
        }
        c.px++;
        if (pe > 8) c.over8++;
        if (pe > 16) c.over16++;
        if (pe > 32) c.over32++;
        if (base[i] === B[0] && base[i + 1] === B[1] && base[i + 2] === B[2]) {
          c.paper++;
          if (out[i] !== B[0] || out[i + 1] !== B[1] || out[i + 2] !== B[2]) c.paperLost++;
        }
      }
    }
  });
  console.log(`\n2. noise of plus or minus ${NOISE}, palette ${palette} (background ${bg}):`);
  for (const cond of ['noisy', 'snapped'] as const) {
    const c = cmp[cond];
    console.log(
      `   ${cond.padEnd(7)}: largest channel difference ${c.max}, mean ${(c.sum / c.n).toFixed(3)}; ` +
        `paper pixels no longer exactly the background ${c.paperLost} of ${c.paper} (${((100 * c.paperLost) / c.paper).toFixed(4)} %); ` +
        `pixels moved over 8 / 16 / 32 levels: ${c.over8} / ${c.over16} / ${c.over32} of ${c.px}`,
    );
  }
  console.log(`3. pass ms per slide (${palette}): clean ${JSON.stringify(stat(t.clean))}, noisy ${JSON.stringify(stat(t.noisy))}, snapped ${JSON.stringify(stat(t.snapped))}; snapEnds ${JSON.stringify(stat(snapMs))}`);
}

/* ------------------------------------------------------------ thumbnails */

{
  const s = slides[0];
  const tw = Math.min(384, s.w), th = Math.max(1, Math.round((tw * s.h) / s.w));
  const out = new Uint8ClampedArray(tw * th * 4);
  areaDownscale(s.rgba, s.w, s.h, tw, th, out);
  const ms: number[] = [];
  for (const x of slides.slice(0, 60)) {
    const t0 = performance.now();
    areaDownscale(x.rgba, x.w, x.h, tw, th, out);
    ms.push(performance.now() - t0);
  }
  const pass = createDarkener('dark');
  const pms: number[] = [];
  for (const x of slides.slice(0, 60)) {
    const small = areaDownscale(x.rgba, x.w, x.h, tw, th);
    const t0 = performance.now();
    pass(small, out, tw, th, scalePlan(dark[x.key], tw / x.w, th / x.h, tw, th));
    pms.push(performance.now() - t0);
  }
  console.log(`\n3. thumbnail ${s.w} x ${s.h} to ${tw} x ${th}: areaDownscale ms ${JSON.stringify(stat(ms))}; the pass on the thumbnail ms ${JSON.stringify(stat(pms))}`);
}
