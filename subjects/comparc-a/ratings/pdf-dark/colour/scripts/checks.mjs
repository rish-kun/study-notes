// Numeric checks of the fold: (1) anti-aliased ramps between two colours stay
// monotone in luminance and never leave the range of their end points (no halo);
// (2) how much noise near paper white and near grey is amplified; (3) speed.
import { lum, unhex, hex, readSlide, mapPixels, crop, zoom, grid, writePNG, TMP } from './lib.mjs';
import { makeFold } from './transforms.mjs';
import { RECOMMENDED, THEMES, renderDark } from './dark.mjs';
const f = makeFold({ ...RECOMMENDED, ...THEMES.dark });
const o = new Uint8Array(3);
const map = (c) => { f(c[0], c[1], c[2], o, 0); return [o[0], o[1], o[2]]; };
const Y = (c) => lum(c[0], c[1], c[2]);
const pairs = [
  ['#000000', '#ffffff'], ['#c00000', '#ffffff'], ['#0070c0', '#ffffff'], ['#00b050', '#ffffff'], ['#002060', '#ffffff'],
  ['#ffc000', '#ffffff'], ['#00ff00', '#ffffff'], ['#000000', '#92d050'], ['#000000', '#ffff00'], ['#ffffff', '#005a9c'],
  ['#ffffff', '#00b050'], ['#002060', '#92d050'], ['#c00000', '#ffff00'], ['#000000', '#ffe4c4'], ['#ff0000', '#0000ff'],
  ['#000000', '#00b0f0'], ['#ed7d31', '#ddebf7'],
];
console.log('ramp (ink to ground)          monotone  max overshoot (luminance, as a share of the end point gap)');
for (const [a, b] of pairs) {
  const A = unhex(a), Bc = unhex(b);
  const ys = [];
  for (let t = 0; t <= 32; t++) ys.push(Y(map(A.map((v, i) => Math.round(v + (Bc[i] - v) * t / 32)))));
  const y0 = ys[0], y1 = ys[32];
  const lo = Math.min(y0, y1), hi = Math.max(y0, y1);
  let over = 0, flips = 0;
  for (let t = 1; t <= 32; t++) {
    over = Math.max(over, lo - ys[t], ys[t] - hi);
    if (Math.sign(ys[t] - ys[t - 1]) === -Math.sign(y1 - y0) && Math.abs(ys[t] - ys[t - 1]) > 0.004) flips++;
  }
  console.log(`${a} to ${b}  ${hex(map(A))} to ${hex(map(Bc))}  ${flips === 0 ? 'yes' : 'NO (' + flips + ')'}   ${(100 * over / Math.max(1e-6, hi - lo)).toFixed(1)}%`);
}
// noise gain: a +-d step on one channel around a base colour
console.log('\nnoise gain (largest output channel change for a 4 level change of one input channel)');
for (const base of ['#ffffff', '#fbfbfb', '#808080', '#101010', '#c00000', '#ffe4c4']) {
  const c = unhex(base);
  let g = 0;
  for (let ch = 0; ch < 3; ch++) for (const s of [-4, 4]) {
    const c2 = c.slice(); c2[ch] = Math.min(255, Math.max(0, c2[ch] + s));
    const m1 = map(c), m2 = map(c2);
    g = Math.max(g, ...m1.map((v, i) => Math.abs(v - m2[i])));
  }
  console.log(base, '->', hex(map(c)), 'max change', g, 'levels');
}
// speed of the per pixel function alone
const img = readSlide('L12-8');
let best = 1e9;
for (let i = 0; i < 5; i++) { const t0 = performance.now(); mapPixels(img, f); best = Math.min(best, performance.now() - t0); }
console.log(`\nfold of one 1280 x 720 slide: ${best.toFixed(1)} ms (node, one thread, no typed fast path)`);
// zooms of the kept box rims
const r = renderDark('L1-4');
writePNG(`${TMP}/crop/rims.png`, grid([zoom(crop(r.img, 900, 0, 200, 90), 4), zoom(crop(r.img, 660, 140, 200, 90), 4)], 1, 4));
