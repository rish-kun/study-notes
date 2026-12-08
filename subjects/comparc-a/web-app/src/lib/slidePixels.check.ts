// Node test for the pure pixel helpers of the dark slides pipeline
// (lib/slidePixels.ts; ratings/pdf-dark/impl/HELIUM-FIX.md). Run with plain
// node, from web-app:
//
//   node src/lib/slidePixels.check.ts
//
// The I420 conversion against libwebp (planes from dwebp -yuv, RGB from dwebp
// -ppm, kept below), strided and offset planes, the packed formats, the area
// downscale, the canvas canary's verdict and the decoder canary's verdict.
// When dwebp is on the PATH it also decodes the two canary images and checks
// them against the pixels the page compares with; without it those cases are
// skipped (the template has no libwebp).
//
// The kept buffers of ratings/pdf-dark/impl/PERF-FIX.md: encodeBmpInto gives
// the bytes of slideDark.ts encodeBmp, into a reused buffer too; decodes into
// a Scratch reuse its buffers and still equal dwebp; areaDownscale's kept rows
// give the same thumbnails across sizes; unbase64 equals the atob path; the
// pass run in place equals the pass into a second buffer. Exits 1 if any case
// fails.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  CANARY_COLOURS, CANARY_LOSSLESS, CANARY_LOSSY, LOSSY_TOL, NOISE_MAX, areaDownscale, canaryBlocks, canvasVerdict,
  checkDecoder, dataUriBytes, decodeWebp, decoderVerdict, i420ToRgba, losslessWant, maxDeviation, packedToRgba, rgbToRgba,
  encodeBmpInto, unbase64, unbase64Atob, yuvToRgb,
} from './slidePixels.ts';
import type { DecoderCtor, Frame, Plane, Scratch } from './slidePixels.ts';
import { encodeBmp, getDarkener } from './slideDark.ts';
import type { SlidePlan } from './slideDark.ts';

let failed = 0;
let passed = 0;
function ok(name: string, cond: boolean, info = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${info ? `\n  ${info}` : ''}`);
  }
}
function throws(fn: () => void) {
  try {
    fn();
    return false;
  } catch {
    return true;
  }
}

/* ------------------------------------------------------------- fixtures */

// dwebp -yuv of the 15 by 11 lossy test image (odd sizes: the edge rules), and dwebp -ppm of it
const ODD = {
  w: 15,
  h: 11,
  yuv:
    '7+jo7+3m9V9eUlVcVVZb6+rq6/Hq9mVmXmFfXl5i7O3t7O7n521mamFfaGhkSO/vSOjoSvD4TPLqRvf0R/f1SO7uSfDwROzrRvTsSfDuSfHrSe7zQu3pSu3pw8jGxMHC' +
    'wMgJEA8RDhARxcG/xcK+wMUMDhAPFQoOwsTHycrJyckPDg4OChMTCxktOkZWbX2QnKy4yNvpER4wPEtab36Snau20eDpg4aCb2psZWeWpHmRiGCTa8bTkMzBgcKC' +
    'FxkgAHN/c34+R1Rdf39/f4OFh4l/f39/e4KDudra2tp6eYaNq7ils3RtfG1xfmt5oZufpISEhISQkJCQf39/f319fn5+fn9/',
  rgb:
    '/P//9/z//Pr///////7//+3z/+zyxC443iAw3Awi4A8o6Bgs4BEe4RMd5xgl9///9/7//Pr///r///////P6//L/uTtP1DBK2SE54CU03CMy1yI51yI33igz9/7/' +
    '+f7/+fv//fr///7///P4/+n/n1B6rz1qxD1bwTUyvTI0vTtiuztmvjlENjqG9/z/9fr/NjmK/Pf///X/TDZ0//H///L/eShc/+3v/+TqaiJh//D///D/MDG1+v//' +
    '8/z/LjWy+/z//P3/NDal+PT///L/QSyF//b///X/PDGO//z///n/QTl3//v/+fr/PDxz///////5Pj9j+fz/+v//LTN//f//9vv/Mj+K7v3/8v7/9NZV9t1d791f' +
    '7dtb8NZL8tlC8Ng28d5lAAAAAAAKAgABAwADAAAIAAAKAQED/+AT+9wQ9NsS++Ef+tsk99YZ/dsF+d8vCwEAAgAABQAABAAACwcAAAAAAgAA79028t488+FI9uJS' +
    '+OBg991k+d1i8dx9BwIAAAAAAAAAAAAAAAAAAwUAAwQADAQAHBQAMyoAQjcAUEMAZVMXf204jH9bmJaHoaShtLe0wsXC1dfU6+7q+/77BAUAExQAKCgPNjUhSEY3' +
    'W1ZMc21pgoB8lpmVoaaisbayvsO/3+Lf8fPw+/77',
};
// dwebp -yuv of CANARY_LOSSY (16 by 12); its RGB is CANARY_LOSSY.rgb
const EVEN_YUV =
  '7+jo7+3m9V9eUlVcWVJSWevq6uvx6vZlZl5hX2FgYGHs7e3s7ufnbWZqYV9oaWloSO/vSOjoSvD4TPLqS/LyS0f39Uju7knw8ETs7Enx8UlJ8O5J8etJ7vNC7epI8vJI' +
  'w8jGxMHCwMgJEA8SDg8PDsXBv8XCvsDFDA4QEBAQEBDGxcXFx8jKyRERERAQDw8ODxsrN0RRZG+FkaGtws3e6RUfLjlNWWp0jJelsMTO3egOHC89SVhteoWSprO+' +
  'zN/sg4aCb21qYWaWpHmRjWOKiMbTkMzNgL++FxkgAHSAbXE+R1Rdf39/f4OFh4l/f39/e4KDudrT3NZ6eYaNqrGornRtfG1wd250oZufpIN9hn+QkJCQgYGBgX19' +
  'fn5/gIGB';

// flat dwebp -yuv layout: Y (w by h), then U and V (ceil(w/2) by ceil(h/2))
function flatPlanes(yuv: Uint8Array, w: number, h: number): [Plane, Plane, Plane] {
  const uw = (w + 1) >> 1, uh = (h + 1) >> 1;
  return [
    { data: yuv, offset: 0, stride: w },
    { data: yuv, offset: w * h, stride: uw },
    { data: yuv, offset: w * h + uw * uh, stride: uw },
  ];
}
// the same planes copied into one buffer with a header, padded strides and the planes in another order
function stridedPlanes(yuv: Uint8Array, w: number, h: number): [Plane, Plane, Plane] {
  const uw = (w + 1) >> 1, uh = (h + 1) >> 1;
  const [Y, U, V] = flatPlanes(yuv, w, h);
  const ys = w + 13, us = uw + 7;
  const buf = new Uint8Array(37 + ys * h + 2 * us * uh).fill(99);
  const vOff = 37, uOff = vOff + us * uh, yOff = uOff + us * uh;
  for (let r = 0; r < h; r++) buf.set(yuv.subarray(Y.offset + r * w, Y.offset + r * w + w), yOff + r * ys);
  for (let r = 0; r < uh; r++) {
    buf.set(yuv.subarray(U.offset + r * uw, U.offset + r * uw + uw), uOff + r * us);
    buf.set(yuv.subarray(V.offset + r * uw, V.offset + r * uw + uw), vOff + r * us);
  }
  return [
    { data: buf, offset: yOff, stride: ys },
    { data: buf, offset: uOff, stride: us },
    { data: buf, offset: vOff, stride: us },
  ];
}

/* -------------------------------------------------------- YUV to RGB */
{
  // libwebp's limited range ends: black, white, and neutral grey stay neutral
  ok('yuv black', JSON.stringify(yuvToRgb(16, 128, 128)) === '[0,0,0]', JSON.stringify(yuvToRgb(16, 128, 128)));
  ok('yuv white', JSON.stringify(yuvToRgb(235, 128, 128)) === '[255,255,255]', JSON.stringify(yuvToRgb(235, 128, 128)));
  let neutral = true;
  for (let y = 16; y <= 235; y++) {
    const [r, g, b] = yuvToRgb(y, 128, 128);
    if (Math.max(r, g, b) - Math.min(r, g, b) > 1) neutral = false;
  }
  ok('yuv greys within a level of neutral', neutral);
  ok('yuv clips low and high', yuvToRgb(0, 0, 0).every((v) => v >= 0 && v <= 255) && yuvToRgb(255, 255, 255).every((v) => v >= 0 && v <= 255));

  for (const [name, w, h, yuv, rgb] of [
    ['odd 15 x 11', ODD.w, ODD.h, ODD.yuv, ODD.rgb],
    ['even 16 x 12 (the canary)', CANARY_LOSSY.w, CANARY_LOSSY.h, EVEN_YUV, CANARY_LOSSY.rgb],
  ] as const) {
    const planes = unbase64(yuv);
    const want = rgbToRgba(unbase64(rgb));
    ok(`${name}: fixture sizes`, planes.length === w * h + 2 * ((w + 1) >> 1) * ((h + 1) >> 1) && want.length === w * h * 4);
    const out = new Uint8ClampedArray(w * h * 4);
    i420ToRgba(...flatPlanes(planes, w, h), w, h, out);
    ok(`${name}: equals dwebp -ppm exactly`, maxDeviation(out, want) === 0, `largest difference ${maxDeviation(out, want)}`);
    const out2 = new Uint8ClampedArray(w * h * 4);
    i420ToRgba(...stridedPlanes(planes, w, h), w, h, out2);
    ok(`${name}: offsets and padded strides give the same`, maxDeviation(out2, want) === 0);
  }
  // a 1 by 1 and a 2 by 2 frame do not read outside their planes
  const one = new Uint8ClampedArray(4);
  i420ToRgba({ data: new Uint8Array([235]), offset: 0, stride: 1 }, { data: new Uint8Array([128]), offset: 0, stride: 1 }, { data: new Uint8Array([128]), offset: 0, stride: 1 }, 1, 1, one);
  ok('1 x 1 white', JSON.stringify([...one]) === '[255,255,255,255]', JSON.stringify([...one]));
  const two = new Uint8ClampedArray(16);
  i420ToRgba({ data: new Uint8Array([16, 16, 16, 16]), offset: 0, stride: 2 }, { data: new Uint8Array([128]), offset: 0, stride: 1 }, { data: new Uint8Array([128]), offset: 0, stride: 1 }, 2, 2, two);
  ok('2 x 2 black', [...two].every((v, i) => (i % 4 === 3 ? v === 255 : v === 0)));
  ok('wrong output size throws', throws(() => i420ToRgba(...flatPlanes(unbase64(ODD.yuv), 15, 11), 15, 11, new Uint8ClampedArray(10))));
}

/* -------------------------------------------------------- packed frames */
{
  const w = 3, h = 2, stride = 16, off = 5;
  const src = new Uint8Array(off + stride * h).fill(7);
  const px = [[10, 20, 30], [40, 50, 60], [70, 80, 90], [100, 110, 120], [130, 140, 150], [160, 170, 180]];
  const fill = (bgr: boolean) => {
    for (let p = 0; p < 6; p++) {
      const o = off + Math.floor(p / w) * stride + (p % w) * 4;
      const [r, g, b] = px[p];
      src.set(bgr ? [b, g, r, 0] : [r, g, b, 0], o);
    }
  };
  const want = px.flatMap((c) => [...c, 255]);
  for (const fmt of ['RGBA', 'RGBX', 'BGRA', 'BGRX'] as const) {
    fill(fmt.startsWith('B'));
    const out = new Uint8ClampedArray(w * h * 4);
    packedToRgba(src, off, stride, w, h, fmt, out);
    ok(`packed ${fmt} to RGBA, alpha 255`, JSON.stringify([...out]) === JSON.stringify(want), JSON.stringify([...out]));
  }
  ok('packed wrong size throws', throws(() => packedToRgba(src, off, stride, w, h, 'RGBA', new Uint8ClampedArray(4))));
}

/* --------------------------------------------------------------- downscale */
{
  // a factor of 2: plain 2 by 2 averages
  const src = new Uint8ClampedArray(4 * 2 * 4);
  const vals = [0, 10, 20, 30, 100, 110, 120, 131];
  vals.forEach((v, p) => src.set([v, 255 - v, 7, 255], p * 4));
  const out = areaDownscale(src, 4, 2, 2, 1);
  // (0 + 10 + 100 + 110) / 4 = 55, (20 + 30 + 120 + 131) / 4 = 75.25
  ok('factor 2: box average', JSON.stringify([...out]) === JSON.stringify([55, 200, 7, 255, 75, 180, 7, 255]), JSON.stringify([...out]));
  // a fractional factor: 3 pixels to 2, each output covers 1.5 inputs
  const s3 = new Uint8ClampedArray([0, 0, 0, 255, 90, 90, 90, 255, 180, 180, 180, 255]);
  const o3 = areaDownscale(s3, 3, 1, 2, 1);
  ok('3 to 2: fractional weights', o3[0] === 30 && o3[4] === 150, JSON.stringify([...o3]));
  // a flat slide stays exactly flat at the thumbnail size, and the size is right
  const W = 1280, H = 720, TW = 384, TH = 216;
  const flat = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < flat.length; i += 4) flat.set([28, 31, 35, 255], i);
  const t = areaDownscale(flat, W, H, TW, TH);
  let exact = t.length === TW * TH * 4;
  for (let i = 0; i < t.length && exact; i += 4) exact = t[i] === 28 && t[i + 1] === 31 && t[i + 2] === 35 && t[i + 3] === 255;
  ok('1280 x 720 to 384 x 216: a flat colour stays exact', exact);
  // a hard edge on a source pixel boundary falls between the right outputs: x 0..639 black, 640.. white
  const edge = new Uint8ClampedArray(W * H * 4);
  for (let p = 0; p < W * H; p++) edge.set((p % W) < 640 ? [0, 0, 0, 255] : [255, 255, 255, 255], p * 4);
  const te = areaDownscale(edge, W, H, TW, TH);
  // 640 / (1280 / 384) = 192: output 191 is all black, 192 all white
  ok('edge: output 191 black, 192 white', te[191 * 4] === 0 && te[192 * 4] === 255, `${te[191 * 4]} ${te[192 * 4]}`);
  // the mean is kept (area weights sum to 1)
  const ramp = new Uint8ClampedArray(W * H * 4);
  let sum = 0;
  for (let p = 0; p < W * H; p++) {
    const v = (p * 7) % 256;
    sum += v;
    ramp.set([v, v, v, 255], p * 4);
  }
  const tr = areaDownscale(ramp, W, H, TW, TH);
  let tsum = 0;
  for (let i = 0; i < tr.length; i += 4) tsum += tr[i];
  ok('mean kept within half a level', Math.abs(tsum / (TW * TH) - sum / (W * H)) < 0.5, `${tsum / (TW * TH)} vs ${sum / (W * H)}`);
  // a buffer of the right size is reused
  const buf = new Uint8ClampedArray(TW * TH * 4);
  ok('reuses the out buffer', areaDownscale(flat, W, H, TW, TH, buf) === buf);
  // the kept rows and taps: other sizes in between, then the same thumbnails again
  areaDownscale(s3, 3, 1, 2, 1);
  const te2 = areaDownscale(edge, W, H, TW, TH);
  const tr2 = areaDownscale(ramp, W, H, TW, TH);
  ok('kept rows: the same thumbnail after other sizes', maxDeviation(te2, te) === 0 && maxDeviation(tr2, tr) === 0);
  ok('upscale throws', throws(() => areaDownscale(flat, W, H, W + 1, H)));
  ok('wrong source size throws', throws(() => areaDownscale(flat, W, H - 1, TW, TH)));
}

/* ------------------------------------------------------- canvas verdict */
{
  const want = canaryBlocks(16);
  ok('canary blocks: 64 x 16, four colours', want.length === 64 * 16 * 4 && want[0] === 255 && want[16 * 4 + 1] === 255 && want[32 * 4 + 2] === 255 && want[48 * 4] === 18 && want[48 * 4 + 2] === 86);
  const shift = (d: number[], every = 1) => {
    const g = want.slice();
    for (let i = 0; i < g.length; i += 4 * every) for (let c = 0; c < 3; c++) g[i + c] = Math.max(0, Math.min(255, g[i + c] + d[c]));
    return g;
  };
  const v = (g: Uint8ClampedArray | null) => canvasVerdict(g, want);
  ok('exact: canvas', JSON.stringify(v(want.slice())) === JSON.stringify({ verdict: 'canvas', dev: 0 }));
  // Helium's reading of the 2 by 2 canary (ratings/pdf-dark/qa/QA1.md): red 253,1,0, blue 2,0,253, custom 17,51,87
  const helium = want.slice();
  for (let i = 0; i < helium.length; i += 4) {
    const blk = Math.floor(((i / 4) % 64) / 16);
    const got = [[253, 1, 0], [0, 254, 0], [2, 0, 253], [17, 51, 87]][blk];
    helium.set(got, i);
  }
  ok("Helium's noise: canvas-noisy, deviation 2", JSON.stringify(v(helium)) === JSON.stringify({ verdict: 'canvas-noisy', dev: 2 }), JSON.stringify(v(helium)));
  ok('4 levels on some pixels: canvas-noisy', v(shift([-4, 4, 3], 3)).verdict === 'canvas-noisy');
  ok(`NOISE_MAX is 4`, NOISE_MAX === 4);
  ok('5 levels: off', JSON.stringify(v(shift([0, 5, 0], 7))) === JSON.stringify({ verdict: 'off', dev: 5 }));
  ok('all zeros (blocked readback): off', v(new Uint8ClampedArray(want.length)).verdict === 'off');
  ok('null (an exception): off', v(null).verdict === 'off');
  ok('wrong length: off', v(want.slice(4)).verdict === 'off');
  const alpha = want.slice();
  alpha[3] = 252;
  ok('alpha counts: 3 off is noisy', JSON.stringify(v(alpha)) === JSON.stringify({ verdict: 'canvas-noisy', dev: 3 }));
}

/* ------------------------------------------------------ decoder verdict */
{
  const ll = losslessWant();
  ok('lossless want: 8 x 2 in 2 x 2 blocks', ll.length === 64 && CANARY_COLOURS.every((c, k) => [0, 1].every((dy) => [0, 1].every((dx) => {
    const o = (dy * 8 + 2 * k + dx) * 4;
    return ll[o] === c[0] && ll[o + 1] === c[1] && ll[o + 2] === c[2] && ll[o + 3] === 255;
  }))));
  const ly = rgbToRgba(unbase64(CANARY_LOSSY.rgb));
  ok('lossy reference size', ly.length === CANARY_LOSSY.w * CANARY_LOSSY.h * 4);
  ok('both exact: ok', JSON.stringify(decoderVerdict(ll, ly)) === JSON.stringify({ ok: true, dev: 0, devLossy: 0 }));
  const ly3 = ly.slice();
  ly3[5] = Math.min(255, ly3[5] + LOSSY_TOL);
  ly3[9] = Math.max(0, ly3[9] - LOSSY_TOL);
  ok(`lossy within ${LOSSY_TOL}: ok`, decoderVerdict(ll, ly3).ok && LOSSY_TOL === 3);
  const ly4 = ly.slice();
  ly4[2] = ly4[2] > 128 ? ly4[2] - 4 : ly4[2] + 4;
  ok('lossy 4 off: not ok', !decoderVerdict(ll, ly4).ok && decoderVerdict(ll, ly4).devLossy === 4);
  const ll1 = ll.slice();
  ll1[6] = 1;
  ok('lossless 1 off: not ok', !decoderVerdict(ll1, ly).ok && decoderVerdict(ll1, ly).dev === 1);
  ok('no frames: not ok', !decoderVerdict(null, null).ok);
}

/* ------------------------------------------------- the canary images */
{
  for (const [name, c, chunk] of [['lossless', CANARY_LOSSLESS, 'VP8L'], ['lossy', CANARY_LOSSY, 'VP8 ']] as const) {
    const b = unbase64(c.webp);
    const s = (o: number, n: number) => String.fromCharCode(...b.subarray(o, o + n));
    const riff = new DataView(b.buffer).getUint32(4, true);
    ok(`${name} canary: a RIFF WEBP of the right length with a ${chunk.trim()} chunk`, s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP' && riff === b.length - 8 && s(12, 4) === chunk);
  }
  let dwebp = true;
  try {
    execFileSync('dwebp', ['-version'], { stdio: 'pipe' });
  } catch {
    dwebp = false;
  }
  if (!dwebp) console.log('note  dwebp not found: the canary images were not decoded');
  else {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'slidepx-'));
    try {
      for (const [name, c, want] of [
        ['lossless', CANARY_LOSSLESS, losslessWant()],
        ['lossy', CANARY_LOSSY, rgbToRgba(unbase64(CANARY_LOSSY.rgb))],
      ] as const) {
        const f = path.join(dir, 'c.webp');
        fs.writeFileSync(f, unbase64(c.webp));
        execFileSync('dwebp', ['-quiet', f, '-ppm', '-o', path.join(dir, 'c.ppm')]);
        const ppm = fs.readFileSync(path.join(dir, 'c.ppm'));
        const rgb = new Uint8Array(ppm.subarray(ppm.length - c.w * c.h * 3));
        ok(`${name} canary: dwebp gives the pixels the page compares with`, maxDeviation(rgbToRgba(rgb), want) === 0);
        if (name === 'lossy') {
          execFileSync('dwebp', ['-quiet', f, '-yuv', '-o', path.join(dir, 'c.yuv')]);
          ok('lossy canary: dwebp -yuv is the fixture', Buffer.compare(fs.readFileSync(path.join(dir, 'c.yuv')), Buffer.from(unbase64(EVEN_YUV))) === 0);
        }
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
}

/* ------------------------------------------------ data URIs and the decoder */
{
  const bytes = unbase64(CANARY_LOSSLESS.webp);
  const got = dataUriBytes(`data:image/webp;base64,${CANARY_LOSSLESS.webp}`);
  ok('data URI base64 bytes', !!got && Buffer.compare(Buffer.from(got), Buffer.from(bytes)) === 0);
  ok('data URI percent encoded', new TextDecoder().decode(dataUriBytes('data:text/plain,a%20b') as Uint8Array) === 'a b');
  ok('not a data URI: null', dataUriBytes('./slides/L1-1.webp') === null);
}

/* ----------------------------------------------- BMP and base64 (kept buffers) */
{
  // mulberry32, so the case is the same every run
  let seed = 7;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const img = (w: number, h: number) => {
    const a = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < a.length; i++) a[i] = Math.floor(rnd() * 256);
    return a;
  };
  const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((v, i) => v === b[i]);
  for (const [w, h] of [[1, 1], [3, 2], [5, 3], [7, 1], [384, 216], [1280, 720]]) {
    const a = img(w, h);
    const want = encodeBmp(a, w, h);
    const got = encodeBmpInto(a, w, h);
    ok(`encodeBmpInto ${w} x ${h} equals encodeBmp`, same(got, want));
    // the same buffer again with other pixels: padding and header still right
    const b = img(w, h);
    const again = encodeBmpInto(b, w, h, got);
    ok(`encodeBmpInto ${w} x ${h} reuses its buffer and equals encodeBmp`, again === got && same(again, encodeBmp(b, w, h)));
  }
  const buf = new Uint8Array(10);
  ok('encodeBmpInto: a buffer of another size is not used', encodeBmpInto(img(3, 2), 3, 2, buf) !== buf);
  ok('encodeBmpInto: too few pixels throws', throws(() => encodeBmpInto(new Uint8ClampedArray(4), 2, 2)));
  // unbase64 (Uint8Array.fromBase64 where there is one) equals the atob path
  const slideB64 = (() => {
    const dir = path.resolve(import.meta.dirname, '../../../web-content/slides');
    const f = fs.existsSync(dir) ? fs.readdirSync(dir).find((n) => n.endsWith('.webp')) : undefined;
    return f ? fs.readFileSync(path.join(dir, f)).toString('base64') : CANARY_LOSSY.webp;
  })();
  for (const [name, b64] of [['lossless canary', CANARY_LOSSLESS.webp], ['lossy canary', CANARY_LOSSY.webp], ['a slide', slideB64], ['padding 1', 'YWI='], ['padding 2', 'YQ==']]) {
    ok(`unbase64 equals atob: ${name}`, same(unbase64(b64), unbase64Atob(b64)));
  }
}

// A stand in for ImageDecoder, decoding with dwebp the way Chromium hands out
// frames: a lossy WebP as I420 (planes in a padded buffer, V before U), a
// lossless one as BGRA; or every frame as NV12, which only copyTo({ format:
// 'RGBA' }) can read; or wrong pixels. It counts open frames and decoders.
async function decoderCases(dir: string) {
  let mode: 'chromium' | 'nv12' | 'wrong' | 'throws' = 'chromium';
  let open = 0;
  const frameOf = (webp: Uint8Array): Frame => {
    const f = path.join(dir, 'd.webp');
    fs.writeFileSync(f, webp);
    execFileSync('dwebp', ['-quiet', f, '-ppm', '-o', path.join(dir, 'd.ppm')]);
    const ppm = fs.readFileSync(path.join(dir, 'd.ppm'));
    const head = ppm.toString('latin1', 0, 20).split(/\s+/);
    const w = Number(head[1]), h = Number(head[2]);
    const rgb = new Uint8Array(ppm.subarray(ppm.length - w * h * 3));
    const lossy = String.fromCharCode(...webp.subarray(12, 16)) === 'VP8 ';
    open++;
    let closed = false;
    const base = { visibleRect: { x: 0, y: 0, width: w, height: h }, close: () => { if (!closed) { closed = true; open--; } } };
    if (mode === 'chromium' && lossy) {
      execFileSync('dwebp', ['-quiet', f, '-yuv', '-o', path.join(dir, 'd.yuv')]);
      const yuv = new Uint8Array(fs.readFileSync(path.join(dir, 'd.yuv')));
      const [Y, U, V] = stridedPlanes(yuv, w, h);
      return { ...base, format: 'I420', allocationSize: () => Y.data.length, copyTo: async (dst) => (dst.set(Y.data), [Y, U, V].map((p) => ({ offset: p.offset, stride: p.stride }))) };
    }
    if (mode === 'nv12') {
      return {
        ...base,
        format: 'NV12',
        allocationSize: (o) => (o?.format === 'RGBA' ? w * h * 4 : 1),
        copyTo: async (dst, o) => {
          if (o?.format !== 'RGBA') throw new Error('NV12 read as NV12');
          dst.set(rgbToRgba(rgb));
          return [{ offset: 0, stride: w * 4 }];
        },
      };
    }
    const stride = w * 4 + 8;
    return {
      ...base,
      format: 'BGRA',
      allocationSize: () => stride * h,
      copyTo: async (dst) => {
        for (let p = 0; p < w * h; p++) {
          const o = Math.floor(p / w) * stride + (p % w) * 4;
          dst.set([Math.min(255, rgb[p * 3 + 2] + (mode === 'wrong' ? 1 : 0)), rgb[p * 3 + 1], rgb[p * 3], 255], o);
        }
        return [{ offset: 0, stride }];
      },
    };
  };
  class Fake {
    static isTypeSupported = async (t: string) => t === 'image/webp';
    data: Uint8Array;
    closed = false;
    constructor(init: { data: Uint8Array; type: string }) {
      this.data = init.data;
      open++;
    }
    async decode() {
      if (mode === 'throws') throw new Error('decode failed');
      return { image: frameOf(this.data) };
    }
    close() {
      if (!this.closed) {
        this.closed = true;
        open--;
      }
    }
  }
  const D = Fake as unknown as DecoderCtor;
  const c1 = await checkDecoder(D);
  ok('fake Chromium (I420 lossy, BGRA lossless): decoder ok, exact', c1.ok && c1.dev === 0 && c1.devLossy === 0 && c1.format === 'BGRA, lossy I420', JSON.stringify(c1));
  mode = 'nv12';
  const c2 = await checkDecoder(D);
  ok('NV12 frames read through copyTo RGBA: ok', c2.ok && c2.format === 'NV12 as RGBA', JSON.stringify(c2));
  mode = 'wrong';
  const c3 = await checkDecoder(D);
  ok('a decoder off by one level on the lossless canary: not ok', !c3.ok && c3.dev === 1 && c3.error === 'canary pixels differ', JSON.stringify(c3));
  mode = 'throws';
  const c4 = await checkDecoder(D);
  ok('a decoder that throws: not ok, with the message', !c4.ok && c4.error === 'decode failed');
  ok('no ImageDecoder: not ok', !(await checkDecoder(null)).ok);
  ok('every frame and decoder closed', open === 0, `open ${open}`);
  // a real slide through the fake decoder equals dwebp, and the thumbnail size is 384 by 216
  mode = 'chromium';
  const slides = path.resolve(import.meta.dirname, '../../../web-content/slides');
  const lossy = fs.existsSync(slides) ? fs.readdirSync(slides).find((f) => f.endsWith('.webp') && fs.readFileSync(path.join(slides, f)).toString('latin1', 12, 16) === 'VP8 ') : undefined;
  if (lossy) {
    const webp = new Uint8Array(fs.readFileSync(path.join(slides, lossy)));
    const r = await decodeWebp(D, webp);
    execFileSync('dwebp', ['-quiet', path.join(slides, lossy), '-ppm', '-o', path.join(dir, 's.ppm')]);
    const ppm = fs.readFileSync(path.join(dir, 's.ppm'));
    const want = rgbToRgba(new Uint8Array(ppm.subarray(ppm.length - r.w * r.h * 3)));
    ok(`slide ${lossy} through the I420 path equals dwebp`, maxDeviation(r.data, want) === 0);
    const th = Math.round((384 * r.h) / r.w);
    ok(`slide ${lossy} thumbnail ${384} x ${th}`, areaDownscale(r.data, r.w, r.h, 384, th).length === 384 * th * 4);
    ok('closed after a slide', open === 0);
    // into a Scratch, as the page decodes: the same pixels, the same buffers each time
    const sc: Scratch = {};
    const k1 = await decodeWebp(D, webp, sc);
    const rgba1 = sc.rgba, copy1 = sc.copy;
    ok('scratch: the RGBA handed back is the kept one', k1.data === sc.rgba && maxDeviation(k1.data, want) === 0);
    await decodeWebp(D, unbase64(CANARY_LOSSLESS.webp), sc); // another size in between (BGRA, 8 x 2)
    const k2 = await decodeWebp(D, webp, sc);
    ok('scratch: the slide again equals dwebp after another size', maxDeviation(k2.data, want) === 0);
    const k3 = await decodeWebp(D, webp, sc);
    ok('scratch: a third decode reuses both buffers', k3.data === k2.data && sc.copy === copy1 && rgba1 !== undefined, `${sc.copy === copy1}`);
    mode = 'nv12';
    const k4 = await decodeWebp(D, webp, sc);
    ok('scratch: NV12 through copyTo RGBA into the kept copy buffer', maxDeviation(k4.data, want) === 0);
    mode = 'throws';
    ok('scratch: a decode that throws rejects', await decodeWebp(D, webp, sc).then(() => false, () => true));
    mode = 'chromium';
    ok('closed after scratch decodes, the failed one included', open === 0, `open ${open}`);
    // the pass in place (as the page runs it) equals the pass into a second buffer
    const plans = JSON.parse(fs.readFileSync(path.join(slides, 'dark.json'), 'utf8')).slides as Record<string, SlidePlan>;
    const key = lossy.slice(0, -5);
    for (const palette of ['dark', 'night'] as const) {
      const into = new Uint8ClampedArray(want.length);
      getDarkener(palette)(want, into, r.w, r.h, plans[key]);
      const inPlace = want.slice();
      getDarkener(palette)(inPlace, inPlace, r.w, r.h, plans[key]);
      ok(`pass in place equals the pass into a buffer: ${key} ${palette} (${JSON.stringify(plans[key] ?? null)})`, maxDeviation(inPlace, into) === 0);
    }
    // and on a slide with a box (paper reaching in), when there is one
    const boxKey = Object.keys(plans).find((k2) => typeof plans[k2] === 'object' && (plans[k2] as { box?: unknown[] }).box?.length);
    if (boxKey) {
      execFileSync('dwebp', ['-quiet', path.join(slides, `${boxKey}.webp`), '-ppm', '-o', path.join(dir, 'b.ppm')]);
      const bp = fs.readFileSync(path.join(dir, 'b.ppm'));
      const bh = bp.toString('latin1', 0, 20).split(/\s+/);
      const bw = Number(bh[1]), bhh = Number(bh[2]);
      const bsrc = rgbToRgba(new Uint8Array(bp.subarray(bp.length - bw * bhh * 3)));
      const into = new Uint8ClampedArray(bsrc.length);
      getDarkener('dark')(bsrc, into, bw, bhh, plans[boxKey]);
      const inPlace = bsrc.slice();
      getDarkener('dark')(inPlace, inPlace, bw, bhh, plans[boxKey]);
      ok(`pass in place equals the pass into a buffer: ${boxKey} (a box)`, maxDeviation(inPlace, into) === 0);
    }
  }
}
{
  let dwebp = true;
  try {
    execFileSync('dwebp', ['-version'], { stdio: 'pipe' });
  } catch {
    dwebp = false;
  }
  if (dwebp) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'slidepx-'));
    try {
      await decoderCases(dir);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
}

console.log(`slidePixels: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
