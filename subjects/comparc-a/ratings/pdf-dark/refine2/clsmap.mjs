// A class map of a window, upscaled: S grey, G green, L magenta, M orange, paper black.
//   node refine2/clsmap.mjs <key> <x> <y> <w> <h> <out.png> [module]
import path from 'node:path';
import { loadSlide, writePng, toRgb, crop, sheetRow, stack } from '../refine/lib.mjs';
const [key, X, Y, W, H, out, mod = '../../../web-app/src/lib/slideDark.ts'] = process.argv.slice(2);
const L = await import(mod.startsWith('.') ? new URL(mod, import.meta.url).href : mod);
const s = loadSlide(key);
const m = s.plan && s.plan !== 'keep' && (s.plan.img?.length || s.plan.box?.length) ? L.keepMask(s.rgba, s.w, s.h, s.plan, 4) : null;
const map = L.regionMap(s.rgba, s.w, s.h, m);
const dst = new Uint8ClampedArray(s.rgba.length);
L.getDarkener('dark')(s.rgba, dst, s.w, s.h, s.plan);
const col = [[150, 150, 150], [40, 200, 60], [230, 60, 230], [255, 150, 0]];
const z = 6, w = +W, h = +H;
const img = { w: w * z, h: h * z, d: new Uint8Array(w * h * z * z * 3) };
const outI = { w: w * z, h: h * z, d: new Uint8Array(w * h * z * z * 3) };
const srcI = { w: w * z, h: h * z, d: new Uint8Array(w * h * z * z * 3) };
for (let y = 0; y < h * z; y++) for (let x = 0; x < w * z; x++) {
  const p = (+Y + Math.floor(y / z)) * s.w + +X + Math.floor(x / z), o = (y * w * z + x) * 3;
  const r = s.rgba[p * 4], g = s.rgba[p * 4 + 1], b = s.rgba[p * 4 + 2];
  const ink = Math.min(r, g, b) < 235;
  const c = ink ? col[map ? map.cls[p] : 0] : [0, 0, 0];
  img.d.set(c, o); outI.d.set([dst[p * 4], dst[p * 4 + 1], dst[p * 4 + 2]], o); srcI.d.set([r, g, b], o);
}
writePng(out, sheetRow([['SRC', srcI], ['CLASS S grey G green L mag M orange', img], ['OUT', outI]], w * z));
