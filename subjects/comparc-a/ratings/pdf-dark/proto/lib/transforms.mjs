// Candidate dark transforms for slide images. Images are { w, h, d } RGB.
//
//   A  css        invert(1) hue-rotate(180deg), the rejected baseline
//   B  oklab      OKLab lightness remap, hue and chroma kept (clipped)
//   C  curve      B with a neutral toe curve, a chroma aware lightness band,
//                 hue preserving gamut fit and the theme tint
//   D  curve+reg  C, with photographs and already dark panels left alone
//   E  recomp     "unmix from paper, recomposite on dark" for everything drawn
//                 on paper, deep tones inside flat fills, photos left alone
//   F  sticker    E, but saturated fills keep their polarity (dimmed)
//   G  hybrid     E, but saturated fills shaped like a box keep their polarity
//
// Every per colour function is pure (rgb in, rgb out), so it can be baked
// into a 3D LUT or written as a fragment shader. D, E and F add one per slide
// analysis (analyse()) that yields a per pixel class map.
import {
  LIN8, linearToOklab, rgb8ToOklab, hexToOklab, hexToRgb,
  oklabToSrgbFit, oklabToSrgbClip, linearToSrgb, smoothstep, mix,
} from './oklab.mjs';

// ---------------------------------------------------------------- constants
export const THEMES = {
  dark: { paper: '#1c1f23', ink: '#e9e6e0' },   // site Dark: --surface, --text
  night: { paper: '#131416', ink: '#d6d3cd' },  // site Night: --surface, dimmer ink
};

export const K = {
  // C: neutral curve fN(t) = mix(S0 * t, t ^ GN, smoothstep(0, T0, t)), t = 1 - L
  C_S0: 0.6, C_T0: 0.10, C_GN: 0.80,
  // C: chromatic band LC = HI - (HI - LO) * L ^ P, weight smoothstep(C0, C1, chroma)
  C_HI: 0.84, C_LO: 0.46, C_P: 2.0, C0: 0.02, C1: 0.10,

  // stroke rule (E, F): the ink colour K found by unmixing gets lightness
  //   Lk >= SB_LO ? min(Lk, SB_HI) : SB_LO + SB_LIFT * (1 - Lk / SB_LO)
  SB_LO: 0.72, SB_HI: 0.86, SB_LIFT: 0.08,
  GA: 0.8,            // coverage exponent, under 1 thickens faint strokes (1.0 = exact coverage)
  CHROMA: 1.0,        // chroma scale before the gamut fit

  // fill rule (E, G): chromatic colours inside a fill keep their lightness
  // order on a raised floor:  LF = FILL_LO + (Li - FILL_LO) * (1 - L)
  FILL_LO: 0.46,
  // G: a saturated fill that covers this share of its bounding box is a "box"
  // (callout, table, logo) and keeps its look; other fills get the fill rule
  BOX_RECT: 0.80,
  // sticker rule (F) and protected regions: gamma value multiplied by this
  STICKER_DIM: 0.85,
  PROTECT_DIM: 0.88,  // the site's current brightness(0.88) for slides in Dark

  // analysis
  PAPER_MIN_SHARE: 0.05, // a light colour must cover this much to be the paper
  AP: 0.06,           // coverage under this is paper
  R: 6,               // half window (13 px square) of the fill opening
  PAPER_LOCAL: 0.40,  // a near white pixel is paper when this share of its window is near white
  CORE: 0.985,        // window share of non paper needed for a fill core
  PHOTO_MIN_AREA: 2500, PHOTO_MIN_SIDE: 80, // smaller pictures get the fill rule
  PHOTO_RECT: 0.75,   // a picture fills its bounding box
  PHOTO_N90: 8,       // colour clusters needed to cover 90 percent of a region
  PHOTO_LIGHT_MAX: 0.35, // a region that is mostly white is a document, not a photo
  DARK_MIN_AREA: 3000, DARK_MIN_SIDE: 28, // smaller dark blobs are bold glyphs
  FILL_MIN_AREA: 900, FILL_MIN_SIDE: 24,  // smaller blobs (bold glyphs) stay on the paper side
  DARK_SHARE: 0.60,   // region is "already dark" when this share has L under DARK_L
  DARK_L: 0.55,
  DARK_LIGHT_MIN: 0.015, // and at least this share is light (text on it)
  LIGHTON_INK_MAX: 0.01, // "light text on a coloured box": under this share of dark ink
  SAT_C: 0.07,        // chroma over this is "saturated"
  SAT_SHARE: 0.50,    // F: a fill is a sticker when this share of its non ink pixels is saturated
};

function themeLab(theme) {
  const t = THEMES[theme] ?? THEMES.dark;
  const p = hexToOklab(t.paper), i = hexToOklab(t.ink);
  return { p, i, pRgb: hexToRgb(t.paper), iRgb: hexToRgb(t.ink) };
}

// ------------------------------------------------- pure per colour functions
// each returns gamma sRGB 0..1

// A: CSS invert(1) then hue-rotate(180deg), both on gamma values
export function fA(r8, g8, b8) {
  const r = 1 - r8 / 255, g = 1 - g8 / 255, b = 1 - b8 / 255;
  const c = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  return [
    c(-0.574 * r + 1.43 * g + 0.144 * b),
    c(0.426 * r + 0.43 * g + 0.144 * b),
    c(0.426 * r + 1.43 * g - 0.856 * b),
  ];
}

// B: L' = Lmin + (Lmax - Lmin) * (1 - L), a and b kept, RGB clipped
export function makeB(theme = 'dark') {
  const T = themeLab(theme);
  return (r8, g8, b8) => {
    const [L, a, b] = rgb8ToOklab(r8, g8, b8);
    return oklabToSrgbClip(T.p[0] + (T.i[0] - T.p[0]) * (1 - L), a, b);
  };
}

// C: neutral toe curve + chromatic band + gamut fit + theme tint
export function makeC(theme = 'dark', k = K) {
  const T = themeLab(theme);
  return (r8, g8, b8) => {
    const [L, a, b] = rgb8ToOklab(r8, g8, b8);
    const C = Math.hypot(a, b);
    const t = Math.min(1, Math.max(0, 1 - L));
    const fN = mix(k.C_S0 * t, Math.pow(t, k.C_GN), smoothstep(0, k.C_T0, t));
    const LN = T.p[0] + (T.i[0] - T.p[0]) * fN;
    const LC = k.C_HI - (k.C_HI - k.C_LO) * Math.pow(Math.max(0, L), k.C_P);
    const s = smoothstep(k.C0, k.C1, C);
    const L2 = mix(LN, LC, s);
    // neutrals take the theme's own tint: paper tint at t = 0, ink tint at t = 1
    const ta = mix(T.p[1], T.i[1], fN) * (1 - s), tb = mix(T.p[2], T.i[2], fN) * (1 - s);
    return oklabToSrgbFit(L2, a * k.CHROMA + ta, b * k.CHROMA + tb);
  };
}

// Coverage of ink over paper W (gamma values 0..1): the smallest alpha for
// which P = (1 - alpha) * W + alpha * K has K inside the RGB cube.
function coverage(r, g, b, W) {
  let al = 0;
  const one = (p, w) => {
    const v = p < w ? (w - p) / w : p > w ? (p - w) / (1 - w) : 0;
    if (v > al) al = v;
  };
  one(r, W[0]); one(g, W[1]); one(b, W[2]);
  return al > 1 ? 1 : al;
}

// Stroke rule (E, F), for everything drawn on paper:
//   alpha = coverage(P, W);  K = W + (P - W) / alpha   (the pure ink colour)
//   K' = designed dark theme version of K (neutral -> theme ink, chromatic ->
//        same hue in the readable band)
//   P' = W' + alpha ^ GA * (K' - W')                    (gamma space)
export function makeStroke(theme = 'dark', W = [1, 1, 1], k = K) {
  const T = themeLab(theme);
  return (r8, g8, b8) => {
    const r = r8 / 255, g = g8 / 255, b = b8 / 255;
    const al = coverage(r, g, b, W);
    if (al < 1 / 512) return T.pRgb;
    const kr = Math.min(1, Math.max(0, W[0] + (r - W[0]) / al));
    const kg = Math.min(1, Math.max(0, W[1] + (g - W[1]) / al));
    const kb = Math.min(1, Math.max(0, W[2] + (b - W[2]) / al));
    const lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    const [Lk, ak, bk] = linearToOklab(lin(kr), lin(kg), lin(kb));
    const Ck = Math.hypot(ak, bk);
    const s = smoothstep(k.C0, k.C1, Ck);
    const Lb = Lk >= k.SB_LO ? Math.min(Lk, k.SB_HI) : k.SB_LO + k.SB_LIFT * (1 - Lk / k.SB_LO);
    const LT = mix(T.i[0], Lb, s);
    const K2 = oklabToSrgbFit(LT, ak * k.CHROMA + T.i[1] * (1 - s), bk * k.CHROMA + T.i[2] * (1 - s));
    const w = Math.pow(al, k.GA);
    return [
      T.pRgb[0] + w * (K2[0] - T.pRgb[0]),
      T.pRgb[1] + w * (K2[1] - T.pRgb[1]),
      T.pRgb[2] + w * (K2[2] - T.pRgb[2]),
    ];
  };
}

// Fill rule (E), for pixels inside a flat fill. Neutral pixels (black text,
// greys, white) get exactly the stroke rule, so a glyph that straddles the
// edge of a fill has no seam. Chromatic pixels go to a mid lightness band
// that light text stays readable on:
//   LF = FILL_LO + (Li - FILL_LO) * (1 - L),  hue kept, chroma fitted
//   P' = mix(stroke(P), fit(LF, a, b), smoothstep(C0, C1, chroma))
export function makeDeep(theme = 'dark', W = [1, 1, 1], k = K) {
  const stroke = makeStroke(theme, W, k);
  return (r8, g8, b8) => {
    const [L, a, b] = rgb8ToOklab(r8, g8, b8);
    const s = smoothstep(k.C0, k.C1, Math.hypot(a, b));
    const st = stroke(r8, g8, b8);
    if (s <= 0) return st;
    const u = Math.min(1, Math.max(0, 1 - L));
    const T = themeLab(theme);
    const f = oklabToSrgbFit(k.FILL_LO + (T.i[0] - k.FILL_LO) * u, a * k.CHROMA, b * k.CHROMA);
    return [mix(st[0], f[0], s), mix(st[1], f[1], s), mix(st[2], f[2], s)];
  };
}

export const makeDim = (f) => (r8, g8, b8) => [(r8 / 255) * f, (g8 / 255) * f, (b8 / 255) * f];

// ------------------------------------------------------------ applying them
// Memo per 24 bit colour (slides have few distinct colours).
export function memo(fn) {
  const cache = new Int32Array(1 << 24).fill(-1);
  return (r, g, b) => {
    const key = (r << 16) | (g << 8) | b;
    let v = cache[key];
    if (v < 0) {
      const o = fn(r, g, b);
      v = (Math.round(o[0] * 255) << 16) | (Math.round(o[1] * 255) << 8) | Math.round(o[2] * 255);
      cache[key] = v;
    }
    return v;
  };
}

export function mapImage(img, mfn) {
  const { w, h, d } = img;
  const out = new Uint8Array(d.length);
  for (let i = 0; i < d.length; i += 3) {
    const v = mfn(d[i], d[i + 1], d[i + 2]);
    out[i] = v >> 16; out[i + 1] = (v >> 8) & 255; out[i + 2] = v & 255;
  }
  return { w, h, d: out };
}

// class map: 0 paper side (stroke rule), 1 plain fill, 2 saturated box,
// 3 protected (photo or already dark), 4 saturated fill of irregular shape
export function mapByClass(img, cls, fns) {
  const { w, h, d } = img;
  const out = new Uint8Array(d.length);
  for (let p = 0, i = 0; i < d.length; i += 3, p++) {
    const v = fns[cls[p]](d[i], d[i + 1], d[i + 2]);
    out[i] = v >> 16; out[i + 1] = (v >> 8) & 255; out[i + 2] = v & 255;
  }
  return { w, h, d: out };
}

// ------------------------------------------------------------------ analysis
// Paper colour: the fullest 5 bit bin among the light ones (every channel at
// least 200). A slide with no light bin of PAPER_MIN_SHARE has no paper: W is
// white and everything on it is a fill or a picture. `modal` is the fullest
// bin of all, used for the dark deck test.
export function estimatePaper(img, k = K) {
  const { d } = img;
  const n = d.length / 3;
  const hist = new Uint32Array(1 << 15);
  for (let i = 0; i < d.length; i += 3) hist[((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)]++;
  let best = -1, modal = 0;
  for (let q = 0; q < hist.length; q++) {
    if (hist[q] > hist[modal]) modal = q;
    if ((q >> 10) < 25 || ((q >> 5) & 31) < 25 || (q & 31) < 25) continue;
    if (best < 0 || hist[q] > hist[best]) best = q;
  }
  const mr = ((modal >> 10) << 3) + 4, mg = (((modal >> 5) & 31) << 3) + 4, mb = ((modal & 31) << 3) + 4;
  const out = { W: [1, 1, 1], share: 0, modalL: rgb8ToOklab(mr, mg, mb)[0], modalShare: hist[modal] / n };
  if (best < 0 || hist[best] / n < k.PAPER_MIN_SHARE) return out;
  let sr = 0, sg = 0, sb = 0, c = 0;
  for (let i = 0; i < d.length; i += 3) {
    if ((((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)) !== best) continue;
    sr += d[i]; sg += d[i + 1]; sb += d[i + 2]; c++;
  }
  // a bin that reaches 255 is treated as pure white (anti alias safe)
  const fix = (v) => (v / c >= 251 ? 1 : v / c / 255);
  out.W = [fix(sr), fix(sg), fix(sb)]; out.share = c / n;
  return out;
}

function integral(mask, w, h) {
  const I = new Uint32Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += mask[y * w + x];
      I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row;
    }
  }
  return I;
}
// share of set pixels in the (2r+1) square around each pixel (clipped at the edges)
function boxShare(mask, w, h, r) {
  const I = integral(mask, w, h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
      const s = I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0];
      out[y * w + x] = s / ((y1 - y0) * (x1 - x0));
    }
  }
  return out;
}

const BIN_LAB = (() => {
  const t = new Float32Array(4096 * 3);
  for (let q = 0; q < 4096; q++) {
    const lab = rgb8ToOklab(((q >> 8) << 4) + 8, (((q >> 4) & 15) << 4) + 8, ((q & 15) << 4) + 8);
    t[q * 3] = lab[0]; t[q * 3 + 1] = lab[1]; t[q * 3 + 2] = lab[2];
  }
  return t;
})();

// Finds the flat fills and pictures of a slide.
// Returns { paper, cls (Uint8Array, see mapByClass), regions: [...] }.
export function analyse(img, k = K) {
  const { w, h, d } = img;
  const n = w * h;
  const paper = estimatePaper(img);
  const W = paper.W;
  // a slide whose commonest colour is dark is a dark deck: leave it alone
  if (paper.modalL < 0.5 && paper.modalShare > 0.3) {
    return { paper, darkDeck: true, cls: new Uint8Array(n).fill(3), regions: [] };
  }
  const near = new Uint8Array(n);
  for (let p = 0, i = 0; p < n; p++, i += 3) {
    near[p] = coverage(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, W) < k.AP ? 1 : 0;
  }
  // paper: near white AND in a neighbourhood that is largely near white (so
  // white text on a coloured bar is not paper)
  const nearShare = boxShare(near, w, h, k.R);
  const non = new Uint8Array(n);
  for (let p = 0; p < n; p++) non[p] = near[p] && nearShare[p] >= k.PAPER_LOCAL ? 0 : 1;
  // opening of the non paper mask with a (2R+1) square: erode, then dilate
  const nonShare = boxShare(non, w, h, k.R);
  const core = new Uint8Array(n);
  for (let p = 0; p < n; p++) core[p] = nonShare[p] >= k.CORE ? 1 : 0;
  const coreShare = boxShare(core, w, h, k.R);
  const fill = new Uint8Array(n);
  for (let p = 0; p < n; p++) fill[p] = non[p] && coreShare[p] > 0 ? 1 : 0;

  // connected components of the fill mask, with a colour histogram each
  const lab = new Int32Array(n);
  const stack = new Int32Array(n);
  const regions = [];
  const hist = new Uint32Array(4096);
  for (let s = 0; s < n; s++) {
    if (!fill[s] || lab[s]) continue;
    const id = regions.length + 1;
    let sp = 0, area = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    hist.fill(0);
    stack[sp++] = s; lab[s] = id;
    while (sp) {
      const c = stack[--sp];
      const cx = c % w, cy = (c - cx) / w;
      area++;
      if (cx < x0) x0 = cx; if (cx > x1) x1 = cx; if (cy < y0) y0 = cy; if (cy > y1) y1 = cy;
      const i = c * 3;
      hist[((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4)]++;
      if (cx > 0 && fill[c - 1] && !lab[c - 1]) { lab[c - 1] = id; stack[sp++] = c - 1; }
      if (cx < w - 1 && fill[c + 1] && !lab[c + 1]) { lab[c + 1] = id; stack[sp++] = c + 1; }
      if (cy > 0 && fill[c - w] && !lab[c - w]) { lab[c - w] = id; stack[sp++] = c - w; }
      if (cy < h - 1 && fill[c + w] && !lab[c + w]) { lab[c + w] = id; stack[sp++] = c + w; }
    }
    // statistics from the histogram
    const bins = [];
    let dark = 0, light = 0, sat = 0, nonInk = 0, inkN = 0;
    for (let q = 0; q < 4096; q++) {
      const c = hist[q]; if (!c) continue;
      bins.push(q);
      const L = BIN_LAB[q * 3], C = Math.hypot(BIN_LAB[q * 3 + 1], BIN_LAB[q * 3 + 2]);
      if (L < k.DARK_L) dark += c;
      if (L > 0.85 && C < 0.05) light += c;
      const ink = L < 0.35 && C < 0.05;
      if (ink) inkN += c; else { nonInk += c; if (C > k.SAT_C) sat += c; }
    }
    bins.sort((a, b) => hist[b] - hist[a]);
    // n90: colour clusters needed to cover 90 percent of the region. A bin
    // next to an earlier, fuller centre (one 4 bit step on any channel) joins
    // it, so lossy compression noise around a flat colour is one cluster
    // while a photographic gradient needs a centre every other bin.
    let acc = 0, n90 = 0;
    const centres = [];
    for (const q of bins) {
      if (acc >= 0.9 * area) break;
      acc += hist[q];
      const r = q >> 8, g = (q >> 4) & 15, b = q & 15;
      let near = false;
      for (const c of centres) {
        if (Math.abs((c >> 8) - r) <= 1 && Math.abs(((c >> 4) & 15) - g) <= 1 && Math.abs((c & 15) - b) <= 1) { near = true; break; }
      }
      if (!near) { centres.push(q); n90++; }
    }
    const r = {
      id, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, area, n90,
      rect: +(area / ((x1 - x0 + 1) * (y1 - y0 + 1))).toFixed(3),
      darkShare: +(dark / area).toFixed(3), lightShare: +(light / area).toFixed(3),
      satShare: +(nonInk ? sat / nonInk : 0).toFixed(3), inkShare: +(inkN / area).toFixed(3),
    };
    const photo = area >= k.PHOTO_MIN_AREA && Math.min(r.w, r.h) >= k.PHOTO_MIN_SIDE && r.rect >= k.PHOTO_RECT &&
      n90 >= k.PHOTO_N90 && r.lightShare < k.PHOTO_LIGHT_MAX;
    const alreadyDark = r.darkShare >= k.DARK_SHARE && r.lightShare >= k.DARK_LIGHT_MIN &&
      area >= k.DARK_MIN_AREA && Math.min(r.w, r.h) >= k.DARK_MIN_SIDE;
    // a coloured box that carries only light text (white on green): its text
    // would turn dark on a mid tone, so the box keeps its look instead
    const lightOn = r.satShare >= k.SAT_SHARE && r.lightShare >= k.DARK_LIGHT_MIN && r.inkShare < k.LIGHTON_INK_MAX &&
      r.rect >= k.PHOTO_RECT && area >= k.DARK_MIN_AREA && Math.min(r.w, r.h) >= k.DARK_MIN_SIDE;
    r.kind = photo ? 'photo' : alreadyDark ? 'dark' : lightOn ? 'lighton' : r.satShare >= k.SAT_SHARE ? 'sat' : 'plain';
    regions.push(r);
  }

  const cls = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    const id = lab[p]; if (!id) continue;
    const r = regions[id - 1], kind = r.kind;
    if (r.area < k.FILL_MIN_AREA || Math.min(r.w, r.h) < k.FILL_MIN_SIDE) continue;
    cls[p] = kind === 'photo' || kind === 'dark' || kind === 'lighton' ? 3 : kind === 'sat' ? (r.rect >= k.BOX_RECT ? 2 : 4) : 1;
  }
  // protected regions: holes (white clouds, white text) belong to the region
  for (const r of regions) {
    if (r.kind !== 'photo' && r.kind !== 'dark' && r.kind !== 'lighton') continue;
    fillHoles(lab, cls, w, h, r);
  }
  return { paper, darkDeck: false, cls, regions };
}

// Inside r's bounding box, every pixel that cannot reach the box border
// without crossing the region becomes part of it.
function fillHoles(lab, cls, w, h, r) {
  const bw = r.w + 2, bh = r.h + 2;
  const seen = new Uint8Array(bw * bh);
  const st = new Int32Array(bw * bh);
  let sp = 0;
  const inside = (bx, by) => {
    const x = r.x - 1 + bx, y = r.y - 1 + by;
    return x >= 0 && y >= 0 && x < w && y < h && lab[y * w + x] === r.id;
  };
  const push = (bx, by) => {
    if (bx < 0 || by < 0 || bx >= bw || by >= bh) return;
    const q = by * bw + bx;
    if (seen[q] || inside(bx, by)) return;
    seen[q] = 1; st[sp++] = q;
  };
  for (let bx = 0; bx < bw; bx++) { push(bx, 0); push(bx, bh - 1); }
  for (let by = 0; by < bh; by++) { push(0, by); push(bw - 1, by); }
  while (sp) {
    const q = st[--sp]; const bx = q % bw, by = (q - bx) / bw;
    push(bx + 1, by); push(bx - 1, by); push(bx, by + 1); push(bx, by - 1);
  }
  for (let by = 1; by < bh - 1; by++) for (let bx = 1; bx < bw - 1; bx++) {
    if (seen[by * bw + bx]) continue;
    const x = r.x - 1 + bx, y = r.y - 1 + by;
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    cls[y * w + x] = 3;
  }
}

// ------------------------------------------------------------ the candidates
export function makeCandidates(theme = 'dark') {
  const mA = memo(fA), mB = memo(makeB(theme)), mC = memo(makeC(theme));
  const mProt = memo(makeDim(K.PROTECT_DIM)), mStick = memo(makeDim(K.STICKER_DIM));
  const perPaper = new Map(); // one pair of memos per paper colour
  const forPaper = (W) => {
    const key = W.map((v) => v.toFixed(3)).join();
    if (!perPaper.has(key)) perPaper.set(key, { s: memo(makeStroke(theme, W)), deep: memo(makeDeep(theme, W)) });
    return perPaper.get(key);
  };
  return {
    A: (img) => mapImage(img, mA),
    B: (img) => mapImage(img, mB),
    C: (img) => mapImage(img, mC),
    D: (img, an) => mapByClass(img, an.cls, [mC, mC, mC, mProt, mC]),
    E: (img, an) => { const { s, deep } = forPaper(an.paper.W); return mapByClass(img, an.cls, [s, deep, deep, mProt, deep]); },
    F: (img, an) => { const { s } = forPaper(an.paper.W); return mapByClass(img, an.cls, [s, s, mStick, mProt, mStick]); },
    G: (img, an) => { const { s, deep } = forPaper(an.paper.W); return mapByClass(img, an.cls, [s, deep, mStick, mProt, deep]); },
  };
}
