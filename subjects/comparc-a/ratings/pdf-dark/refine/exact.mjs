// What M2 leaves exactly as M: paper, grey and black ink (max - min of 3 or less), and kept pixels.
//   node refine/exact.mjs
import { loadSlide } from './lib.mjs';
import { getDarkener } from '../../../web-app/src/lib/slideDark.ts';
import { getDarkener2 } from './m2.mjs';
import { HARD_SET } from '../final/scripts/hardset.mjs';
let neutral = 0, neutralDiff = 0, all = 0, changed = 0;
for (const pal of ['dark', 'night']) for (const [key] of HARD_SET) {
  const s = loadSlide(key), n = s.w * s.h;
  const a = new Uint8ClampedArray(n * 4), b = new Uint8ClampedArray(n * 4);
  getDarkener(pal)(s.rgba, a, s.w, s.h, s.plan);
  getDarkener2(pal)(s.rgba, b, s.w, s.h, s.plan);
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    const R = s.rgba[i], G = s.rgba[i + 1], B = s.rgba[i + 2];
    const same = a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2];
    all++;
    if (!same) changed++;
    if (Math.max(R, G, B) - Math.min(R, G, B) <= 3) { neutral++; if (!same) neutralDiff++; }
  }
}
console.log(`pixels ${all}, changed by M2 ${changed} (${((100 * changed) / all).toFixed(2)} %)`);
console.log(`paper, grey and black pixels ${neutral}, of which changed ${neutralDiff}`);
