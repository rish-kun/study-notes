// M2: the dark slide transform with a region map. Reference for the port into
// web-app/src/lib/slideDark.ts (PROPOSAL.md says what goes where).
//
// M folds every pixel with one table (the rim), so a hue has one luminance
// whether it is a hairline or a table cell. M2 keeps M's fold and gives each
// chromatic pixel one of four classes, each with its own rim table:
//
//   S  stroke   ink under 7 px across (text, lines, arrows)        bright rim
//   M  band     ink 7 to 20 px across (highlight bands, outlines)  M's own rim: unchanged
//   G  ground   the flat colour of ink 21 px or more across        deep rim, on the colour
//               (a fill), its edges and the text edges on it       scaled to the fill's shade
//   L  figure   chromatic ink of another colour on a ground        lifted rim
//
// A ground from a dark source colour (one that white text sits on) turns
// bright instead, by a polarity weight. Paper, grey and black ink go through
// M's grey path as before, whatever the class.
//
// All lengths are for a 1280 px wide slide and scale with the width.
import { keepMask, makeFold, PALETTES, paramsFor } from '../../../web-app/src/lib/slideDark.ts';
import { buildRimWith, foldWith } from './colour.mjs';

export const M2_VERSION = 2;
export const M2 = {
  // rim luminance of a pure hue; rel is 0 for blue .. 1 for yellow
  sLo: 0.33, sHi: 0.58, sPow: 0.85, // stroke: max(M's own, sLo + (sHi - sLo) * rel ^ sPow)
  fY: 0.1, // ground: one luminance for every hue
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
};

const TO_LIN = new Float64Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  TO_LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
// 255 * smoothstep((y - pol0) / (pol1 - pol0)) for y in 1/1024 steps
function polTable(C) {
  const t = new Uint8Array(1025);
  for (let i = 0; i <= 1024; i++) {
    const x = Math.min(1, Math.max(0, (i / 1024 - C.pol0) / (C.pol1 - C.pol0)));
    t[i] = Math.round(255 * x * x * (3 - 2 * x));
  }
  return t;
}

/** The three new rim tables of a palette. */
export function buildRims(palette, C = M2) {
  const P = paramsFor(palette);
  const n = palette === 'night' ? { ...C, ...C.night } : C;
  const mY = (rel) => P.yLight + (P.yDark - P.yLight) * (1 - rel) ** P.yPow;
  return {
    stroke: buildRimWith((rel) => Math.max(mY(rel), n.sLo + (n.sHi - n.sLo) * rel ** C.sPow), P.warp, P.chromaGain),
    ground: buildRimWith(() => n.fY, P.warp, P.chromaGain),
    figure: buildRimWith((rel) => Math.max(mY(rel), n.lLo + (n.lHi - n.lLo) * rel), P.warp, P.chromaGain),
  };
}

/* ------------------------------------------------------------ region map */

// Scratch buffers, kept per slide size (three sizes at most: full, thumbnail, one more).
// Per pixel: cls, nmx, pol. Per cell (2 x 2 pixels at 800 px wide or more, else one pixel):
// cAll, cAny, cLab, cLo, cHi, depth, fs, fb, e1, solid.
const scratch = new Map();
function buffers(w, h, cs) {
  const id = w + 'x' + h;
  let s = scratch.get(id);
  if (!s) {
    const n = w * h, cw = Math.ceil(w / cs), ch = Math.ceil(h / cs), cn = cw * ch;
    const u8 = (k) => new Uint8Array(k);
    s = { cw, ch, cls: u8(n), nmx: u8(n), pol: u8(n), cAll: u8(cn), cAny: u8(cn), cLab: u8(cn), cLo: u8(cn), cHi: u8(cn),
      depth: u8(cn), fs: u8(cn), fb: u8(cn), e1: u8(cn), solid: u8(cn), cCov: u8(cn), bad: u8(cn), cChr: u8(cn), list: new Int32Array(n >> 2), rows: u8(h), rAll: u8(ch), rAny: u8(ch) };
    if (scratch.size >= 3) scratch.delete(scratch.keys().next().value);
    scratch.set(id, s);
  }
  return s;
}

/** Chessboard distance through the cells of mask to the nearest zero of d, capped. rowHas: 1 for the rows that hold a mask cell. */
function spread(d, mask, w, h, cap, edge, rowHas) {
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

/** The lengths of the map in cells, for a slide w wide. */
export function mapScale(w, C = M2) {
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

/**
 * The classes of a slide, into the scratch buffers of its size:
 *   cls: 0 S, 1 G, 2 L, 3 M      (per pixel)
 *   nmx: for G the max channel of its ground
 *   pol: for G and L the polarity weight, 0 (bright ground) .. 255 (deep ground)
 * src is RGBA, keep the keep mask or null. Returns the buffers, or null when
 * every pixel is S (no ink on the slide is 7 px across).
 */
export function regionMap(src, w, h, keep, C = M2, polT = polTable(C), keptRows = null) {
  const K = C.bins, K1 = K + 1;
  const L = mapScale(w, C);
  const { cs, r, rS, slack, rho, bs } = L;
  const B = buffers(w, h, cs);
  const { cw, ch, cls, nmx, pol, cAll, cAny, cLab, cLo, cHi, depth, fs, fb, e1, solid, list, rows, rAll, rAny, cCov, bad, cChr } = B;
  const cn = cw * ch;
  const paperMin = C.paperMin, chromaMin = C.chromaMin;
  const words = src.byteOffset % 4 === 0 ? new Uint32Array(src.buffer, src.byteOffset, w * h) : null;

  // the hue class of a chromatic colour (1..K), K + 1 for neutral ink, 0 for paper
  const labelOf = (R, G, Bl) => {
    const mx = R > G ? (R > Bl ? R : Bl) : G > Bl ? G : Bl;
    const mn = R < G ? (R < Bl ? R : Bl) : G < Bl ? G : Bl;
    if (mn >= paperMin) return 0;
    const c = mx - mn;
    if (c < chromaMin) return K1;
    let idx;
    if (mx === R) idx = G >= Bl ? ((G - mn) / c) * 255 : 1530 - ((Bl - mn) / c) * 255;
    else if (mx === G) idx = R >= Bl ? 510 - ((R - mn) / c) * 255 : 510 + ((Bl - mn) / c) * 255;
    else idx = G >= R ? 1020 - ((G - mn) / c) * 255 : 1020 + ((R - mn) / c) * 255;
    const k = Math.floor((idx * K) / 1530 + 0.5);
    return (k >= K ? k - K : k) + 1;
  };

  // 1. cells. cAny: some pixel is ink; cAll: every pixel is ink; cLab: the class of the
  //    cell when all its pixels share one (hue classes give or take one), else 0;
  //    cLo, cHi: the least and greatest max channel. A kept pixel makes the cell paper.
  //    Most cells repeat the one before (paper, a flat fill), so a cell whose pixels all
  //    equal the last uniform cell's colour copies its values.
  cAll.fill(0); cAny.fill(0); cLab.fill(0); cCov.fill(0); cChr.fill(0); rAll.fill(0); rAny.fill(0);
  let lastWord = -1, lAll = 0, lLab = 0, lHi = 0, lCov = 0, inked = false;
  let ix0 = cw, ix1 = -1; // the columns of cells that hold ink
  const covUnit = 16 / (cs * cs); // a cell's ink is 0..16
  const fast = words !== null && cs === 2 && w % 2 === 0 && h % 2 === 0;
  for (let cy = 0; cy < ch; cy++) {
    const py = cy * cs, py1 = Math.min(h - 1, py + cs - 1);
    let fp = py * w, fq = fp + w;
    // the keep mask is read only in the rows that a kept rectangle touches
    const kr = keep !== null && (keptRows === null || (keptRows[py] | keptRows[py1]) !== 0);
    let rowAll = 0, rowAny = 0;
    for (let cx = 0; cx < cw; cx++, fp += 2, fq += 2) {
      const c = cy * cw + cx;
      if (fast) {
        const w0 = words[fp];
        if (w0 === lastWord && words[fp + 1] === w0 && words[fq] === w0 && words[fq + 1] === w0
          && (!kr || (keep[fp] | keep[fp + 1] | keep[fq] | keep[fq + 1]) === 0)) {
          if (lAll === 1) { cAll[c] = 1; cAny[c] = 1; cLab[c] = lLab; cLo[c] = lHi; cHi[c] = lHi; cCov[c] = lCov; cChr[c] = lLab !== K1 ? 1 : 0; rowAll = 1; rowAny = 1; if (cx < ix0) ix0 = cx; if (cx > ix1) ix1 = cx; }
          continue;
        }
      }
      const px = cx * cs, px1 = Math.min(w - 1, px + cs - 1);
      const p0 = py * w + px;
      if (!fast && words !== null) {
        const w0 = words[p0];
        if (w0 === lastWord && (cs === 1 || (words[py * w + px1] === w0 && words[py1 * w + px] === w0 && words[py1 * w + px1] === w0))
          && (keep === null || (keep[p0] === 0 && (cs === 1 || (keep[py * w + px1] === 0 && keep[py1 * w + px] === 0 && keep[py1 * w + px1] === 0))))) {
          if (lAll === 1) { cAll[c] = 1; cAny[c] = 1; cLab[c] = lLab; cLo[c] = lHi; cHi[c] = lHi; cCov[c] = lCov; cChr[c] = lLab !== K1 ? 1 : 0; rowAll = 1; rowAny = 1; if (cx < ix0) ix0 = cx; if (cx > ix1) ix1 = cx; }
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
        const l = labelOf(R, G, Bl);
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
      if (any > 0) { rowAny = 1; if (cx < ix0) ix0 = cx; if (cx > ix1) ix1 = cx; }
      if (same && any >= 0 && words !== null) { lastWord = first; lAll = all; lLab = cLab[c]; lHi = hi; lCov = cCov[c]; } else lastWord = -1;
    }
    rAll[cy] = rowAll; rAny[cy] = rowAny;
  }
  // 2. depth: chessboard distance (in cells) to the nearest cell that is not all ink,
  //    capped at r + 1. The slide edge counts as ink.
  if (!inked) return null;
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
  if (!anyS) return null;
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
  if (!anyB || x1 < 0) return B;
  const mg = rho + 1;
  x0 = Math.max(0, x0 - mg); y0 = Math.max(0, y0 - mg); x1 = Math.min(cw - 1, x1 + mg); y1 = Math.min(ch - 1, y1 + mg);

  // 4b. holes. White text on a fill leaves paper inside it, which breaks the opening round
  //     the text, so the fill would come out in two tones. A hole is a paper cell whose
  //     paper run is closed by ink at both ends and at most `hole` long, along its row
  //     and along its column, and at most holeStroke long along one of them (a letter:
  //     not a gap between table cells, which runs out to the page, nor a white cell), and
  //     at least three of the four closing cells hold chromatic ink (the fill itself: not
  //     the pocket between black text and a table border). A
  //     fill that touches a hole, and all ink joined to it, keeps M's colour: bad is the
  //     distance through ink to such a hole, 255 when there is none.
  const holeMax = L.hole, strokeMax = L.holeStroke;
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

  // 5. solid cells: every cell within rho has one class (hue classes give or take one).
  //    A run along a row, then along a column of the row results.
  const need = 2 * rho + 1;
  for (let y = y0; y <= y1; y++) {
    const row = y * cw;
    let c = 0, run = 0;
    for (let x = x0; x <= x1; x++) {
      const l = cLab[row + x];
      if (l === 0) { c = 0; run = 0; } else if (c !== 0 && (l === c || (l !== K1 && c !== K1 && (l - c === 1 || c - l === 1 || l - c === K - 1 || c - l === K - 1)))) run++;
      else { c = l; run = 1; }
      if (x - rho >= x0) e1[row + x - rho] = run >= need ? c : 0;
    }
    for (let x = Math.max(x0, x1 - rho + 1); x <= x1; x++) e1[row + x] = 0;
  }
  for (let x = x0; x <= x1; x++) {
    let c = 0, run = 0;
    for (let y = y0; y <= y1; y++) {
      const l = e1[y * cw + x];
      if (l === 0) { c = 0; run = 0; } else if (c !== 0 && (l === c || (l !== K1 && c !== K1 && (l - c === 1 || c - l === 1 || l - c === K - 1 || c - l === K - 1)))) run++;
      else { c = l; run = 1; }
      if (y - rho >= y0) solid[(y - rho) * cw + x] = run >= need ? 1 : 0;
    }
    for (let y = Math.max(y0, y1 - rho + 1); y <= y1; y++) solid[y * cw + x] = 0;
  }
  // 6. flat cells (solid becomes 2): solid, inside a fill's squares, and the max channel
  //    within flatTol across the cell and against the four neighbouring cells. These are
  //    the flat colour of a fill, never a text edge. Per block and class: how many, and
  //    their summed min channel, max channel and luminance.
  const bw = Math.ceil(w / bs), bh = Math.ceil(h / bs), NB = bw * bh;
  const cnt = new Uint32Array(NB * K1), sMn = new Uint32Array(NB * K1), sMx = new Uint32Array(NB * K1), sY = new Float64Array(NB * K1);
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
  const has = new Uint8Array(NB * K1), gMn = new Uint8Array(NB * K1), gMx = new Uint8Array(NB * K1), gPol = new Uint8Array(NB * K1);
  const bx0 = Math.floor((x0 * cs) / bs), bx1 = Math.floor((x1 * cs) / bs), by0 = Math.floor((y0 * cs) / bs), by1 = Math.floor((y1 * cs) / bs);
  const minSolid = L.minSolid;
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
  const dHas = new Uint8Array(NB * K1), dMn = new Uint8Array(NB * K1), dMx = new Uint8Array(NB * K1), dPol = new Uint8Array(NB * K1);
  const bPol = new Int16Array(NB).fill(-1);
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
  // 9. classes of the chromatic pixels in and round the fills
  const tol = C.toneTol, liftDepth = L.liftDepth;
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
          const l = labelOf(R, G, Bl);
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
  // 10. fringe: a figure pixel between a ground pixel and a figure pixel of another hue is
  //     an anti-aliased mix of the two: it keeps M's colour (class 3). Marked 4 first so
  //     the test does not depend on the order. (nmx holds the hue class of a figure pixel.)
  for (let j = 0; j < nl; j++) {
    const p = list[j];
    const x = p % w;
    if (x === 0 || x === w - 1 || p < w || p >= w * (h - 1)) continue;
    if (cls[p - 1] !== 1 && cls[p + 1] !== 1 && cls[p - w] !== 1 && cls[p + w] !== 1) continue;
    const l = nmx[p];
    for (let n4 = 0; n4 < 4; n4++) {
      const q = n4 === 0 ? p - 1 : n4 === 1 ? p + 1 : n4 === 2 ? p - w : p + w;
      const cq = cls[q];
      if (cq !== 2 && cq !== 4) continue;
      const dd = nmx[q] > l ? nmx[q] - l : l - nmx[q];
      if (dd > 1 && dd < K - 1) { cls[p] = 4; break; }
    }
  }
  for (let j = 0; j < nl; j++) if (cls[list[j]] === 4) { cls[list[j]] = 3; pol[list[j]] = 255; }
  return B;
}

/* --------------------------------------------------------------- the pass */

const HASH_BITS = 16;

/**
 * The M2 pass of a palette: the same signature as slideDark.ts createDarkener.
 * Four folds (stroke, ground, figure, M), each with its own direct mapped memo.
 */
export function createDarkener2(palette, C = M2) {
  const pal = PALETTES[palette];
  const P = paramsFor(palette);
  const rims = buildRims(palette, C);
  const folds = [foldWith(pal.bg, pal.fg, P, rims.stroke), foldWith(pal.bg, pal.fg, P, rims.ground), foldWith(pal.bg, pal.fg, P, rims.figure), makeFold(palette)];
  const keys = folds.map(() => new Int32Array(1 << HASH_BITS).fill(-1));
  const vals = folds.map(() => new Int32Array(1 << HASH_BITS));
  const polT = polTable(C);
  const dimLut = new Uint8Array(256);
  for (let i = 0; i < 256; i++) dimLut[i] = Math.round(i * pal.dim);
  const look = (t, key) => {
    const hsh = Math.imul(key, 0x9e3779b1) >>> (32 - HASH_BITS);
    const ks = keys[t];
    if (ks[hsh] === key) return vals[t][hsh];
    const v = folds[t](key >> 16, (key >> 8) & 255, key & 255);
    ks[hsh] = key;
    vals[t][hsh] = v;
    return v;
  };
  // a at t = 0, b at t = 255, per channel
  const mix = (a, b, t) => {
    const ar = a >> 16, ag = (a >> 8) & 255, ab = a & 255;
    return (Math.round(ar + (((b >> 16) - ar) * t) / 255) << 16) | (Math.round(ag + ((((b >> 8) & 255) - ag) * t) / 255) << 8)
      | Math.round(ab + (((b & 255) - ab) * t) / 255);
  };
  const pass = (src, dst, w, h, plan) => {
    const n = w * h;
    if (!(n > 0) || src.length !== 4 * n || dst.length !== src.length) throw new Error('slideDark: buffer size');
    if (plan === 'keep') {
      for (let i = 0; i < 4 * n; i += 4) {
        dst[i] = dimLut[src[i]];
        dst[i + 1] = dimLut[src[i + 1]];
        dst[i + 2] = dimLut[src[i + 2]];
        dst[i + 3] = 255;
      }
      return;
    }
    const m = plan && (plan.img?.length || plan.box?.length) ? keepMask(src, w, h, plan, 4) : null;
    // the pixel rows a kept rectangle touches (rounded as keepMask rounds them)
    let kept = null;
    if (m !== null) {
      kept = new Uint8Array(h);
      for (const list of [plan.img, plan.box]) for (const q of list ?? []) {
        const a = Math.max(0, Math.round(q[1])), z = Math.min(h, Math.round(q[1] + q[3]));
        if (z > a) kept.fill(1, a, z);
      }
    }
    const map = regionMap(src, w, h, m, C, polT, kept);
    const cls = map === null ? null : map.cls, rows = map === null ? null : map.rows;
    let lastKey = -1, lastVal = 0; // the previous stroke pixel
    let gKey = -1, gT = -1, gX = -1, gVal = 0; // the previous ground pixel
    let bKey = -1, bT = -1, bVal = 0; // the previous band pixel of part weight
    for (let y = 0, p = 0, i = 0; y < h; y++) {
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
        const c = cls[p];
        let v;
        if (c === 0) {
          if (key === lastKey) v = lastVal;
          else {
            v = look(0, key);
            lastKey = key;
            lastVal = v;
          }
        } else if (c === 3) {
          // band: M's colour, mixed with the stroke colour by the band weight
          const t = map.pol[p];
          if (t === 255) v = look(3, key);
          else if (key === bKey && t === bT) v = bVal;
          else {
            v = mix(look(0, key), look(3, key), t);
            bKey = key; bT = t; bVal = v;
          }
        }
        else if (c === 1) {
          // ground: the colour scaled so that the ground's max channel is 255, through the
          // deep fold; mixed with the stroke colour when the ground is a dark one
          const t = map.pol[p], gx = map.nmx[p];
          if (key === gKey && t === gT && gx === gX) v = gVal;
          else {
            let deep = 0;
            if (t !== 0) {
              let k2 = key;
              if (gx < 255) {
                const r2 = Math.round((r * 255) / gx), g2 = Math.round((g * 255) / gx), b2 = Math.round((b * 255) / gx);
                k2 = ((r2 > 255 ? 255 : r2) << 16) | ((g2 > 255 ? 255 : g2) << 8) | (b2 > 255 ? 255 : b2);
              }
              deep = look(1, k2);
            }
            v = t === 255 ? deep : t === 0 ? look(0, key) : mix(look(0, key), deep, t);
            gKey = key; gT = t; gX = gx; gVal = v;
          }
        } else {
          // figure: lifted on a deep ground, deep on a bright one
          const t = map.pol[p];
          v = t === 255 ? look(2, key) : t === 0 ? look(1, key) : mix(look(1, key), look(2, key), t);
        }
        dst[i] = v >> 16;
        dst[i + 1] = (v >> 8) & 255;
        dst[i + 2] = v & 255;
        dst[i + 3] = 255;
      }
    }
  };
  return pass;
}

const darkeners = {};
/** One M2 pass per palette, as slideDark.ts getDarkener. */
export function getDarkener2(palette) {
  return (darkeners[palette] ??= createDarkener2(palette));
}

/** The colour of a flat area of each class, for the contrast tables and the goldens. */
export function classColours(palette, C = M2) {
  const pal = PALETTES[palette];
  const P = paramsFor(palette);
  const rims = buildRims(palette, C);
  const fS = foldWith(pal.bg, pal.fg, P, rims.stroke), fG = foldWith(pal.bg, pal.fg, P, rims.ground), fL = foldWith(pal.bg, pal.fg, P, rims.figure);
  const fM = makeFold(palette);
  const polT = polTable(C);
  const mixc = (a, b, t) => {
    const ch = (s) => { const x = (a >> s) & 255, y = (b >> s) & 255; return Math.round(x + ((y - x) * t) / 255); };
    return (ch(16) << 16) | (ch(8) << 8) | ch(0);
  };
  const polOf = (r, g, b) => polT[Math.round((0.2126 * TO_LIN[r] + 0.7152 * TO_LIN[g] + 0.0722 * TO_LIN[b]) * 1024)];
  const scaled = (r, g, b, gx) => {
    if (gx >= 255) return fG(r, g, b);
    const q = (v) => Math.min(255, Math.round((v * 255) / gx));
    return fG(q(r), q(g), q(b));
  };
  return {
    stroke: fS,
    band: fM,
    polarity: polOf,
    /** a flat fill of this colour */
    ground: (r, g, b) => { const t = polOf(r, g, b); return t === 255 ? scaled(r, g, b, Math.max(r, g, b)) : t === 0 ? fS(r, g, b) : mixc(fS(r, g, b), scaled(r, g, b, Math.max(r, g, b)), t); },
    /** chromatic ink of another colour on a ground of polarity t */
    figure: (r, g, b, t) => (t === 255 ? fL(r, g, b) : t === 0 ? fG(r, g, b) : mixc(fG(r, g, b), fL(r, g, b), t)),
  };
}
