// Timings of M and M2 on the hard set, full size and 384 px thumbnails (warm, median of 9).
//   node refine/bench.mjs [keys | hard]
import { loadSlide, resize } from './lib.mjs';
import { createDarkener, scalePlan } from '../../../web-app/src/lib/slideDark.ts';
import { createDarkener2 } from './m2.mjs';
import { HARD_SET } from '../final/scripts/hardset.mjs';
const EXTRA = ['L12-8', 'L7-9', 'L14-12', 'L13-16', 'L18-30', 'L18-38', 'L1-31'];
const arg = process.argv[2] ?? 'hard';
const keys = arg === 'hard' ? [...new Set([...HARD_SET.map((h) => h[0]), ...EXTRA])] : arg.split(',');
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
const dM = createDarkener('dark'), d2 = createDarkener2('dark');
const rows = [];
let tM = [], t2 = [], tT = [], tTM = [];
console.log('slide     M ms   M2 ms  extra | thumb M  thumb M2');
for (const key of keys) {
  const s = loadSlide(key);
  const a = new Uint8ClampedArray(s.rgba.length), b = new Uint8ClampedArray(s.rgba.length);
  const m = [], m2 = [];
  for (let i = 0; i < 9; i++) {
    let t = performance.now(); dM(s.rgba, a, s.w, s.h, s.plan); m.push(performance.now() - t);
    t = performance.now(); d2(s.rgba, b, s.w, s.h, s.plan); m2.push(performance.now() - t);
  }
  // thumbnail: 384 wide, area averaged
  const th = resize(s.rgb, 384, 216);
  const tr = new Uint8ClampedArray(384 * 216 * 4);
  for (let p = 0; p < 384 * 216; p++) { tr[p * 4] = th.d[p * 3]; tr[p * 4 + 1] = th.d[p * 3 + 1]; tr[p * 4 + 2] = th.d[p * 3 + 2]; tr[p * 4 + 3] = 255; }
  const tp = scalePlan(s.plan, 0.3, 0.3, 384, 216), to = new Uint8ClampedArray(tr.length);
  const x = [], y = [];
  for (let i = 0; i < 9; i++) {
    let t = performance.now(); dM(tr, to, 384, 216, tp); x.push(performance.now() - t);
    t = performance.now(); d2(tr, to, 384, 216, tp); y.push(performance.now() - t);
  }
  console.log(`${key.padEnd(8)} ${med(m).toFixed(1).padStart(5)} ${med(m2).toFixed(1).padStart(7)} ${(med(m2) - med(m)).toFixed(1).padStart(6)} | ${med(x).toFixed(2).padStart(7)} ${med(y).toFixed(2).padStart(9)}`);
  tM.push(med(m)); t2.push(med(m2)); tT.push(med(y)); tTM.push(med(x));
}
const mean = (a) => a.reduce((p, q) => p + q, 0) / a.length;
console.log(`mean      ${mean(tM).toFixed(1)}    ${mean(t2).toFixed(1)}   ${(mean(t2) - mean(tM)).toFixed(1)}  | ${mean(tTM).toFixed(2)}  ${mean(tT).toFixed(2)}   max M2 ${Math.max(...t2).toFixed(1)}, max extra ${Math.max(...t2.map((v, i) => v - tM[i])).toFixed(1)}`);
