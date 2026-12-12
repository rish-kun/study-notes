// The final pixel function ("M"): the fold of the colour proposal with
//   1. a warm hue warp, so darkened yellow and orange land on amber and burnt
//      orange (not olive and khaki),
//   2. a coverage exponent for faint strokes (E's GA),
//   3. everything else as the fold: HWB split, white and black points, chroma
//      coring, a rim table of hue targets, mixing in gamma encoded sRGB.
// Pure: no DOM, no node APIs. This file is the reference for src/lib/slideDark.ts.

// ------------------------------------------------------------------ colour
const TO_LIN = new Float64Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  TO_LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinF = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
export const lum8 = (r, g, b) => 0.2126 * TO_LIN[r] + 0.7152 * TO_LIN[g] + 0.0722 * TO_LIN[b];
export const contrast = (y1, y2) => (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);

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
export const rgb8ToOklab = (r, g, b) => linToOklab(TO_LIN[r], TO_LIN[g], TO_LIN[b]);
const inGamut = (lin, e = 1e-5) => lin[0] >= -e && lin[0] <= 1 + e && lin[1] >= -e && lin[1] <= 1 + e && lin[2] >= -e && lin[2] <= 1 + e;
export const unhex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
export const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

/** OKLab hue angle in degrees, 0..360. */
export function hueDeg(r, g, b) {
  const lab = rgb8ToOklab(r, g, b);
  const h = (Math.atan2(lab[2], lab[1]) * 180) / Math.PI;
  return h < 0 ? h + 360 : h;
}

/**
 * The sRGB colour (floats 0..1) with OKLab hue h (radians), relative luminance
 * Y, and the largest chroma that fits sRGB, but no more than maxC.
 */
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
  return at(solveL(C), C).map((v) => fromLinF(Math.min(1, Math.max(0, v))));
}

// --------------------------------------------------------------- constants
// fold: constants of FOLD that a palette overrides. Night has dimmer text, so
// its hue luminances are lower by the same factor: text on a fill keeps the
// contrast it has in Dark.
export const PALETTES = {
  dark: { bg: '#1c1f23', fg: '#e9e6e0', dim: 0.88, fold: {} },
  night: { bg: '#131416', fg: '#d8d5ce', dim: 0.7, fold: { yDark: 0.33, yLight: 0.1 } },
};
/** The fold constants of a palette. */
export const paramsFor = (palette, P = FOLD) => ({ ...P, ...PALETTES[palette].fold });

export const FOLD = {
  yDark: 0.4, // luminance given to the darkest pure hue (blue)
  yLight: 0.13, // luminance given to the brightest pure hues (yellow, cyan, green)
  yPow: 2.5, // how fast the luminance falls between them
  gamma: 1.5, // how fast a blackened hue goes toward the text colour
  white: 0.98, // white point
  black: 0.02, // black point
  core0: 3, // chroma coring range, byte levels
  core1: 12,
  cover: 0.8, // exponent on ink coverage (under 1 thickens faint strokes; 1 is exact coverage)
  toe: 0.1, // below this coverage the exponent fades out, so noise next to white is not amplified
  chromaGain: 1, // rim chroma limit, as a multiple of the source hue's chroma
  // Warm hue warp: OKLab hue of the source (degrees) -> hue shift (degrees).
  // Piecewise linear between the anchors, 0 outside them.
  warp: [
    [29, 0],
    [55, -6],
    [86, -18],
    [110, -26],
    [126, -8],
    [136, 0],
  ],
};

export function warpHue(deg, warp) {
  if (!warp || !warp.length) return deg;
  if (deg <= warp[0][0] || deg >= warp[warp.length - 1][0]) return deg;
  for (let i = 1; i < warp.length; i++) {
    if (deg <= warp[i][0]) {
      const [h0, d0] = warp[i - 1];
      const [h1, d1] = warp[i];
      return deg + d0 + ((d1 - d0) * (deg - h0)) / (h1 - h0);
    }
  }
  return deg;
}

/** Rim table: 1531 entries x 3 floats (0..255), position 0..1530 in order R Y G C B M. */
export function buildRim(P = FOLD) {
  const N = 1530;
  const rim = new Float64Array((N + 2) * 3);
  for (let i = 0; i <= N; i++) {
    const s = Math.floor(i / 255) % 6;
    const t = i % 255;
    const q = [
      [255, t, 0],
      [255 - t, 255, 0],
      [0, 255, t],
      [0, 255 - t, 255],
      [t, 0, 255],
      [255, 0, 255 - t],
    ][s];
    const lab = rgb8ToOklab(q[0], q[1], q[2]);
    const C = Math.hypot(lab[1], lab[2]);
    const h = hueDeg(q[0], q[1], q[2]);
    const yq = lum8(q[0], q[1], q[2]);
    const rel = Math.min(1, Math.max(0, (yq - 0.0722) / (0.9278 - 0.0722)));
    const Y = P.yLight + (P.yDark - P.yLight) * (1 - rel) ** P.yPow;
    const c = hueAtLuminance((warpHue(h, P.warp) * Math.PI) / 180, Y, C * P.chromaGain);
    rim[i * 3] = c[0] * 255;
    rim[i * 3 + 1] = c[1] * 255;
    rim[i * 3 + 2] = c[2] * 255;
  }
  // one spare entry so the interpolation at position 1530 can read i + 1
  rim[(N + 1) * 3] = rim[N * 3];
  rim[(N + 1) * 3 + 1] = rim[N * 3 + 1];
  rim[(N + 1) * 3 + 2] = rim[N * 3 + 2];
  return rim;
}

const clamp8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

/**
 * Returns f(r, g, b) -> packed 0xRRGGBB. bgHex is what white paper becomes,
 * fgHex what black ink becomes.
 */
export function makeFold(bgHex, fgHex, P = FOLD, rim = buildRim(P)) {
  const B = unhex(bgHex);
  const F = unhex(fgHex);
  // coverage curve: a ^ cover, fading to the identity below the toe
  const cov = (a) => {
    if (P.cover === 1 || a <= 0) return a;
    const p = a ** P.cover;
    if (a >= P.toe) return p;
    const t = a / P.toe;
    return a + (p - a) * (t * t * (3 - 2 * t));
  };
  return (r, g, b) => {
    const mx = r > g ? (r > b ? r : b) : g > b ? g : b;
    const mn = r < g ? (r < b ? r : b) : g < b ? g : b;
    const c = mx - mn;
    let s = 0;
    if (c > P.core0) {
      if (c >= P.core1) s = 1;
      else {
        const t = (c - P.core0) / (P.core1 - P.core0);
        s = t * t * (3 - 2 * t);
      }
    }
    let g0 = 0, g1 = 0, g2 = 0;
    if (s < 1) {
      const y = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const ag = cov(Math.min(1, (1 - Math.min(1, y / P.white)) / (1 - P.black)));
      g0 = B[0] + (F[0] - B[0]) * ag;
      g1 = B[1] + (F[1] - B[1]) * ag;
      g2 = B[2] + (F[2] - B[2]) * ag;
      if (s === 0) return (clamp8(g0) << 16) | (clamp8(g1) << 8) | clamp8(g2);
    }
    const w = Math.min(1, mn / 255 / P.white);
    const k = Math.min(1, (1 - mx / 255) / (1 - P.black));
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
    const u = 1 - (1 - v) ** P.gamma;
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
