// Class counts of the chromatic ink of slides (S stroke, G ground, L figure, M band with full weight, m band with part weight).
//   node refine/classes.mjs key[,key..]
import { loadSlide } from './lib.mjs';
import { regionMap, M2 } from './m2.mjs';
import { keepMask } from '../../../web-app/src/lib/slideDark.ts';
for (const key of process.argv[2].split(',')) {
  const s = loadSlide(key);
  if (s.plan === 'keep') { console.log(key, 'kept whole'); continue; }
  const keep = s.plan && (s.plan.img?.length || s.plan.box?.length) ? keepMask(s.rgba, s.w, s.h, s.plan, 4) : null;
  const map = regionMap(s.rgba, s.w, s.h, keep);
  const c = { S: 0, G: 0, L: 0, M: 0, m: 0 };
  for (let p = 0; p < s.w * s.h; p++) {
    if (keep && keep[p]) continue;
    const R = s.rgba[p * 4], G = s.rgba[p * 4 + 1], B = s.rgba[p * 4 + 2];
    const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    if (mn >= M2.paperMin || mx - mn < M2.chromaMin) continue;
    const k = map ? map.cls[p] : 0;
    if (k === 3) { if (map.pol[p] === 255) c.M++; else c.m++; } else c['SGL'[k]]++;
  }
  console.log(key.padEnd(7), Object.entries(c).map(([k, v]) => `${k} ${String(v).padStart(6)}`).join('  '));
}
