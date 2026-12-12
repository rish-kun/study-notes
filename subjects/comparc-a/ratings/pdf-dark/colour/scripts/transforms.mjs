// The candidate colour transforms. Each maker returns f(r, g, b, out, o) that
// writes three bytes at out[o..o+2]. Inputs and outputs are sRGB 0..255.
import { TO_LIN, fromLin, fromLinF, toLin, linToOklab, oklabToLin, inGamut, rgbToOklab, lumF, unhex } from './lib.mjs';

const clamp8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

// --------------------------------------------------------------- prior art

/** Dark Reader filter mode: invert plus 180 degree hue rotation as one matrix. */
export function makeInvertHue() {
  return (r, g, b, out, o) => {
    const s = 255 - (2 * (r + g + b)) / 3;
    out[o] = clamp8(r + s);
    out[o + 1] = clamp8(g + s);
    out[o + 2] = clamp8(b + s);
  };
}

// CIELAB with a D50 white, as Chromium (dark_mode_lab_color_space.h) and Android (CanvasTransform.cpp) use.
const M_D50 = [0.4360747, 0.3850649, 0.1430804, 0.2225045, 0.7168786, 0.0606169, 0.0139322, 0.0971045, 0.7141733];
const M_D50_INV = [3.1338561, -1.6168667, -0.4906146, -0.9787684, 1.9161415, 0.033454, 0.0719453, -0.2289914, 1.4052427];
const WN = [0.964212, 1, 0.825188];
const labF = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
const labFi = (t) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));
/** Chromium auto dark and Android force dark: L* becomes min(110 - L*, 100), a* and b* kept. */
export function makeLabInvert() {
  return (r, g, b, out, o) => {
    const R = TO_LIN[r];
    const G = TO_LIN[g];
    const B = TO_LIN[b];
    const fx = labF((M_D50[0] * R + M_D50[1] * G + M_D50[2] * B) / WN[0]);
    const fy = labF((M_D50[3] * R + M_D50[4] * G + M_D50[5] * B) / WN[1]);
    const fz = labF((M_D50[6] * R + M_D50[7] * G + M_D50[8] * B) / WN[2]);
    let L = 116 * fy - 16;
    const a = 500 * (fx - fy);
    const bb = 200 * (fy - fz);
    L = Math.min(110 - L, 100);
    const fy2 = (L + 16) / 116;
    const X = labFi(fy2 + a / 500) * WN[0];
    const Y = labFi(fy2) * WN[1];
    const Z = labFi(fy2 - bb / 200) * WN[2];
    out[o] = fromLin(M_D50_INV[0] * X + M_D50_INV[1] * Y + M_D50_INV[2] * Z);
    out[o + 1] = fromLin(M_D50_INV[3] * X + M_D50_INV[4] * Y + M_D50_INV[5] * Z);
    out[o + 2] = fromLin(M_D50_INV[6] * X + M_D50_INV[7] * Y + M_D50_INV[8] * Z);
  };
}

/** zathura recolor with recolor-keephue (render.c, recolor_fast): grey end colours only. */
export function makeZathura(darkHex, lightHex) {
  // zathura names: "dark" colour is what black becomes, "light" is what white becomes
  const W = [0.3, 0.59, 0.11];
  const c1 = unhex(darkHex).map((v) => v / 255);
  const c2 = unhex(lightHex).map((v) => v / 255);
  const l1 = W[0] * c1[0] + W[1] * c1[1] + W[2] * c1[2];
  const l2 = W[0] * c2[0] + W[1] * c2[1] + W[2] * c2[2];
  const umax = (h, l, a, bnd) => {
    if (Math.abs(h[0]) < 1e-12 && Math.abs(h[1]) < 1e-12 && Math.abs(h[2]) < 1e-12) return 0;
    const lv = (l - a) / (bnd - a);
    let u = Infinity;
    let v = Infinity;
    for (let k = 0; k < 3; k++) {
      if (h[k] > 1e-12) {
        u = Math.min(Math.abs((1 - l) / h[k]), u);
        v = Math.min(Math.abs((1 - lv) / h[k]), v);
      } else if (h[k] < -1e-12) {
        u = Math.min(Math.abs(l / h[k]), u);
        v = Math.min(Math.abs(lv / h[k]), v);
      }
    }
    v = Math.abs(bnd - a) * v;
    return Math.min(u, v);
  };
  return (r, g, b, out, o) => {
    const rgb = [r / 255, g / 255, b / 255];
    let l = W[0] * rgb[0] + W[1] * rgb[1] + W[2] * rgb[2];
    const h = [rgb[0] - l, rgb[1] - l, rgb[2] - l];
    const u = umax(h, l, 0, 1);
    const s = Math.abs(u) > 1e-12 ? 1 / u : 0;
    l = l * (l2 - l1) + l1;
    const su = s * umax(h, l, l1, l2);
    out[o] = clamp8(255 * (l + su * h[0]));
    out[o + 1] = clamp8(255 * (l + su * h[1]));
    out[o + 2] = clamp8(255 * (l + su * h[2]));
  };
}

/** Plain OKLab lightness flip between the background and foreground lightness, hue and chroma kept (chroma cut to fit the gamut). */
export function makeOklabInvert(bgHex, fgHex) {
  const LB = rgbToOklab(...unhex(bgHex))[0];
  const LF = rgbToOklab(...unhex(fgHex))[0];
  return (r, g, b, out, o) => {
    const lab = rgbToOklab(r, g, b);
    const L = LF + (LB - LF) * lab[0];
    let lin = oklabToLin(L, lab[1], lab[2]);
    if (!inGamut(lin)) {
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 16; i++) {
        const m = (lo + hi) / 2;
        if (inGamut(oklabToLin(L, lab[1] * m, lab[2] * m))) lo = m;
        else hi = m;
      }
      lin = oklabToLin(L, lab[1] * lo, lab[2] * lo);
    }
    out[o] = fromLin(lin[0]);
    out[o + 1] = fromLin(lin[1]);
    out[o + 2] = fromLin(lin[2]);
  };
}

// ----------------------------------------------------- the proposed "fold"

/** Luminance of an OKLCH colour (linear sRGB weights), no clamping. */
function lumOfOklch(L, C, h) {
  const lin = oklabToLin(L, C * Math.cos(h), C * Math.sin(h));
  return [0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2], lin];
}

/**
 * The colour of the given OKLab hue with luminance Y and the largest chroma
 * that fits sRGB (but no more than maxC). Returns sRGB floats 0..1.
 */
export function hueAtLuminance(h, Y, maxC) {
  const solveL = (C) => {
    let lo = 0;
    let hi = 1.2;
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2;
      if (lumOfOklch(m, C, h)[0] < Y) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  const ok = (C) => inGamut(lumOfOklch(solveL(C), C, h)[1], 1e-5);
  let C = maxC;
  if (!ok(C)) {
    let lo = 0;
    let hi = maxC;
    for (let i = 0; i < 30; i++) {
      const m = (lo + hi) / 2;
      if (ok(m)) lo = m;
      else hi = m;
    }
    C = lo;
  }
  const lin = lumOfOklch(solveL(C), C, h)[1];
  return lin.map((v) => fromLinF(Math.min(1, Math.max(0, v))));
}

export const FOLD_DEFAULTS = {
  bg: '#1c1f23', // what white paper becomes
  fg: '#e9e6e0', // what black ink becomes
  yDark: 0.4, // luminance given to the darkest pure hue (blue, natural luminance 0.07)
  yLight: 0.16, // luminance given to the brightest pure hue (yellow, natural luminance 0.93)
  yPow: 2.5, // shape of the fall from yDark to yLight as the natural luminance rises
  chroma: 1, // chroma multiplier for the pure hues (1 keeps as much as fits)
  gamma: 1.5, // how fast a blackened hue goes to the foreground colour
  white: 1, // white point: whiteness at or above this is clean paper
  black: 0, // black point: blackness at or above 1 - black is solid ink
  core0: 0, // chroma (0..255) at or below which a pixel counts as grey
  core1: 0, // chroma at or above which a pixel is fully chromatic
  inkGamma: 1, // curve on grey ink coverage (below 1 strengthens faint lines)
};

/**
 * The fold. A pixel is split, as in HWB, into white paper (w = min channel),
 * black ink (k = 1 - max channel) and a pure hue (c = max - min). The paper
 * becomes the background colour, the black ink the foreground colour, and the
 * pure hue becomes the same OKLab hue at a luminance that is readable on the
 * background. The three are mixed back with the same weights, in gamma
 * encoded sRGB, the space the rasteriser blended anti-aliased edges in.
 */
export function makeFold(opts = {}) {
  const P = { ...FOLD_DEFAULTS, ...opts };
  const B = unhex(P.bg);
  const F = unhex(P.fg);
  // rim table: 6 * 255 pure hues (max = 255, min = 0), in order R Y G C B M
  const N = 1530;
  const rim = new Float64Array((N + 1) * 3);
  for (let i = 0; i <= N; i++) {
    const s = Math.floor(i / 255) % 6;
    const t = i % 255;
    const up = t;
    const dn = 255 - t;
    const q = [
      [255, up, 0],
      [dn, 255, 0],
      [0, 255, up],
      [0, dn, 255],
      [up, 0, 255],
      [255, 0, dn],
    ][s];
    const lab = rgbToOklab(q[0], q[1], q[2]);
    const C = Math.hypot(lab[1], lab[2]);
    const h = Math.atan2(lab[2], lab[1]);
    const yq = lumF(q[0] / 255, q[1] / 255, q[2] / 255);
    // natural luminance of the pure hues runs from 0.0722 (blue) to 0.9278 (yellow)
    const rel = Math.min(1, Math.max(0, (yq - 0.0722) / (0.9278 - 0.0722)));
    const Y = P.yLight + (P.yDark - P.yLight) * (1 - rel) ** P.yPow;
    const c = hueAtLuminance(h, Y, C * P.chroma);
    rim[i * 3] = c[0] * 255;
    rim[i * 3 + 1] = c[1] * 255;
    rim[i * 3 + 2] = c[2] * 255;
  }
  // curve for the grey ink coverage and the white and black points
  const wLut = new Float64Array(256); // whiteness after the white point
  for (let i = 0; i < 256; i++) wLut[i] = Math.min(1, i / 255 / P.white);
  const f = (r, g, b, out, o) => {
    const mx = r > g ? (r > b ? r : b) : g > b ? g : b;
    const mn = r < g ? (r < b ? r : b) : g < b ? g : b;
    const c = mx - mn;
    // chroma coring: below core0 the pixel is grey, above core1 untouched
    let s = c === 0 ? 0 : 1;
    if (c > 0 && c < P.core1) {
      const t = c <= P.core0 ? 0 : (c - P.core0) / (P.core1 - P.core0);
      s = t * t * (3 - 2 * t);
    }
    if (s === 0) {
      // grey: Rec. 601 luma as the grey level
      const y = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      let a = 1 - Math.min(1, y / P.white);
      if (P.black > 0) a = Math.min(1, a / (1 - P.black));
      if (P.inkGamma !== 1) a = a ** P.inkGamma;
      out[o] = clamp8(B[0] + (F[0] - B[0]) * a);
      out[o + 1] = clamp8(B[1] + (F[1] - B[1]) * a);
      out[o + 2] = clamp8(B[2] + (F[2] - B[2]) * a);
      return;
    }
    const w = wLut[mn];
    let k = 1 - mx / 255;
    if (P.black > 0) k = Math.min(1, k / (1 - P.black));
    // position on the rim
    let idx;
    if (mx === r) idx = g >= b ? ((g - mn) / c) * 255 : 1530 - ((b - mn) / c) * 255;
    else if (mx === g) idx = r >= b ? 510 - ((r - mn) / c) * 255 : 510 + ((b - mn) / c) * 255;
    else idx = g >= r ? 1020 - ((g - mn) / c) * 255 : 1020 + ((r - mn) / c) * 255;
    const i0 = Math.floor(idx);
    const ft = idx - i0;
    const q0 = rim[i0 * 3] + (rim[i0 * 3 + 3] - rim[i0 * 3]) * ft;
    const q1 = rim[i0 * 3 + 1] + (rim[i0 * 3 + 4] - rim[i0 * 3 + 1]) * ft;
    const q2 = rim[i0 * 3 + 2] + (rim[i0 * 3 + 5] - rim[i0 * 3 + 2]) * ft;
    // the ink: its value v (1 is the pure hue, 0 is black) decides how far it goes to the foreground
    const cc = c / 255;
    const v = cc / (cc + k);
    const u = 1 - (1 - v) ** P.gamma;
    let a = 1 - w;
    // the grey part of the ink coverage follows the same curve as pure grey
    if (P.inkGamma !== 1) a = a ** (1 + (P.inkGamma - 1) * (1 - u));
    let o0 = B[0] + (F[0] + (q0 - F[0]) * u - B[0]) * a;
    let o1 = B[1] + (F[1] + (q1 - F[1]) * u - B[1]) * a;
    let o2 = B[2] + (F[2] + (q2 - F[2]) * u - B[2]) * a;
    if (s < 1) {
      const y = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      let ag = 1 - Math.min(1, y / P.white);
      if (P.black > 0) ag = Math.min(1, ag / (1 - P.black));
      if (P.inkGamma !== 1) ag = ag ** P.inkGamma;
      o0 = (B[0] + (F[0] - B[0]) * ag) * (1 - s) + o0 * s;
      o1 = (B[1] + (F[1] - B[1]) * ag) * (1 - s) + o1 * s;
      o2 = (B[2] + (F[2] - B[2]) * ag) * (1 - s) + o2 * s;
    }
    out[o] = clamp8(o0);
    out[o + 1] = clamp8(o1);
    out[o + 2] = clamp8(o2);
  };
  f.rim = rim;
  f.params = P;
  return f;
}
