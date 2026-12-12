// One slide under noise: where M2's output moves by more than 32 levels, and a crop of it.
//   node refine/noisecheck.mjs <key> [noise]
import { loadSlide, toRgb, sheetRow, writePng, crop, TMP } from './lib.mjs';
import { createDarkener2, regionMap } from './m2.mjs';
import { keepMask } from '../../../web-app/src/lib/slideDark.ts';
const key = process.argv[2], NOISE = +(process.argv[3] ?? 2);
const s = loadSlide(key), n = s.w * s.h;
let seed = 7;
const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8;
const noisy = new Uint8ClampedArray(s.rgba);
for (let p = 0; p < n; p++) for (let k = 0; k < 3; k++) noisy[p * 4 + k] = s.rgba[p * 4 + k] + (rnd() % (2 * NOISE + 1)) - NOISE;
const d = createDarkener2('dark');
const a = new Uint8ClampedArray(n * 4), b = new Uint8ClampedArray(n * 4);
const keep = s.plan && s.plan !== 'keep' && (s.plan.img?.length || s.plan.box?.length) ? keepMask(s.rgba, s.w, s.h, s.plan, 4) : null;
d(s.rgba, a, s.w, s.h, s.plan);
const c0 = Uint8Array.from(regionMap(s.rgba, s.w, s.h, keep)?.cls ?? new Uint8Array(n));
d(noisy, b, s.w, s.h, s.plan);
const c1 = Uint8Array.from(regionMap(noisy, s.w, s.h, keep)?.cls ?? new Uint8Array(n));
const flips = {};
let sx = 0, sy = 0, cnt = 0;
const grid = new Map();
for (let p = 0; p < n; p++) {
  const i = p * 4;
  const dd = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
  if (dd <= 32) continue;
  cnt++;
  const k = 'SGLM'[c0[p]] + '>' + 'SGLM'[c1[p]];
  flips[k] = (flips[k] ?? 0) + 1;
  const g = (Math.floor((p % s.w) / 160)) + ',' + Math.floor(Math.floor(p / s.w) / 120);
  grid.set(g, (grid.get(g) ?? 0) + 1);
}
console.log(key, 'moved over 32:', cnt, JSON.stringify(flips));
const top = [...grid.entries()].sort((x, y) => y[1] - x[1])[0];
if (top) {
  const [gx, gy] = top[0].split(',').map(Number);
  const x = Math.min(s.w - 420, gx * 160 > 130 ? gx * 160 - 130 : 0), y = Math.min(s.h - 240, gy * 120 > 60 ? gy * 120 - 60 : 0);
  console.log('densest area', x, y, top[1]);
  writePng(`${TMP}/noise-${key}.png`, sheetRow([['ORIGINAL', crop(s.rgb, x, y, 420, 240)], ['M2 CLEAN', crop(toRgb(a, s.w, s.h), x, y, 420, 240)], ['M2 NOISE ' + NOISE, crop(toRgb(b, s.w, s.h), x, y, 420, 240)]], 420));
}
