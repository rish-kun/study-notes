// Sheets for the fill text fix: original, shipped M2 (the copy taken before the change,
// refine2/slideDark.shipped-m2.ts), and the new slideDark.ts (or a candidate module).
//   node refine2/sheet.mjs [module, default the new web-app/src/lib/slideDark.ts] [tag] [palette]
// Output in refine2/sheets/<tag>/:
//   panel-<key>.png   the three at 350 px wide (area average), and the same scaled x2 (nearest) under them
//   crop-<key>.png    the three at 1:1, a 640 x 360 window
import fs from 'node:fs';
import path from 'node:path';
import { loadSlide, toRgb, sheetRow, stack, writePng, crop, resize, HERE } from '../refine/lib.mjs';
import { getDarkener } from './slideDark.shipped-m2.ts';

const candPath = process.argv[2] || '../../../web-app/src/lib/slideDark.ts';
const tag = process.argv[3] ?? 'cand';
const pal = process.argv[4] ?? 'dark';
globalThis.__FILL = process.env.FILL ? JSON.parse(process.env.FILL) : undefined;
const cand = await import(path.resolve(path.dirname(new URL(import.meta.url).pathname), candPath));
const OUT = path.join(HERE, '../refine2/sheets', tag);
fs.mkdirSync(OUT, { recursive: true });

export const KEYS = ['L14-12', 'L1-6', 'L7-9', 'L1-31', 'L12-8', 'L18-38', 'L16-17', 'L13-16'];
export const CROPS = { 'L14-12': [380, 150], 'L1-6': [330, 230], 'L7-9': [640, 280], 'L1-31': [100, 130], 'L12-8': [60, 130], 'L18-38': [300, 220], 'L16-17': [200, 150], 'L13-16': [300, 180] };
const keys = process.env.KEYS ? process.env.KEYS.split(',') : KEYS;
const bg = pal === 'night' ? [11, 11, 12] : [21, 23, 26];
const run = (d, s) => { const dst = new Uint8ClampedArray(s.rgba.length); d(s.rgba, dst, s.w, s.h, s.plan); return toRgb(dst, s.w, s.h); };
const x2 = (img) => {
  const out = { w: img.w * 2, h: img.h * 2, d: new Uint8Array(img.w * img.h * 12) };
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) {
    const i = ((y >> 1) * img.w + (x >> 1)) * 3, o = (y * out.w + x) * 3;
    out.d[o] = img.d[i]; out.d[o + 1] = img.d[i + 1]; out.d[o + 2] = img.d[i + 2];
  }
  return out;
};
for (const key of keys) {
  const s = loadSlide(key);
  const A = run(getDarkener(pal), s), Bc = run(cand.getDarkener(pal), s);
  const p = [s.rgb, A, Bc].map((im) => resize(im, 350, Math.round((350 * im.h) / im.w)));
  writePng(path.join(OUT, `panel-${key}.png`), stack([
    sheetRow([['ORIGINAL ' + key, p[0]], ['SHIPPED M2 ' + pal, p[1]], ['CANDIDATE ' + tag, p[2]]], 350, bg),
    sheetRow([['M2 X2', x2(p[1])], ['CAND X2', x2(p[2])]], 700, bg),
  ], bg));
  const [cx, cy] = CROPS[key] ?? [320, 180];
  writePng(path.join(OUT, `crop-${key}.png`), stack([
    sheetRow([['ORIGINAL 1:1 AT ' + cx + ',' + cy, crop(s.rgb, cx, cy, 640, 360)]], 640, bg),
    sheetRow([['SHIPPED M2', crop(A, cx, cy, 640, 360)], ['CANDIDATE', crop(Bc, cx, cy, 640, 360)]], 640, bg),
  ], bg));
}
console.log('sheets in', OUT);
