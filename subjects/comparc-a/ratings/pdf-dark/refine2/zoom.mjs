// Zoomed windows (nearest, x z) of original, shipped and candidate, stacked; plus the 350 px panel crop of the same area x4.
//   FILL='{...}' node refine2/zoom.mjs <key> <x> <y> <w> <h> <out.png> [z] [palette]
import path from 'node:path';
import { loadSlide, toRgb, writePng, crop, resize, sheetRow, stack } from '../refine/lib.mjs';
import { getDarkener } from '../../../web-app/src/lib/slideDark.ts';
const [key, X, Y, W, H, out, Z = '3', pal = 'dark'] = process.argv.slice(2);
globalThis.__FILL = process.env.FILL ? JSON.parse(process.env.FILL) : undefined;
const C = await import(new URL('./cand.ts', import.meta.url).href);
const s = loadSlide(key);
const run = (d) => { const dst = new Uint8ClampedArray(s.rgba.length); d(s.rgba, dst, s.w, s.h, s.plan); return toRgb(dst, s.w, s.h); };
const A = run(getDarkener(pal)), B = run(C.getDarkener(pal));
const up = (img, z) => { const o = { w: img.w * z, h: img.h * z, d: new Uint8Array(img.w * img.h * z * z * 3) };
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const i = (Math.floor(y / z) * img.w + Math.floor(x / z)) * 3; o.d.set(img.d.subarray(i, i + 3), (y * o.w + x) * 3); } return o; };
const z = +Z, x = +X, y = +Y, w = +W, h = +H;
const bg = pal === 'night' ? [11, 11, 12] : [21, 23, 26];
const f = 350 / s.w, ph = Math.round(s.h * f);
const pan = (im) => { const p = resize(im, 350, ph); return up(crop(p, Math.floor(x * f), Math.floor(y * f), Math.ceil(w * f), Math.ceil(h * f)), 8); };
writePng(out, stack([
  sheetRow([['ORIGINAL', up(crop(s.rgb, x, y, w, h), z)], ['SHIPPED', up(crop(A, x, y, w, h), z)], ['CANDIDATE', up(crop(B, x, y, w, h), z)]], w * z, bg),
  sheetRow([['PANEL 350 X8 ORIG', pan(s.rgb)], ['PANEL SHIPPED', pan(A)], ['PANEL CAND', pan(B)]], Math.ceil(w * f) * 8, bg),
], bg));
