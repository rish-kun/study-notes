// Golden values for M2 (version 3, with the ground fold of FILLTEXT-FIX.md), from the
// shipped slideDark.ts itself, into web-app/scripts/fixtures/slide-dark/golden.json:
// the "m2" block (as refine/golden.mjs made it for version 2) and synthetic.sha256.
// M's values are left as they are.
//   node refine2/golden.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { PALETTES, M2, M2_VERSION, buildRims, classColours, createDarkener, regionMap, mapScale } from '../../../web-app/src/lib/slideDark.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const FIX = path.join(HERE, '../../../web-app/scripts/fixtures/slide-dark/golden.json');
const sha = (a) => crypto.createHash('sha256').update(a).digest('hex');
const unhex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const hex = (v) => '#' + v.toString(16).padStart(6, '0');
const COLOURS = ['#ffffff', '#000000', '#fafafa', '#f5f5f5', '#808080', '#404040', '#d9d9d9', '#c00000', '#ff0000', '#0070c0', '#002060',
  '#0000ff', '#7030a0', '#00b050', '#006400', '#ed7d31', '#ffc000', '#ff9900', '#ffff00', '#ffe600', '#00ff00', '#00ffff', '#00b0f0',
  '#ff00ff', '#92d050', '#c8e000', '#fff2cc', '#ffe699', '#ffe4c4', '#f8cbad', '#ddebf7', '#336699', '#005a9c', '#fdfcfb', '#f0f4ff',
  '#7f0000', '#123456', '#abcdef', '#fedcba', '#0a0a0a'];

/** The run slide of final/scripts/golden.mjs. */
function runSlide(W, H, seed0) {
  const syn = new Uint8ClampedArray(W * H * 4);
  let seed = seed0;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8;
  for (let p = 0; p < W * H; ) {
    const run = 1 + (rnd() % 24);
    const r = rnd() & 255, g = rnd() & 255, b = rnd() & 255;
    const grey = rnd() % 3 === 0;
    for (let k = 0; k < run && p < W * H; k++, p++) {
      syn[p * 4] = r; syn[p * 4 + 1] = grey ? r : g; syn[p * 4 + 2] = grey ? r : b; syn[p * 4 + 3] = 255;
    }
  }
  return syn;
}

/**
 * A slide of rectangles, w wide (16:9), every length scaled by w / 1280:
 * six fills with black "text" bars, dark red bars and a half covered edge ring;
 * hairlines, a line near the band limit, a band with a black wire; a noisy
 * picture that the plan keeps. Returns { px (RGBA), plan, probes }.
 */
export function structured(w) {
  const h = (w * 9) / 16, f = w / 1280, R = (v) => Math.round(v * f);
  const px = new Uint8ClampedArray(w * h * 4).fill(255);
  const box = (x, y, bw, bh, c) => {
    for (let yy = Math.max(0, y); yy < Math.min(h, y + bh); yy++) for (let xx = Math.max(0, x); xx < Math.min(w, x + bw); xx++) {
      const i = (yy * w + xx) * 4;
      px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
    }
  };
  const FILLS = [[255, 255, 0], [0, 176, 240], [146, 208, 80], [237, 125, 49], [0, 112, 192], [255, 242, 204]];
  const probes = [];
  FILLS.forEach((c, k) => {
    const x = R(40 + (k % 3) * 410), y = R(40 + Math.floor(k / 3) * 150), bw = R(370), bh = R(110);
    box(x - 1, y - 1, bw + 2, bh + 2, c.map((v) => (v + 255) >> 1)); // the half covered edge
    box(x, y, bw, bh, c);
    for (let j = 0; j < 12; j++) box(x + R(20 + j * 9), y + R(20), R(3), R(20), [0, 0, 0]);
    for (let j = 0; j < 8; j++) box(x + R(20 + j * 9), y + R(60), R(3), R(20), [192, 0, 0]);
    probes.push(['fill ' + k, x + R(300), y + R(80)], ['figure ' + k, x + R(20) + (R(3) >> 1), y + R(70)], ['edge ' + k, x - 1, y + R(50)]);
  });
  const INKS = [[192, 0, 0], [0, 112, 192], [0, 176, 80], [255, 192, 0], [0, 255, 255], [112, 48, 160]];
  INKS.forEach((c, k) => {
    box(R(40), R(360 + k * 24), R(400), R(2), c); // hairlines
    probes.push(['hairline ' + k, R(60), R(360 + k * 24)]);
  });
  box(R(40), R(520), R(400), R(5), [255, 0, 0]); // near the band limit
  probes.push(['line 5', R(60), R(522)]);
  box(R(40), R(560), R(400), R(12), [255, 153, 0]); // a band
  box(R(40), R(565), R(400), R(2), [0, 0, 0]); // and its wire
  probes.push(['band', R(60), R(561)]);
  box(R(40), R(610), R(400), R(12), [0, 255, 0]);
  probes.push(['band green', R(60), R(615)]);
  // a picture: noise from a fixed generator, kept by the plan
  const kx = R(1000), ky = R(480), kw = R(200), kh = R(150);
  let seed = 4242;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8;
  for (let yy = ky; yy < ky + kh; yy++) for (let xx = kx; xx < kx + kw; xx++) {
    const i = (yy * w + xx) * 4;
    px[i] = rnd() & 255; px[i + 1] = rnd() & 255; px[i + 2] = rnd() & 255;
  }
  return { px, w, h, plan: { img: [[kx, ky, kw, kh]] }, probes };
}

const out = { version: M2_VERSION, source: 'ratings/pdf-dark/refine2/golden.mjs', constants: M2, colours: {}, rims: {}, mapScale: { 1280: mapScale(1280), 640: mapScale(640), 384: mapScale(384) } };
for (const pal of Object.keys(PALETTES)) {
  const cc = classColours(pal);
  out.colours[pal] = Object.fromEntries(COLOURS.map((c) => {
    const [r, g, b] = unhex(c);
    return [c, { stroke: hex(cc.stroke(r, g, b)), band: hex(cc.band(r, g, b)), ground: hex(cc.ground(r, g, b)), polarity: cc.polarity(r, g, b), figure: hex(cc.figure(r, g, b, 255)), figureOnBright: hex(cc.figure(r, g, b, 0)) }];
  }));
  const rims = buildRims(pal);
  out.rims[pal] = {};
  for (const name of ['stroke', 'ground', 'figure']) {
    out.rims[pal][name] = Object.fromEntries([0, 128, 255, 383, 510, 638, 765, 893, 1020, 1148, 1275, 1403, 1530].map((i) => [i, [rims[name][i * 3], rims[name][i * 3 + 1], rims[name][i * 3 + 2]].map((v) => +v.toFixed(2))]));
  }
}
// the run slide
{
  const W = 256, H = 144, plan = { img: [[40, 20, 80, 50]], cut: [[60, 30, 20, 10]], box: [[150, 60, 70, 40]] };
  const syn = runSlide(W, H, 12345);
  out.synthetic = { w: W, h: H, seed: 12345, plan, sha256: {} };
  for (const pal of Object.keys(PALETTES)) {
    const d = createDarkener(pal);
    const a = new Uint8ClampedArray(syn.length), b = new Uint8ClampedArray(syn.length);
    d(syn, a, W, H, plan);
    d(syn, b, W, H, 'keep');
    out.synthetic.sha256[pal] = sha(a);
    out.synthetic.sha256[pal + 'Keep'] = sha(b);
  }
}
// the structured slide
out.structured = {};
for (const w of [1280, 640]) {
  const s = structured(w);
  const entry = { w: s.w, h: s.h, plan: s.plan, source: sha(s.px), sha256: {}, classes: {}, probes: {} };
  for (const pal of Object.keys(PALETTES)) {
    const d = createDarkener(pal);
    const a = new Uint8ClampedArray(s.px.length);
    d(s.px, a, s.w, s.h, s.plan);
    entry.sha256[pal] = sha(a);
    const inplace = new Uint8ClampedArray(s.px);
    d(inplace, inplace, s.w, s.h, s.plan);
    if (sha(inplace) !== entry.sha256[pal]) throw new Error('src === dst differs');
    entry.probes[pal] = Object.fromEntries(s.probes.map(([name, x, y]) => [name, hex((a[(y * s.w + x) * 4] << 16) | (a[(y * s.w + x) * 4 + 1] << 8) | a[(y * s.w + x) * 4 + 2])]));
  }
  // classes (the map does not depend on the palette); the keep mask of this plan is the rectangle
  const keep = new Uint8Array(s.w * s.h);
  const [kx, ky, kw, kh] = s.plan.img[0];
  for (let y = ky; y < ky + kh; y++) keep.fill(1, y * s.w + kx, y * s.w + kx + kw);
  const map = regionMap(s.px, s.w, s.h, keep);
  const c = [0, 0, 0, 0];
  for (let p = 0; p < s.w * s.h; p++) c[map.cls[p]]++;
  entry.classes = { S: c[0], G: c[1], L: c[2], M: c[3] };
  entry.probeClass = Object.fromEntries(s.probes.map(([name, x, y]) => [name, 'SGLM'[map.cls[y * s.w + x]] + (map.cls[y * s.w + x] === 3 ? ' ' + map.pol[y * s.w + x] : '')]));
  out.structured[w] = entry;
}
const fx = JSON.parse(fs.readFileSync(FIX, 'utf8'));
const { synthetic, ...m2 } = out;
for (const k of ['dark', 'darkKeep', 'night', 'nightKeep']) fx.synthetic.sha256[k] = synthetic.sha256[k];
fx.m2 = { version: m2.version, source: m2.source, constants: m2.constants, mapScale: m2.mapScale, colours: m2.colours, rims: m2.rims, structured: m2.structured };
fs.writeFileSync(FIX, JSON.stringify(fx, null, 1) + '\n');
console.log('fixture written');
console.log(JSON.stringify(out.structured[1280].probeClass));
console.log(JSON.stringify(out.structured[640].probeClass));
console.log(JSON.stringify(out.structured[1280].classes), JSON.stringify(out.structured[640].classes));
console.log(JSON.stringify(out.structured[1280].probes.dark));
