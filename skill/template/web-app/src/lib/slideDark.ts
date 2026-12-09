// Dark slides: the pure transform (WP1 of ratings/pdf-dark/final/SPEC.md).
//
// A lecture slide is white paper with black ink and some colour. To show it in
// a dark theme every pixel goes through one function, the "fold" (SPEC 1.3):
// paper becomes the site's surface (B), black ink becomes the site's text (F),
// and a coloured pixel keeps its hue at a luminance chosen for that hue (the
// rim table), so a yellow fill turns into a deep amber that black text can
// still sit on, and blue text turns into a light blue that reads on B. Greys
// and colours mix on gamma encoded values, exactly as the reference does.
//
// What must not be folded (photographs, panels that are already dark) comes
// from the build as a short list of rectangles per slide (web-content/slides/
// dark.json, made by scripts/slide-dark.ts). keepMask() turns those into a per
// pixel mask, and the pass dims kept pixels the way styles/slides.css dims a
// slide today instead of folding them.
//
// One rim for every pixel gives a hue one luminance whether it is a hairline
// or a table cell, so the shipped pass is M2 (ratings/pdf-dark/refine/
// PROPOSAL.md): a region map gives each chromatic pixel a class, and each
// class has its own rim table, all folded by the same function:
//
//   S  stroke   ink under 7 px across (text, lines, arrows)        bright rim
//   M  band     ink 7 to 20 px across (highlight bands, outlines)  M's own rim
//   G  ground   the flat colour of ink 21 px or more across (a     deep rim, on the colour
//               fill), its edges and the text edges on it          scaled to the fill's shade
//   L  figure   chromatic ink of another colour on a ground        lifted rim
//
// A ground from a dark source colour (one that white text sits on) turns
// bright instead, by a polarity weight. The ground has a fold of its own
// (ratings/pdf-dark/impl/FILLTEXT-FIX.md): the anti-aliased edges of black text
// on a fill come out nearly solid text colour, because that text is small and
// the slide panel shows it at a third of its size; a tinted fill mixes less of
// the paper colour; and a lime keeps to green rather than olive. Paper, grey
// and black ink go through M's grey path whatever the class. The plain pass of one rim ("M", the first
// version) is still here: getDarkenerM. The page uses it when its pixels come
// from a noisy canvas, because noise flips M2's classes (PROPOSAL.md 6).
//
// The passes run on the main thread (lib/slideDarkUrl.ts), so they are
// memoised: the previous pixel's colour, then a direct mapped table of 65,536
// colours per rim, then the fold. Slides are mostly long runs of a few
// colours, and the map works on 2 by 2 cells that copy the cell before when
// it is the same colour, so a 1280 by 720 slide takes a few ms (more for a
// textured scan). The rim tables take about 30 ms each to build, so
// prepareRim() builds them a slice at a time, in idle time; the map's and the
// mask's buffers are kept between slides. encodeBmp() turns the result into a
// 24 bit BMP, which an <img> can show from a blob: URL without an asynchronous
// encode.
//
// Pure: no DOM and no node imports. The browser app and the build scripts both
// import it, and slideDark.check.ts holds the numbers it must give
// (scripts/fixtures/slide-dark/golden.json, made by the reference scripts in
// ratings/pdf-dark/final/scripts/ for M and ratings/pdf-dark/refine/ for M2).
// Any change to the arithmetic changes those hashes, so keep the order of
// operations as it is.

export const DARK_VERSION = 1;
export type Rect = [x: number, y: number, w: number, h: number];
export interface SlideRects { img?: Rect[]; cut?: Rect[]; box?: Rect[] }
/** 'keep': the whole slide is left alone. undefined: the whole slide is folded. */
export type SlidePlan = 'keep' | SlideRects;
export type PlanOverride = 'keep' | 'fold' | SlideRects;
/** The dark slide colours of the picker (lib/slideToneCore.ts DarkLook): each a paper and an ink. */
export type Palette = 'dark' | 'night' | 'dusk' | 'contrast';
export interface FoldParams {
  yDark: number; yLight: number; yPow: number; gamma: number; white: number; black: number;
  core0: number; core1: number; cover: number; toe: number; chromaGain: number; warp: [number, number][];
}
type Pixels = Uint8Array | Uint8ClampedArray;
type Vec3 = [number, number, number];

/* ----------------------------------------------------------------- colour */

const TO_LIN = new Float64Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  TO_LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
const fromLinF = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** WCAG 2 relative luminance of sRGB bytes. */
export function relLuminance(r: number, g: number, b: number): number {
  return 0.2126 * TO_LIN[r] + 0.7152 * TO_LIN[g] + 0.0722 * TO_LIN[b];
}
/** WCAG 2 contrast ratio of two relative luminances (either order). */
export function contrastRatio(y1: number, y2: number): number {
  return (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);
}

// OKLab (Ottosson), on linear sRGB
function linToOklab(r: number, g: number, b: number): Vec3 {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function oklabToLin(L: number, a: number, b: number): Vec3 {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const rgb8ToOklab = (r: number, g: number, b: number) => linToOklab(TO_LIN[r], TO_LIN[g], TO_LIN[b]);
const inGamut = (lin: Vec3, e = 1e-5) =>
  lin[0] >= -e && lin[0] <= 1 + e && lin[1] >= -e && lin[1] <= 1 + e && lin[2] >= -e && lin[2] <= 1 + e;
const unhex = (s: string): Vec3 => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

/** OKLab hue angle of sRGB bytes, in degrees 0..360. */
export function hueDeg(r: number, g: number, b: number): number {
  const lab = rgb8ToOklab(r, g, b);
  const h = (Math.atan2(lab[2], lab[1]) * 180) / Math.PI;
  return h < 0 ? h + 360 : h;
}
/** OKLab hue of a float colour (0..255 a channel), for the check's rim test. */
export function hueDegF(r: number, g: number, b: number): number {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const lab = linToOklab(lin(r), lin(g), lin(b));
  const h = (Math.atan2(lab[2], lab[1]) * 180) / Math.PI;
  return h < 0 ? h + 360 : h;
}

/**
 * The sRGB colour (floats 0..1) with OKLab hue h (radians), relative luminance
 * Y, and the largest chroma that fits sRGB, but no more than maxC. Two nested
 * bisections: lightness for the luminance, chroma for the gamut.
 */
function hueAtLuminance(h: number, Y: number, maxC: number): Vec3 {
  const ca = Math.cos(h), sa = Math.sin(h);
  const at = (L: number, C: number) => oklabToLin(L, C * ca, C * sa);
  const lumOf = (lin: Vec3) => 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  const solveL = (C: number) => {
    let lo = 0, hi = 1.2;
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2;
      if (lumOf(at(m, C)) < Y) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  const ok = (C: number) => inGamut(at(solveL(C), C));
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

/* -------------------------------------------------------------- constants */

/** The fold's constants (SPEC 1.3). A palette may override some of them. */
export const FOLD: FoldParams = {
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
  // Warm hue warp: OKLab hue of the source (degrees) and the shift (degrees),
  // piecewise linear between the anchors, 0 outside them. Turns darkened
  // yellow and gold into amber instead of olive.
  warp: [[29, 0], [55, -6], [86, -18], [110, -26], [126, -8], [136, 0]],
};

// bg and fg are the --surface and --text of the theme of that name; dim is
// what styles/slides.css does to an original shown in that colour, so a kept
// picture looks the same as the slide around it. Night has dimmer text, so
// its hue luminances are lower by the same factor: text on a fill keeps the
// contrast it has in Dark. Dusk's ink is as dim as Night's (luminance 0.652
// against 0.666), so it takes Night's hue luminances and M2 rims
// (ratings/themes/SPEC.md 4.3); Contrast is Dark's rules on black and white.
export const PALETTES: Record<Palette, { bg: string; fg: string; dim: number; fold: Partial<FoldParams>; rims?: Partial<M2Rims> }> = {
  dark: { bg: '#1c1f23', fg: '#e9e6e0', dim: 0.88, fold: {} },
  night: { bg: '#131416', fg: '#d8d5ce', dim: 0.7, fold: { yDark: 0.33, yLight: 0.1 } },
  dusk: { bg: '#26211c', fg: '#dcd2c2', dim: 0.85, fold: { yDark: 0.33, yLight: 0.1 }, rims: { sLo: 0.3, sHi: 0.5, fY: 0.078, lLo: 0.37, lHi: 0.54 } },
  contrast: { bg: '#000000', fg: '#ffffff', dim: 1, fold: {} },
};

/** The fold constants of a palette. */
export function paramsFor(palette: Palette): FoldParams {
  return { ...FOLD, ...PALETTES[palette].fold };
}

export interface M2Rims { sLo: number; sHi: number; fY: number; lLo: number; lHi: number }
export interface M2Params extends M2Rims {
  sPow: number; night: M2Rims;
  paperMin: number; rS: number; bandLo: number; r: number; slack: number; chromaMin: number; bins: number; rho: number;
  flatTol: number; block: number; minSolid: number; toneTol: number; liftDepth: number; hole: number; holeStroke: number;
  pol0: number; pol1: number;
  gInk: number; gToe: number; gLift: number; gWarp: [number, number][]; outline: number;
}

/** M2's version: 3 (M, the pass of one rim, is 1; 2 was M2 before the ground fold of refine2). golden.json's M2 values carry it. */
export const M2_VERSION = 3;

/**
 * M2's constants (refine/PROPOSAL.md 2). Lengths are for a 1280 px wide slide
 * and scale with the width (mapScale).
 */
export const M2: M2Params = {
  // rim luminance of a pure hue; rel is 0 for blue .. 1 for yellow
  sLo: 0.33, sHi: 0.58, sPow: 0.85, // stroke: max(M's own, sLo + (sHi - sLo) * rel ^ sPow)
  fY: 0.1, // ground: one luminance for every hue (5.5:1 under the text colour)
  lLo: 0.42, lHi: 0.62, // figure: max(M's own, lLo + (lHi - lLo) * rel)
  night: { sLo: 0.3, sHi: 0.5, fY: 0.078, lLo: 0.37, lHi: 0.54 },
  // region map
  paperMin: 235, // a pixel is ink when min(r, g, b) is under this
  rS: 3, // ink 2 rS + 1 across is a band; thinner ink is a stroke
  bandLo: 0.72, // share of ink in a square of 2 rS + 1 at which the band weight starts (it is 1 at a full square)
  r: 10, // ink at least 2 r + 1 across is a fill
  slack: 4, // a fill's classes reach this far past its squares (round shapes, tips)
  chromaMin: 24, // max - min at which a pixel has a hue class
  bins: 32, // hue classes round the rim
  rho: 3, // a solid patch: a square of radius rho of one hue class (give or take one)
  flatTol: 4, // flat: max channel within this of the four neighbours'
  block: 16, // block of the ground table
  minSolid: 24, // flat solid pixels of a hue and its two neighbours for a block to hold that ground
  toneTol: 24, // a ground pixel is at most this much more saturated than its patch
  liftDepth: 4, // a figure this deep in the ink is lifted
  hole: 48, holeStroke: 8, // a hole: paper whose runs along the row and the column are closed by ink at both
  // ends and at most hole long, the shorter at most holeStroke (a letter's stroke, not a white table cell)
  pol0: 0.06, pol1: 0.16, // source luminance of a ground: under pol0 bright, over pol1 deep
  // the ground's fold (refine2: FILLTEXT-FIX.md)
  gInk: 0.5, gToe: 0.15, // ink on a fill: its share of the text colour is (ink amount) ^ gInk, not ^ gamma (1.5),
  // so anti-aliased text edges come out nearly solid; below gToe it fades back to ^ gamma (noise in a fill)
  gLift: 0.75, // a tinted fill (some white in it) takes a + gLift * a^2 (1 - a) of its colour, not a, so it mixes less of B
  gWarp: [[29, 0], [55, -6], [86, -18], [110, -26], [118, 0], [128, 8], [145, 0]], // the ground rim's hue warp: M's for
  // reds to yellow, then lime turns toward green (a deep lime under M's warp is an olive)
  outline: 2, // a figure pixel beside band or stroke ink of its own hue is a fill's outline: M (this many layers)
};

/** The luminance rules of M2's three rims (stroke, ground, figure) for a palette. */
function m2Lums(palette: Palette, C: M2Params = M2): [RimLum, RimLum, RimLum] {
  const mY = mLum(paramsFor(palette));
  const n: M2Rims = palette === 'night' ? { ...C, ...C.night } : { ...C, ...(PALETTES[palette].rims ?? {}) };
  return [
    (rel) => Math.max(mY(rel), n.sLo + (n.sHi - n.sLo) * rel ** C.sPow),
    () => n.fY,
    (rel) => Math.max(mY(rel), n.lLo + (n.lHi - n.lLo) * rel),
  ];
}

/** M2's three rim tables of a palette, built now (prepareRim builds and caches them a slice at a time). */
export function buildRims(palette: Palette, C: M2Params = M2): { stroke: Float64Array; ground: Float64Array; figure: Float64Array } {
  const P = paramsFor(palette);
  const [s, g, f] = m2Lums(palette, C);
  return { stroke: buildRimWith(s, P.warp, P.chromaGain), ground: buildRimWith(g, C.gWarp, P.chromaGain), figure: buildRimWith(f, P.warp, P.chromaGain) };
}

/** The source hue shifted by the warp (degrees in, degrees out). */
export function warpHue(deg: number, warp: [number, number][]): number {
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

/** The source colour at rim position i (0..1530, order R Y G C B M), as bytes. */
export function rimSource(i: number): Vec3 {
  const s = Math.floor(i / 255) % 6;
  const t = i % 255;
  switch (s) {
    case 0: return [255, t, 0];
    case 1: return [255 - t, 255, 0];
    case 2: return [0, 255, t];
    case 3: return [0, 255 - t, 255];
    case 4: return [t, 0, 255];
    default: return [255, 0, 255 - t];
  }
}

/**
 * Rim table: 1531 entries of 3 floats (0..255), plus a spare copy of the last
 * so the interpolation at 1530 can read its neighbour (1532 * 3 in all). Entry
 * i is the colour a fully saturated source hue becomes: its OKLab hue (warped),
 * a luminance between yLight and yDark set by how bright the source hue is,
 * and the most chroma that fits.
 */
export function buildRim(p: FoldParams): Float64Array {
  return buildRimWith(mLum(p), p.warp, p.chromaGain);
}

/** M's luminance rule: yLight for the brightest pure hue (rel 1) to yDark for the darkest (rel 0). */
const mLum = (p: FoldParams) => (rel: number) => p.yLight + (p.yDark - p.yLight) * (1 - rel) ** p.yPow;

/** The luminance a rim gives a pure hue; rel is 0 for blue .. 1 for yellow. */
export type RimLum = (rel: number) => number;
const RIM_N = 1530;

/** Entry i of a rim table (see buildRim), written into rim. */
function rimEntry(lumOf: RimLum, warp: [number, number][], chromaGain: number, i: number, rim: Float64Array): void {
  const q = rimSource(i);
  const lab = rgb8ToOklab(q[0], q[1], q[2]);
  const C = Math.hypot(lab[1], lab[2]);
  const h = hueDeg(q[0], q[1], q[2]);
  const yq = relLuminance(q[0], q[1], q[2]);
  const rel = Math.min(1, Math.max(0, (yq - 0.0722) / (0.9278 - 0.0722)));
  const c = hueAtLuminance((warpHue(h, warp) * Math.PI) / 180, lumOf(rel), C * chromaGain);
  rim[i * 3] = c[0] * 255;
  rim[i * 3 + 1] = c[1] * 255;
  rim[i * 3 + 2] = c[2] * 255;
}
// the spare copy of the last entry
const rimEnd = (rim: Float64Array) => rim.copyWithin((RIM_N + 1) * 3, RIM_N * 3, RIM_N * 3 + 3);

/** A rim table (as buildRim) from any luminance rule, with M's hue warp and chroma limit. */
export function buildRimWith(lumOf: RimLum, warp: [number, number][], chromaGain = 1): Float64Array {
  const rim = new Float64Array((RIM_N + 2) * 3);
  for (let i = 0; i <= RIM_N; i++) rimEntry(lumOf, warp, chromaGain, i, rim);
  rimEnd(rim);
  return rim;
}

/* ------------------------------------------------------------------- fold */

const clamp8 = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

/**
 * The fold for explicit colours and constants (the reference's makeFold).
 * M2's ground fold also passes: lift, so a tinted colour (some white in it)
 * takes a + lift a^2 (1 - a) of its rim colour rather than a; and inkG, the
 * exponent of a darkened colour's share of F ((1 - v) ^ inkG rather than
 * ^ gamma), faded back to ^ gamma while the blackness k is under inkToe. Both
 * leave a neutral colour (the grey path) and a pure, undarkened hue alone.
 */
function foldWith(bgHex: string, fgHex: string, P: FoldParams, rim: Float64Array, lift = 0, inkG = 0, inkToe = 0) {
  const B = unhex(bgHex);
  const F = unhex(fgHex);
  const { cover, toe, core0, core1, white, black, gamma } = P;
  // coverage curve: a ^ cover, fading to the identity below the toe
  const cov = (a: number) => {
    if (cover === 1 || a <= 0) return a;
    const p = a ** cover;
    if (a >= toe) return p;
    const t = a / toe;
    return a + (p - a) * (t * t * (3 - 2 * t));
  };
  return (r: number, g: number, b: number): number => {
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
    let idx: number;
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
    let u = 1 - (1 - v) ** gamma;
    if (inkG !== 0 && k > 0) { // ink on a fill: (1 - v) ^ inkG, fading back to ^ gamma while k is under the toe
      const x = 1 - v;
      const p = x ** inkG;
      if (k >= inkToe) u = 1 - p;
      else { const t = k / inkToe, q = x ** gamma; u = 1 - (q + (p - q) * (t * t * (3 - 2 * t))); }
    }
    const a0 = cov(1 - w);
    const a = lift === 0 ? a0 : a0 + lift * a0 * a0 * (1 - a0);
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

// The rim tables of a palette, built on first use or by prepareRim: M's (24
// to 30 ms), then M2's stroke, ground and figure (about 30 ms each).
const RIMS = 4;
const rimTables: Partial<Record<Palette, (Float64Array | undefined)[]>> = {};
const tablesOf = (palette: Palette) => (rimTables[palette] ??= []);
const rimLums = (palette: Palette, t: number): RimLum => (t === 0 ? mLum(paramsFor(palette)) : m2Lums(palette)[t - 1]);
// the hue warp of table t: the ground rim (2) has its own
const warpOf = (palette: Palette, t: number) => (t === 2 ? M2.gWarp : paramsFor(palette).warp);
function rimTable(palette: Palette, t: number): Float64Array {
  const tabs = tablesOf(palette);
  const P = paramsFor(palette);
  return (tabs[t] ??= buildRimWith(rimLums(palette, t), warpOf(palette, t), P.chromaGain));
}
function rimFor(palette: Palette): Float64Array {
  return rimTable(palette, 0);
}

// a table part built by prepareRim: which table, its array, the next entry
const partial: Partial<Record<Palette, { t: number; rim: Float64Array; lum: RimLum; next: number }>> = {};

/**
 * Builds the rim tables of a palette (M's, then M2's three) `count` entries
 * at a time, 1531 a table, for idle time: a call of 200 entries is about 4 ms
 * in node. Returns true once the tables are built and cached, so that
 * getDarkener(palette) and getDarkenerM(palette) then only allocate their
 * memos. tables: how many to build, 4 (the default) for M2, 1 for M's alone.
 * The entries are the same numbers as buildRim's and buildRims'.
 */
export function prepareRim(palette: Palette, count: number, tables = RIMS): boolean {
  const tabs = tablesOf(palette);
  const P = paramsFor(palette);
  const want = Math.min(RIMS, Math.max(1, tables));
  const ready = () => {
    for (let t = 0; t < want; t++) if (!tabs[t]) return false;
    return true;
  };
  let left = Math.max(1, Math.floor(count));
  while (left > 0 && !ready()) {
    let job = partial[palette];
    if (!job) {
      let t = 0;
      while (tabs[t]) t++;
      job = partial[palette] = { t, rim: new Float64Array((RIM_N + 2) * 3), lum: rimLums(palette, t), next: 0 };
    }
    if (tabs[job.t]) { // built meanwhile by a first use
      delete partial[palette];
      continue;
    }
    const end = Math.min(RIM_N, job.next + left - 1);
    const warp = warpOf(palette, job.t);
    for (let i = job.next; i <= end; i++) rimEntry(job.lum, warp, P.chromaGain, i, job.rim);
    left -= end - job.next + 1;
    job.next = end + 1;
    if (job.next > RIM_N) {
      rimEnd(job.rim);
      tabs[job.t] = job.rim;
      delete partial[palette];
    }
  }
  return ready();
}

/** The cached rim tables of a palette, M's then M2's stroke, ground and figure (undefined: not built yet). For the checks. */
export function rimTablesOf(palette: Palette): readonly (Float64Array | undefined)[] {
  return tablesOf(palette).slice(0, RIMS);
}

/** M2's ground fold: the ground rim, heavier ink (gInk, gToe) and less of B in a tint (gLift). */
function groundFold(palette: Palette, C: M2Params, rim: Float64Array) {
  const pal = PALETTES[palette];
  return foldWith(pal.bg, pal.fg, paramsFor(palette), rim, C.gLift, C.gInk, C.gToe);
}

/** The pixel function of a palette: sRGB bytes in, 0xRRGGBB out. */
export function makeFold(palette: Palette): (r: number, g: number, b: number) => number {
  const pal = PALETTES[palette];
  return foldWith(pal.bg, pal.fg, paramsFor(palette), rimFor(palette));
}

/* -------------------------------------------------------------- keep mask */

// paper: light (Rec. 601 luma 180 or more) and close to neutral
const paperish = (d: Pixels, i: number) => {
  const r = d[i], g = d[i + 1], b = d[i + 2];
  const mx = r > g ? (r > b ? r : b) : g > b ? g : b;
  const mn = r < g ? (r < b ? r : b) : g < b ? g : b;
  return (r * 299 + g * 587 + b * 114) / 1000 >= 180 && mx - mn <= 64;
};

/** A rectangle rounded and clipped to the slide: [x0, y0, x1, y1], or null when empty. */
function clipSpan(r: Rect, w: number, h: number): [number, number, number, number] | null {
  const x0 = Math.max(0, Math.round(r[0])), y0 = Math.max(0, Math.round(r[1]));
  const x1 = Math.min(w, Math.round(r[0] + r[2])), y1 = Math.min(h, Math.round(r[1] + r[3]));
  return x1 > x0 && y1 > y0 ? [x0, y0, x1, y1] : null;
}

// keepMask's per box buffer, kept and cleared (a box can be most of a slide)
let boxScratch = new Uint8Array(0);
function boxBuf(n: number): Uint8Array {
  if (boxScratch.length < n) boxScratch = new Uint8Array(n);
  return boxScratch.subarray(0, n).fill(0);
}

/**
 * 1 where the pixel is left alone. step: 3 for RGB, 4 for RGBA.
 *   img: the inside is kept; on the outermost ring of pixels only what is not paper
 *   cut: cleared again
 *   box: kept, except the paper that reaches in from any of the four sides
 *        (the corners outside a rounded box)
 * Rectangles are clipped to the slide first. into: a buffer to reuse; when its
 * length is w * h it is cleared and returned instead of a new mask.
 */
export function keepMask(px: Pixels, w: number, h: number, plan: SlideRects, step: 3 | 4, into?: Uint8Array): Uint8Array {
  const m = into && into.length === w * h ? into.fill(0) : new Uint8Array(w * h);
  for (const r of plan.img ?? []) {
    const s = clipSpan(r, w, h);
    if (!s) continue;
    const [x0, y0, x1, y1] = s;
    for (let y = y0; y < y1; y++) {
      const edgeRow = y === y0 || y === y1 - 1;
      const row = y * w;
      for (let x = x0; x < x1; x++) {
        const ring = edgeRow || x === x0 || x === x1 - 1;
        if (!ring || !paperish(px, (row + x) * step)) m[row + x] = 1;
      }
    }
  }
  for (const r of plan.cut ?? []) {
    const s = clipSpan(r, w, h);
    if (!s) continue;
    for (let y = s[1]; y < s[3]; y++) m.fill(0, y * w + s[0], y * w + s[2]);
  }
  for (const r of plan.box ?? []) {
    const s = clipSpan(r, w, h);
    if (!s) continue;
    const [x0, y0, x1, y1] = s;
    const bw = x1 - x0, bh = y1 - y0;
    const out = boxBuf(bw * bh); // 1 = paper reaching in from a side
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1 && paperish(px, (y * w + x) * step); x++) out[(y - y0) * bw + x - x0] = 1;
      for (let x = x1 - 1; x >= x0 && paperish(px, (y * w + x) * step); x--) out[(y - y0) * bw + x - x0] = 1;
    }
    for (let x = x0; x < x1; x++) {
      for (let y = y0; y < y1 && paperish(px, (y * w + x) * step); y++) out[(y - y0) * bw + x - x0] = 1;
      for (let y = y1 - 1; y >= y0 && paperish(px, (y * w + x) * step); y--) out[(y - y0) * bw + x - x0] = 1;
    }
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      if (!out[y * bw + x]) m[(y0 + y) * w + x0 + x] = 1;
    }
  }
  return m;
}

/* --------------------------------------------------------------- the pass */

/** src and dst are RGBA of 4 * w * h bytes; they may be the same array. Throws on a wrong length. */
export type Darkener = (src: Pixels, dst: Pixels, w: number, h: number, plan: SlidePlan | undefined) => void;

/**
 * One slide through a pass, a step at a time, so the page can yield between
 * steps. start() checks the sizes and makes the keep mask; each step(rows)
 * then does one step of the region map (M2; the first step, the cells, in
 * bands of `rows` pixel rows), or writes the next `rows` rows, and returns
 * true once the slide is done. A step(Infinity) loop is the whole pass. Only
 * the latest run of a pass may be open: the mask and the map live in buffers
 * kept between slides, so step() throws when another start() has taken them.
 */
export interface PassRun { step(rows: number): boolean }
export type SteppedDarkener = Darkener & { start(src: Pixels, dst: Pixels, w: number, h: number, plan: SlidePlan | undefined): PassRun };

const HASH_BITS = 16;

function dimTable(palette: Palette): Uint8Array {
  const dimLut = new Uint8Array(256);
  const dim = PALETTES[palette].dim;
  for (let i = 0; i < 256; i++) dimLut[i] = Math.round(i * dim);
  return dimLut;
}

/** A Darkener with start(), from a function that sets up a run. */
function stepped(start: SteppedDarkener['start']): SteppedDarkener {
  const pass = ((src, dst, w, h, plan) => {
    const run = start(src, dst, w, h, plan);
    while (!run.step(Infinity));
  }) as SteppedDarkener;
  pass.start = start;
  return pass;
}

/** Byte buffers kept per length (three at most: a full slide, a thumbnail, one more). */
function keptBuffers(): (n: number) => Uint8Array {
  const kept = new Map<number, Uint8Array>();
  return (n) => {
    let b = kept.get(n);
    if (!b) {
      if (kept.size >= 3) kept.delete(kept.keys().next().value as number);
      kept.set(n, (b = new Uint8Array(n)));
    }
    return b;
  };
}

const sizeCheck = (src: Pixels, dst: Pixels, n: number) => {
  if (!(n > 0) || src.length !== 4 * n || dst.length !== src.length) throw new Error('slideDark: buffer size');
};
const hasKept = (plan: SlidePlan | undefined): plan is SlideRects => !!plan && plan !== 'keep' && !!(plan.img?.length || plan.box?.length);

/** A run of the whole slide kept: every pixel through the dim table. */
function keepRun(src: Pixels, dst: Pixels, w: number, h: number, dimLut: Uint8Array): PassRun {
  let y = 0;
  return {
    step(k) {
      const y1 = Math.min(h, y + Math.max(1, k));
      for (let i = 4 * y * w, e = 4 * y1 * w; i < e; i += 4) {
        dst[i] = dimLut[src[i]];
        dst[i + 1] = dimLut[src[i + 1]];
        dst[i + 2] = dimLut[src[i + 2]];
        dst[i + 3] = 255;
      }
      y = y1;
      return y >= h;
    },
  };
}

/* M: the pass of one rim */

const darkenersM: Partial<Record<Palette, SteppedDarkener>> = {};

/**
 * M's pass of a palette (the first version: every pixel through makeFold),
 * made on first use. The page uses it for pixels read from a noisy canvas.
 * Kept pixels are dimmed by the palette's dim, every other pixel goes through
 * the fold. The memo: the previous pixel's colour, then a direct mapped table
 * keyed by the packed colour, then the fold. Alpha is always written as 255.
 */
export function getDarkenerM(palette: Palette): SteppedDarkener {
  return (darkenersM[palette] ??= createDarkenerM(palette));
}

/** A new M pass with its own empty memo (getDarkenerM shares one per palette; this is for timings). */
export function createDarkenerM(palette: Palette): SteppedDarkener {
  const f = makeFold(palette);
  const keys = new Int32Array(1 << HASH_BITS).fill(-1);
  const vals = new Int32Array(1 << HASH_BITS);
  const dimLut = dimTable(palette);
  const masks = keptBuffers(); // the keep mask, kept between slides of one size
  let open = 0; // the number of the latest run: an older run has lost the mask
  return stepped((src, dst, w, h, plan) => {
    const n = w * h;
    sizeCheck(src, dst, n);
    if (plan === 'keep') return keepRun(src, dst, w, h, dimLut);
    const gen = ++open;
    // the mask reads src, so it is made before anything is written (src may be dst)
    const m = hasKept(plan) ? keepMask(src, w, h, plan, 4, masks(n)) : null;
    let lastKey = -1, lastVal = 0, y = 0;
    return {
      step(k) {
        if (m !== null && gen !== open) throw new Error('slideDark: another run took the buffers');
        const y1 = Math.min(h, y + Math.max(1, k));
        for (let p = y * w, i = 4 * p, e = y1 * w; p < e; p++, i += 4) {
          const r = src[i], g = src[i + 1], b = src[i + 2];
          if (m !== null && m[p] === 1) {
            dst[i] = dimLut[r];
            dst[i + 1] = dimLut[g];
            dst[i + 2] = dimLut[b];
            dst[i + 3] = 255;
            continue;
          }
          const key = (r << 16) | (g << 8) | b;
          let v: number;
          if (key === lastKey) v = lastVal;
          else {
            const hsh = Math.imul(key, 0x9e3779b1) >>> (32 - HASH_BITS);
            if (keys[hsh] === key) v = vals[hsh];
            else {
              v = f(r, g, b);
              keys[hsh] = key;
              vals[hsh] = v;
            }
            lastKey = key;
            lastVal = v;
          }
          dst[i] = v >> 16;
          dst[i + 1] = (v >> 8) & 255;
          dst[i + 2] = v & 255;
          dst[i + 3] = 255;
        }
        y = y1;
        return y >= h;
      },
    };
  });
}

/* M2: the region map */

// 255 * smoothstep((y - pol0) / (pol1 - pol0)) for y in 1/1024 steps
function polTable(C: M2Params): Uint8Array {
  const t = new Uint8Array(1025);
  for (let i = 0; i <= 1024; i++) {
    const x = Math.min(1, Math.max(0, (i / 1024 - C.pol0) / (C.pol1 - C.pol0)));
    t[i] = Math.round(255 * x * x * (3 - 2 * x));
  }
  return t;
}

/** The lengths of the map in cells (bs in pixels, minSolid in cells), for a slide w wide. */
export function mapScale(w: number, C: M2Params = M2) {
  const scale = w / 1280;
  const cs = w >= 800 ? 2 : 1;
  return {
    cs,
    rS: cs === 2 ? Math.max(1, Math.round((C.rS * scale - 1) / 2)) : Math.max(1, Math.round(C.rS * scale)),
    r: Math.max(2, Math.round((C.r * scale) / cs)),
    slack: Math.max(1, Math.round((C.slack * scale) / cs)),
    rho: Math.max(1, Math.floor((C.rho * scale) / cs)),
    liftDepth: Math.max(1, Math.round((C.liftDepth * scale) / cs)),
    hole: Math.max(4, Math.round((C.hole * scale) / cs)),
    holeStroke: Math.max(2, Math.round((C.holeStroke * scale) / cs)),
    bs: Math.max(4, Math.round(C.block * scale)), // pixels
    minSolid: Math.max(2, Math.round((C.minSolid * scale * scale) / (cs * cs))), // cells
  };
}

/** The ground tables per block and hue class (steps 6 to 8), kept with the map's buffers. */
interface BlockBufs {
  cnt: Uint32Array; sMn: Uint32Array; sMx: Uint32Array; sY: Float64Array;
  has: Uint8Array; gMn: Uint8Array; gMx: Uint8Array; gPol: Uint8Array;
  dHas: Uint8Array; dMn: Uint8Array; dMx: Uint8Array; dPol: Uint8Array; bPol: Int16Array;
}

/**
 * The region map of a slide, in buffers kept per slide size:
 *   cls: 0 S, 1 G, 2 L, 3 M      (per pixel)
 *   nmx: for G the max channel of its ground
 *   pol: for G and L the polarity weight, 0 (bright ground) .. 255 (deep ground); for M the band weight
 *   rows: 1 for the pixel rows that hold a pixel of a class other than S
 * The rest are the per cell scratch of regionMap (2 x 2 pixels at 800 px wide
 * or more, else one pixel).
 */
export interface M2Map {
  w: number; h: number; cw: number; ch: number;
  cls: Uint8Array; nmx: Uint8Array; pol: Uint8Array; rows: Uint8Array;
  cAll: Uint8Array; cAny: Uint8Array; cLab: Uint8Array; cLo: Uint8Array; cHi: Uint8Array; depth: Uint8Array; fs: Uint8Array;
  fb: Uint8Array; e1: Uint8Array; solid: Uint8Array; cCov: Uint8Array; bad: Uint8Array; cChr: Uint8Array;
  list: Int32Array; rAll: Uint8Array; rAny: Uint8Array;
  blocks: BlockBufs | null; bsOf: number; K1: number;
  /** the latest regionMap that wrote these buffers */
  gen: number;
}

// The map's buffers, kept per slide size (three sizes at most: full, thumbnail, one more).
// About 7 MB for 1280 x 720, and 3 MB of block tables once a slide has a fill.
const mapBufs = new Map<string, M2Map>();
function buffers(w: number, h: number, cs: number): M2Map {
  const id = w + 'x' + h;
  let s = mapBufs.get(id);
  if (!s) {
    const n = w * h, cw = Math.ceil(w / cs), ch = Math.ceil(h / cs), cn = cw * ch;
    const u8 = (k: number) => new Uint8Array(k);
    s = {
      w, h, cw, ch, cls: u8(n), nmx: u8(n), pol: u8(n), rows: u8(h),
      cAll: u8(cn), cAny: u8(cn), cLab: u8(cn), cLo: u8(cn), cHi: u8(cn), depth: u8(cn), fs: u8(cn),
      fb: u8(cn), e1: u8(cn), solid: u8(cn), cCov: u8(cn), bad: u8(cn), cChr: u8(cn),
      list: new Int32Array(n >> 2), rAll: u8(ch), rAny: u8(ch), blocks: null, bsOf: 0, K1: 0, gen: 0,
    };
    if (mapBufs.size >= 3) mapBufs.delete(mapBufs.keys().next().value as string);
    mapBufs.set(id, s);
  }
  return s;
}
/** The block tables of a map, cleared (the same as new ones). */
function blockBufs(B: M2Map, NB: number, K1: number, bs: number): BlockBufs {
  const k = NB * K1;
  let b = B.blocks;
  if (!b || b.cnt.length !== k || B.bsOf !== bs || B.K1 !== K1) {
    b = B.blocks = {
      cnt: new Uint32Array(k), sMn: new Uint32Array(k), sMx: new Uint32Array(k), sY: new Float64Array(k),
      has: new Uint8Array(k), gMn: new Uint8Array(k), gMx: new Uint8Array(k), gPol: new Uint8Array(k),
      dHas: new Uint8Array(k), dMn: new Uint8Array(k), dMx: new Uint8Array(k), dPol: new Uint8Array(k), bPol: new Int16Array(NB).fill(-1),
    };
    B.bsOf = bs;
    B.K1 = K1;
    return b;
  }
  b.cnt.fill(0); b.sMn.fill(0); b.sMx.fill(0); b.sY.fill(0);
  b.has.fill(0); b.gMn.fill(0); b.gMx.fill(0); b.gPol.fill(0);
  b.dHas.fill(0); b.dMn.fill(0); b.dMx.fill(0); b.dPol.fill(0); b.bPol.fill(-1);
  return b;
}

/** Chessboard distance through the cells of mask to the nearest zero of d, capped. rowHas: 1 for the rows that hold a mask cell. */
function spread(d: Uint8Array, mask: Uint8Array, w: number, h: number, cap: number, edge: number, rowHas: Uint8Array): void {
  for (let y = 0; y < h; y++) {
    if (rowHas[y] === 0) continue;
    const row = y * w, top = y > 0;
    for (let x = 0; x < w; x++) {
      const i = row + x;
      if (mask[i] === 0 || d[i] === 0) continue;
      let m = x > 0 ? d[i - 1] : edge;
      if (top) {
        let a = d[i - w];
        if (a < m) m = a;
        a = x > 0 ? d[i - w - 1] : edge;
        if (a < m) m = a;
        a = x < w - 1 ? d[i - w + 1] : edge;
        if (a < m) m = a;
      } else if (edge < m) m = edge;
      d[i] = m >= cap ? cap : m + 1;
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    if (rowHas[y] === 0) continue;
    const row = y * w, bot = y < h - 1;
    for (let x = w - 1; x >= 0; x--) {
      const i = row + x;
      const v = d[i];
      if (mask[i] === 0 || v === 0) continue;
      let m = x < w - 1 ? d[i + 1] : edge;
      if (bot) {
        let a = d[i + w];
        if (a < m) m = a;
        a = x < w - 1 ? d[i + w + 1] : edge;
        if (a < m) m = a;
        a = x > 0 ? d[i + w - 1] : edge;
        if (a < m) m = a;
      } else if (edge < m) m = edge;
      if (m + 1 < v) d[i] = m + 1;
    }
  }
}

let mapGen = 0;

/** The hue class of a colour: 0 paper, 1..K a hue class, K + 1 neutral ink. */
function labelOf(R: number, G: number, Bl: number, paperMin: number, chromaMin: number, K: number): number {
  const mx = R > G ? (R > Bl ? R : Bl) : G > Bl ? G : Bl;
  const mn = R < G ? (R < Bl ? R : Bl) : G < Bl ? G : Bl;
  if (mn >= paperMin) return 0;
  const c = mx - mn;
  if (c < chromaMin) return K + 1;
  let idx: number;
  if (mx === R) idx = G >= Bl ? ((G - mn) / c) * 255 : 1530 - ((Bl - mn) / c) * 255;
  else if (mx === G) idx = R >= Bl ? 510 - ((R - mn) / c) * 255 : 510 + ((Bl - mn) / c) * 255;
  else idx = G >= R ? 1020 - ((G - mn) / c) * 255 : 1020 + ((R - mn) / c) * 255;
  const k = Math.floor((idx * K) / 1530 + 0.5);
  return (k >= K ? k - K : k) + 1;
}

/**
 * A region map being made: its input, its lengths and the state carried from
 * one step to the next. Each step is a function of its own (one large
 * function was compiled and thrown away again and again by V8, and ran for
 * hundreds of ms in the interpreter on some slides), and the steps are where
 * the page may yield.
 */
interface MapRun {
  src: Pixels; w: number; h: number; keep: Uint8Array | null; keptRows: Uint8Array | null;
  C: M2Params; polT: Uint8Array; L: ReturnType<typeof mapScale>; K: number; B: M2Map; gen: number;
  words: Uint32Array | null;
  /** the next step (0 cells .. 6 fringe, 7 done) and, in step 0, the next row of cells */
  stage: number; cy: number;
  lastWord: number; lAll: number; lLab: number; lHi: number; lCov: number; inked: boolean;
  x0: number; x1: number; y0: number; y1: number; holes: boolean; nl: number;
  result: M2Map | null;
}

function mapBegin(src: Pixels, w: number, h: number, keep: Uint8Array | null, C: M2Params, polT: Uint8Array, keptRows: Uint8Array | null): MapRun {
  const L = mapScale(w, C);
  const B = buffers(w, h, L.cs);
  B.gen = ++mapGen;
  const { cAll, cAny, cLab, cCov, cChr, rAll, rAny } = B;
  cAll.fill(0); cAny.fill(0); cLab.fill(0); cCov.fill(0); cChr.fill(0); rAll.fill(0); rAny.fill(0);
  return {
    src, w, h, keep, keptRows, C, polT, L, K: C.bins, B, gen: B.gen,
    words: src.byteOffset % 4 === 0 ? new Uint32Array(src.buffer, src.byteOffset, w * h) : null,
    stage: 0, cy: 0, lastWord: -1, lAll: 0, lLab: 0, lHi: 0, lCov: 0, inked: false,
    x0: 0, x1: -1, y0: 0, y1: -1, holes: false, nl: 0, result: null,
  };
}

/**
 * The next step of a map, or (step 1) the cells of the next `rows` pixel rows.
 * Returns true once the map is done: run.result is then the map, or null when
 * every pixel is S.
 */
function mapStep(run: MapRun, rows: number): boolean {
  if (run.B.gen !== run.gen) throw new Error('slideDark: another map took the buffers');
  switch (run.stage) {
    case 0:
      if (mapCells(run, run.cy + Math.max(1, Math.ceil(rows / run.L.cs))) < run.B.ch) return false;
      if (!run.inked) return mapEnd(run, null);
      run.stage = 1;
      return false;
    case 1: {
      const res = mapBands(run);
      if (res !== 2) return mapEnd(run, res === 1 ? run.B : null);
      run.stage = 2;
      return false;
    }
    case 2: mapHoles(run); run.stage = 3; return false;
    case 3: mapSolid(run); run.stage = 4; return false;
    case 4: mapGrounds(run); run.stage = 5; return false;
    case 5: mapClasses(run); run.stage = 6; return false;
    case 6: mapFringe(run); return mapEnd(run, run.B);
    default: return true;
  }
}
function mapEnd(run: MapRun, result: M2Map | null): true {
  run.stage = 7;
  run.result = result;
  return true;
}

// 1. cells. cAny: some pixel is ink; cAll: every pixel is ink; cLab: the class of the
//    cell when all its pixels share one (hue classes give or take one), else 0;
//    cLo, cHi: the least and greatest max channel. A kept pixel makes the cell paper.
//    Most cells repeat the one before (paper, a flat fill), so a cell whose pixels all
//    equal the last uniform cell's colour copies its values. Rows of cells run.cy up to
//    cyEnd; returns the next row.
function mapCells(run: MapRun, cyEnd: number): number {
  const { src, w, h, keep, keptRows, words, K, B } = run;
  const { cs } = run.L;
  const K1 = K + 1;
  const { cw, ch, cAll, cAny, cLab, cLo, cHi, cCov, cChr, rAll, rAny } = B;
  const paperMin = run.C.paperMin, chromaMin = run.C.chromaMin;
  let { lastWord, lAll, lLab, lHi, lCov, inked } = run;
  const covUnit = 16 / (cs * cs); // a cell's ink is 0..16
  const fast = words !== null && cs === 2 && w % 2 === 0 && h % 2 === 0;
  const end = Math.min(ch, cyEnd);
  let cy = run.cy;
  for (; cy < end; cy++) {
    const py = cy * cs, py1 = Math.min(h - 1, py + cs - 1);
    let fp = py * w, fq = fp + w;
    // the keep mask is read only in the rows that a kept rectangle touches
    const kr = keep !== null && (keptRows === null || (keptRows[py] | keptRows[py1]) !== 0);
    let rowAll = 0, rowAny = 0;
    for (let cx = 0; cx < cw; cx++, fp += 2, fq += 2) {
      const c = cy * cw + cx;
      if (fast) {
        const w0 = words![fp];
        if (w0 === lastWord && words![fp + 1] === w0 && words![fq] === w0 && words![fq + 1] === w0
          && (!kr || (keep![fp] | keep![fp + 1] | keep![fq] | keep![fq + 1]) === 0)) {
          if (lAll === 1) { cAll[c] = 1; cAny[c] = 1; cLab[c] = lLab; cLo[c] = lHi; cHi[c] = lHi; cCov[c] = lCov; cChr[c] = lLab !== K1 ? 1 : 0; rowAll = 1; rowAny = 1; }
          continue;
        }
      }
      const px = cx * cs, px1 = Math.min(w - 1, px + cs - 1);
      const p0 = py * w + px;
      if (!fast && words !== null) {
        const w0 = words[p0];
        if (w0 === lastWord && (cs === 1 || (words[py * w + px1] === w0 && words[py1 * w + px] === w0 && words[py1 * w + px1] === w0))
          && (keep === null || (keep[p0] === 0 && (cs === 1 || (keep[py * w + px1] === 0 && keep[py1 * w + px] === 0 && keep[py1 * w + px1] === 0))))) {
          if (lAll === 1) { cAll[c] = 1; cAny[c] = 1; cLab[c] = lLab; cLo[c] = lHi; cHi[c] = lHi; cCov[c] = lCov; cChr[c] = lLab !== K1 ? 1 : 0; rowAll = 1; rowAny = 1; }
          continue;
        }
      }
      let all = 1, any = 0, lab = -1, lo = 255, hi = 0, same = true, cov = 0, chr = 0;
      const first = words !== null ? words[p0] : -2;
      for (let y = py; y <= py1; y++) for (let x = px; x <= px1; x++) {
        const p = y * w + x, i = p * 4;
        if (words !== null && words[p] !== first) same = false;
        if (keep !== null && keep[p] === 1) { all = 0; lab = 0; any = -9; continue; }
        const R = src[i], G = src[i + 1], Bl = src[i + 2];
        const l = labelOf(R, G, Bl, paperMin, chromaMin, K);
        if (l === 0) { all = 0; lab = 0; continue; }
        any++;
        if (l !== K1) chr = 1;
        const mx = R > G ? (R > Bl ? R : Bl) : G > Bl ? G : Bl;
        // how much ink: 1 at 32 levels under the paper threshold, in quarters (edges count less)
        const mn = R < G ? (R < Bl ? R : Bl) : G < Bl ? G : Bl;
        cov += mn <= paperMin - 32 ? 4 : ((paperMin - mn + 7) >> 3);
        if (mx < lo) lo = mx;
        if (mx > hi) hi = mx;
        if (lab === -1) lab = l;
        else if (lab !== 0 && l !== lab && (l === K1 || lab === K1 || !(l - lab === 1 || lab - l === 1 || l - lab === K - 1 || lab - l === K - 1))) lab = 0;
      }
      cAll[c] = all; cAny[c] = any > 0 ? 1 : 0; cLab[c] = all === 1 && lab > 0 ? lab : 0; cLo[c] = lo; cHi[c] = hi;
      cCov[c] = any > 0 ? cov * (covUnit / 4) : 0;
      cChr[c] = any > 0 ? chr : 0;
      if (all === 1) { inked = true; rowAll = 1; }
      if (any > 0) rowAny = 1;
      if (same && any >= 0 && words !== null) { lastWord = first; lAll = all; lLab = cLab[c]; lHi = hi; lCov = cCov[c]; } else lastWord = -1;
    }
    rAll[cy] = rowAll; rAny[cy] = rowAny;
  }
  run.lastWord = lastWord; run.lAll = lAll; run.lLab = lLab; run.lHi = lHi; run.lCov = lCov; run.inked = inked;
  run.cy = cy;
  return cy;
}

// 2. to 4. Returns 0 when every pixel is S, 1 when the map is done (bands, no fill), 2 when
// there are fills (the box of cells that hold one is in run.x0 .. run.y1).
function mapBands(run: MapRun): number {
  const { w, h, C, B } = run;
  const { cs, r, rS, slack, rho } = run.L;
  const { cw, ch, cls, pol, cAll, cAny, depth, fs, fb, rows, rAll, rAny, cCov } = B;
  const cn = cw * ch;
  // 2. depth: chessboard distance (in cells) to the nearest cell that is not all ink,
  //    capped at r + 1. The slide edge counts as ink.
  depth.set(cAll);
  cls.fill(0);
  rows.fill(0);
  spread(depth, cAll, cw, ch, r + 1, r + 1, rAll);
  // 3. the band weight (into fs, 0..255). At each all-ink cell: the ink in the square of
  //    2 rS + 1 cells round it, as a share of a full square (bandLo and under give 0, a
  //    full square 255). Every cell of that square then takes the greatest such weight, so
  //    the edge cells of a band get the weight of its middle. A weight, not a threshold: a
  //    line near the limit gets a colour between the stroke's and the band's, and noise
  //    cannot flip it.
  const full = 16 * (2 * rS + 1) * (2 * rS + 1), lo = C.bandLo * full;
  let anyS = false;
  fs.fill(0);
  for (let y = 0; y < ch; y++) {
    if (rAll[y] === 0) continue;
    const ya = y - rS < 0 ? 0 : y - rS, yb = y + rS >= ch ? ch - 1 : y + rS;
    const row = y * cw;
    for (let x = 0; x < cw; x++) {
      if (cAll[row + x] === 0) continue;
      const xa = x - rS < 0 ? 0 : x - rS, xb = x + rS >= cw ? cw - 1 : x + rS;
      let a = 0;
      for (let k = ya; k <= yb; k++) for (let j = k * cw + xa, e = k * cw + xb; j <= e; j++) a += cCov[j];
      if (a <= lo) continue;
      const t = Math.round((255 * (a - lo)) / (full - lo));
      anyS = true;
      for (let k = ya; k <= yb; k++) for (let j = k * cw + xa, e = k * cw + xb; j <= e; j++) if (fs[j] < t) fs[j] = t;
    }
  }
  if (!anyS) return 0;
  //    The large opening: a seed is the centre of an all-ink square of 2 r + 1 cells; fb is
  //    the distance through ink to the nearest seed.
  const reachB = r + slack, capB = reachB + 1;
  let anyB = false;
  for (let c = 0; c < cn; c++) {
    if (depth[c] > r) { fb[c] = 0; anyB = true; } else fb[c] = capB;
  }
  if (anyB) spread(fb, cAny, cw, ch, capB, capB, rAny);
  // 4. bands: every pixel of a cell with a band weight is M with that weight (in pol),
  //    until step 9 says otherwise.
  //    Also the box of cells that hold a fill.
  let x0 = cw, x1 = -1, y0 = ch, y1 = -1;
  for (let cy = 0; cy < ch; cy++) {
    const crow = cy * cw;
    for (let cx = 0; cx < cw; cx++) {
      const c = crow + cx;
      const wt = fs[c];
      if (wt === 0 || cAny[c] === 0) continue;
      const py = cy * cs, px = cx * cs;
      rows[py] = 1;
      if (cs === 2 && py + 1 < h) rows[py + 1] = 1;
      if (cs === 2) {
        const p = py * w + px;
        cls[p] = 3; pol[p] = wt;
        if (px + 1 < w) { cls[p + 1] = 3; pol[p + 1] = wt; }
        if (py + 1 < h) { cls[p + w] = 3; pol[p + w] = wt; if (px + 1 < w) { cls[p + w + 1] = 3; pol[p + w + 1] = wt; } }
      } else { cls[py * w + px] = 3; pol[py * w + px] = wt; }
      if (fb[c] <= reachB) {
        if (cx < x0) x0 = cx;
        if (cx > x1) x1 = cx;
        if (cy < y0) y0 = cy;
        y1 = cy;
      }
    }
  }
  if (!anyB || x1 < 0) return 1;
  const mg = rho + 1;
  run.x0 = Math.max(0, x0 - mg); run.y0 = Math.max(0, y0 - mg); run.x1 = Math.min(cw - 1, x1 + mg); run.y1 = Math.min(ch - 1, y1 + mg);
  return 2;
}

// 4b. holes. White text on a fill leaves paper inside it, which breaks the opening round
//     the text, so the fill would come out in two tones. A hole is a paper cell whose
//     paper run is closed by ink at both ends and at most `hole` long, along its row
//     and along its column, and at most holeStroke long along one of them (a letter:
//     not a gap between table cells, which runs out to the page, nor a white cell), and
//     at least three of the four closing cells hold chromatic ink (the fill itself: not
//     the pocket between black text and a table border). A fill that touches a hole,
//     and all ink joined to it, keeps M's colour: bad is the distance through ink to
//     such a hole, 255 when there is none.
function mapHoles(run: MapRun): void {
  const { x0, x1, y0, y1 } = run;
  const { r, slack, hole: holeMax, holeStroke: strokeMax } = run.L;
  const { cw, ch, cAny, cChr, fb, e1, bad, rAny } = run.B;
  const reachB = r + slack, capB = reachB + 1;
  for (let y = y0; y <= y1; y++) { // e1: the length of the closed paper run of the row, 0 when open or long
    const row = y * cw;
    let st = -1;
    for (let x = x0; x <= x1; x++) {
      const c = row + x;
      e1[c] = 0;
      if (cAny[c] === 0) { if (st < 0) st = x; continue; }
      if (st > x0 && x - st <= holeMax) { // the length, and in the top two bits how many of the two closing cells are chromatic
        const v = (x - st) | ((cChr[row + st - 1] + cChr[c]) << 6);
        for (let k = st; k < x; k++) e1[row + k] = v;
      }
      st = -1;
    }
  }
  let holes = false;
  bad.fill(255);
  for (let x = x0; x <= x1; x++) {
    let st = -1;
    for (let y = y0; y <= y1; y++) {
      const c = y * cw + x;
      if (cAny[c] === 0) { if (st < 0) st = y; continue; }
      if (st > y0 && y - st <= holeMax) {
        for (let k = st; k < y; k++) {
          const q = k * cw + x;
          const hl = e1[q] & 63;
          if (hl === 0 || (hl > strokeMax && y - st > strokeMax)) continue;
          if ((e1[q] >> 6) + cChr[(st - 1) * cw + x] + cChr[c] < 3) continue;
          // a hole. It counts when an ink cell beside it lies in a fill's slack, past the
          // fill's squares: there the hole has broken the opening. (A white line between
          // two table cells has full squares on both sides and does not count.)
          let f = x > 0 ? fb[q - 1] : capB;
          let hit = f > r && f <= reachB && cAny[q - 1] === 1;
          if (!hit && x < cw - 1) { f = fb[q + 1]; hit = f > r && f <= reachB && cAny[q + 1] === 1; }
          if (!hit) { f = fb[q - cw]; hit = f > r && f <= reachB && cAny[q - cw] === 1; }
          if (!hit) { f = fb[q + cw]; hit = f > r && f <= reachB && cAny[q + cw] === 1; }
          if (hit) { bad[q] = 0; holes = true; }
        }
      }
      st = -1;
    }
  }
  if (holes) spread(bad, cAny, cw, ch, 255, 255, rAny);
  run.holes = holes;
}

// 5. solid cells: every cell within rho has one class (hue classes give or take one).
//    A run along a row, then along a column of the row results.
function mapSolid(run: MapRun): void {
  const { x0, x1, y0, y1, K } = run;
  const K1 = K + 1;
  const { rho } = run.L;
  const { cw, cLab, e1, solid } = run.B;
  const need = 2 * rho + 1;
  for (let y = y0; y <= y1; y++) {
    const row = y * cw;
    let c = 0, rn = 0;
    for (let x = x0; x <= x1; x++) {
      const l = cLab[row + x];
      if (l === 0) { c = 0; rn = 0; } else if (c !== 0 && (l === c || (l !== K1 && c !== K1 && (l - c === 1 || c - l === 1 || l - c === K - 1 || c - l === K - 1)))) rn++;
      else { c = l; rn = 1; }
      if (x - rho >= x0) e1[row + x - rho] = rn >= need ? c : 0;
    }
    for (let x = Math.max(x0, x1 - rho + 1); x <= x1; x++) e1[row + x] = 0;
  }
  for (let x = x0; x <= x1; x++) {
    let c = 0, rn = 0;
    for (let y = y0; y <= y1; y++) {
      const l = e1[y * cw + x];
      if (l === 0) { c = 0; rn = 0; } else if (c !== 0 && (l === c || (l !== K1 && c !== K1 && (l - c === 1 || c - l === 1 || l - c === K - 1 || c - l === K - 1)))) rn++;
      else { c = l; rn = 1; }
      if (y - rho >= y0) solid[(y - rho) * cw + x] = rn >= need ? 1 : 0;
    }
    for (let y = Math.max(y0, y1 - rho + 1); y <= y1; y++) solid[y * cw + x] = 0;
  }
}

// 6. to 8. The grounds of the blocks.
function mapGrounds(run: MapRun): void {
  const { src, w, h, x0, x1, y0, y1, K, C, polT, B } = run;
  const K1 = K + 1;
  const { cs, r, bs, minSolid } = run.L;
  const { cw, ch, cLo, cHi, cLab, fb, solid } = B;
  // 6. flat cells (solid becomes 2): solid, inside a fill's squares, and the max channel
  //    within flatTol across the cell and against the four neighbouring cells. These are
  //    the flat colour of a fill, never a text edge. Per block and class: how many, and
  //    their summed min channel, max channel and luminance.
  const bw = Math.ceil(w / bs), bh = Math.ceil(h / bs), NB = bw * bh;
  const { cnt, sMn, sMx, sY, has, gMn, gMx, gPol, dHas, dMn, dMx, dPol, bPol } = blockBufs(B, NB, K1, bs);
  const ft = C.flatTol;
  for (let y = Math.max(1, y0); y <= Math.min(ch - 2, y1); y++) {
    const row = y * cw, brow = Math.floor((y * cs) / bs) * bw;
    for (let x = Math.max(1, x0); x <= Math.min(cw - 2, x1); x++) {
      const c = row + x;
      if (solid[c] === 0 || fb[c] > r) continue;
      const v = cHi[c];
      if (v - cLo[c] > ft) continue;
      let d = v - cHi[c - 1];
      if (d > ft || d < -ft) continue;
      d = v - cHi[c + 1];
      if (d > ft || d < -ft) continue;
      d = v - cHi[c - cw];
      if (d > ft || d < -ft) continue;
      d = v - cHi[c + cw];
      if (d > ft || d < -ft) continue;
      solid[c] = 2;
      const i = (y * cs * w + x * cs) * 4;
      const R = src[i], G = src[i + 1], Bl = src[i + 2];
      const o = (brow + Math.floor((x * cs) / bs)) * K1 + cLab[c] - 1;
      cnt[o]++;
      sMn[o] += R < G ? (R < Bl ? R : Bl) : G < Bl ? G : Bl;
      sMx[o] += v;
      sY[o] += 0.2126 * TO_LIN[R] + 0.7152 * TO_LIN[G] + 0.0722 * TO_LIN[Bl];
    }
  }
  // 7. the ground of a block and class, pooled with the two neighbouring hue classes
  //    (so a few flat cells of a figure cannot stand for the ground)
  const bx0 = Math.floor((x0 * cs) / bs), bx1 = Math.floor((x1 * cs) / bs), by0 = Math.floor((y0 * cs) / bs), by1 = Math.floor((y1 * cs) / bs);
  for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
    const b = by * bw + bx;
    for (let k = 0; k < K1; k++) {
      const o = b * K1 + k;
      let c = cnt[o], a = sMn[o], m = sMx[o], yy = sY[o];
      if (k < K) {
        const o1 = b * K1 + (k + 1 === K ? 0 : k + 1), o2 = b * K1 + (k === 0 ? K - 1 : k - 1);
        c += cnt[o1] + cnt[o2]; a += sMn[o1] + sMn[o2]; m += sMx[o1] + sMx[o2]; yy += sY[o1] + sY[o2];
      }
      if (c < minSolid) continue;
      has[o] = 1;
      gMn[o] = Math.round(a / c);
      gMx[o] = Math.round(m / c);
      gPol[o] = polT[Math.round((yy / c) * 1024)];
    }
  }
  // 8. reach: a block also takes the grounds of its eight neighbours. For the ground test
  //    the most saturated one counts (dMn); the shade and polarity are the darkest one's.
  //    bPol: the polarity of the largest ground in reach (the block's own counts four times).
  for (let by = Math.max(0, by0 - 1); by <= Math.min(bh - 1, by1 + 1); by++) for (let bx = Math.max(0, bx0 - 1); bx <= Math.min(bw - 1, bx1 + 1); bx++) {
    const to = (by * bw + bx) * K1;
    let best = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const yy = by + dy, xx = bx + dx;
      if (yy < by0 || yy > by1 || xx < bx0 || xx > bx1) continue;
      const so = (yy * bw + xx) * K1;
      const own = dy === 0 && dx === 0 ? 4 : 1;
      for (let k = 0; k < K1; k++) {
        if (has[so + k] === 0) continue;
        if (dHas[to + k] === 0) { dHas[to + k] = 1; dMx[to + k] = gMx[so + k]; dMn[to + k] = gMn[so + k]; dPol[to + k] = gPol[so + k]; }
        else {
          if (gMx[so + k] < dMx[to + k]) { dMx[to + k] = gMx[so + k]; dPol[to + k] = gPol[so + k]; }
          if (gMn[so + k] < dMn[to + k]) dMn[to + k] = gMn[so + k];
        }
        if (cnt[so + k] * own > best) { best = cnt[so + k] * own; bPol[by * bw + bx] = gPol[so + k]; }
      }
    }
  }
}

// 9. classes of the chromatic pixels in and round the fills
function mapClasses(run: MapRun): void {
  const { src, w, h, x0, x1, y0, y1, K, C, polT, B, holes } = run;
  const K1 = K + 1;
  const { cs, r, slack, bs, liftDepth } = run.L;
  const { cw, cls, nmx, pol, cAny, cLab, depth, fb, solid, bad, rows, list } = B;
  const { has, gMx, gPol, dHas, dMn, dMx, dPol, bPol } = B.blocks!;
  const bw = Math.ceil(w / bs);
  const reachB = r + slack;
  const paperMin = C.paperMin, chromaMin = C.chromaMin, tol = C.toneTol;
  let nl = 0, fKey = -1, fPol = 0, fMx = 0;
  for (let cy = y0; cy <= y1; cy++) {
    const crow = cy * cw;
    for (let cx = x0; cx <= x1; cx++) {
      const c = crow + cx;
      if (cAny[c] === 0) continue;
      if (holes && bad[c] < 255) { // ink joined to a fill with holes: M at full weight
        for (let y = cy * cs; y < Math.min(h, cy * cs + cs); y++) for (let x = cx * cs; x < Math.min(w, cx * cs + cs); x++) { cls[y * w + x] = 3; pol[y * w + x] = 255; }
        rows[cy * cs] = 1;
        if (cs === 2 && cy * cs + 1 < h) rows[cy * cs + 1] = 1;
        continue;
      }
      if (fb[c] > reachB) continue;
      const flat = solid[c] === 2 && cLab[c] !== K1;
      const deep = depth[c] >= liftDepth;
      for (let y = cy * cs; y < Math.min(h, cy * cs + cs); y++) {
        const brow = Math.floor(y / bs) * bw;
        for (let x = cx * cs; x < Math.min(w, cx * cs + cs); x++) {
          const p = y * w + x, i = p * 4;
          const R = src[i], G = src[i + 1], Bl = src[i + 2];
          const key = (R << 16) | (G << 8) | Bl;
          if (flat && key === fKey) { cls[p] = 1; nmx[p] = fMx; pol[p] = fPol; continue; } // as the flat pixel before
          const l = labelOf(R, G, Bl, paperMin, chromaMin, K);
          if (l === 0 || l === K1) continue; // paper and neutral ink keep the cell's class
          const mx = R > G ? (R > Bl ? R : Bl) : G > Bl ? G : Bl;
          if (flat) { // the flat colour of a fill: its own shade
            fKey = key; fMx = mx;
            fPol = polT[Math.round((0.2126 * TO_LIN[R] + 0.7152 * TO_LIN[G] + 0.0722 * TO_LIN[Bl]) * 1024)];
            cls[p] = 1; nmx[p] = mx; pol[p] = fPol;
            continue;
          }
          const b = brow + Math.floor(x / bs);
          const o = b * K1 + l - 1;
          if (dHas[o] === 1) {
            const mn = R < G ? (R < Bl ? R : Bl) : G < Bl ? G : Bl;
            const gx = has[o] === 1 ? gMx[o] : dMx[o];
            // ground: no more saturated than the patch, allowing for a mix with black (text edges)
            if (mn + tol >= (mx >= gx ? dMn[o] : (dMn[o] * mx) / gx)) {
              cls[p] = 1;
              nmx[p] = gx < mx ? mx : gx;
              pol[p] = has[o] === 1 ? gPol[o] : dPol[o];
              continue;
            }
          }
          if (bPol[b] >= 0 && deep) { cls[p] = 2; pol[p] = bPol[b]; nmx[p] = l; if (nl < list.length) list[nl++] = p; }
        }
      }
    }
  }
  run.nl = nl;
}

// 10. fringe: a figure pixel between a ground pixel and a figure pixel of another hue is
//     an anti-aliased mix of the two: it keeps M's colour (class 3). Marked 4 first so
//     the test does not depend on the order. (nmx holds the hue class of a figure pixel.)
function mapFringe(run: MapRun): void {
  const { w, h, K, nl, src, C } = run;
  const { cls, nmx, pol, list } = run.B;
  // 10a. outline: a figure pixel beside band or stroke ink of its own hue class (give or
  //      take one) is the inner edge of a fill's outline, not text on the fill (lifted, it
  //      was a pale line inside the outline). It keeps M's colour; C.outline layers. Pass n
  //      marks 5 + n, which the fringe test counts as a figure, as it was before the pass.
  for (let pass = 0; pass < C.outline; pass++) {
    for (let j = 0; j < nl; j++) {
      const p = list[j];
      if (cls[p] !== 2) continue;
      const x = p % w;
      if (x === 0 || x === w - 1 || p < w || p >= w * (h - 1)) continue;
      const l = nmx[p];
      for (let n4 = 0; n4 < 4; n4++) {
        const q = n4 === 0 ? p - 1 : n4 === 1 ? p + 1 : n4 === 2 ? p - w : p + w;
        const cq = cls[q];
        if (cq !== 3 && cq !== 0 && (cq < 5 || cq >= 5 + pass)) continue;
        const lq = labelOf(src[q * 4], src[q * 4 + 1], src[q * 4 + 2], C.paperMin, C.chromaMin, K);
        if (lq === 0 || lq === K + 1) continue;
        const dd = lq > l ? lq - l : l - lq;
        if (dd <= 1 || dd >= K - 1) { cls[p] = 5 + pass; break; }
      }
    }
  }
  for (let j = 0; j < nl; j++) {
    const p = list[j];
    const x = p % w;
    if (x === 0 || x === w - 1 || p < w || p >= w * (h - 1)) continue;
    if (cls[p - 1] !== 1 && cls[p + 1] !== 1 && cls[p - w] !== 1 && cls[p + w] !== 1) continue;
    const l = nmx[p];
    for (let n4 = 0; n4 < 4; n4++) {
      const q = n4 === 0 ? p - 1 : n4 === 1 ? p + 1 : n4 === 2 ? p - w : p + w;
      const cq = cls[q];
      if (cq !== 2 && cq < 4) continue;
      const dd = nmx[q] > l ? nmx[q] - l : l - nmx[q];
      if (dd > 1 && dd < K - 1) { cls[p] = 4; break; }
    }
  }
  for (let j = 0; j < nl; j++) if (cls[list[j]] >= 4) { cls[list[j]] = 3; pol[list[j]] = 255; }
}

/**
 * The classes of a slide (refine/PROPOSAL.md 3; the comments number the same
 * steps), into the kept buffers of its size. src is RGBA, keep the keep mask
 * or null, keptRows 1 for the pixel rows a kept rectangle touches (null: read
 * the mask in every row). Returns the buffers, or null when every pixel is S
 * (no ink on the slide is 7 px across). The buffers are good until the next
 * regionMap of the same size.
 */
export function regionMap(src: Pixels, w: number, h: number, keep: Uint8Array | null, C: M2Params = M2, polT: Uint8Array = polTable(C), keptRows: Uint8Array | null = null): M2Map | null {
  const run = mapBegin(src, w, h, keep, C, polT, keptRows);
  while (!mapStep(run, Infinity));
  return run.result;
}

/* M2: the pass */

const darkeners: Partial<Record<Palette, SteppedDarkener>> = {};

/**
 * The pass of a palette (M2), made on first use: builds the four rim tables
 * if prepareRim has not, and five memos of 65,536 entries that live as long
 * as the page. Kept pixels are dimmed by the palette's dim; every other pixel
 * goes through the fold of its class in the region map. Alpha is always
 * written as 255. Not re-entrant: the map's buffers are shared (one slide at
 * a time, on the main thread).
 */
export function getDarkener(palette: Palette): SteppedDarkener {
  return (darkeners[palette] ??= createDarkener(palette));
}

/**
 * A new M2 pass with its own empty memos (getDarkener shares one per palette;
 * this is for timings and checks). Five folds: stroke, the ground rim's plain
 * fold (a figure on a bright ground), figure, M's, and the ground's own.
 */
export function createDarkener(palette: Palette, C: M2Params = M2): SteppedDarkener {
  const pal = PALETTES[palette];
  const P = paramsFor(palette);
  const rimsOf = C === M2 ? [rimTable(palette, 1), rimTable(palette, 2), rimTable(palette, 3)] : (({ stroke, ground, figure }) => [stroke, ground, figure])(buildRims(palette, C));
  // 0 stroke, 1 the ground rim's plain fold (a figure on a bright ground), 2 figure, 3 M's, 4 the ground's own fold
  const folds = [foldWith(pal.bg, pal.fg, P, rimsOf[0]), foldWith(pal.bg, pal.fg, P, rimsOf[1]), foldWith(pal.bg, pal.fg, P, rimsOf[2]), makeFold(palette),
    groundFold(palette, C, rimsOf[1])];
  const keys = folds.map(() => new Int32Array(1 << HASH_BITS).fill(-1));
  const vals = folds.map(() => new Int32Array(1 << HASH_BITS));
  const polT = polTable(C);
  const dimLut = dimTable(palette);
  const masks = keptBuffers(); // the keep mask and its rows, kept between slides of one size
  const rowBufs = keptBuffers();
  let open = 0; // the number of the latest run: an older run has lost the mask
  const look = (t: number, key: number) => {
    const hsh = Math.imul(key, 0x9e3779b1) >>> (32 - HASH_BITS);
    const ks = keys[t];
    if (ks[hsh] === key) return vals[t][hsh];
    const v = folds[t](key >> 16, (key >> 8) & 255, key & 255);
    ks[hsh] = key;
    vals[t][hsh] = v;
    return v;
  };
  // a at t = 0, b at t = 255, per channel
  const mix = (a: number, b: number, t: number) => {
    const ar = a >> 16, ag = (a >> 8) & 255, ab = a & 255;
    return (Math.round(ar + (((b >> 16) - ar) * t) / 255) << 16) | (Math.round(ag + ((((b >> 8) & 255) - ag) * t) / 255) << 8)
      | Math.round(ab + (((b & 255) - ab) * t) / 255);
  };
  return stepped((src, dst, w, h, plan) => {
    const n = w * h;
    sizeCheck(src, dst, n);
    if (plan === 'keep') return keepRun(src, dst, w, h, dimLut);
    const gen = ++open;
    // the mask and the map read src, so they are made before anything is written (src may be dst)
    let m: Uint8Array | null = null;
    let keptRows: Uint8Array | null = null;
    if (hasKept(plan)) {
      m = keepMask(src, w, h, plan, 4, masks(n));
      // the pixel rows a kept rectangle touches (rounded as keepMask rounds them)
      keptRows = rowBufs(h).fill(0);
      for (const list of [plan.img, plan.box]) for (const q of list ?? []) {
        const a = Math.max(0, Math.round(q[1])), z = Math.min(h, Math.round(q[1] + q[3]));
        if (z > a) keptRows.fill(1, a, z);
      }
    }
    const mapRun = mapBegin(src, w, h, m, C, polT, keptRows);
    let mapped = false;
    let map: M2Map | null = null;
    let cls: Uint8Array | null = null, rows: Uint8Array | null = null, mpol: Uint8Array | null = null, nmx: Uint8Array | null = null;
    let lastKey = -1, lastVal = 0; // the previous stroke pixel
    let gKey = -1, gT = -1, gX = -1, gVal = 0; // the previous ground pixel
    let bKey = -1, bT = -1, bVal = 0; // the previous band pixel of part weight
    let y = 0;
    return {
      step(k) {
        if (m !== null && gen !== open) throw new Error('slideDark: another run took the buffers');
        if (!mapped) { // a step of the map; the rows follow once it is made
          if (!mapStep(mapRun, k)) return false;
          mapped = true;
          map = mapRun.result;
          if (map !== null) ({ cls, rows, pol: mpol, nmx } = map);
          return false;
        }
        if (map !== null && map.gen !== mapRun.gen) throw new Error('slideDark: another map took the buffers');
        const yEnd = Math.min(h, y + Math.max(1, k));
        for (let p = y * w, i = 4 * p; y < yEnd; y++) {
          const classed = rows !== null && rows[y] === 1;
          if (!classed) { // a row of strokes and paper only: M's loop with the stroke fold
            for (let x = 0; x < w; x++, p++, i += 4) {
              const r = src[i], g = src[i + 1], b = src[i + 2];
              if (m !== null && m[p] === 1) {
                dst[i] = dimLut[r];
                dst[i + 1] = dimLut[g];
                dst[i + 2] = dimLut[b];
                dst[i + 3] = 255;
                continue;
              }
              const key = (r << 16) | (g << 8) | b;
              if (key !== lastKey) {
                lastVal = look(0, key);
                lastKey = key;
              }
              dst[i] = lastVal >> 16;
              dst[i + 1] = (lastVal >> 8) & 255;
              dst[i + 2] = lastVal & 255;
              dst[i + 3] = 255;
            }
            continue;
          }
          for (let x = 0; x < w; x++, p++, i += 4) {
            const r = src[i], g = src[i + 1], b = src[i + 2];
            if (m !== null && m[p] === 1) {
              dst[i] = dimLut[r];
              dst[i + 1] = dimLut[g];
              dst[i + 2] = dimLut[b];
              dst[i + 3] = 255;
              continue;
            }
            const key = (r << 16) | (g << 8) | b;
            const c = cls![p];
            let v: number;
            if (c === 0) {
              if (key === lastKey) v = lastVal;
              else {
                v = look(0, key);
                lastKey = key;
                lastVal = v;
              }
            } else if (c === 3) {
              // band: M's colour, mixed with the stroke colour by the band weight
              const t = mpol![p];
              if (t === 255) v = look(3, key);
              else if (key === bKey && t === bT) v = bVal;
              else {
                v = mix(look(0, key), look(3, key), t);
                bKey = key; bT = t; bVal = v;
              }
            } else if (c === 1) {
              // ground: the colour scaled so that the ground's max channel is 255, through the
              // deep fold; mixed with the stroke colour when the ground is a dark one
              const t = mpol![p], gx = nmx![p];
              if (key === gKey && t === gT && gx === gX) v = gVal;
              else {
                let deep = 0;
                if (t !== 0) {
                  let k2 = key;
                  if (gx < 255) {
                    const r2 = Math.round((r * 255) / gx), g2 = Math.round((g * 255) / gx), b2 = Math.round((b * 255) / gx);
                    k2 = ((r2 > 255 ? 255 : r2) << 16) | ((g2 > 255 ? 255 : g2) << 8) | (b2 > 255 ? 255 : b2);
                  }
                  deep = look(4, k2);
                }
                v = t === 255 ? deep : t === 0 ? look(0, key) : mix(look(0, key), deep, t);
                gKey = key; gT = t; gX = gx; gVal = v;
              }
            } else {
              // figure: lifted on a deep ground, deep on a bright one
              const t = mpol![p];
              v = t === 255 ? look(2, key) : t === 0 ? look(1, key) : mix(look(1, key), look(2, key), t);
            }
            dst[i] = v >> 16;
            dst[i + 1] = (v >> 8) & 255;
            dst[i + 2] = v & 255;
            dst[i + 3] = 255;
          }
        }
        return y >= h;
      },
    };
  });
}

/**
 * The colour of a flat area of each class, for the contrast tables and the
 * goldens: stroke, band (M's) and the polarity of a colour; ground (a flat
 * fill of this colour); figure (chromatic ink of another colour on a ground
 * of polarity t). All 0xRRGGBB.
 */
export function classColours(palette: Palette, C: M2Params = M2) {
  const pal = PALETTES[palette];
  const P = paramsFor(palette);
  const rims = C === M2 ? { stroke: rimTable(palette, 1), ground: rimTable(palette, 2), figure: rimTable(palette, 3) } : buildRims(palette, C);
  const fS = foldWith(pal.bg, pal.fg, P, rims.stroke), fG = foldWith(pal.bg, pal.fg, P, rims.ground), fL = foldWith(pal.bg, pal.fg, P, rims.figure);
  const fF = groundFold(palette, C, rims.ground);
  const fM = makeFold(palette);
  const polT = polTable(C);
  const mixc = (a: number, b: number, t: number) => {
    const ch = (s: number) => { const x = (a >> s) & 255, y = (b >> s) & 255; return Math.round(x + ((y - x) * t) / 255); };
    return (ch(16) << 16) | (ch(8) << 8) | ch(0);
  };
  const polOf = (r: number, g: number, b: number) => polT[Math.round((0.2126 * TO_LIN[r] + 0.7152 * TO_LIN[g] + 0.0722 * TO_LIN[b]) * 1024)];
  const scaled = (r: number, g: number, b: number, gx: number) => {
    if (gx >= 255) return fF(r, g, b);
    const q = (v: number) => Math.min(255, Math.round((v * 255) / gx));
    return fF(q(r), q(g), q(b));
  };
  return {
    stroke: fS,
    band: fM,
    polarity: polOf,
    ground: (r: number, g: number, b: number) => {
      const t = polOf(r, g, b);
      return t === 255 ? scaled(r, g, b, Math.max(r, g, b)) : t === 0 ? fS(r, g, b) : mixc(fS(r, g, b), scaled(r, g, b, Math.max(r, g, b)), t);
    },
    figure: (r: number, g: number, b: number, t: number) => (t === 255 ? fL(r, g, b) : t === 0 ? fG(r, g, b) : mixc(fG(r, g, b), fL(r, g, b), t)),
  };
}

/* -------------------------------------------------------------------- BMP */

/** 24 bit BMP, bottom up, rows padded to 4 bytes, from RGBA. */
export function encodeBmp(rgba: Pixels, w: number, h: number): Uint8Array {
  const row = (w * 3 + 3) & ~3;
  const size = 54 + row * h;
  const out = new Uint8Array(size);
  const dv = new DataView(out.buffer);
  out[0] = 0x42; // 'B'
  out[1] = 0x4d; // 'M'
  dv.setUint32(2, size, true);
  dv.setUint32(10, 54, true); // pixel data offset
  dv.setUint32(14, 40, true); // BITMAPINFOHEADER
  dv.setInt32(18, w, true);
  dv.setInt32(22, h, true); // positive: bottom up
  dv.setUint16(26, 1, true); // planes
  dv.setUint16(28, 24, true); // bits a pixel
  dv.setUint32(34, row * h, true);
  dv.setInt32(38, 2835, true); // 72 dpi
  dv.setInt32(42, 2835, true);
  for (let y = 0; y < h; y++) {
    let o = 54 + (h - 1 - y) * row;
    let i = y * w * 4;
    for (let x = 0; x < w; x++, i += 4, o += 3) {
      out[o] = rgba[i + 2];
      out[o + 1] = rgba[i + 1];
      out[o + 2] = rgba[i];
    }
  }
  return out;
}

/* ------------------------------------------------------------------ plans */

// 1e-9 keeps 1280 * 0.3 = 384.00000000000006 from ceiling to 385
const EPS = 1e-9;

/** A plan for a scaled copy of the slide: x0 and y0 floored, x1 and y1 ceiled, clipped. */
export function scalePlan(plan: SlidePlan | undefined, sx: number, sy: number, w: number, h: number): SlidePlan | undefined {
  if (plan === undefined || plan === 'keep') return plan;
  const scale = (list: Rect[] | undefined): Rect[] | undefined => {
    if (!list) return undefined;
    const out: Rect[] = [];
    for (const r of list) {
      const x0 = Math.max(0, Math.floor(r[0] * sx + EPS)), y0 = Math.max(0, Math.floor(r[1] * sy + EPS));
      const x1 = Math.min(w, Math.ceil((r[0] + r[2]) * sx - EPS)), y1 = Math.min(h, Math.ceil((r[1] + r[3]) * sy - EPS));
      if (x1 > x0 && y1 > y0) out.push([x0, y0, x1 - x0, y1 - y0]);
    }
    return out;
  };
  const res: SlideRects = {};
  const img = scale(plan.img), cut = scale(plan.cut), box = scale(plan.box);
  if (img) res.img = img;
  if (cut) res.cut = cut;
  if (box) res.box = box;
  return res;
}

/** Median Rec. 601 luma under 110 (the build's dark page test, step 1 of SPEC 1.4). */
export function isDarkPage(px: Pixels, w: number, h: number, step: 3 | 4): boolean {
  const n = w * h;
  if (n <= 0) return false;
  const hist = new Uint32Array(256);
  for (let p = 0, i = 0; p < n; p++, i += step) hist[((px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000) | 0]++;
  let acc = 0;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= n / 2) return v < 110;
  }
  return false;
}

/**
 * The plan a slide is shown with: the author's override from notes.json wins
 * over the build's plan. 'fold' folds the whole slide (undefined), 'keep'
 * keeps it, and an object replaces the build's plan (a missing list is empty).
 */
export function resolvePlan(built: SlidePlan | undefined, over: PlanOverride | undefined): SlidePlan | undefined {
  if (over === undefined) return built;
  if (over === 'fold') return undefined;
  return over;
}

/**
 * A plan or override read from JSON: the value, or null when it is malformed.
 * undefined (no entry) stays undefined. 'fold' is accepted only with
 * allowFold (notes.json, not dark.json). An object may hold only img, cut and
 * box, each a list of four finite numbers; rectangles are rounded and clipped
 * to w by h, a rectangle wholly outside the slide is malformed, and empty
 * lists are left out.
 */
export function parsePlan(v: unknown, w: number, h: number, allowFold: boolean): PlanOverride | undefined | null {
  if (v === undefined) return undefined;
  if (v === 'keep') return 'keep';
  if (v === 'fold') return allowFold ? 'fold' : null;
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return null;
  const res: SlideRects = {};
  for (const [name, list] of Object.entries(v as Record<string, unknown>)) {
    if (name !== 'img' && name !== 'cut' && name !== 'box') return null;
    if (!Array.isArray(list)) return null;
    const rects: Rect[] = [];
    for (const r of list) {
      if (!Array.isArray(r) || r.length !== 4 || !r.every((n) => typeof n === 'number' && Number.isFinite(n))) return null;
      if (r[2] < 0 || r[3] < 0) return null;
      const s = clipSpan(r as Rect, w, h);
      if (!s) return null;
      rects.push([s[0], s[1], s[2] - s[0], s[3] - s[1]]);
    }
    if (rects.length) res[name] = rects;
  }
  return res;
}
