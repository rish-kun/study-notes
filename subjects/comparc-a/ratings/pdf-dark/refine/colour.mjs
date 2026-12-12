// Colour pieces of the M2 prototype: the arithmetic of slideDark.ts that is
// not exported there (copied as it is, so the numbers agree), with the rim
// table generalised to take a luminance rule.
import { FOLD, PALETTES, paramsFor, warpHue, rimSource, relLuminance, hueDeg } from '../../../web-app/src/lib/slideDark.ts';

export { FOLD, PALETTES, paramsFor, warpHue, rimSource, relLuminance, hueDeg };

const fromLinF = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const TO_LIN = new Float64Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  TO_LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
function linToOklab(r, g, b) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function oklabToLin(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inGamut = (lin, e = 1e-5) =>
  lin[0] >= -e && lin[0] <= 1 + e && lin[1] >= -e && lin[1] <= 1 + e && lin[2] >= -e && lin[2] <= 1 + e;
export const unhex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
export const hex = (v) => '#' + v.toString(16).padStart(6, '0');
export const rgbOf = (v) => [v >> 16, (v >> 8) & 255, v & 255];
export const lum = (v) => relLuminance(v >> 16, (v >> 8) & 255, v & 255);
export const ratio = (y1, y2) => (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);

/** slideDark.ts hueAtLuminance, unchanged. */
export function hueAtLuminance(h, Y, maxC) {
  const ca = Math.cos(h), sa = Math.sin(h);
  const at = (L, C) => oklabToLin(L, C * ca, C * sa);
  const lumOf = (lin) => 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  const solveL = (C) => {
    let lo = 0, hi = 1.2;
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2;
      if (lumOf(at(m, C)) < Y) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  const ok = (C) => inGamut(at(solveL(C), C));
  let C = maxC;
  if (!ok(C)) {
    let lo = 0, hi = maxC;
    for (let i = 0; i < 16; i++) {
      const m = (lo + hi) / 2;
      if (ok(m)) lo = m;
      else hi = m;
    }
    C = lo;
  }
  const lin = at(solveL(C), C);
  return [
    fromLinF(Math.min(1, Math.max(0, lin[0]))),
    fromLinF(Math.min(1, Math.max(0, lin[1]))),
    fromLinF(Math.min(1, Math.max(0, lin[2]))),
  ];
}

/**
 * A rim table (1532 * 3 floats, as buildRim) from a luminance rule.
 *   lumOf(rel, i): the luminance of entry i, rel = 0 for blue .. 1 for yellow
 *   warp: hue warp anchors; chromaGain: chroma limit as a multiple of the source's
 */
export function buildRimWith(lumOf, warp, chromaGain = 1) {
  const N = 1530;
  const rim = new Float64Array((N + 2) * 3);
  for (let i = 0; i <= N; i++) {
    const q = rimSource(i);
    const lab = linToOklab(TO_LIN[q[0]], TO_LIN[q[1]], TO_LIN[q[2]]);
    const C = Math.hypot(lab[1], lab[2]);
    const h = hueDeg(q[0], q[1], q[2]);
    const yq = relLuminance(q[0], q[1], q[2]);
    const rel = Math.min(1, Math.max(0, (yq - 0.0722) / (0.9278 - 0.0722)));
    const c = hueAtLuminance((warpHue(h, warp) * Math.PI) / 180, lumOf(rel, i), C * chromaGain);
    rim[i * 3] = c[0] * 255;
    rim[i * 3 + 1] = c[1] * 255;
    rim[i * 3 + 2] = c[2] * 255;
  }
  rim.copyWithin((N + 1) * 3, N * 3, N * 3 + 3);
  return rim;
}

const clamp8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

/** slideDark.ts foldWith, unchanged: (r, g, b) to 0xRRGGBB for one rim. */
export function foldWith(bgHex, fgHex, P, rim) {
  const B = unhex(bgHex);
  const F = unhex(fgHex);
  const { cover, toe, core0, core1, white, black, gamma } = P;
  const cov = (a) => {
    if (cover === 1 || a <= 0) return a;
    const p = a ** cover;
    if (a >= toe) return p;
    const t = a / toe;
    return a + (p - a) * (t * t * (3 - 2 * t));
  };
  return (r, g, b) => {
    const mx = r > g ? (r > b ? r : b) : g > b ? g : b;
    const mn = r < g ? (r < b ? r : b) : g < b ? g : b;
    const c = mx - mn;
    let s = 0;
    if (c > core0) {
      if (c >= core1) s = 1;
      else {
        const t = (c - core0) / (core1 - core0);
        s = t * t * (3 - 2 * t);
      }
    }
    let g0 = 0, g1 = 0, g2 = 0;
    if (s < 1) {
      const y = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const ag = cov(Math.min(1, (1 - Math.min(1, y / white)) / (1 - black)));
      g0 = B[0] + (F[0] - B[0]) * ag;
      g1 = B[1] + (F[1] - B[1]) * ag;
      g2 = B[2] + (F[2] - B[2]) * ag;
      if (s === 0) return (clamp8(g0) << 16) | (clamp8(g1) << 8) | clamp8(g2);
    }
    const w = Math.min(1, mn / 255 / white);
    const k = Math.min(1, (1 - mx / 255) / (1 - black));
    let idx;
    if (mx === r) idx = g >= b ? ((g - mn) / c) * 255 : 1530 - ((b - mn) / c) * 255;
    else if (mx === g) idx = r >= b ? 510 - ((r - mn) / c) * 255 : 510 + ((b - mn) / c) * 255;
    else idx = g >= r ? 1020 - ((g - mn) / c) * 255 : 1020 + ((r - mn) / c) * 255;
    const i0 = Math.floor(idx);
    const ft = idx - i0;
    const o = i0 * 3;
    const q0 = rim[o] + (rim[o + 3] - rim[o]) * ft;
    const q1 = rim[o + 1] + (rim[o + 4] - rim[o + 1]) * ft;
    const q2 = rim[o + 2] + (rim[o + 5] - rim[o + 2]) * ft;
    const cc = c / 255;
    const v = cc / (cc + k);
    const u = 1 - (1 - v) ** gamma;
    const a = cov(1 - w);
    let o0 = B[0] + (F[0] + (q0 - F[0]) * u - B[0]) * a;
    let o1 = B[1] + (F[1] + (q1 - F[1]) * u - B[1]) * a;
    let o2 = B[2] + (F[2] + (q2 - F[2]) * u - B[2]) * a;
    if (s < 1) {
      o0 = g0 * (1 - s) + o0 * s;
      o1 = g1 * (1 - s) + o1 * s;
      o2 = g2 * (1 - s) + o2 * s;
    }
    return (clamp8(o0) << 16) | (clamp8(o1) << 8) | clamp8(o2);
  };
}
