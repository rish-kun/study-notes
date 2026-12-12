// Golden values and timings for the final transform.
//   node final/scripts/golden.mjs
// Output: final/golden.json (colour pairs per palette, rim anchors, a checksum
// of a deterministic synthetic slide, the plan of the reference slides) and
// timings on stdout.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { decodeWebp, SLIDES } from '../../proto/lib/img.mjs';
import { FOLD, PALETTES, makeFold, buildRim, paramsFor, unhex, hex, warpHue, hueDeg } from './fold2.mjs';
import { planSlide, pdfBoxes, renderPlan } from './merged.mjs';
import { makeDarkener, encodeBmp } from './pass.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const COLOURS = ['#ffffff', '#000000', '#fafafa', '#f5f5f5', '#808080', '#404040', '#d9d9d9', '#c00000', '#ff0000', '#0070c0', '#002060',
  '#0000ff', '#7030a0', '#00b050', '#006400', '#ed7d31', '#ffc000', '#ff9900', '#ffff00', '#ffe600', '#00ff00', '#00ffff', '#00b0f0',
  '#ff00ff', '#92d050', '#c8e000', '#fff2cc', '#ffe699', '#ffe4c4', '#f8cbad', '#ddebf7', '#336699', '#005a9c', '#fdfcfb', '#f0f4ff',
  '#7f0000', '#123456', '#abcdef', '#fedcba', '#0a0a0a'];
const rim = buildRim(FOLD);
const out = { constants: FOLD, palettes: PALETTES, colours: {}, rim: {}, warp: {} };
const rgb = (v) => [v >> 16, (v >> 8) & 255, v & 255];
for (const pal of Object.keys(PALETTES)) {
  const f = makeFold(PALETTES[pal].bg, PALETTES[pal].fg, paramsFor(pal));
  out.colours[pal] = Object.fromEntries(COLOURS.map((c) => [c, hex(rgb(f(...unhex(c))))]));
}
for (const i of [0, 128, 255, 383, 510, 638, 765, 893, 1020, 1148, 1275, 1403, 1530]) {
  out.rim[i] = [rim[i * 3], rim[i * 3 + 1], rim[i * 3 + 2]].map((v) => +v.toFixed(2));
}
for (const c of ['#ff0000', '#ff9900', '#ffc000', '#ffff00', '#c8e000', '#92d050', '#00ff00']) {
  const h = hueDeg(...unhex(c));
  out.warp[c] = [+h.toFixed(2), +warpHue(h, FOLD.warp).toFixed(2)];
}

// a deterministic synthetic slide: 256 x 144 RGBA from a fixed LCG, with flat runs
const W = 256, H = 144;
const syn = new Uint8ClampedArray(W * H * 4);
let seed = 12345;
const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8;
for (let p = 0; p < W * H; ) {
  const run = 1 + (rnd() % 24);
  const r = rnd() & 255, g = rnd() & 255, b = rnd() & 255;
  const grey = rnd() % 3 === 0;
  for (let k = 0; k < run && p < W * H; k++, p++) {
    syn[p * 4] = r;
    syn[p * 4 + 1] = grey ? r : g;
    syn[p * 4 + 2] = grey ? r : b;
    syn[p * 4 + 3] = 255;
  }
}
const synPlan = { img: [[40, 20, 80, 50]], cut: [[60, 30, 20, 10]], box: [[150, 60, 70, 40]] };
out.synthetic = { w: W, h: H, seed: 12345, plan: synPlan, sha256: {} };
for (const pal of Object.keys(PALETTES)) {
  const dst = new Uint8ClampedArray(syn.length);
  makeDarkener(pal)(syn, dst, W, H, synPlan);
  out.synthetic.sha256[pal] = crypto.createHash('sha256').update(dst).digest('hex');
  out.synthetic.sha256[pal + 'Keep'] = (() => {
    const d2 = new Uint8ClampedArray(syn.length);
    makeDarkener(pal)(syn, d2, W, H, 'keep');
    return crypto.createHash('sha256').update(d2).digest('hex');
  })();
}

// plans of the reference slides
out.plans = {};
for (const k of ['L1-1', 'L1-2', 'L1-4', 'L1-5', 'L1-7', 'L1-8', 'L7-11', 'L7-12', 'L14-12', 'L16-17', 'L16-26', 'L18-18', 'L18-30']) {
  const img = decodeWebp(path.join(SLIDES, k + '.webp'));
  out.plans[k] = planSlide(img, pdfBoxes(k)).plan;
}
fs.writeFileSync(path.join(HERE, '..', 'golden.json'), JSON.stringify(out, null, 1) + '\n');

// timings: the RGBA pass with the 65,536 entry memo, and the BMP encode
const med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
const t0 = performance.now();
buildRim(FOLD);
console.log('rim table build ms', (performance.now() - t0).toFixed(1));
for (const k of ['L1-5', 'L12-8', 'L18-30', 'L1-40', 'L1-8', 'L7-12', 'L1-1']) {
  const img = decodeWebp(path.join(SLIDES, k + '.webp'));
  const rgba = new Uint8ClampedArray(img.w * img.h * 4);
  for (let p = 0; p < img.w * img.h; p++) {
    rgba[p * 4] = img.d[p * 3];
    rgba[p * 4 + 1] = img.d[p * 3 + 1];
    rgba[p * 4 + 2] = img.d[p * 3 + 2];
    rgba[p * 4 + 3] = 255;
  }
  const plan = planSlide(img, pdfBoxes(k)).plan;
  const dst = new Uint8ClampedArray(rgba.length);
  const cold = [], warm = [], bmp = [];
  for (let i = 0; i < 7; i++) {
    const dk = makeDarkener('dark');
    let t = performance.now();
    dk(rgba, dst, img.w, img.h, plan);
    cold.push(performance.now() - t);
    t = performance.now();
    dk(rgba, dst, img.w, img.h, plan);
    warm.push(performance.now() - t);
    t = performance.now();
    encodeBmp(dst, img.w, img.h);
    bmp.push(performance.now() - t);
  }
  // the RGBA pass must equal the RGB reference render
  const ref = renderPlan(img, plan, 'dark').d;
  let diff = 0;
  for (let p = 0; p < img.w * img.h; p++) if (dst[p * 4] !== ref[p * 3] || dst[p * 4 + 1] !== ref[p * 3 + 1] || dst[p * 4 + 2] !== ref[p * 3 + 2]) diff++;
  console.log(k.padEnd(7), 'pass cold', med(cold).toFixed(1), 'ms, warm', med(warm).toFixed(1), 'ms, bmp', med(bmp).toFixed(1), 'ms, differs from reference:', diff);
}
