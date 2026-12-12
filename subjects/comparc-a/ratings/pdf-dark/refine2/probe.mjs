// Prints a window of a slide: source, M2 output and class, one pixel a line.
//   node refine2/probe.mjs <key> <x> <y> <w> [h]
import { loadSlide } from '../refine/lib.mjs';
import { getDarkener, regionMap, keepMask } from '../../../web-app/src/lib/slideDark.ts';

const [key, X, Y, W, H = '1'] = process.argv.slice(2);
const s = loadSlide(key);
const dst = new Uint8ClampedArray(s.rgba.length);
getDarkener('dark')(s.rgba, dst, s.w, s.h, s.plan);
const m = s.plan && s.plan !== 'keep' && (s.plan.img?.length || s.plan.box?.length) ? keepMask(s.rgba, s.w, s.h, s.plan, 4) : null;
const map = regionMap(s.rgba, s.w, s.h, m);
const hx = (d, i) => [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
for (let y = +Y; y < +Y + +H; y++) {
  const out = [];
  for (let x = +X; x < +X + +W; x++) {
    const p = y * s.w + x, i = p * 4;
    out.push(`${hx(s.rgba, i)}>${hx(dst, i)} ${map ? 'SGLM'[map.cls[p]] + map.pol[p] : '-'}`);
  }
  console.log(y, out.join(' | '));
}
