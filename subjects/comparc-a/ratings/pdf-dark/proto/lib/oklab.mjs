// sRGB <-> OKLab (Bjorn Ottosson, 2020) and a hue preserving gamut clip.
// All colour values are numbers in 0..1 unless a name says "8".

export const srgbToLinear = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
export const linearToSrgb = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);

// 8 bit sRGB -> linear, as a table
export const LIN8 = new Float64Array(256);
for (let i = 0; i < 256; i++) LIN8[i] = srgbToLinear(i / 255);

export function linearToOklab(r, g, b) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
export function oklabToLinear(L, a, b) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
export const rgb8ToOklab = (r, g, b) => linearToOklab(LIN8[r], LIN8[g], LIN8[b]);
export function hexToOklab(hex) {
  const n = parseInt(hex.slice(1), 16);
  return rgb8ToOklab(n >> 16, (n >> 8) & 255, n & 255);
}
export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const inGamut = (rgb, e = 0.0005) => rgb[0] >= -e && rgb[0] <= 1 + e && rgb[1] >= -e && rgb[1] <= 1 + e && rgb[2] >= -e && rgb[2] <= 1 + e;

// OKLab -> gamma sRGB (0..1), keeping L and hue and reducing chroma until the
// colour fits (bisection, 12 steps). Returns [r, g, b].
export function oklabToSrgbFit(L, a, b) {
  L = L < 0 ? 0 : L > 1 ? 1 : L;
  let rgb = oklabToLinear(L, a, b);
  if (!inGamut(rgb)) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklabToLinear(L, a * mid, b * mid))) lo = mid; else hi = mid;
    }
    rgb = oklabToLinear(L, a * lo, b * lo);
  }
  return [clampSrgb(rgb[0]), clampSrgb(rgb[1]), clampSrgb(rgb[2])];
}
// OKLab -> gamma sRGB with a plain per channel clip (hue may shift)
export function oklabToSrgbClip(L, a, b) {
  const rgb = oklabToLinear(L, a, b);
  return [clampSrgb(rgb[0]), clampSrgb(rgb[1]), clampSrgb(rgb[2])];
}
function clampSrgb(v) { return linearToSrgb(v < 0 ? 0 : v > 1 ? 1 : v); }

export const smoothstep = (e0, e1, x) => {
  const t = x <= e0 ? 0 : x >= e1 ? 1 : (x - e0) / (e1 - e0);
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a + (b - a) * t;
