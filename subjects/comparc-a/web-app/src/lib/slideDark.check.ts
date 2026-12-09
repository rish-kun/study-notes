// Node test for the dark slide transform (lib/slideDark.ts). Run with plain
// node, from web-app:
//
//   node src/lib/slideDark.check.ts
//
// The thirteen acceptance items of WP1 in ratings/pdf-dark/final/SPEC.md
// (section 6), for M (makeFold and getDarkenerM, the pass of one rim), and the
// same for M2, the shipped pass (getDarkener; ratings/pdf-dark/refine/
// PROPOSAL.md, with the ground fold of ratings/pdf-dark/impl/FILLTEXT-FIX.md):
// its colours per class, its rim tables, the hashes of the run slide and of a
// slide of rectangles at both cell sizes, its class counts and probes, its
// contrast tables, the weight of text edges on a fill, a fill's outline, its
// steps and its kept buffers. The golden values come from the reference
// scripts and are kept in scripts/fixtures/slide-dark/golden.json (M2's under
// "m2", from ratings/pdf-dark/refine2/golden.mjs); the contrast figures are
// those of SPEC 1.5, ratings/pdf-dark/final/contrast.txt, and for M2 the
// values FILLTEXT-FIX.md lists (refine/contrast.txt before it).
// Section 14 holds the two palettes of ratings/themes/SPEC.md 4.3 (Dusk and
// Contrast): their paper and ink, the stroke and fill colours of
// ratings/themes/calc/palettes.txt and the picker's slide swatches in
// styles.css. Synthetic pixels only, so it runs in the template too. Exits 1
// if any case fails.

import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  FOLD, M2, M2_VERSION, PALETTES, buildRim, buildRims, classColours, contrastRatio, createDarkener, createDarkenerM, encodeBmp,
  getDarkener, getDarkenerM, hueDeg, hueDegF, isDarkPage, keepMask, makeFold, mapScale, paramsFor, parsePlan, prepareRim,
  regionMap, relLuminance, resolvePlan, rimSource, rimTablesOf, scalePlan, warpHue,
} from './slideDark.ts';
import type { Palette, Rect, SlidePlan, SlideRects } from './slideDark.ts';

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
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;
const golden = JSON.parse(fs.readFileSync(new URL('../../scripts/fixtures/slide-dark/golden.json', import.meta.url), 'utf8'));
const unhex = (s: string): [number, number, number] => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const hex = (v: number) => '#' + v.toString(16).padStart(6, '0');
const rgbOf = (v: number): [number, number, number] => [v >> 16, (v >> 8) & 255, v & 255];
const lumOf = (v: number) => relLuminance(...rgbOf(v));
const PALS: Palette[] = ['dark', 'night'];
const fold = { dark: makeFold('dark'), night: makeFold('night') };
const sha = (a: Uint8Array | Uint8ClampedArray) => crypto.createHash('sha256').update(a).digest('hex');

// a fixed LCG, so every run tests the same pixels
function lcg(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8;
}

/* ---------------------------------------------------- 1. golden colours */

for (const pal of PALS) {
  let bad = 0;
  for (const [src, want] of Object.entries(golden.colours[pal] as Record<string, string>)) {
    const got = hex(fold[pal](...unhex(src)));
    if (got !== want) {
      bad++;
      ok(`1 colour ${pal} ${src}`, false, `got ${got}, want ${want}`);
    }
  }
  ok(`1 colours ${pal}: ${Object.keys(golden.colours[pal]).length} pairs`, bad === 0);
}

/* ------------------------------------------------- 2. rim and the warp */

{
  const rim = buildRim(FOLD);
  ok('2 rim length 1532 * 3', rim.length === 1532 * 3);
  for (const [i, want] of Object.entries(golden.rim as Record<string, number[]>)) {
    const o = +i * 3;
    const got = [rim[o], rim[o + 1], rim[o + 2]];
    ok(`2 rim anchor ${i}`, got.every((v, k) => near(v, want[k], 0.01)), `got ${got.map((v) => v.toFixed(3))}, want ${want}`);
  }
  for (const [c, [h, hw]] of Object.entries(golden.warp as Record<string, [number, number]>)) {
    const got = hueDeg(...unhex(c));
    ok(`2 warp ${c}`, near(got, h, 0.01) && near(warpHue(got, FOLD.warp), hw, 0.01), `got ${got.toFixed(3)} to ${warpHue(got, FOLD.warp).toFixed(3)}, want ${h} to ${hw}`);
  }
  ok('2 paramsFor night overrides', paramsFor('night').yDark === 0.33 && paramsFor('night').yLight === 0.1 && paramsFor('night').yPow === FOLD.yPow);
  ok('2 paramsFor dark is FOLD', JSON.stringify(paramsFor('dark')) === JSON.stringify(FOLD));
}

/* ------------------------------------------- 1b. M2: colours per class */

for (const pal of PALS) {
  const cc = classColours(pal);
  let bad = 0;
  for (const [src, want] of Object.entries(golden.m2.colours[pal] as Record<string, Record<string, string | number>>)) {
    const [r, g, b] = unhex(src);
    const got = { stroke: hex(cc.stroke(r, g, b)), band: hex(cc.band(r, g, b)), ground: hex(cc.ground(r, g, b)), polarity: cc.polarity(r, g, b), figure: hex(cc.figure(r, g, b, 255)), figureOnBright: hex(cc.figure(r, g, b, 0)) };
    if (JSON.stringify(got) !== JSON.stringify(want)) {
      bad++;
      ok(`1b M2 colour ${pal} ${src}`, false, `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
    }
  }
  ok(`1b M2 colours ${pal}: ${Object.keys(golden.m2.colours[pal]).length} colours, six values each`, bad === 0);
  // the band class is M's fold, colour for colour
  let same = true;
  for (const src of Object.keys(golden.colours[pal])) if (cc.band(...unhex(src)) !== fold[pal](...unhex(src))) same = false;
  ok(`1b M2 band is makeFold ${pal}`, same);
}

/* ------------------------------------- 2b. M2: rim tables, prepareRim */

for (const pal of PALS) {
  const rims = buildRims(pal);
  let bad = 0;
  for (const name of ['stroke', 'ground', 'figure'] as const) {
    ok(`2b ${pal} ${name} rim length`, rims[name].length === 1532 * 3);
    for (const [i, want] of Object.entries(golden.m2.rims[pal][name] as Record<string, number[]>)) {
      const got = [0, 1, 2].map((k) => +rims[name][+i * 3 + k].toFixed(2));
      if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; ok(`2b ${pal} ${name} anchor ${i}`, false, `got ${got}, want ${want}`); }
    }
  }
  ok(`2b ${pal}: 39 rim anchors`, bad === 0);
}
{
  // prepareRim in slices gives the tables buildRim and buildRims give. Fresh
  // copies of the module, so nothing is cached yet.
  const want = { dark: [buildRim(paramsFor('dark')), ...Object.values(buildRims('dark'))], night: [buildRim(paramsFor('night')), ...Object.values(buildRims('night'))] };
  const same = (a: Float64Array | undefined, b: Float64Array) => !!a && a.length === b.length && a.every((v, i) => v === b[i]);
  for (const [k, slice] of [[1, 1], [2, 7], [3, 256]]) {
    const SD = await import(`./slideDark.ts?prepare=${k}`);
    for (const pal of PALS) {
      let calls = 0;
      while (!SD.prepareRim(pal, slice)) calls++;
      const tabs = SD.rimTablesOf(pal);
      ok(`2b prepareRim ${pal} in slices of ${slice}: ${calls + 1} calls`, calls + 1 === Math.ceil((4 * 1531) / slice), `${calls + 1} calls`);
      ok(`2b prepareRim ${pal} in slices of ${slice}: four tables as buildRim and buildRims`, tabs.length === 4 && want[pal as Palette].every((t, i) => same(tabs[i], t)));
      ok(`2b prepareRim ${pal}: done stays done`, SD.prepareRim(pal, 1) === true);
    }
  }
  // M's table alone, for the noisy path; the others follow
  const SD = await import('./slideDark.ts?prepare=m');
  let calls = 0;
  while (!SD.prepareRim('dark', 200, 1)) calls++;
  const tabs = SD.rimTablesOf('dark');
  ok('2b prepareRim of M alone: one table, eight calls of 200', calls + 1 === 8 && same(tabs[0], want.dark[0]) && !tabs[1], `${calls + 1} calls`);
  // a table built by a first use in the middle of a slice is not built twice
  SD.prepareRim('dark', 700);
  SD.getDarkener('dark');
  ok('2b prepareRim after getDarkener: done', SD.prepareRim('dark', 1) === true && SD.rimTablesOf('dark').every((t: Float64Array, i: number) => same(t, want.dark[i])));
}

/* ----------------------------------------------- 3. the synthetic slide */

// the generator of ratings/pdf-dark/final/scripts/golden.mjs
function synthetic(): Uint8ClampedArray {
  const { w: W, h: H, seed } = golden.synthetic;
  const syn = new Uint8ClampedArray(W * H * 4);
  const rnd = lcg(seed);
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
  return syn;
}
{
  const { w: W, h: H, plan } = golden.synthetic;
  const syn = synthetic();
  // M2 (getDarkener) and M (getDarkenerM, the hashes before M2)
  for (const [name, get, create, hashes] of [
    ['M2', getDarkener, createDarkener, golden.synthetic.sha256],
    ['M', getDarkenerM, createDarkenerM, golden.synthetic.sha256M],
  ] as const) {
    for (const pal of PALS) {
      const dst = new Uint8ClampedArray(syn.length);
      get(pal)(syn, dst, W, H, plan);
      ok(`3 ${name} synthetic ${pal}`, sha(dst) === hashes[pal], sha(dst));
      const d2 = new Uint8ClampedArray(syn.length);
      get(pal)(syn, d2, W, H, 'keep');
      ok(`3 ${name} synthetic ${pal} keep`, sha(d2) === hashes[pal + 'Keep'], sha(d2));
      // a cold memo gives the same bytes
      const d3 = new Uint8ClampedArray(syn.length);
      create(pal)(syn, d3, W, H, plan);
      ok(`3 ${name} synthetic ${pal}, fresh memo`, sha(d3) === hashes[pal]);
    }
  }
}

/* ------------------------------------------- 3b. M2: the structured slide */

// The slide of rectangles of ratings/pdf-dark/refine/golden.mjs, w wide (16:9),
// every length scaled by w / 1280: six fills with black "text" bars, dark red
// bars and a half covered edge ring; hairlines, a line near the band limit, a
// band with a black wire; a noisy picture that the plan keeps.
function structured(w: number) {
  const h = (w * 9) / 16, f = w / 1280, R = (v: number) => Math.round(v * f);
  const px = new Uint8ClampedArray(w * h * 4).fill(255);
  const box = (x: number, y: number, bw: number, bh: number, c: number[]) => {
    for (let yy = Math.max(0, y); yy < Math.min(h, y + bh); yy++) for (let xx = Math.max(0, x); xx < Math.min(w, x + bw); xx++) {
      const i = (yy * w + xx) * 4;
      px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
    }
  };
  const FILLS_S = [[255, 255, 0], [0, 176, 240], [146, 208, 80], [237, 125, 49], [0, 112, 192], [255, 242, 204]];
  const probes: [string, number, number][] = [];
  FILLS_S.forEach((c, k) => {
    const x = R(40 + (k % 3) * 410), y = R(40 + Math.floor(k / 3) * 150), bw = R(370), bh = R(110);
    box(x - 1, y - 1, bw + 2, bh + 2, c.map((v) => (v + 255) >> 1)); // the half covered edge
    box(x, y, bw, bh, c);
    for (let j = 0; j < 12; j++) box(x + R(20 + j * 9), y + R(20), R(3), R(20), [0, 0, 0]);
    for (let j = 0; j < 8; j++) box(x + R(20 + j * 9), y + R(60), R(3), R(20), [192, 0, 0]);
    probes.push(['fill ' + k, x + R(300), y + R(80)], ['figure ' + k, x + R(20) + (R(3) >> 1), y + R(70)], ['edge ' + k, x - 1, y + R(50)]);
  });
  const INKS_S = [[192, 0, 0], [0, 112, 192], [0, 176, 80], [255, 192, 0], [0, 255, 255], [112, 48, 160]];
  INKS_S.forEach((c, k) => {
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
  const plan: SlideRects = { img: [[kx, ky, kw, kh]] };
  return { px, w, h, plan, probes };
}
{
  const G = golden.m2;
  ok('3b M2 version', M2_VERSION === G.version);
  ok('3b M2 constants', JSON.stringify(M2) === JSON.stringify(G.constants));
  for (const w of [1280, 640, 384]) ok(`3b mapScale ${w}`, JSON.stringify(mapScale(w)) === JSON.stringify(G.mapScale[w]), JSON.stringify(mapScale(w)));
  for (const w of [1280, 640]) {
    const s = structured(w);
    const want = G.structured[w];
    ok(`3b structured ${w}: source`, sha(s.px) === want.source && s.h === want.h && JSON.stringify(s.plan) === JSON.stringify(want.plan));
    for (const pal of PALS) {
      const a = new Uint8ClampedArray(s.px.length);
      getDarkener(pal)(s.px, a, s.w, s.h, s.plan);
      ok(`3b structured ${w} ${pal}: hash`, sha(a) === want.sha256[pal], sha(a));
      const fresh = new Uint8ClampedArray(s.px.length);
      createDarkener(pal)(s.px, fresh, s.w, s.h, s.plan);
      ok(`3b structured ${w} ${pal}: fresh memo`, sha(fresh) === want.sha256[pal]);
      const inplace = s.px.slice();
      getDarkener(pal)(inplace, inplace, s.w, s.h, s.plan);
      ok(`3b structured ${w} ${pal}: src === dst`, sha(inplace) === want.sha256[pal]);
      let bad = 0;
      for (const [name, x, y] of s.probes) {
        const i = (y * s.w + x) * 4;
        const got = hex((a[i] << 16) | (a[i + 1] << 8) | a[i + 2]);
        if (got !== want.probes[pal][name]) { bad++; ok(`3b structured ${w} ${pal}: probe ${name}`, false, `got ${got}, want ${want.probes[pal][name]}`); }
      }
      ok(`3b structured ${w} ${pal}: ${s.probes.length} probes`, bad === 0);
    }
    // the classes (the map does not depend on the palette), with the rectangle as the mask, as golden.mjs
    const keep = new Uint8Array(s.w * s.h);
    const [kx, ky, kw, kh] = s.plan.img![0];
    for (let y = ky; y < ky + kh; y++) keep.fill(1, y * s.w + kx, y * s.w + kx + kw);
    const map = regionMap(s.px, s.w, s.h, keep);
    ok(`3b structured ${w}: a map`, map !== null);
    if (map) {
      const c = [0, 0, 0, 0];
      for (let p = 0; p < s.w * s.h; p++) c[map.cls[p]]++;
      const got = { S: c[0], G: c[1], L: c[2], M: c[3] };
      ok(`3b structured ${w}: class counts`, JSON.stringify(got) === JSON.stringify(want.classes), JSON.stringify(got));
      const pc = Object.fromEntries(s.probes.map(([name, x, y]) => {
        const p = y * s.w + x;
        return [name, 'SGLM'[map.cls[p]] + (map.cls[p] === 3 ? ' ' + map.pol[p] : '')];
      }));
      ok(`3b structured ${w}: probe classes`, JSON.stringify(pc) === JSON.stringify(want.probeClass), JSON.stringify(pc));
    }
  }
  // a slide with no ink 7 px across has no map: every pixel is S
  const thin = new Uint8ClampedArray(64 * 36 * 4).fill(255);
  for (let x = 4; x < 60; x++) { const i = (10 * 64 + x) * 4; thin[i] = 192; thin[i + 1] = 0; thin[i + 2] = 0; }
  ok('3b a slide of hairlines has no map', regionMap(thin, 64, 36, null) === null);
}

/* ------------------------------------------------------------- 4. greys */

for (const pal of PALS) {
  const f = fold[pal];
  ok(`4 ${pal}: white gives B`, hex(f(255, 255, 255)) === PALETTES[pal].bg);
  ok(`4 ${pal}: black gives F`, hex(f(0, 0, 0)) === PALETTES[pal].fg);
  let paper = true;
  for (let v = 250; v <= 255; v++) if (hex(f(v, v, v)) !== PALETTES[pal].bg) paper = false;
  ok(`4 ${pal}: greys 250 to 255 give B`, paper);
  let mono = true, where = '';
  for (let v = 1; v <= 255; v++) {
    if (lumOf(f(v, v, v)) > lumOf(f(v - 1, v - 1, v - 1))) { mono = false; where = `at ${v}`; }
  }
  ok(`4 ${pal}: grey ramp never rises`, mono, where);
}

/* --------------------------------------------------------------- 5. hue */

for (const pal of PALS) {
  const p = paramsFor(pal);
  const rim = buildRim(p);
  let worst = 0, at = 0;
  for (let i = 0; i <= 1530; i++) {
    const q = rimSource(i);
    const want = warpHue(hueDeg(q[0], q[1], q[2]), p.warp);
    const got = hueDegF(rim[i * 3], rim[i * 3 + 1], rim[i * 3 + 2]);
    let d = Math.abs(got - want) % 360;
    if (d > 180) d = 360 - d;
    if (d > worst) { worst = d; at = i; }
  }
  ok(`5 ${pal}: every rim hue within 1.5 degrees of the warped source hue`, worst <= 1.5, `worst ${worst.toFixed(3)} at ${at}`);
  console.log(`  5 ${pal}: worst rim hue error ${worst.toFixed(3)} degrees (entry ${at})`);
}

/* ---------------------------------------------------------- 6. contrast */

// Ink on the dark paper (SPEC 1.5 first table; Night from contrast.txt), within 0.05
const INKS: Record<Palette, [string, number][]> = {
  dark: [['#000000', 13.28], ['#808080', 5.24], ['#c00000', 6.04], ['#ff0000', 5.54], ['#0070c0', 5.48], ['#002060', 9.22], ['#7030a0', 6.16],
    ['#00b050', 3.91], ['#006400', 6.27], ['#ed7d31', 3.74], ['#ffc000', 3.25], ['#ffff00', 2.82], ['#00ff00', 2.98], ['#00ffff', 2.87]],
  night: [['#000000', 12.58], ['#808080', 4.81], ['#c00000', 5.5], ['#ff0000', 5.21], ['#0070c0', 5.13], ['#002060', 8.63], ['#7030a0', 5.67],
    ['#00b050', 3.61], ['#006400', 5.85], ['#ed7d31', 3.5], ['#ffc000', 3.01], ['#ffff00', 2.63], ['#00ff00', 2.76], ['#00ffff', 2.68]],
};
// Text on a fill (contrast.txt, column M), within 0.1. Text colours in this order:
const TEXTS = ['#000000', '#c00000', '#ff0000', '#0070c0', '#002060', '#ffffff'];
const FILLS: Record<Palette, [string, number[]][]> = {
  dark: [
    ['#ffff00', [4.7, 2.1, 2.0, 1.9, 3.3, 2.8]], ['#ffc000', [4.1, 1.9, 1.7, 1.7, 2.8, 3.3]], ['#ff9900', [3.4, 1.6, 1.4, 1.4, 2.4, 3.9]],
    ['#ed7d31', [3.6, 1.6, 1.5, 1.5, 2.5, 3.7]], ['#fff2cc', [10.3, 4.7, 4.3, 4.2, 7.1, 1.3]], ['#ffe4c4', [9.3, 4.2, 3.9, 3.8, 6.5, 1.4]],
    ['#92d050', [5.1, 2.3, 2.1, 2.1, 3.6, 2.6]], ['#00b050', [3.4, 1.5, 1.4, 1.4, 2.4, 3.9]], ['#00ffff', [4.6, 2.1, 1.9, 1.9, 3.2, 2.9]],
    ['#00b0f0', [3.3, 1.5, 1.4, 1.4, 2.3, 4.0]], ['#ddebf7', [10.1, 4.6, 4.2, 4.2, 7.0, 1.3]], ['#0070c0', [2.4, 1.1, 1.0, 1.0, 1.7, 5.5]],
  ],
  night: [
    ['#ffff00', [4.8, 2.1, 2.0, 1.9, 3.3, 2.6]], ['#ffc000', [4.2, 1.8, 1.7, 1.7, 2.9, 3.0]], ['#ff9900', [3.5, 1.5, 1.4, 1.4, 2.4, 3.6]],
    ['#ed7d31', [3.6, 1.6, 1.5, 1.5, 2.5, 3.5]], ['#fff2cc', [10.1, 4.4, 4.2, 4.1, 7.0, 1.2]], ['#ffe4c4', [9.3, 4.1, 3.8, 3.8, 6.4, 1.4]],
    ['#92d050', [5.2, 2.3, 2.2, 2.1, 3.6, 2.4]], ['#00b050', [3.5, 1.5, 1.4, 1.4, 2.4, 3.6]], ['#00ffff', [4.7, 2.1, 1.9, 1.9, 3.2, 2.7]],
    ['#00b0f0', [3.3, 1.5, 1.4, 1.4, 2.3, 3.8]], ['#ddebf7', [10.1, 4.4, 4.2, 4.1, 7.0, 1.2]], ['#0070c0', [2.5, 1.1, 1.0, 1.0, 1.7, 5.1]],
  ],
};
// SPEC 1.5, second table, the two rows that are not in contrast.txt (Dark)
const EXTRA: [string, string, number][] = [['#000000', '#bfbfbf', 5.1], ['#ffffff', '#005a9c', 6.1]];
for (const pal of PALS) {
  const f = fold[pal];
  const paper = lumOf(f(255, 255, 255));
  for (const [ink, want] of INKS[pal]) {
    const got = contrastRatio(lumOf(f(...unhex(ink))), paper);
    ok(`6 ${pal}: ink ${ink} on paper`, near(got, want, 0.05), `got ${got.toFixed(3)}, want ${want}`);
  }
  const pairs: [string, string, number][] = FILLS[pal].flatMap(([fill, row]) => row.map((v, i): [string, string, number] => [TEXTS[i], fill, v]));
  if (pal === 'dark') pairs.push(...EXTRA);
  for (const [text, fill, want] of pairs) {
    const got = contrastRatio(lumOf(f(...unhex(text))), lumOf(f(...unhex(fill))));
    ok(`6 ${pal}: ${text} on ${fill}`, near(got, want, 0.1), `got ${got.toFixed(3)}, want ${want}`);
  }
}
ok('6 contrastRatio white on black is 21', near(contrastRatio(relLuminance(255, 255, 255), relLuminance(0, 0, 0)), 21, 1e-9));

/* ------------------------------------------------------------- 7. edges */

for (const pal of PALS) {
  const f = fold[pal];
  for (const [name, c] of [['black', '#000000'], ['dark red', '#c00000'], ['blue', '#0070c0'], ['navy', '#002060'], ['green', '#00b050']]) {
    const s = unhex(c);
    let prev = Infinity, mono = true, where = '';
    for (let k = 0; k <= 32; k++) {
      const q = s.map((v) => Math.round(v + ((255 - v) * k) / 32)) as [number, number, number];
      const y = lumOf(f(...q));
      if (y > prev + 1e-12) { mono = false; where = `step ${k} (${q})`; }
      prev = y;
    }
    ok(`7 ${pal}: ramp ${name} to white is monotone`, mono, where);
  }
}

/* ------------------------------------------------- 8. noise next to white */

{
  const f = fold.dark;
  const want = [32, 31, 30, 29];
  [246, 247, 248, 249].forEach((v, i) => {
    const r = f(v, v, v) >> 16;
    ok(`8 grey ${v} gives red ${want[i]}`, r === want[i], `got ${r}`);
  });
  const rnd = lcg(777);
  let worst = 0;
  for (let n = 0; n < 100000; n++) {
    const c = [240 + (rnd() & 15), 240 + (rnd() & 15), 240 + (rnd() & 15)] as [number, number, number];
    const ch = rnd() % 3;
    const d = c.slice() as [number, number, number];
    d[ch] = c[ch] + 4 <= 255 ? c[ch] + 4 : c[ch] - 4;
    const a = rgbOf(f(...c)), b = rgbOf(f(...d));
    for (let k = 0; k < 3; k++) worst = Math.max(worst, Math.abs(a[k] - b[k]));
  }
  ok('8 a 4 level step near white moves no channel by more than 8', worst <= 8, `worst ${worst}`);
  console.log(`  8 worst channel move near white: ${worst}`);
}

/* ------------------------- 4b to 8b. M2: greys, hue, contrast, edges, noise */

const cls2 = { dark: classColours('dark'), night: classColours('night') };
for (const pal of PALS) {
  // 4b. neutral colours go through M's grey path (the map gives only chromatic
  //     pixels the G and L classes, so a grey is a stroke or a band)
  const cc = cls2[pal], f = fold[pal];
  let grey = true, where = '';
  for (let v = 0; v <= 255; v++) {
    const m = f(v, v, v);
    if (cc.stroke(v, v, v) !== m || cc.band(v, v, v) !== m) { grey = false; where = `at ${v}`; }
  }
  ok(`4b ${pal}: greys are M's grey in the stroke and band classes`, grey, where);
  ok(`4b ${pal}: white gives B, black gives F in every class`, hex(cc.stroke(255, 255, 255)) === PALETTES[pal].bg && hex(cc.ground(0, 0, 0)) === PALETTES[pal].fg && hex(cc.figure(0, 0, 0, 255)) === PALETTES[pal].fg);
  // 5b. every rim of M2 keeps the warped source hue (the ground rim has a warp of its own)
  const p = paramsFor(pal);
  const rims = buildRims(pal);
  for (const name of ['stroke', 'ground', 'figure'] as const) {
    const rim = rims[name];
    const warp = name === 'ground' ? M2.gWarp : p.warp;
    let worst = 0, at = 0;
    for (let i = 0; i <= 1530; i++) {
      const q = rimSource(i);
      const want = warpHue(hueDeg(q[0], q[1], q[2]), warp);
      const got = hueDegF(rim[i * 3], rim[i * 3 + 1], rim[i * 3 + 2]);
      let d = Math.abs(got - want) % 360;
      if (d > 180) d = 360 - d;
      if (d > worst) { worst = d; at = i; }
    }
    ok(`5b ${pal} ${name}: every rim hue within 1.5 degrees of the warped source hue`, worst <= 1.5, `worst ${worst.toFixed(3)} at ${at}`);
  }
}

// 6b. M2's contrast tables (refine/contrast.txt; the fills as FILLTEXT-FIX.md). Ink as a stroke
// on the dark paper: [ink, its stroke colour, ratio], within 0.05.
const INKS2: Record<Palette, [string, string, number][]> = {
  dark: [['#000000', '#e9e6e0', 13.28], ['#808080', '#91918f', 5.24], ['#c00000', '#fc8e7f', 7.34], ['#ff0000', '#ff8271', 6.84], ['#0070c0', '#72b7fb', 7.78], ['#002060', '#acc3f0', 9.31], ['#0000ff', '#7fa9ff', 7.11], ['#7030a0', '#ac92d4', 6.16], ['#00b050', '#29df7a', 9.4], ['#006400', '#70e26b', 10.07], ['#ed7d31', '#da7e5d', 5.61], ['#ffc000', '#ffa73a', 8.54], ['#ffff00', '#febe00', 9.91], ['#00ff00', '#00df00', 9.1], ['#00ffff', '#00d9d9', 9.39], ['#ff00ff', '#ff73fc', 7.18]],
  night: [['#000000', '#d8d5ce', 12.58], ['#808080', '#84827f', 4.81], ['#c00000', '#fa7f6f', 7.31], ['#ff0000', '#ff7361', 6.91], ['#0070c0', '#5cacf9', 7.66], ['#002060', '#9db6e7', 9.02], ['#0000ff', '#6a99ff', 6.68], ['#7030a0', '#a386cd', 6.01], ['#00b050', '#26d171', 9.16], ['#006400', '#68d363', 9.73], ['#ed7d31', '#d86f48', 5.52], ['#ffc000', '#f89a00', 8.44], ['#ffff00', '#eeb200', 9.66], ['#00ff00', '#00d100', 8.88], ['#00ffff', '#00cbcb', 9.13], ['#ff00ff', '#ff5dfd', 7.23]],
};
// A fill of 21 px or more: [fill, its ground colour, ratio against the paper (within
// 0.05), then text on it within 0.1: black, dark red, red, blue, navy, green, white].
// Black and white text and a grey fill are neutral ink (M's grey); coloured text is a
// figure at the fill's polarity.
const TEXTS2 = ['#000000', '#c00000', '#ff0000', '#0070c0', '#002060', '#00b050', '#ffffff'];
const FILLS2: Record<Palette, [string, string, number, number[]][]> = {
  dark: [['#ffff00', '#735400', 2.36, [5.6, 3.6, 3.3, 3.7, 4.3, 4.2, 2.4]], ['#ffc000', '#814d00', 2.36, [5.6, 3.6, 3.4, 3.7, 4.3, 4.2, 2.4]], ['#ff9900', '#8c4600', 2.36, [5.6, 3.6, 3.4, 3.7, 4.3, 4.2, 2.4]], ['#ed7d31', '#943403', 2.17, [6.1, 3.9, 3.6, 4.0, 4.7, 4.6, 2.2]], ['#ff0000', '#b60000', 2.35, [5.6, 3.6, 3.4, 3.7, 4.3, 4.3, 2.4]], ['#fff2cc', '#3a2d19', 1.24, [10.7, 6.8, 6.4, 7.1, 8.2, 8.1, 1.2]], ['#ffe4c4', '#442b17', 1.26, [10.5, 6.6, 6.3, 6.9, 8.0, 7.9, 1.3]], ['#92d050', '#1c5808', 1.93, [6.9, 4.4, 4.1, 4.5, 5.2, 5.2, 1.9]], ['#00b050', '#00682b', 2.37, [5.6, 3.5, 3.3, 3.7, 4.3, 4.2, 2.4]], ['#00ff00', '#00680e', 2.35, [5.6, 3.6, 3.4, 3.7, 4.3, 4.3, 2.4]], ['#00ffff', '#006464', 2.37, [5.6, 3.5, 3.3, 3.7, 4.3, 4.2, 2.4]], ['#00b0f0', '#006085', 2.37, [5.6, 3.5, 3.3, 3.7, 4.3, 4.2, 2.4]], ['#0070c0', '#015ca0', 2.39, [5.5, 3.5, 3.3, 3.6, 4.2, 4.1, 2.4]], ['#ddebf7', '#182837', 1.1, [12.1, 7.6, 7.2, 7.9, 9.2, 9.1, 1.1]], ['#bfbfbf', '#5e5f5f', 2.58, [5.1, 3.3, 3.1, 3.4, 3.9, 3.9, 2.6]], ['#7030a0', '#a582d2', 5.3, [2.5, 1.8, 2.1, 1.6, 1.2, 1.4, 5.3]]],
  night: [['#ffff00', '#664a00', 2.23, [5.6, 3.7, 3.5, 3.8, 4.4, 4.4, 2.2]], ['#ffc000', '#734400', 2.24, [5.6, 3.7, 3.5, 3.8, 4.3, 4.4, 2.2]], ['#ff9900', '#7d3e00', 2.25, [5.6, 3.7, 3.5, 3.8, 4.3, 4.4, 2.2]], ['#ed7d31', '#842d02', 2.07, [6.1, 4.0, 3.8, 4.1, 4.7, 4.7, 2.1]], ['#ff0000', '#a30000', 2.24, [5.6, 3.7, 3.5, 3.8, 4.3, 4.4, 2.2]], ['#fff2cc', '#2f2210', 1.19, [10.6, 6.9, 6.6, 7.1, 8.2, 8.2, 1.2]], ['#ffe4c4', '#38210f', 1.22, [10.3, 6.7, 6.4, 7.0, 8.0, 8.0, 1.2]], ['#92d050', '#174c05', 1.82, [6.9, 4.5, 4.3, 4.7, 5.3, 5.4, 1.8]], ['#00b050', '#005c25', 2.24, [5.6, 3.7, 3.5, 3.8, 4.3, 4.4, 2.2]], ['#00ff00', '#005d0b', 2.26, [5.6, 3.6, 3.5, 3.8, 4.3, 4.3, 2.3]], ['#00ffff', '#005959', 2.26, [5.6, 3.6, 3.5, 3.8, 4.3, 4.3, 2.3]], ['#00b0f0', '#005576', 2.25, [5.6, 3.7, 3.5, 3.8, 4.3, 4.4, 2.2]], ['#0070c0', '#01528f', 2.29, [5.5, 3.6, 3.4, 3.7, 4.3, 4.2, 2.3]], ['#ddebf7', '#101d29', 1.08, [11.7, 7.6, 7.3, 7.9, 9.0, 9.1, 1.1]], ['#bfbfbf', '#525251', 2.36, [5.3, 3.5, 3.3, 3.6, 4.1, 4.2, 2.4]], ['#7030a0', '#9c77c9', 5.17, [2.4, 1.8, 2.1, 1.6, 1.1, 1.4, 5.2]]],
};
for (const pal of PALS) {
  const cc = cls2[pal], f = fold[pal];
  const paper = lumOf(f(255, 255, 255));
  for (const [ink, col, want] of INKS2[pal]) {
    const v = cc.stroke(...unhex(ink));
    const got = contrastRatio(lumOf(v), paper);
    ok(`6b ${pal}: stroke ${ink} on paper`, hex(v) === col && near(got, want, 0.05), `got ${hex(v)} ${got.toFixed(3)}, want ${col} ${want}`);
  }
  // every hue at 5.5 or more as a stroke (refine/PROPOSAL.md 0)
  ok(`6b ${pal}: every coloured stroke of the table is 5.5 or more`, INKS2[pal].filter(([ink]) => ink !== '#808080').every(([ink]) => contrastRatio(lumOf(cc.stroke(...unhex(ink))), paper) >= 5.5));
  for (const [fill, col, onPaper, row] of FILLS2[pal]) {
    const fc = unhex(fill);
    const greyFill = Math.max(...fc) - Math.min(...fc) < M2.chromaMin;
    const fv = greyFill ? f(...fc) : cc.ground(...fc);
    const t = cc.polarity(...fc);
    ok(`6b ${pal}: fill ${fill}`, hex(fv) === col && near(contrastRatio(lumOf(fv), paper), onPaper, 0.05), `got ${hex(fv)} ${contrastRatio(lumOf(fv), paper).toFixed(3)}`);
    TEXTS2.forEach((text, k) => {
      const tc = unhex(text);
      const tv = tc[0] === tc[1] && tc[1] === tc[2] ? f(...tc) : cc.figure(...tc, t);
      const got = contrastRatio(lumOf(tv), lumOf(fv));
      ok(`6b ${pal}: ${text} on ${fill}`, near(got, row[k], 0.1), `got ${got.toFixed(3)}, want ${row[k]}`);
    });
    // black text on every saturated deep fill (polarity 1) is 5.5 or more
    if (!greyFill && t === 255) ok(`6b ${pal}: black on ${fill} at least 5.5`, contrastRatio(lumOf(f(0, 0, 0)), lumOf(fv)) >= 5.45);
  }
}

for (const pal of PALS) {
  // 7b. a stroke and a fill fading into the paper never get lighter toward the paper
  const cc = cls2[pal];
  for (const [name, c] of [['dark red', '#c00000'], ['blue', '#0070c0'], ['navy', '#002060'], ['green', '#00b050'], ['orange', '#ed7d31']]) {
    const s0 = unhex(c);
    let prev = Infinity, mono = true, where = '';
    for (let k = 0; k <= 32; k++) {
      const q = s0.map((v) => Math.round(v + ((255 - v) * k) / 32)) as [number, number, number];
      const y = lumOf(cc.stroke(...q));
      if (y > prev + 1e-12) { mono = false; where = `step ${k} (${q})`; }
      prev = y;
    }
    ok(`7b ${pal}: stroke ramp ${name} to white is monotone`, mono, where);
  }
  // 8b. the noise toe holds in the stroke fold (the class of most pixels)
  const rnd = lcg(pal === 'dark' ? 778 : 887);
  let worst = 0;
  for (let n = 0; n < 100000; n++) {
    const c = [240 + (rnd() & 15), 240 + (rnd() & 15), 240 + (rnd() & 15)] as [number, number, number];
    const ch = rnd() % 3;
    const d = c.slice() as [number, number, number];
    d[ch] = c[ch] + 4 <= 255 ? c[ch] + 4 : c[ch] - 4;
    const a = rgbOf(cc.stroke(...c)), b = rgbOf(cc.stroke(...d));
    for (let k = 0; k < 3; k++) worst = Math.max(worst, Math.abs(a[k] - b[k]));
  }
  ok(`8b ${pal}: a 4 level step near white moves no stroke channel by more than 8`, worst <= 8, `worst ${worst}`);
  console.log(`  8b ${pal} worst stroke channel move near white: ${worst}`);
}

/* ------------------------------- 6c. M2: text edges on a fill, its weight */

// A fill 600 x 300 with 1 px lines of black mixed into it at coverage t (anti-aliased
// text edges), through the whole pass. The share of the way from the fill to F at each
// line: about t ^ gInk (0.5) from the toe on, so an edge of half coverage is 0.7 of the
// text colour (M2 before FILLTEXT-FIX gave t ^ 1.5, 0.35), and faint noise (t of 0.02)
// stays within 0.04 of the fill. Monotone in t, and full black is F.
{
  const W = 1280, H = 720, TS = [0.02, 0.05, 0.1, 0.15, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1];
  for (const fill of [[0, 176, 240], [0, 112, 192], [255, 255, 0], [0, 176, 80], [146, 208, 80], [237, 125, 49]]) for (const pal of PALS) {
    const px = new Uint8ClampedArray(W * H * 4).fill(255);
    for (let y = 200; y < 500; y++) for (let x = 300; x < 900; x++) px.set(fill, (y * W + x) * 4);
    TS.forEach((t, j) => { for (let y = 260; y < 440; y++) px.set(fill.map((v) => Math.round(v * (1 - t))), (y * W + 340 + j * 24) * 4); });
    const out = new Uint8ClampedArray(px.length);
    getDarkener(pal)(px, out, W, H, undefined);
    const at = (x: number, y: number) => { const i = (y * W + x) * 4; return [out[i], out[i + 1], out[i + 2]]; };
    const g = at(600, 450), F = unhex(PALETTES[pal].fg);
    const share = TS.map((_, j) => { const o = at(340 + j * 24, 350); return [0, 1, 2].reduce((a, c) => a + (o[c] - g[c]) / (F[c] - g[c] || 1), 0) / 3; });
    const name = `6c ${pal} fill ${hex((fill[0] << 16) | (fill[1] << 8) | fill[2])}`;
    ok(`${name}: half coverage is 0.65 or more of F`, share[6] >= 0.65, share.map((v) => v.toFixed(2)).join(' '));
    ok(`${name}: t 0.02 stays within 0.04 of the fill`, share[0] <= 0.04, share[0].toFixed(3));
    const black = at(340 + 10 * 24, 350);
    ok(`${name}: monotone, black is F`, share.every((v, j) => j === 0 || v >= share[j - 1] - 0.005) && hex((black[0] << 16) | (black[1] << 8) | black[2]) === PALETTES[pal].fg, share.map((v) => v.toFixed(2)).join(' '));
  }
  // a tint toward white never gets lighter as a ground, with the lift (a + gLift a^2 (1 - a))
  for (const pal of PALS) for (const c of ['#92d050', '#ed7d31', '#00b0f0', '#ffff00']) {
    const s0 = unhex(c);
    let prev = -1, mono = true, where = '';
    for (let k = 0; k <= 28; k++) {
      const q = s0.map((v) => Math.round(v + ((255 - v) * k) / 32)) as [number, number, number];
      const y = lumOf(cls2[pal].ground(...q));
      if (k > 0 && y > prev + 1e-12) { mono = false; where = `step ${k} (${q})`; }
      prev = y;
    }
    ok(`6c ${pal}: ground ramp ${c} to white never gets lighter`, mono, where);
  }
}

/* ------------------------------------------------ 3c. M2: a fill's outline */

// A lime fill with a 3 px dark orange outline (as on a real slide), at both parities of the 2 x 2
// cells, with black and dark red text bars in it. The outline's inner pixels are deep
// in the ink and of another hue than the fill, so the map took them for text on the
// fill (L, lifted: a pale line inside the outline); step 10a gives them M. The dark red
// text stays L. With outline 0 (M2 before FILLTEXT-FIX) the test must see L in the ring.
{
  const W = 1280, H = 720;
  const px = new Uint8ClampedArray(W * H * 4).fill(255);
  const box = (x0: number, y0: number, w: number, h: number, c: number[]) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) px.set(c, (y * W + x) * 4); };
  for (const [ox, oy] of [[400, 200], [801, 201]]) {
    box(ox - 3, oy - 3, 306, 206, [176, 92, 4]);
    box(ox, oy, 300, 200, [146, 208, 80]);
    for (let j = 0; j < 10; j++) box(ox + 30 + j * 12, oy + 60, 3, 30, [0, 0, 0]);
    for (let j = 0; j < 6; j++) box(ox + 30 + j * 12, oy + 120, 3, 30, [192, 0, 0]);
  }
  const count = (C: typeof M2) => {
    const m = regionMap(px, W, H, null, C)!;
    let ringL = 0, red = 0, redL = 0;
    for (let p = 0; p < W * H; p++) {
      const i = p * 4;
      if (px[i] === 176 && px[i + 1] === 92 && m.cls[p] === 2) ringL++;
      if (px[i] === 192 && px[i + 1] === 0) { red++; if (m.cls[p] === 2) redL++; }
    }
    return { ringL, red, redL };
  };
  const now = count(M2), before = count({ ...M2, outline: 0 });
  ok('3c the outline of a fill has no figure pixel', now.ringL === 0, JSON.stringify(now));
  ok('3c the dark red text in the fill is still a figure', now.red === 1080 && now.redL === now.red, JSON.stringify(now));
  ok('3c without step 10a the ring has figure pixels (the test bites)', before.ringL > 500, JSON.stringify(before));
  ok('3c M2.outline is 2', M2.outline === 2);
}

/* --------------------------------------------------------- 9. keep mask */

{
  const W = 60, H = 40;
  const px = new Uint8ClampedArray(W * H * 4).fill(255);
  const set = (x: number, y: number, r: number, g: number, b: number) => {
    const i = (y * W + x) * 4;
    px[i] = r; px[i + 1] = g; px[i + 2] = b;
  };
  // a picture at [4, 4, 16, 12]: brown inside, its top ring left white (paper),
  // its left ring brown
  for (let y = 5; y < 16; y++) for (let x = 4; x < 20; x++) set(x, y, 120, 70, 30);
  // a rounded navy panel in [30, 10, 20, 16]: corners of radius 4 left white
  const bx = 30, by = 10, bw = 20, bh = 16, rad = 4;
  for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) {
    const cx = Math.min(Math.max(x, bx + rad), bx + bw - 1 - rad), cy = Math.min(Math.max(y, by + rad), by + bh - 1 - rad);
    if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) set(x, y, 0, 32, 96);
  }
  const plan: SlideRects = { img: [[4, 4, 16, 12]], cut: [[8, 8, 4, 3]], box: [[bx, by, bw, bh]] };
  const m = keepMask(px, W, H, plan, 4);
  const at = (x: number, y: number) => m[y * W + x];
  ok('9 img: inside kept', at(6, 6) === 1 && at(18, 14) === 1);
  ok('9 img: paper on the outer ring not kept', at(10, 4) === 0);
  ok('9 img: non paper on the outer ring kept', at(4, 10) === 1 && at(19, 15) === 1);
  ok('9 img: outside not kept', at(3, 10) === 0 && at(20, 10) === 0 && at(10, 16) === 0);
  ok('9 cut clears', at(8, 8) === 0 && at(11, 10) === 0 && at(12, 10) === 1);
  ok('9 box: the panel kept', at(bx + 10, by + 8) === 1 && at(bx, by + 8) === 1 && at(bx + 10, by) === 1);
  ok('9 box: the four corners not kept', at(bx, by) === 0 && at(bx + bw - 1, by) === 0 && at(bx, by + bh - 1) === 0 && at(bx + bw - 1, by + bh - 1) === 0);
  let outside = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const inImg = x >= 4 && x < 20 && y >= 4 && y < 16, inBox = x >= bx && x < bx + bw && y >= by && y < by + bh;
    if (!inImg && !inBox) outside += at(x, y);
  }
  ok('9 nothing kept outside the rectangles', outside === 0);
  // RGB gives the same mask
  const rgb = new Uint8Array(W * H * 3);
  for (let p = 0; p < W * H; p++) { rgb[p * 3] = px[p * 4]; rgb[p * 3 + 1] = px[p * 4 + 1]; rgb[p * 3 + 2] = px[p * 4 + 2]; }
  ok('9 step 3 equals step 4', Buffer.compare(Buffer.from(keepMask(rgb, W, H, plan, 3)), Buffer.from(m)) === 0);
  // rectangles partly or wholly outside
  const dark = new Uint8ClampedArray(W * H * 4); // all black, never paper
  let m2: Uint8Array | null = null;
  const clipped = !throws(() => {
    m2 = keepMask(dark, W, H, { img: [[-5, -5, 10, 10], [W - 3, H - 3, 50, 50], [W + 5, 0, 4, 4]], cut: [[-10, -10, 12, 12]], box: [[W - 4, -4, 20, 8]] }, 4);
  });
  ok('9 rectangles outside the slide: no error', clipped);
  if (m2) {
    const k = m2 as Uint8Array;
    let n = 0;
    for (const v of k) n += v;
    // img 5x5 (minus the 2x2 cut) + img 3x3 + box 4x4 = 21 + 9 + 16
    ok('9 rectangles outside the slide: clipped', n === 46 && k[0] === 0 && k[2 * W + 2] === 1 && k[(H - 1) * W + W - 1] === 1 && k[3 * W + W - 1] === 1, `kept ${n}`);
  }
  ok('9 empty plan keeps nothing', keepMask(px, W, H, {}, 4).every((v) => v === 0));
  // a kept buffer: cleared and reused when its length is w * h, else a new mask
  const into = new Uint8Array(W * H).fill(7);
  const r1 = keepMask(px, W, H, plan, 4, into);
  ok('9 into: the same buffer, the same mask', r1 === into && Buffer.compare(Buffer.from(r1), Buffer.from(m)) === 0);
  const r2 = keepMask(px, W, H, {}, 4, into);
  ok('9 into: cleared for the next slide', r2 === into && r2.every((v) => v === 0));
  const short = new Uint8Array(W * H - 1);
  const r3 = keepMask(px, W, H, plan, 4, short);
  ok('9 into of another length: a new mask', r3 !== short && Buffer.compare(Buffer.from(r3), Buffer.from(m)) === 0);
  // the box buffer is kept between boxes: a large box, then a small one, gives the same as alone
  keepMask(dark, W, H, { box: [[0, 0, W, H]] }, 4);
  ok('9 box buffer reused: same mask', Buffer.compare(Buffer.from(keepMask(px, W, H, plan, 4)), Buffer.from(m)) === 0);
}

/* ------------------------------------------------- 10. the pass of M */

{
  const { w: W, h: H, plan } = golden.synthetic;
  const syn = synthetic();
  for (const pal of PALS) {
    const dim = PALETTES[pal].dim;
    const dk = getDarkenerM(pal);
    ok(`10 ${pal}: getDarkenerM is one per palette`, getDarkenerM(pal) === dk);
    const keep = new Uint8ClampedArray(syn.length);
    dk(syn, keep, W, H, 'keep');
    let okKeep = true;
    for (let i = 0; i < syn.length; i++) {
      const want = i % 4 === 3 ? 255 : Math.round(syn[i] * dim);
      if (keep[i] !== want) okKeep = false;
    }
    ok(`10 ${pal}: 'keep' is the dim table`, okKeep);
    const out = new Uint8ClampedArray(syn.length);
    dk(syn, out, W, H, plan);
    const m = keepMask(syn, W, H, plan, 4);
    const f = fold[pal];
    let okKept = true, okFold = true, okAlpha = true, kept = 0;
    for (let p = 0; p < W * H; p++) {
      const i = p * 4;
      if (out[i + 3] !== 255) okAlpha = false;
      if (m[p]) {
        kept++;
        if (out[i] !== Math.round(syn[i] * dim) || out[i + 1] !== Math.round(syn[i + 1] * dim) || out[i + 2] !== Math.round(syn[i + 2] * dim)) okKept = false;
      } else if (((out[i] << 16) | (out[i + 1] << 8) | out[i + 2]) !== f(syn[i], syn[i + 1], syn[i + 2])) okFold = false;
    }
    ok(`10 ${pal}: kept pixels are the dim table (${kept} kept)`, okKept && kept > 0);
    ok(`10 ${pal}: other pixels are the fold`, okFold);
    ok(`10 ${pal}: alpha 255`, okAlpha);
    // undefined: everything folded
    const all = new Uint8ClampedArray(syn.length);
    dk(syn, all, W, H, undefined);
    let okAll = true;
    for (let p = 0; p < W * H; p++) {
      const i = p * 4;
      if (((all[i] << 16) | (all[i + 1] << 8) | all[i + 2]) !== f(syn[i], syn[i + 1], syn[i + 2])) okAll = false;
    }
    ok(`10 ${pal}: no plan folds every pixel`, okAll);
    // in place
    const inplace = syn.slice();
    dk(inplace, inplace, W, H, plan);
    ok(`10 ${pal}: src === dst gives the same bytes`, sha(inplace) === sha(out));
    // wrong lengths
    ok(`10 ${pal}: short src throws`, throws(() => dk(syn.subarray(4), out, W, H, plan)));
    ok(`10 ${pal}: dst of another length throws`, throws(() => dk(syn, new Uint8ClampedArray(syn.length - 4), W, H, plan)));
    ok(`10 ${pal}: RGB buffer throws`, throws(() => dk(new Uint8Array(W * H * 3), new Uint8Array(W * H * 3), W, H, undefined)));
    // the memo against the fold on random colours (many table collisions)
    const N = 200000;
    const rnd = lcg(pal === 'dark' ? 4242 : 2424);
    const src = new Uint8ClampedArray(N * 4);
    for (let p = 0; p < N; p++) {
      const v = rnd() & 0xffffff;
      src[p * 4] = v >> 16; src[p * 4 + 1] = (v >> 8) & 255; src[p * 4 + 2] = v & 255; src[p * 4 + 3] = p & 255;
      if (p % 7 === 1) { src[p * 4] = src[p * 4 - 4]; src[p * 4 + 1] = src[p * 4 - 3]; src[p * 4 + 2] = src[p * 4 - 2]; } // a repeat
    }
    const dst = new Uint8ClampedArray(N * 4);
    for (let pass = 0; pass < 2; pass++) {
      dk(src, dst, N, 1, undefined);
      let bad = 0;
      for (let p = 0; p < N; p++) {
        const i = p * 4;
        if (((dst[i] << 16) | (dst[i + 1] << 8) | dst[i + 2]) !== f(src[i], src[i + 1], src[i + 2]) || dst[i + 3] !== 255) bad++;
      }
      ok(`10 ${pal}: memo equals makeFold on ${N} random colours (pass ${pass + 1})`, bad === 0, `${bad} differ`);
    }
  }
}

/* ------------------------------------------------ 10b. the pass of M2 */

{
  const { w: W, h: H, plan } = golden.synthetic;
  const syn = synthetic();
  const s = structured(1280);
  const want = golden.m2.structured[1280].sha256;
  for (const pal of PALS) {
    const dim = PALETTES[pal].dim;
    const dk = getDarkener(pal);
    ok(`10b ${pal}: getDarkener is one per palette`, getDarkener(pal) === dk);
    const keep = new Uint8ClampedArray(syn.length);
    dk(syn, keep, W, H, 'keep');
    ok(`10b ${pal}: 'keep' is the dim table`, keep.every((v, i) => v === (i % 4 === 3 ? 255 : Math.round(syn[i] * dim))));
    const out = new Uint8ClampedArray(syn.length);
    dk(syn, out, W, H, plan);
    const m = keepMask(syn, W, H, plan, 4);
    const f = fold[pal];
    let okKept = true, okGrey = true, okAlpha = true, kept = 0, greys = 0;
    for (let p = 0; p < W * H; p++) {
      const i = p * 4;
      if (out[i + 3] !== 255) okAlpha = false;
      if (m[p]) {
        kept++;
        if (out[i] !== Math.round(syn[i] * dim) || out[i + 1] !== Math.round(syn[i + 1] * dim) || out[i + 2] !== Math.round(syn[i + 2] * dim)) okKept = false;
      } else if (Math.max(syn[i], syn[i + 1], syn[i + 2]) - Math.min(syn[i], syn[i + 1], syn[i + 2]) <= FOLD.core0) {
        // a neutral pixel is M's grey in every class
        greys++;
        if (((out[i] << 16) | (out[i + 1] << 8) | out[i + 2]) !== f(syn[i], syn[i + 1], syn[i + 2])) okGrey = false;
      }
    }
    ok(`10b ${pal}: kept pixels are the dim table (${kept} kept)`, okKept && kept > 0);
    ok(`10b ${pal}: neutral pixels are the fold (${greys})`, okGrey && greys > 0);
    ok(`10b ${pal}: alpha 255`, okAlpha);
    const inplace = syn.slice();
    dk(inplace, inplace, W, H, plan);
    ok(`10b ${pal}: src === dst gives the same bytes`, sha(inplace) === sha(out));
    ok(`10b ${pal}: short src throws`, throws(() => dk(syn.subarray(4), out, W, H, plan)));
    ok(`10b ${pal}: dst of another length throws`, throws(() => dk(syn, new Uint8ClampedArray(syn.length - 4), W, H, plan)));
    ok(`10b ${pal}: RGB buffer throws`, throws(() => dk(new Uint8Array(W * H * 3), new Uint8Array(W * H * 3), W, H, undefined)));
    // the four memos against fresh ones on random colours (many table collisions)
    const N = 200000;
    const rnd = lcg(pal === 'dark' ? 5151 : 1515);
    const src = new Uint8ClampedArray(N * 4);
    for (let p = 0; p < N; p++) {
      const v = rnd() & 0xffffff;
      src[p * 4] = v >> 16; src[p * 4 + 1] = (v >> 8) & 255; src[p * 4 + 2] = v & 255; src[p * 4 + 3] = 255;
    }
    // as a 500 by 400 slide, so the map has fills and bands of random colours
    const ref = new Uint8ClampedArray(N * 4);
    createDarkener(pal)(src, ref, 500, 400, undefined);
    for (let pass = 0; pass < 2; pass++) {
      const dst = new Uint8ClampedArray(N * 4);
      dk(src, dst, 500, 400, undefined);
      ok(`10b ${pal}: shared memos equal fresh ones on ${N} random colours (pass ${pass + 1})`, sha(dst) === sha(ref));
    }
    // a step at a time: the same bytes for any band, in place too
    for (const k of [1, 7, 90]) {
      const a = new Uint8ClampedArray(s.px.length);
      const run = dk.start(s.px, a, s.w, s.h, s.plan);
      let steps = 1;
      while (!run.step(k)) steps++;
      const ip = s.px.slice();
      const run2 = dk.start(ip, ip, s.w, s.h, s.plan);
      while (!run2.step(k));
      ok(`10b ${pal}: steps of ${k} rows (${steps} steps) give the hash, in place too`, sha(a) === want[pal] && sha(ip) === want[pal]);
    }
    // a run whose buffers another start() took throws instead of writing a wrong slide
    const a = new Uint8ClampedArray(s.px.length), b = new Uint8ClampedArray(s.px.length);
    const r1 = dk.start(s.px, a, s.w, s.h, s.plan);
    r1.step(90);
    const r2 = dk.start(s.px, b, s.w, s.h, s.plan);
    ok(`10b ${pal}: an older run throws`, throws(() => { while (!r1.step(90)); }));
    while (!r2.step(90));
    ok(`10b ${pal}: the newer run is right`, sha(b) === want[pal]);
    const rm1 = getDarkenerM(pal).start(s.px, a, s.w, s.h, s.plan);
    getDarkenerM(pal).start(s.px, b, s.w, s.h, s.plan);
    ok(`10b ${pal}: an older run of M throws`, throws(() => { while (!rm1.step(90)); }));
    // runs of two sizes, no kept pictures: each has its own buffers
    const t = structured(640);
    const c = new Uint8ClampedArray(s.px.length), d = new Uint8ClampedArray(t.px.length);
    const q1 = dk.start(s.px, c, s.w, s.h, undefined);
    q1.step(90);
    const q2 = dk.start(t.px, d, t.w, t.h, undefined);
    while (!q2.step(90));
    while (!q1.step(90));
    const c2 = new Uint8ClampedArray(s.px.length), d2 = new Uint8ClampedArray(t.px.length);
    createDarkener(pal)(s.px, c2, s.w, s.h, undefined);
    createDarkener(pal)(t.px, d2, t.w, t.h, undefined);
    ok(`10b ${pal}: two sizes interleaved`, sha(c) === sha(c2) && sha(d) === sha(d2));
  }
}

/* ------------------------------------------------------------- 11. BMP */

{
  const W = 5, H = 3;
  const rgba = new Uint8Array(W * H * 4);
  for (let p = 0; p < W * H; p++) { rgba[p * 4] = p; rgba[p * 4 + 1] = 100 + p; rgba[p * 4 + 2] = 200 + p; rgba[p * 4 + 3] = 7; }
  const b = encodeBmp(rgba, W, H);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const row = 16; // 5 * 3 = 15, padded to 16
  ok('11 BMP signature', b[0] === 0x42 && b[1] === 0x4d);
  ok('11 BMP file size', dv.getUint32(2, true) === 54 + row * H && b.length === 54 + row * H);
  ok('11 BMP pixel offset 54', dv.getUint32(10, true) === 54);
  ok('11 BMP info header 40', dv.getUint32(14, true) === 40);
  ok('11 BMP width and height', dv.getInt32(18, true) === W && dv.getInt32(22, true) === H);
  ok('11 BMP planes 1, 24 bits, no compression', dv.getUint16(26, true) === 1 && dv.getUint16(28, true) === 24 && dv.getUint32(30, true) === 0);
  ok('11 BMP image size', dv.getUint32(34, true) === row * H);
  // the first row in the file is the bottom row of the image
  const px = (x: number, y: number) => { const o = 54 + (H - 1 - y) * row + x * 3; return [b[o], b[o + 1], b[o + 2]]; };
  let order = true;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x;
    const [bb, gg, rr] = px(x, y);
    if (rr !== p || gg !== 100 + p || bb !== 200 + p) order = false;
  }
  ok('11 BMP blue green red, bottom up', order);
  ok('11 BMP bottom row first', b[54 + 2] === 10 && b[54 + row + 2] === 5 && b[54 + 2 * row + 2] === 0);
  ok('11 BMP padding is zero', b[54 + 15] === 0 && b[54 + row + 15] === 0 && b[54 + 2 * row + 15] === 0);
}

/* ------------------------------------- 12. scalePlan, resolvePlan, parsePlan */

{
  ok('12 scalePlan keep', scalePlan('keep', 0.3, 0.3, 384, 216) === 'keep');
  ok('12 scalePlan undefined', scalePlan(undefined, 0.3, 0.3, 384, 216) === undefined);
  const s = scalePlan({ img: [[0, 0, 1280, 719], [928, 0, 307, 73]], cut: [[0, 450, 1280, 270]] }, 0.3, 0.3, 384, 216) as SlideRects;
  ok('12 scalePlan floors the start, ceils the end', JSON.stringify(s.img) === JSON.stringify([[0, 0, 384, 216], [278, 0, 93, 22]]), JSON.stringify(s.img));
  ok('12 scalePlan no float creep (1280 * 0.3 is 384)', JSON.stringify(s.cut) === JSON.stringify([[0, 135, 384, 81]]), JSON.stringify(s.cut));
  ok('12 scalePlan leaves out missing lists', !('box' in s));
  const c = scalePlan({ box: [[-10, -10, 20, 20], [500, 500, 10, 10], [10, 10, 0, 5]] }, 0.5, 0.5, 100, 100) as SlideRects;
  ok('12 scalePlan clips and drops empty rectangles', JSON.stringify(c.box) === JSON.stringify([[0, 0, 5, 5]]), JSON.stringify(c.box));
  ok('12 scalePlan 1:1 is the identity', JSON.stringify(scalePlan({ img: [[3, 4, 5, 6]] }, 1, 1, 100, 100)) === JSON.stringify({ img: [[3, 4, 5, 6]] }));

  const built: SlidePlan = { img: [[1, 2, 3, 4]] };
  const over: SlideRects = { box: [[5, 6, 7, 8]] };
  ok('12 resolvePlan: no override keeps the build', resolvePlan(built, undefined) === built);
  ok('12 resolvePlan: fold clears', resolvePlan(built, 'fold') === undefined && resolvePlan('keep', 'fold') === undefined);
  ok('12 resolvePlan: keep wins', resolvePlan(built, 'keep') === 'keep' && resolvePlan(undefined, 'keep') === 'keep');
  ok('12 resolvePlan: an object replaces', resolvePlan(built, over) === over && resolvePlan('keep', over) === over);

  const P = (v: unknown, allow = true) => parsePlan(v, 1280, 720, allow);
  ok('12 parsePlan: absent', P(undefined) === undefined);
  ok('12 parsePlan: keep', P('keep') === 'keep' && P('keep', false) === 'keep');
  ok('12 parsePlan: fold only where allowed', P('fold') === 'fold' && P('fold', false) === null);
  ok('12 parsePlan: rounds and clips', JSON.stringify(P({ img: [[-3.4, 10.6, 20, 30]], cut: [], box: [[1270, 700, 50, 50]] })) === JSON.stringify({ img: [[0, 11, 17, 30]], box: [[1270, 700, 10, 20]] }),
    JSON.stringify(P({ img: [[-3.4, 10.6, 20, 30]], cut: [], box: [[1270, 700, 50, 50]] })));
  ok('12 parsePlan: empty object', JSON.stringify(P({})) === '{}');
  const bad: [string, unknown][] = [
    ['null', null], ['a number', 3], ['another string', 'dark'], ['an array', [[0, 0, 1, 1]]], ['an unknown list', { pic: [[0, 0, 1, 1]] }],
    ['a list that is not an array', { img: [0, 0, 1, 1] }], ['three numbers', { img: [[0, 0, 1]] }], ['five numbers', { img: [[0, 0, 1, 1, 1]] }],
    ['a string inside', { img: [[0, '0', 1, 1]] }], ['NaN', { img: [[0, NaN, 1, 1]] }], ['Infinity', { cut: [[0, 0, Infinity, 1]] }],
    ['a negative size', { box: [[10, 10, -5, 5]] }], ['wholly outside', { img: [[2000, 0, 10, 10]] }], ['zero area', { img: [[5, 5, 0, 5]] }],
  ];
  for (const [name, v] of bad) ok(`12 parsePlan: ${name} gives null`, P(v) === null, JSON.stringify(P(v)));

  // isDarkPage, in RGB and RGBA
  const W = 10, H = 10;
  const page = (v: number, step: 3 | 4) => new Uint8Array(W * H * step).fill(v);
  ok('12 isDarkPage: white page', !isDarkPage(page(255, 4), W, H, 4) && !isDarkPage(page(255, 3), W, H, 3));
  ok('12 isDarkPage: dark page', isDarkPage(page(30, 4), W, H, 4) && isDarkPage(page(30, 3), W, H, 3));
  ok('12 isDarkPage: luma 109 dark, 110 not', isDarkPage(page(109, 3), W, H, 3) && !isDarkPage(page(110, 3), W, H, 3));
}

/* ------------------------------------------------------ 13. speed guard */

{
  const W = 1280, H = 720;
  const rnd = lcg(99);
  const colours: number[] = [];
  while (colours.length < 600) {
    const v = rnd() & 0xffffff;
    if (!colours.includes(v)) colours.push(v);
  }
  const src = new Uint8ClampedArray(W * H * 4);
  for (let p = 0; p < W * H; ) {
    const run = 1 + (rnd() % 40);
    const v = colours[rnd() % 600];
    for (let k = 0; k < run && p < W * H; k++, p++) {
      src[p * 4] = v >> 16; src[p * 4 + 1] = (v >> 8) & 255; src[p * 4 + 2] = v & 255; src[p * 4 + 3] = 255;
    }
  }
  const dst = new Uint8ClampedArray(src.length);
  const plan: SlidePlan = { img: [[928, 0, 307, 73]] };
  const med = (a: number[]) => a.slice().sort((x, y) => x - y)[a.length >> 1];
  for (const [name, create, limit] of [['M', createDarkenerM, 60], ['M2', createDarkener, 150]] as const) for (const pal of PALS) {
    const cold: number[] = [], warm: number[] = [], bmp: number[] = [];
    for (let i = 0; i < 7; i++) {
      const dk = create(pal); // rim tables already built: the time is the pass alone
      let t = performance.now();
      dk(src, dst, W, H, plan);
      cold.push(performance.now() - t);
      t = performance.now();
      dk(src, dst, W, H, plan);
      warm.push(performance.now() - t);
      t = performance.now();
      encodeBmp(dst, W, H);
      bmp.push(performance.now() - t);
    }
    // M2's map is at its worst here: every cell is ink of random colours
    ok(`13 ${name} ${pal}: 1280 by 720, 600 colours, under ${limit} ms`, med(cold) < limit, `median ${med(cold).toFixed(1)} ms`);
    console.log(`  13 ${name} ${pal}: pass cold ${med(cold).toFixed(1)} ms (worst ${Math.max(...cold).toFixed(1)}), warm ${med(warm).toFixed(1)} ms, bmp ${med(bmp).toFixed(1)} ms`);
  }
  const t = performance.now();
  buildRim(paramsFor('dark'));
  console.log(`  rim table build ${(performance.now() - t).toFixed(1)} ms`);
}

/* --------------------------------------- 14. the Dusk and Contrast palettes */

// ratings/themes/SPEC.md 4.3: two more dark slide colours, the same transform
// with another paper and ink. Dark and Night above are unchanged (golden.json).
// The colours and ratios are those of ratings/themes/calc/palettes.txt.
{
  ok('14 palettes: dark, night, dusk, contrast', Object.keys(PALETTES).join() === 'dark,night,dusk,contrast');
  ok('14 dusk paper, ink, dim', PALETTES.dusk.bg === '#26211c' && PALETTES.dusk.fg === '#dcd2c2' && PALETTES.dusk.dim === 0.85);
  ok('14 contrast paper, ink, dim', PALETTES.contrast.bg === '#000000' && PALETTES.contrast.fg === '#ffffff' && PALETTES.contrast.dim === 1);
  ok('14 dusk takes Night\'s fold', JSON.stringify(paramsFor('dusk')) === JSON.stringify(paramsFor('night')));
  ok('14 contrast takes Dark\'s fold', JSON.stringify(paramsFor('contrast')) === JSON.stringify(FOLD));
  ok('14 dusk takes Night\'s M2 rims', JSON.stringify(PALETTES.dusk.rims) === JSON.stringify(M2.night));
  ok('14 dark and night name no rims of their own', PALETTES.dark.rims === undefined && PALETTES.night.rims === undefined);

  const NEW = { dusk: classColours('dusk'), contrast: classColours('contrast') };
  const STROKE: [string, string, number, string, number][] = [
    // ink, Dusk result and ratio on Dusk's paper, Contrast result and ratio on black
    ['#000000', '#dcd2c2', 10.66, '#ffffff', 21.0], ['#808080', '#8e867b', 4.44, '#929292', 6.75], ['#c00000', '#fb7f6d', 6.35, '#ff9283', 9.69],
    ['#ff0000', '#ff7361', 5.98, '#ff8271', 8.68], ['#0070c0', '#5dacf7', 6.61, '#75baff', 10.22], ['#002060', '#9fb5e1', 7.72, '#b7cfff', 13.38],
    ['#7030a0', '#a787cb', 5.29, '#ad94d7', 7.99], ['#00b050', '#27d06f', 7.85, '#2de37f', 12.41], ['#006400', '#69d25d', 8.34, '#7aee7a', 14.34],
    ['#ed7d31', '#db7149', 4.91, '#d67958', 6.74], ['#ffc000', '#f89a00', 7.3, '#ffa73a', 10.84], ['#ffff00', '#eeb200', 8.36, '#febe00', 12.58],
    ['#00ff00', '#00d100', 7.69, '#00df00', 11.56], ['#00ffff', '#00cbcb', 7.9, '#00d9d9', 11.93],
  ];
  const GROUND: [string, string, number, string, number][] = [
    // fill, Dusk ground and the ratio of Dusk's ink on it, Contrast ground and white on it
    ['#ffff00', '#664a00', 5.52, '#735400', 7.01], ['#ffc000', '#734400', 5.49, '#814d00', 7.01], ['#ff9900', '#7d3e00', 5.48, '#8c4600', 7.02],
    ['#ed7d31', '#862e02', 5.84, '#923100', 7.89], ['#fff2cc', '#3d2b14', 9.03, '#261700', 17.43], ['#ffe4c4', '#452a13', 8.81, '#311700', 16.76],
    ['#92d050', '#1b4f06', 6.48, '#165100', 9.5], ['#00b050', '#005c25', 5.49, '#00682b', 6.97], ['#00ffff', '#005959', 5.46, '#006464', 6.98],
    ['#00b0f0', '#005576', 5.48, '#006085', 6.97], ['#ddebf7', '#20282e', 10.0, '#000e19', 19.5], ['#bfbfbf', '#26211c', 10.66, '#000000', 21.0],
  ];
  for (const pal of ['dusk', 'contrast'] as const) {
    const cc = NEW[pal];
    const paper = cc.band(255, 255, 255);
    const ink = cc.band(0, 0, 0);
    ok(`14 ${pal}: white gives the paper`, hex(paper) === PALETTES[pal].bg && hex(makeFold(pal)(255, 255, 255)) === PALETTES[pal].bg, hex(paper));
    ok(`14 ${pal}: black gives the ink`, hex(ink) === PALETTES[pal].fg && hex(makeFold(pal)(0, 0, 0)) === PALETTES[pal].fg, hex(ink));
    for (const k of ['stroke', 'ground'] as const) {
      ok(`14 ${pal}: white is paper and black is ink as a ${k}`, hex(cc[k](255, 255, 255)) === PALETTES[pal].bg && hex(cc[k](0, 0, 0)) === PALETTES[pal].fg);
    }
    const col = pal === 'dusk' ? 1 : 3;
    let bad = 0;
    for (const row of STROKE) {
      const o = cc.stroke(...unhex(row[0]));
      const r = contrastRatio(lumOf(o), lumOf(paper));
      if (hex(o) !== row[col] || !near(r, row[col + 1] as number, 0.006)) {
        bad++;
        console.log(`  14 ${pal} stroke ${row[0]}: ${hex(o)} ${r.toFixed(2)}, want ${row[col]} ${row[col + 1]}`);
      }
    }
    ok(`14 ${pal}: ${STROKE.length} stroke inks and their ratios`, bad === 0);
    bad = 0;
    for (const row of GROUND) {
      const o = cc.ground(...unhex(row[0]));
      const r = contrastRatio(lumOf(ink), lumOf(o));
      if (hex(o) !== row[col] || !near(r, row[col + 1] as number, 0.006)) {
        bad++;
        console.log(`  14 ${pal} ground ${row[0]}: ${hex(o)} ${r.toFixed(2)}, want ${row[col]} ${row[col + 1]}`);
      }
    }
    ok(`14 ${pal}: ${GROUND.length} fills and the ink on them`, bad === 0);
  }
  // the four colours the picker's slide swatches draw (styles.css .slide-swatch-*)
  const SWATCH: Record<Palette, string> = { dark: '#1c1f23 #e9e6e0 #72b7fb #814d00', night: '#131416 #d8d5ce #5cacf9 #734400', dusk: '#26211c #dcd2c2 #5dacf7 #734400', contrast: '#000000 #ffffff #75baff #814d00' };
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  for (const pal of Object.keys(SWATCH) as Palette[]) {
    const cc = classColours(pal);
    const got = [cc.band(255, 255, 255), cc.band(0, 0, 0), cc.stroke(0, 0x70, 0xc0), cc.ground(0xff, 0xc0, 0)].map(hex).join(' ');
    ok(`14 swatch colours of ${pal}`, got === SWATCH[pal], got);
    const [p, i, h, f] = SWATCH[pal].split(' ');
    ok(`14 styles.css .slide-swatch-${pal} draws them`, css.includes(`.slide-swatch-${pal} { --p: ${p}; --i: ${i}; --h: ${h}; --f: ${f}; }`));
  }
  // both new palettes run through the whole pass, and their rim tables build in slices
  const { w: W, h: H, plan } = golden.synthetic;
  const syn = synthetic();
  for (const pal of ['dusk', 'contrast'] as const) {
    let calls = 0;
    while (!prepareRim(pal, 400) && calls < 100) calls++;
    ok(`14 ${pal}: prepareRim finishes`, calls < 100 && rimTablesOf(pal).every((t) => t instanceof Float64Array));
    const dst = new Uint8ClampedArray(syn.length);
    getDarkener(pal)(syn, dst, W, H, plan);
    const d2 = new Uint8ClampedArray(syn.length);
    createDarkener(pal)(syn, d2, W, H, plan);
    ok(`14 ${pal}: the pass runs, a fresh memo gives the same bytes`, sha(dst) === sha(d2));
    const white = new Uint8ClampedArray(16 * 16 * 4).fill(255);
    const out = new Uint8ClampedArray(white.length);
    getDarkener(pal)(white, out, 16, 16, undefined);
    ok(`14 ${pal}: a white slide becomes the paper`, hex((out[0] << 16) | (out[1] << 8) | out[2]) === PALETTES[pal].bg);
    // a kept picture is dimmed by the palette's dim (Contrast: not at all)
    const grey = new Uint8ClampedArray(16 * 16 * 4).fill(200);
    const kept = new Uint8ClampedArray(grey.length);
    getDarkener(pal)(grey, kept, 16, 16, 'keep');
    ok(`14 ${pal}: a kept slide is dimmed by ${PALETTES[pal].dim}`, kept[0] === Math.round(200 * PALETTES[pal].dim));
  }
}

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
