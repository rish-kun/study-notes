// Several candidate settings on one sheet: for each, a 1:1 window and the same window of
// the 350 px panel (scaled x3, nearest). The first row is the original, the second shipped M2.
//   VARS='[["label", {...}], ...]' node refine2/variants.mjs <key> <x> <y> <w> <h> <out.png> [palette]
import { loadSlide, toRgb, writePng, crop, resize, sheetRow, stack } from '../refine/lib.mjs';
import { getDarkener } from '../../../web-app/src/lib/slideDark.ts';
const [key, X, Y, W, H, out, pal = 'dark'] = process.argv.slice(2);
const vars = JSON.parse(process.env.VARS ?? '[]');
const s = loadSlide(key);
const x = +X, y = +Y, w = +W, h = +H;
const f = 350 / s.w, ph = Math.round(s.h * f);
const up = (img, z) => { const o = { w: img.w * z, h: img.h * z, d: new Uint8Array(img.w * img.h * z * z * 3) };
  for (let yy = 0; yy < o.h; yy++) for (let xx = 0; xx < o.w; xx++) { const i = (Math.floor(yy / z) * img.w + Math.floor(xx / z)) * 3; o.d.set(img.d.subarray(i, i + 3), (yy * o.w + xx) * 3); } return o; };
const pan = (im) => up(crop(resize(im, 350, ph), Math.floor(x * f), Math.floor(y * f), Math.ceil(w * f), Math.ceil(h * f)), 3);
const run = (d) => { const dst = new Uint8ClampedArray(s.rgba.length); d(s.rgba, dst, s.w, s.h, s.plan); return toRgb(dst, s.w, s.h); };
const bg = pal === 'night' ? [11, 11, 12] : [21, 23, 26];
const rows = [];
const row = (label, im) => rows.push(sheetRow([[label, crop(im, x, y, w, h)], ['PANEL X3', pan(im)]], w, bg));
row('ORIGINAL ' + key, s.rgb);
row('SHIPPED M2 ' + pal, run(getDarkener(pal)));
let n = 0;
for (const [label, fill] of vars) {
  globalThis.__FILL = fill;
  const C = await import(new URL('./cand.ts?v=' + n++, import.meta.url).href);
  row(label, run(C.getDarkener(pal)));
}
writePng(out, stack(rows, bg));
