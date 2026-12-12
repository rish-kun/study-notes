// Text on fills at panel size: the slide is averaged down to 350 px wide, then in each
// region (a rectangle inside one fill, 1280 px coordinates) the fill is the region's
// median luminance, and
//   ink  = mean over the region's pixels of how far each is from the fill toward the text
//          colour, as a share of the way (0 none .. 1 every pixel solid text). For the
//          original the text colour is black, for the dark passes F.
//   p95  = contrast ratio of the 95th percentile pixel (the brightest text, dark passes;
//          the darkest for the original) against the fill
//   fill = the fill colour at 1:1 (the region's most common pixel) and its ratio against F
//   F1   = contrast ratio of F on the 1:1 fill
//   FILL='{...}' node refine2/metric.mjs [palette]
import { loadSlide, toRgb, resize } from '../refine/lib.mjs';
import * as S from './slideDark.shipped-m2.ts';

const pal = process.argv[2] ?? 'dark';
globalThis.__FILL = process.env.FILL ? JSON.parse(process.env.FILL) : undefined;
const C = await import(new URL(process.env.CAND || '../../../web-app/src/lib/slideDark.ts', import.meta.url).href);
export const REGIONS = {
  'L14-12': { IF: [452, 236, 670, 32], ID: [452, 276, 670, 56], EX: [452, 341, 400, 52], MEM: [452, 402, 400, 58], WB: [620, 471, 230, 18] },
  'L1-6': { upper: [345, 255, 340, 200], lower: [270, 520, 580, 110] },
  'L7-9': { box: [880, 320, 380, 120] },
  'L1-31': { green: [120, 400, 250, 120] },
};
const Fhex = S.PALETTES[pal].fg;
const F = [1, 3, 5].map((i) => parseInt(Fhex.slice(i, i + 2), 16));
const YF = S.relLuminance(F[0], F[1], F[2]);
const lum = (d, i) => S.relLuminance(d[i], d[i + 1], d[i + 2]);
function stats(full, img, rect, dark) {
  const f = 350 / full.w;
  const x0 = Math.ceil(rect[0] * f), y0 = Math.ceil(rect[1] * f), x1 = Math.floor((rect[0] + rect[2]) * f), y1 = Math.floor((rect[1] + rect[3]) * f);
  const ys = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) ys.push(lum(img.d, (y * img.w + x) * 3));
  ys.sort((a, b) => a - b);
  const Yf = ys[ys.length >> 1];
  const Yt = dark ? YF : 0;
  let ink = 0;
  for (const y of ys) ink += Math.min(1, Math.max(0, (y - Yf) / (Yt - Yf)));
  const p = dark ? ys[Math.floor(ys.length * 0.95)] : ys[Math.floor(ys.length * 0.05)];
  // the fill at 1:1: the most common colour of the region
  const cnt = new Map();
  for (let y = rect[1]; y < rect[1] + rect[3]; y++) for (let x = rect[0]; x < rect[0] + rect[2]; x++) {
    const i = (y * full.w + x) * 3, k = (full.d[i] << 16) | (full.d[i + 1] << 8) | full.d[i + 2];
    cnt.set(k, (cnt.get(k) ?? 0) + 1);
  }
  const fk = [...cnt].sort((a, b) => b[1] - a[1])[0][0];
  const Y1 = S.relLuminance(fk >> 16, (fk >> 8) & 255, fk & 255);
  return { ink: ink / ys.length, p95: S.contrastRatio(p, Yf), fill: fk.toString(16).padStart(6, '0'), F1: S.contrastRatio(YF, Y1) };
}
const rows = [];
for (const [key, regs] of Object.entries(REGIONS)) {
  const s = loadSlide(key);
  const run = (d) => { const dst = new Uint8ClampedArray(s.rgba.length); d(s.rgba, dst, s.w, s.h, s.plan); return toRgb(dst, s.w, s.h); };
  const A = run(S.getDarkener(pal)), B = run(C.getDarkener(pal));
  const ph = Math.round((s.h * 350) / s.w);
  const [pO, pA, pB] = [s.rgb, A, B].map((im) => resize(im, 350, ph));
  for (const [name, rect] of Object.entries(regs)) {
    const o = stats(s.rgb, pO, rect, false), a = stats(A, pA, rect, true), b = stats(B, pB, rect, true);
    rows.push([`${key} ${name}`, o, a, b]);
  }
}
const fmt = (v) => `ink ${v.ink.toFixed(3)} p95 ${v.p95.toFixed(2)} fill ${v.fill} F:fill ${v.F1.toFixed(2)}`;
console.log(`palette ${pal}, FILL ${process.env.FILL ?? '(none)'}`);
for (const [n, o, a, b] of rows) console.log(n.padEnd(12), '| orig ink', o.ink.toFixed(3), 'p95', o.p95.toFixed(2), '| M2', fmt(a), '| cand', fmt(b));
