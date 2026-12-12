// The merged candidate M, end to end, as the build and the page will run it:
//   plan (build time)  : what to leave alone on a slide
//   keep mask (runtime): the per pixel mask from that plan
//   render (runtime)   : kept pixels dimmed, every other pixel through the fold
// Reference for src/lib/slideDark.ts (mask + render) and scripts/slide-dark.ts (plan).
import fs from 'node:fs';
import { readImageBoxes, features, classify, pageIsDark, paperPanels } from '../../colour/scripts/regions.mjs';
import { analyse } from '../../proto/lib/transforms.mjs';
import { FOLD, PALETTES, makeFold, buildRim, paramsFor } from './fold2.mjs';

const SLIDES = '/Users/rishit/Coding/study-notes/subjects/comparc-a/web-content/slides';
const XML = '/tmp/pdfdark-colour/pdfxml';
const idx = JSON.parse(fs.readFileSync(SLIDES + '/index.json', 'utf8'));

const boxCache = {};
export function pdfBoxes(key) {
  const [deck, n] = key.split('-');
  if (!boxCache[deck]) {
    const f = `${XML}/${deck}/d.xml`;
    boxCache[deck] = fs.existsSync(f) ? readImageBoxes(f, idx.decks[deck].width) : {};
  }
  return boxCache[deck][+n] || [];
}

// ------------------------------------------------------------ build: plan
export const PLAN = {
  minBoxArea: 64, // image boxes smaller than this are folded with the page
  wholeShare: 0.95, // kept rectangles covering this share of the slide: keep the whole slide
  boxMinArea: 3000, // a vector panel (dark, or light text on colour) smaller than this is folded
  boxMinSide: 28,
  coveredShare: 0.6, // a vector panel this much inside an image rectangle is dropped
  trimMax: 8, // an image rectangle loses up to this many paper rows or columns per side
  trimShare: 0.9, // a row or column is paper when this share of its pixels is paper
  boxMaxLuma: 140, // a panel whose median Rec. 601 luma is above this is a light fill: folded
};

const clipRect = (b, w, h) => {
  const x0 = Math.max(0, Math.floor(b.x)), y0 = Math.max(0, Math.floor(b.y));
  const x1 = Math.min(w, Math.ceil(b.x + b.w)), y1 = Math.min(h, Math.ceil(b.y + b.h));
  return [x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0)];
};
const overlap = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));

const isPaper = (d, i) => {
  const r = d[i], g = d[i + 1], b = d[i + 2];
  return (r * 299 + g * 587 + b * 114) / 1000 >= 180 && Math.max(r, g, b) - Math.min(r, g, b) <= 64;
};
/** Shrinks a kept rectangle past the white margin that an embedded picture often carries inside its own box. */
export function trimRect(img, r, K = PLAN) {
  let [x0, y0, bw, bh] = r;
  let x1 = x0 + bw, y1 = y0 + bh;
  const { w, d } = img;
  const rowPaper = (y) => { let n = 0; for (let x = x0; x < x1; x++) n += isPaper(d, (y * w + x) * 3) ? 1 : 0; return n >= K.trimShare * (x1 - x0); };
  const colPaper = (x) => { let n = 0; for (let y = y0; y < y1; y++) n += isPaper(d, (y * w + x) * 3) ? 1 : 0; return n >= K.trimShare * (y1 - y0); };
  for (let k = 0; k < K.trimMax && y1 - y0 > 16 && rowPaper(y0); k++) y0++;
  for (let k = 0; k < K.trimMax && y1 - y0 > 16 && rowPaper(y1 - 1); k++) y1--;
  for (let k = 0; k < K.trimMax && x1 - x0 > 16 && colPaper(x0); k++) x0++;
  for (let k = 0; k < K.trimMax && x1 - x0 > 16 && colPaper(x1 - 1); k++) x1--;
  return [x0, y0, x1 - x0, y1 - y0];
}

/**
 * The plan for one slide: 'keep' (leave the whole slide alone) or
 * { img: rects, cut: rects, box: rects }, each rect [x, y, w, h] in slide pixels.
 *   img: embedded pictures to keep (photographs, dark pictures, brand colours)
 *   cut: white panels drawn over a kept picture: folded again
 *   box: vector panels that are already dark, or carry light text on colour
 */
export function planSlide(img, boxes, K = PLAN) {
  const { w, h } = img;
  if (pageIsDark(features(img, null))) return { plan: 'keep', why: 'dark page' };
  const an = analyse(img);
  if (an.darkDeck) return { plan: 'keep', why: 'dark deck' };
  const imgR = [];
  for (const b of boxes) {
    const r = clipRect(b, w, h);
    if (r[2] * r[3] < K.minBoxArea) continue;
    const c = classify(features(img, b));
    if (c.mode === 'keep') imgR.push(trimRect(img, r, K));
  }
  let cut = [];
  if (imgR.length) {
    const m = new Uint8Array(w * h);
    for (const r of imgR) for (let y = r[1]; y < r[1] + r[3]; y++) m.fill(1, y * w + r[0], y * w + r[0] + r[2]);
    cut = paperPanels(img, m).map((p) => [p.x, p.y, p.w, p.h]);
    let kept = 0;
    for (const r of cut) for (let y = r[1]; y < r[1] + r[3]; y++) m.fill(0, y * w + r[0], y * w + r[0] + r[2]);
    for (let i = 0; i < m.length; i++) kept += m[i];
    if (kept >= K.wholeShare * w * h) return { plan: 'keep', why: 'full page picture' };
  }
  const box = [];
  for (const r of an.regions) {
    if (r.kind !== 'dark' && r.kind !== 'lighton') continue;
    if (r.area < K.boxMinArea || Math.min(r.w, r.h) < K.boxMinSide) continue;
    const q = [r.x, r.y, r.w, r.h];
    let cov = 0;
    for (const i of imgR) cov += overlap(q, i);
    if (cov >= K.coveredShare * r.w * r.h) continue;
    const f = features(img, { x: r.x, y: r.y, w: r.w, h: r.h });
    if (!f || f.median > K.boxMaxLuma) continue;
    box.push(q);
  }
  // pictures the pixel rule sees where the PDF lists no image (reported for a person to look at; not kept)
  const pixelOnly = [];
  for (const r of an.regions) {
    if (r.kind !== 'photo') continue;
    const q = [r.x, r.y, r.w, r.h];
    let cov = 0;
    for (const b of boxes) cov += overlap(q, clipRect(b, w, h));
    if (cov < K.coveredShare * r.w * r.h) pixelOnly.push(q);
  }
  return { plan: { img: imgR, cut, box }, pixelOnly };
}

// --------------------------------------------------------- runtime: mask
const paperish = (d, i) => {
  const r = d[i], g = d[i + 1], b = d[i + 2];
  const mx = r > g ? (r > b ? r : b) : g > b ? g : b;
  const mn = r < g ? (r < b ? r : b) : g < b ? g : b;
  return (r * 299 + g * 587 + b * 114) / 1000 >= 180 && mx - mn <= 64;
};

/**
 * Keep mask (1 = leave alone) from a plan. d is RGB or RGBA (step 3 or 4).
 *   img: the inside is kept; on the outermost ring of pixels only what is not paper
 *   cut: cleared again
 *   box: kept, except the paper that reaches in from the four sides of the
 *        rectangle (the corners outside a rounded box), and one more ring of
 *        paper coloured pixels next to it
 */
export function keepMask(d, w, h, plan, step = 3) {
  const m = new Uint8Array(w * h);
  for (const [x0, y0, bw, bh] of plan.img) {
    const x1 = x0 + bw, y1 = y0 + bh;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const ring = x === x0 || y === y0 || x === x1 - 1 || y === y1 - 1;
      if (!ring || !paperish(d, (y * w + x) * step)) m[y * w + x] = 1;
    }
  }
  for (const [x0, y0, bw, bh] of plan.cut) for (let y = y0; y < y0 + bh; y++) m.fill(0, y * w + x0, y * w + x0 + bw);
  for (const [x0, y0, bw, bh] of plan.box) {
    const x1 = x0 + bw, y1 = y0 + bh;
    const out = new Uint8Array(bw * bh); // 1 = paper reaching in from a side
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1 && paperish(d, (y * w + x) * step); x++) out[(y - y0) * bw + x - x0] = 1;
      for (let x = x1 - 1; x >= x0 && paperish(d, (y * w + x) * step); x--) out[(y - y0) * bw + x - x0] = 1;
    }
    for (let x = x0; x < x1; x++) {
      for (let y = y0; y < y1 && paperish(d, (y * w + x) * step); y++) out[(y - y0) * bw + x - x0] = 1;
      for (let y = y1 - 1; y >= y0 && paperish(d, (y * w + x) * step); y--) out[(y - y0) * bw + x - x0] = 1;
    }
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      if (!out[y * bw + x]) m[(y0 + y) * w + x0 + x] = 1;
    }
  }
  return m;
}

// ------------------------------------------------------- runtime: render
const rims = new Map();
const folds = new Map();
function foldFor(theme, P0) {
  const P = paramsFor(theme, P0);
  const key = theme + JSON.stringify(P);
  if (!folds.has(key)) {
    const rk = JSON.stringify([P.yDark, P.yLight, P.yPow, P.chromaGain, P.warp]);
    if (!rims.has(rk)) rims.set(rk, buildRim(P));
    const f = makeFold(PALETTES[theme].bg, PALETTES[theme].fg, P, rims.get(rk));
    const cache = new Int32Array(1 << 24).fill(-1);
    folds.set(key, (r, g, b) => {
      const k = (r << 16) | (g << 8) | b;
      let v = cache[k];
      if (v < 0) v = cache[k] = f(r, g, b);
      return v;
    });
  }
  return folds.get(key);
}

export function renderPlan(img, plan, theme = 'dark', P = FOLD) {
  const { w, h, d } = img;
  const out = new Uint8Array(d.length);
  const dim = PALETTES[theme].dim;
  if (plan === 'keep') {
    for (let i = 0; i < d.length; i++) out[i] = Math.round(d[i] * dim);
    return { w, h, d: out };
  }
  const f = foldFor(theme, P);
  const m = plan.img.length || plan.box.length ? keepMask(d, w, h, plan) : null;
  for (let p = 0, i = 0; p < w * h; p++, i += 3) {
    if (m && m[p]) {
      out[i] = Math.round(d[i] * dim);
      out[i + 1] = Math.round(d[i + 1] * dim);
      out[i + 2] = Math.round(d[i + 2] * dim);
    } else {
      const v = f(d[i], d[i + 1], d[i + 2]);
      out[i] = v >> 16;
      out[i + 1] = (v >> 8) & 255;
      out[i + 2] = v & 255;
    }
  }
  return { w, h, d: out };
}

const planCache = new Map();
export function renderMerged(key, img, theme = 'dark', P = FOLD) {
  if (!planCache.has(key)) planCache.set(key, planSlide(img, pdfBoxes(key)));
  const { plan, why } = planCache.get(key);
  return { img: renderPlan(img, plan, theme, P), plan, why };
}
