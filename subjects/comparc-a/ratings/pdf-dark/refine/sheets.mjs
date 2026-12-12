// The before and after sheets of PROPOSAL.md.
//   node refine/sheets.mjs
// Output, in refine/sheets/:
//   panel-<n>.png        Original | M | M2 at 350 px wide (the slide panel's size), four slides a sheet
//   panel-night.png      the seven focus slides in Night
//   crop-<key>.png       Original | M | M2 at 1:1, a 640 x 360 window
//   thumb.png            M and M2 on the 384 px thumbnails of the focus slides
//   card-<palette>.png   the synthetic card (card.mjs): source, M, M2
import path from 'node:path';
import { loadSlide, renderM, toRgb, sheetRow, stack, writePng, crop, resize, HERE, FOCUS } from './lib.mjs';
import { getDarkener2 } from './m2.mjs';
import { getDarkener, scalePlan } from '../../../web-app/src/lib/slideDark.ts';
import { makeCard } from './card.mjs';
import { HARD_SET } from '../final/scripts/hardset.mjs';

const OUT = path.join(HERE, 'sheets');
const CROPS = { 'L12-8': [60, 130], 'L7-9': [500, 150], 'L14-12': [380, 150], 'L13-16': [300, 180], 'L18-30': [380, 200], 'L18-38': [300, 220], 'L1-31': [100, 380] };
for (const [k, , x, y] of HARD_SET) CROPS[k] ??= [x, y];
const keys = [...FOCUS, ...HARD_SET.map((h) => h[0]).filter((k) => !FOCUS.includes(k))];
const m2 = (s, pal = 'dark') => {
  const dst = new Uint8ClampedArray(s.rgba.length);
  getDarkener2(pal)(s.rgba, dst, s.w, s.h, s.plan);
  return toRgb(dst, s.w, s.h);
};
const bgOf = (pal) => (pal === 'night' ? [11, 11, 12] : [21, 23, 26]);
let rows = [], n = 0;
for (const key of keys) {
  const s = loadSlide(key);
  const M = renderM(s), N = m2(s);
  rows.push(sheetRow([['ORIGINAL ' + key, s.rgb], ['M ' + key, M], ['M2 ' + key, N]], 350));
  if (rows.length === 4) { writePng(path.join(OUT, `panel-${n++}.png`), stack(rows)); rows = []; }
  const [x, y] = CROPS[key];
  writePng(path.join(OUT, `crop-${key}.png`), sheetRow([['ORIGINAL ' + key + ' 1:1 AT ' + x + ',' + y, crop(s.rgb, x, y, 640, 360)], ['M', crop(M, x, y, 640, 360)], ['M2', crop(N, x, y, 640, 360)]], 640));
}
if (rows.length) writePng(path.join(OUT, `panel-${n++}.png`), stack(rows));
// Night
rows = [];
for (const key of FOCUS) {
  const s = loadSlide(key);
  rows.push(sheetRow([['ORIGINAL ' + key, s.rgb], ['M NIGHT', renderM(s, 'night')], ['M2 NIGHT', m2(s, 'night')]], 350, bgOf('night')));
}
writePng(path.join(OUT, 'panel-night.png'), stack(rows, bgOf('night')));
// thumbnails: the slide averaged down to 384 px, then each pass with the scaled plan
rows = [];
let row = [];
for (const key of FOCUS) {
  const s = loadSlide(key);
  const th = resize(s.rgb, 384, 216);
  const src = new Uint8ClampedArray(384 * 216 * 4);
  for (let p = 0; p < 384 * 216; p++) { src[p * 4] = th.d[p * 3]; src[p * 4 + 1] = th.d[p * 3 + 1]; src[p * 4 + 2] = th.d[p * 3 + 2]; src[p * 4 + 3] = 255; }
  const plan = scalePlan(s.plan, 0.3, 0.3, 384, 216);
  const a = new Uint8ClampedArray(src.length), b = new Uint8ClampedArray(src.length);
  getDarkener('dark')(src, a, 384, 216, plan);
  getDarkener2('dark')(src, b, 384, 216, plan);
  rows.push(sheetRow([['M THUMB ' + key, toRgb(a, 384, 216)], ['M2 THUMB ' + key, toRgb(b, 384, 216)]], 384));
}
writePng(path.join(OUT, 'thumb.png'), stack(rows));
// the card
const { img } = makeCard();
const cs = { w: img.w, h: img.h, rgb: img, plan: undefined, rgba: new Uint8ClampedArray(img.w * img.h * 4) };
for (let p = 0; p < img.w * img.h; p++) { cs.rgba[p * 4] = img.d[p * 3]; cs.rgba[p * 4 + 1] = img.d[p * 3 + 1]; cs.rgba[p * 4 + 2] = img.d[p * 3 + 2]; cs.rgba[p * 4 + 3] = 255; }
for (const pal of ['dark', 'night']) {
  writePng(path.join(OUT, `card-${pal}.png`), stack([sheetRow([['CARD', img], ['M ' + pal, renderM(cs, pal)]], 640, bgOf(pal)), sheetRow([['M2 ' + pal, m2(cs, pal)]], 1280, bgOf(pal))], bgOf(pal)));
}
console.log('panel sheets', n);
