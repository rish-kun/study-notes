// Per slide time of the M2 pass, shipped (refine2/slideDark.shipped-m2.ts, the copy
// taken before this change) against the new slideDark.ts, one call a slide, deck order,
// one shared pass per palette, the two interleaved slide by slide (so machine load
// hits both alike). Slides are decoded first. Each pass runs every slide twice and the
// second (warm) time is kept; the first round warms the memos and the JIT.
//   node refine2/bench.mjs [a|b] [palette]
import fs from 'node:fs';
import path from 'node:path';
import { decodeWebp } from '../proto/lib/img.mjs';
import * as N from '../../../web-app/src/lib/slideDark.ts';
import * as O from './slideDark.shipped-m2.ts';

const part = process.argv[2] ?? 'a', pal = process.argv[3] ?? 'dark';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const dir = path.join(HERE, part === 'a' ? '../../../web-content/slides' : '../../../../comparc-b/web-content/slides');
const plans = JSON.parse(fs.readFileSync(path.join(dir, 'dark.json'), 'utf8')).slides;
const keys = fs.readdirSync(dir).filter((f) => /^L\d+-\d+\.webp$/.test(f)).map((f) => f.slice(0, -5))
  .sort((a, b) => { const [x, y] = a.slice(1).split('-').map(Number), [u, v] = b.slice(1).split('-').map(Number); return x - u || y - v; });
const slides = keys.map((key) => {
  const img = decodeWebp(path.join(dir, key + '.webp'));
  const n = img.w * img.h, src = new Uint8ClampedArray(n * 4);
  for (let p = 0; p < n; p++) { src[p * 4] = img.d[p * 3]; src[p * 4 + 1] = img.d[p * 3 + 1]; src[p * 4 + 2] = img.d[p * 3 + 2]; src[p * 4 + 3] = 255; }
  return { key, w: img.w, h: img.h, src, dst: new Uint8ClampedArray(n * 4), plan: plans[key] };
});
const dO = O.getDarkener(pal), dN = N.getDarkener(pal);
const tO = [], tN = [];
for (let round = 0; round < 2; round++) {
  for (const s of slides) {
    // which runs first alternates slide by slide, so neither gets the warmer cache throughout
    const first = (slides.indexOf(s) & 1) === 0;
    let a = 0, b = 0, t = 0;
    if (!first) { t = performance.now(); dN(s.src, s.dst, s.w, s.h, s.plan); b = performance.now() - t; }
    t = performance.now(); dO(s.src, s.dst, s.w, s.h, s.plan); a = performance.now() - t;
    if (first) { t = performance.now(); dN(s.src, s.dst, s.w, s.h, s.plan); b = performance.now() - t; }
    if (round === 1) { tO.push([a, s.key]); tN.push([b, s.key]); }
  }
}
const st = (arr) => {
  const v = arr.map((x) => x[0]).sort((x, y) => x - y);
  const max = arr.reduce((m, x) => (x[0] > m[0] ? x : m));
  return `median ${v[v.length >> 1].toFixed(1)} / p95 ${v[Math.floor(v.length * 0.95)].toFixed(1)} / max ${max[0].toFixed(1)} (${max[1]}) / mean ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)}`;
};
const diff = tN.map(([b, k], i) => [b - tO[i][0], k]);
console.log(`part ${part} ${pal}, ${slides.length} slides, ms`);
console.log('  shipped M2 ', st(tO));
console.log('  new        ', st(tN));
console.log('  new - old  ', st(diff));
