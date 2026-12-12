// Shipped M2 (the copy taken before this change) against the new slideDark.ts (or a candidate) on every slide of a part: which pixels differ, by kind.
//   FILL='{...}' node refine2/diff.mjs [a|b] [palette] [module]
// Kinds: neutral (paper, grey, black: max - min under 24, or a kept pixel), and the
// chromatic pixels by the shipped map's class (S, G, L, M). Prints the totals, and
// the slides with the most changed pixels.
import fs from 'node:fs';
import path from 'node:path';
import { decodeWebp } from '../proto/lib/img.mjs';
import * as S from './slideDark.shipped-m2.ts';

const part = process.argv[2] ?? 'a', pal = process.argv[3] ?? 'dark';
globalThis.__FILL = process.env.FILL ? JSON.parse(process.env.FILL) : undefined;
const C = await import(new URL(process.argv[4] ?? '../../../web-app/src/lib/slideDark.ts', import.meta.url).href);
const HERE = path.dirname(new URL(import.meta.url).pathname);
const dir = path.join(HERE, part === 'a' ? '../../../web-content/slides' : '../../../../comparc-b/web-content/slides');
const plans = JSON.parse(fs.readFileSync(path.join(dir, 'dark.json'), 'utf8')).slides;
const keys = fs.readdirSync(dir).filter((f) => /^L\d+-\d+\.webp$/.test(f)).map((f) => f.slice(0, -5))
  .sort((a, b) => { const [x, y] = a.slice(1).split('-').map(Number), [u, v] = b.slice(1).split('-').map(Number); return x - u || y - v; });
const tot = { neutral: 0, S: 0, G: 0, L: 0, M: 0, all: 0, px: 0 };
const per = [];
const dA = S.getDarkener(pal), dB = C.getDarkener(pal);
for (const key of process.env.KEYS ? process.env.KEYS.split(',') : keys) {
  const img = decodeWebp(path.join(dir, key + '.webp'));
  const n = img.w * img.h, src = new Uint8ClampedArray(n * 4);
  for (let p = 0; p < n; p++) { src[p * 4] = img.d[p * 3]; src[p * 4 + 1] = img.d[p * 3 + 1]; src[p * 4 + 2] = img.d[p * 3 + 2]; src[p * 4 + 3] = 255; }
  const plan = plans[key];
  const a = new Uint8ClampedArray(n * 4), b = new Uint8ClampedArray(n * 4);
  dA(src, a, img.w, img.h, plan); dB(src, b, img.w, img.h, plan);
  const m = plan && plan !== 'keep' && (plan.img?.length || plan.box?.length) ? S.keepMask(src, img.w, img.h, plan, 4) : null;
  const map = plan === 'keep' ? null : S.regionMap(src, img.w, img.h, m);
  let c = 0;
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) continue;
    c++;
    const r = src[i], g = src[i + 1], bl = src[i + 2];
    const mx = Math.max(r, g, bl), mn = Math.min(r, g, bl);
    if (mx - mn < 24 || (m && m[p])) tot.neutral++;
    else tot['SGLM'[map ? map.cls[p] : 0]]++;
  }
  tot.all += c; tot.px += n;
  per.push([key, c]);
}
console.log(part, pal, JSON.stringify(tot));
per.sort((x, y) => y[1] - x[1]);
console.log('most changed:', per.slice(0, 15).map(([k, c]) => `${k} ${c}`).join(', '));
console.log('slides changed:', per.filter((x) => x[1] > 0).length, 'of', per.length);
