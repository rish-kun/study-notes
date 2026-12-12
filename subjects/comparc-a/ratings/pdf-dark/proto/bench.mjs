// Speed of the winning transform (E) on 1280 x 720 slides, plain JS, one core.
//   node proto/bench.mjs
// Variants of the per pixel part (the class map from analyse() is given):
//   direct   the full maths for every pixel
//   memo     one result per distinct 24 bit colour, in a per slide Map
//   table    the same with a persistent Int32Array(2^24) (64 MB)
//   lut33    two 33^3 lookup tables (stroke, fill), trilinear interpolation
//   lut64n   two 64^3 tables, nearest entry
// Also: analyse() alone, the LUT error against the exact result, and the
// deflated size of the class map (what a build step would have to ship).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { decodeWebp, SLIDES } from './lib/img.mjs';
import { analyse, makeStroke, makeDeep, makeDim, K } from './lib/transforms.mjs';

const KEYS = ['L12-8', 'L7-9', 'L14-12', 'L18-38', 'L12-21', 'L16-26', 'L1-4', 'L18-30', 'L7-25', 'L1-8'];
const stroke = makeStroke('dark'), deep = makeDeep('dark'), prot = makeDim(K.PROTECT_DIM);
const fns = [stroke, deep, deep, prot, deep];
const pack = (o) => (Math.round(o[0] * 255) << 16) | (Math.round(o[1] * 255) << 8) | Math.round(o[2] * 255);

function direct(d, cls, out) {
  for (let p = 0, i = 0; i < d.length; i += 3, p++) {
    const o = fns[cls[p]](d[i], d[i + 1], d[i + 2]);
    out[i] = o[0] * 255 + 0.5; out[i + 1] = o[1] * 255 + 0.5; out[i + 2] = o[2] * 255 + 0.5;
  }
}
function memoMap(d, cls, out) {
  const maps = [new Map(), new Map(), null, new Map(), null]; maps[2] = maps[1]; maps[4] = maps[1];
  for (let p = 0, i = 0; i < d.length; i += 3, p++) {
    const c = cls[p], key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let v = maps[c].get(key);
    if (v === undefined) { v = pack(fns[c](d[i], d[i + 1], d[i + 2])); maps[c].set(key, v); }
    out[i] = v >> 16; out[i + 1] = (v >> 8) & 255; out[i + 2] = v & 255;
  }
}
const TAB = [new Int32Array(1 << 24).fill(-1), new Int32Array(1 << 24).fill(-1), null, new Int32Array(1 << 24).fill(-1), null];
TAB[2] = TAB[1]; TAB[4] = TAB[1];
function table(d, cls, out) {
  for (let p = 0, i = 0; i < d.length; i += 3, p++) {
    const c = cls[p], key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let v = TAB[c][key];
    if (v < 0) { v = pack(fns[c](d[i], d[i + 1], d[i + 2])); TAB[c][key] = v; }
    out[i] = v >> 16; out[i + 1] = (v >> 8) & 255; out[i + 2] = v & 255;
  }
}
function buildLut(fn, N) {
  const t = new Float32Array(N * N * N * 3);
  for (let r = 0; r < N; r++) for (let g = 0; g < N; g++) for (let b = 0; b < N; b++) {
    const o = fn(Math.round(r * 255 / (N - 1)), Math.round(g * 255 / (N - 1)), Math.round(b * 255 / (N - 1)));
    const q = ((r * N + g) * N + b) * 3; t[q] = o[0] * 255; t[q + 1] = o[1] * 255; t[q + 2] = o[2] * 255;
  }
  return t;
}
let t0 = performance.now();
const L33 = [buildLut(stroke, 33), buildLut(deep, 33), null, buildLut(prot, 33), null]; L33[2] = L33[1]; L33[4] = L33[1];
const tLut33 = performance.now() - t0;
t0 = performance.now();
const L64 = [buildLut(stroke, 64), buildLut(deep, 64), null, buildLut(prot, 64), null]; L64[2] = L64[1]; L64[4] = L64[1];
const tLut64 = performance.now() - t0;
function lut33(d, cls, out) {
  const N = 33, S = (N - 1) / 255;
  for (let p = 0, i = 0; i < d.length; i += 3, p++) {
    const T = L33[cls[p]];
    const fr = d[i] * S, fg = d[i + 1] * S, fb = d[i + 2] * S;
    let r0 = fr | 0, g0 = fg | 0, b0 = fb | 0;
    if (r0 > N - 2) r0 = N - 2; if (g0 > N - 2) g0 = N - 2; if (b0 > N - 2) b0 = N - 2;
    const dr = fr - r0, dg = fg - g0, db = fb - b0;
    const q = ((r0 * N + g0) * N + b0) * 3, sG = N * 3, sR = N * N * 3;
    for (let c = 0; c < 3; c++) {
      const c000 = T[q + c], c001 = T[q + 3 + c], c010 = T[q + sG + c], c011 = T[q + sG + 3 + c];
      const c100 = T[q + sR + c], c101 = T[q + sR + 3 + c], c110 = T[q + sR + sG + c], c111 = T[q + sR + sG + 3 + c];
      const x00 = c000 + (c001 - c000) * db, x01 = c010 + (c011 - c010) * db;
      const x10 = c100 + (c101 - c100) * db, x11 = c110 + (c111 - c110) * db;
      const y0 = x00 + (x01 - x00) * dg, y1 = x10 + (x11 - x10) * dg;
      out[i + c] = y0 + (y1 - y0) * dr + 0.5;
    }
  }
}
function lut64n(d, cls, out) {
  for (let p = 0, i = 0; i < d.length; i += 3, p++) {
    const T = L64[cls[p]];
    const q = ((((d[i] * 63 + 127) / 255 | 0) * 64 + ((d[i + 1] * 63 + 127) / 255 | 0)) * 64 + ((d[i + 2] * 63 + 127) / 255 | 0)) * 3;
    out[i] = T[q] + 0.5; out[i + 1] = T[q + 1] + 0.5; out[i + 2] = T[q + 2] + 0.5;
  }
}

const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
const res = { analyse: [], direct: [], memo: [], tableCold: [], tableWarm: [], lut33: [], lut64n: [] };
const err = { lut33: [0, 0], lut64n: [0, 0] }; let errN = 0;
const maskBytes = [];
for (const key of KEYS) {
  const img = decodeWebp(path.join(SLIDES, key + '.webp'));
  const d = img.d;
  let an;
  const ta = []; for (let r = 0; r < 5; r++) { t0 = performance.now(); an = analyse(img); ta.push(performance.now() - t0); }
  res.analyse.push(med(ta));
  const exact = new Uint8ClampedArray(d.length), out = new Uint8ClampedArray(d.length);
  const run = (fn, o = out) => { const t = []; for (let r = 0; r < 5; r++) { t0 = performance.now(); fn(d, an.cls, o); t.push(performance.now() - t0); } return med(t); };
  res.direct.push(run(direct, exact));
  res.memo.push(run(memoMap));
  t0 = performance.now(); table(d, an.cls, out); res.tableCold.push(performance.now() - t0);
  res.tableWarm.push(run(table));
  for (const [name, fn] of [['lut33', lut33], ['lut64n', lut64n]]) {
    res[name].push(run(fn));
    let mx = 0, sum = 0;
    for (let i = 0; i < d.length; i++) { const e = Math.abs(out[i] - exact[i]); if (e > mx) mx = e; sum += e; }
    err[name][0] = Math.max(err[name][0], mx); err[name][1] += sum / d.length;
  }
  errN++;
  // class map as shipped data: 1 byte a pixel, deflated; and at 1/4 resolution
  maskBytes.push([key, zlib.deflateSync(Buffer.from(an.cls), { level: 9 }).length,
    new Set(d.length < 1 ? [] : (() => { const s = new Set(); for (let i = 0; i < d.length; i += 3) s.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); return s; })()).size]);
}
console.log('slides:', KEYS.join(' '));
console.log(`LUT build: 33^3 x3 ${tLut33.toFixed(0)} ms, 64^3 x3 ${tLut64.toFixed(0)} ms`);
for (const [k, v] of Object.entries(res)) console.log(`${k.padEnd(10)} median ${med(v).toFixed(1)} ms   min ${Math.min(...v).toFixed(1)}   max ${Math.max(...v).toFixed(1)}`);
for (const k of ['lut33', 'lut64n']) console.log(`${k} error vs exact: max ${err[k][0]} levels, mean ${(err[k][1] / errN).toFixed(3)} levels`);
console.log('class map deflated bytes and distinct colours per slide:');
for (const m of maskBytes) console.log(`  ${m[0].padEnd(7)} mask ${m[1]} B   colours ${m[2]}`);
