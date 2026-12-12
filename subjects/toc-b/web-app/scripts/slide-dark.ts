// Dark slides: build metadata (WP2 of ratings/pdf-dark/final/SPEC.md, 1.4 and 4).
//
// The page darkens a slide in the browser, one pixel at a time (src/lib/
// slideDark.ts). Some parts of a slide must not be darkened: a photograph
// would turn into a negative, and a navy table header with white text is
// already dark. The page never analyses a slide to find those; this module
// does it once at build time and writes the answer to
// web-content/slides/dark.json as a short list of rectangles per slide:
//
//   "keep"                     the whole slide is left alone (a title photo,
//                              a slide that is already dark)
//   { img, cut, box }          img: embedded pictures to keep; cut: white
//                              panels drawn over a kept picture, darkened
//                              again; box: vector panels that are already dark
//   (no entry)                 the whole slide is darkened
//
// How a plan is made (SPEC 1.4, planSlide): the pixels are the shipped WebP
// decoded by dwebp, so the classifier sees exactly what the browser shows.
// Candidate picture boxes come from the PDF (pdftohtml -xml lists every
// <image> with its box); each box is then decided by its pixels: mostly dark,
// keep; half paper or more (a diagram, a chart on white, a scan), darken;
// otherwise keep. A kept box loses the white margin it carries inside its
// own box (trimRect), white panels over it become cuts (paperPanels), and
// dark panels drawn as vectors come from a pixel analysis of flat regions
// (analyse). Without a PDF, the photo regions of that analysis stand in for
// the boxes, and dark.json records the deck's source as "pixels".
//
// The constants and the order of every step are ported from the reference
// scripts (ratings/pdf-dark/colour/scripts/regions.mjs, proto/lib/
// transforms.mjs and final/scripts/merged.mjs, in the design record named in
// template/README.md, Dark slides). Change a constant and the plans change with it.
//
// buildDarkMeta() is what build-slides.ts calls (a full build, or
// --dark-meta alone); with previews it also writes contact sheets of the
// original beside the dark slide for a person to look at. The functions
// above it take plain images ({ w, h, d } RGB) and need no project, so
// scripts/slide-dark.check.ts runs them on synthetic slides anywhere.

import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { DARK_VERSION } from '../src/lib/slideDark.ts';
import type { Rect, SlideRects, SlidePlan } from '../src/lib/slideDark.ts';

export interface Rgb { w: number; h: number; d: Uint8Array } // 3 bytes a pixel
export interface Box { x: number; y: number; w: number; h: number }

/* ------------------------------------------------------------ constants */

/** Plan constants (SPEC 1.4; PLAN in final/scripts/merged.mjs). */
export const PLAN = {
  minBoxArea: 64, // an image box smaller than this is darkened with the page
  wholeShare: 0.95, // kept rectangles covering this share of the slide: keep the whole slide
  boxMinArea: 3000, // a vector panel (dark, or light text on colour) smaller than this is darkened
  boxMinSide: 28,
  coveredShare: 0.6, // a vector panel this much inside a kept picture is dropped
  trimMax: 8, // a kept picture loses up to this many paper rows or columns per side
  trimShare: 0.9, // a row or column is paper when this share of its pixels is paper
  boxMaxLuma: 140, // a panel whose median luma is above this is a light fill: darkened
  pageDarkLuma: 110, // a slide whose median luma is under this is already dark
  keepDarkLuma: 100, // an image box whose median luma is under this is kept (already dark)
  foldPaper: 0.5, // an image box with this share of paper or more is darkened
};

/** Paper panels over a kept picture (regions.mjs paperPanels); radii for a 1280 px wide slide. */
const PANEL = { white: 245, close: 10, open: 14, minArea: 0.03, minFill: 0.85 };

/** Region analysis constants (the analysis half of K in proto/lib/transforms.mjs). */
const K = {
  PAPER_MIN_SHARE: 0.05, // a light colour must cover this much to be the paper
  AP: 0.06, // coverage under this is paper
  R: 6, // half window (13 px square) of the fill opening
  PAPER_LOCAL: 0.4, // a near white pixel is paper when this share of its window is near white
  CORE: 0.985, // window share of non paper needed for a fill core
  PHOTO_MIN_AREA: 2500, PHOTO_MIN_SIDE: 80,
  PHOTO_RECT: 0.75, // a picture fills its bounding box
  PHOTO_N90: 8, // colour clusters needed to cover 90 percent of a region
  PHOTO_LIGHT_MAX: 0.35, // a region that is mostly white is a document, not a photo
  DARK_MIN_AREA: 3000, DARK_MIN_SIDE: 28,
  DARK_SHARE: 0.6, // a region is already dark when this share has L under DARK_L
  DARK_L: 0.55,
  DARK_LIGHT_MIN: 0.015, // and at least this share is light (text on it)
  LIGHTON_INK_MAX: 0.01, // light text on a coloured box: under this share of dark ink
  SAT_C: 0.07, // chroma over this is saturated
  SAT_SHARE: 0.5,
};

/* ------------------------------------------------------------ pixels in */

/** One slide WebP as RGB, decoded by dwebp (libwebp, installed with cwebp). */
export function readWebp(file: string): Rgb {
  const buf = execFileSync('dwebp', ['-quiet', file, '-ppm', '-o', '-'], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
  return parsePpm(buf);
}

/** A binary PPM (P6, maxval 255) as RGB. */
export function parsePpm(buf: Buffer): Rgb {
  let p = 0;
  const ws = (c: number) => c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09;
  const tok = (): string => {
    for (;;) {
      while (ws(buf[p])) p++;
      if (buf[p] !== 0x23) break;
      while (p < buf.length && buf[p] !== 0x0a) p++;
    }
    const s = p;
    while (p < buf.length && buf[p] > 0x20) p++;
    return buf.toString('latin1', s, p);
  };
  if (tok() !== 'P6') throw new Error('dwebp: not a P6 PPM');
  const w = +tok();
  const h = +tok();
  const max = +tok();
  if (max !== 255) throw new Error(`dwebp: PPM maxval ${max}`);
  p++; // the one whitespace byte after maxval
  if (buf.length - p < w * h * 3) throw new Error('dwebp: short PPM');
  return { w, h, d: new Uint8Array(buf.buffer, buf.byteOffset + p, w * h * 3) };
}

/* ------------------------------------------------------------ PDF boxes */

const attr = (tag: string, name: string): number | null => {
  const m = new RegExp(`\\s${name}="(-?[\\d.]+)"`).exec(tag);
  return m ? +m[1] : null;
};

/**
 * Image boxes per page (1 based) of pdftohtml -xml output, scaled by
 * slideW / page width to slide pixels and clipped to the page. Every page
 * of the XML has an entry, an empty list when it holds no image.
 */
export function parsePdfImages(xml: string, slideW: number): Map<number, Box[]> {
  const pages = new Map<number, Box[]>();
  const pageRe = /<page\b([^>]*)>([\s\S]*?)<\/page>/g;
  for (let m = pageRe.exec(xml); m; m = pageRe.exec(xml)) {
    const head = ` ${m[1]}`;
    const n = attr(head, 'number');
    const pw = attr(head, 'width');
    const ph = attr(head, 'height');
    if (!n || !pw || pw <= 0) continue;
    const s = slideW / pw;
    const W = pw * s;
    const H = (ph ?? 0) > 0 ? ph! * s : Infinity;
    const boxes: Box[] = [];
    for (const im of m[2].matchAll(/<image\b[^>]*>/g)) {
      const top = attr(im[0], 'top');
      const left = attr(im[0], 'left');
      const iw = attr(im[0], 'width');
      const ih = attr(im[0], 'height');
      if (top === null || left === null || iw === null || ih === null) continue;
      const x0 = Math.max(0, left * s);
      const y0 = Math.max(0, top * s);
      const x1 = Math.min(W, (left + iw) * s);
      const y1 = Math.min(H, (top + ih) * s);
      if (x1 <= x0 || y1 <= y0) continue;
      boxes.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }
    pages.set(n, boxes);
  }
  return pages;
}

/**
 * pdftohtml -xml on one PDF (without -i, so the <image> elements are listed;
 * the image files it writes stay in a fresh folder under tmp, which the
 * caller removes). stdin is closed and the call has a 120 s limit: it was
 * seen to hang with an open stdin. null when the call fails or times out.
 */
export function pdfImageBoxes(pdf: string, slideW: number, tmp: string, timeoutMs = 120_000): Promise<Map<number, Box[]> | null> {
  if (!fs.existsSync(pdf)) return Promise.resolve(null);
  fs.mkdirSync(tmp, { recursive: true });
  const dir = fs.mkdtempSync(path.join(tmp, 'pdfxml-'));
  return new Promise((resolve) => {
    let done = false;
    const finish = (v: Map<number, Box[]> | null) => {
      if (done) return;
      done = true;
      resolve(v);
    };
    const child = spawn('pdftohtml', ['-xml', '-q', '-enc', 'UTF-8', pdf, path.join(dir, 'd')], { stdio: 'ignore' });
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      finish(null);
    }, timeoutMs);
    child.on('error', () => {
      clearTimeout(timer);
      finish(null);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      const f = path.join(dir, 'd.xml');
      if (code !== 0 || !fs.existsSync(f)) return finish(null);
      try {
        const pages = parsePdfImages(fs.readFileSync(f, 'utf8'), slideW);
        finish(pages.size ? pages : null);
      } catch {
        finish(null);
      }
    });
  });
}

/* ------------------------------------------------------------ box statistics */

const luma601 = (r: number, g: number, b: number) => (r * 299 + g * 587 + b * 114) / 1000;
const isPaperAt = (d: Uint8Array, i: number) => {
  const r = d[i];
  const g = d[i + 1];
  const b = d[i + 2];
  return luma601(r, g, b) >= 180 && Math.max(r, g, b) - Math.min(r, g, b) <= 64;
};

export interface BoxStats { n: number; paper: number; median: number }

/**
 * Pixel statistics of a box (or the whole slide for null): paper is the share
 * of light, near neutral pixels (luma 180 or more, max minus min 64 or less),
 * median the median Rec. 601 luma. null under 64 pixels. Box edges are
 * rounded, as the reference does.
 */
export function boxStats(img: Rgb, box: Box | null): BoxStats | null {
  const x0 = Math.max(0, Math.round(box ? box.x : 0));
  const y0 = Math.max(0, Math.round(box ? box.y : 0));
  const x1 = Math.min(img.w, Math.round(box ? box.x + box.w : img.w));
  const y1 = Math.min(img.h, Math.round(box ? box.y + box.h : img.h));
  const n = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
  if (n < 64) return null;
  const { d, w } = img;
  const hist = new Uint32Array(256);
  let paper = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * w + x) * 3;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const l = luma601(r, g, b);
      hist[l | 0]++;
      if (l >= 180 && Math.max(r, g, b) - Math.min(r, g, b) <= 64) paper++;
    }
  }
  let acc = 0;
  let median = 0;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= n / 2) {
      median = v;
      break;
    }
  }
  return { n, paper: paper / n, median };
}

/** An image box: keep when mostly dark, darken when half paper or more, else keep. Too small: darken. */
export function classifyBox(f: BoxStats | null): 'keep' | 'fold' {
  if (!f) return 'fold';
  if (f.median < PLAN.keepDarkLuma) return 'keep';
  if (f.paper >= PLAN.foldPaper) return 'fold';
  return 'keep';
}

/** Shrinks a kept rectangle past the white margin an embedded picture often carries inside its own box. */
export function trimRect(img: Rgb, r: Rect): Rect {
  let [x0, y0] = r;
  let x1 = x0 + r[2];
  let y1 = y0 + r[3];
  const { w, d } = img;
  const rowPaper = (y: number) => {
    let n = 0;
    for (let x = x0; x < x1; x++) n += isPaperAt(d, (y * w + x) * 3) ? 1 : 0;
    return n >= PLAN.trimShare * (x1 - x0);
  };
  const colPaper = (x: number) => {
    let n = 0;
    for (let y = y0; y < y1; y++) n += isPaperAt(d, (y * w + x) * 3) ? 1 : 0;
    return n >= PLAN.trimShare * (y1 - y0);
  };
  for (let k = 0; k < PLAN.trimMax && y1 - y0 > 16 && rowPaper(y0); k++) y0++;
  for (let k = 0; k < PLAN.trimMax && y1 - y0 > 16 && rowPaper(y1 - 1); k++) y1--;
  for (let k = 0; k < PLAN.trimMax && x1 - x0 > 16 && colPaper(x0); k++) x0++;
  for (let k = 0; k < PLAN.trimMax && x1 - x0 > 16 && colPaper(x1 - 1); k++) x1--;
  return [x0, y0, x1 - x0, y1 - y0];
}

/**
 * White panels drawn over a kept picture (a title box over a full page
 * photograph): near white pixels inside the mask, closed with a 21 px square
 * (fills the text on the panel), opened with a 29 px square (removes
 * anything thinner), then connected pieces of at least 3 percent of the
 * slide that fill 85 percent of their bounding box. Radii scale with the
 * slide width (they are for 1280 px).
 */
export function paperPanels(img: Rgb, mask: Uint8Array): Rect[] {
  const { w, h, d } = img;
  const sc = w / 1280;
  const close = Math.max(1, Math.round(PANEL.close * sc));
  const open = Math.max(1, Math.round(PANEL.open * sc));
  // seeds: near white pixels inside the mask, and their bounding box
  let sx0 = w;
  let sy0 = h;
  let sx1 = -1;
  let sy1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0, i = y * w; x < w; x++, i++) {
      if (mask[i] && d[i * 3] >= PANEL.white && d[i * 3 + 1] >= PANEL.white && d[i * 3 + 2] >= PANEL.white) {
        if (x < sx0) sx0 = x;
        if (x > sx1) sx1 = x;
        if (y < sy0) sy0 = y;
        if (y > sy1) sy1 = y;
      }
    }
  }
  if (sx1 < 0) return [];
  // The morphology runs on a window around the seeds. Nothing outside the
  // seeds' box grown by close + open is ever set, so a window with a wider
  // margin gives the same result as the whole slide: outside the window but
  // inside the slide a pixel reads 0 (its true value), outside the slide it
  // reads the pad, as on the whole slide. (The reference ran on every pixel,
  // about 200 ms a slide for a small logo.)
  const M = 2 * (close + open) + 2;
  const X0 = Math.max(0, sx0 - M);
  const Y0 = Math.max(0, sy0 - M);
  const ww = Math.min(w, sx1 + 1 + M) - X0;
  const wh = Math.min(h, sy1 + 1 + M) - Y0;
  let m = new Uint8Array(ww * wh);
  for (let y = 0; y < wh; y++) {
    for (let x = 0; x < ww; x++) {
      const i = (Y0 + y) * w + X0 + x;
      if (mask[i] && d[i * 3] >= PANEL.white && d[i * 3 + 1] >= PANEL.white && d[i * 3 + 2] >= PANEL.white) m[y * ww + x] = 1;
    }
  }
  const atL = X0 === 0;
  const atR = X0 + ww === w;
  const atT = Y0 === 0;
  const atB = Y0 + wh === h;
  // separable box max (dilate) or min (erode); outside the slide counts as pad
  const pass = (src: Uint8Array, r: number, isMax: boolean, pad: number): Uint8Array => {
    const tmp = new Uint8Array(ww * wh);
    const dst = new Uint8Array(ww * wh);
    for (let y = 0; y < wh; y++) {
      for (let x = 0; x < ww; x++) {
        let v = isMax ? 0 : 1;
        for (let k = -r; k <= r; k++) {
          const xx = x + k;
          const s = xx < 0 ? (atL ? pad : 0) : xx >= ww ? (atR ? pad : 0) : src[y * ww + xx];
          if (isMax ? s : !s) {
            v = isMax ? 1 : 0;
            break;
          }
        }
        tmp[y * ww + x] = v;
      }
    }
    for (let y = 0; y < wh; y++) {
      for (let x = 0; x < ww; x++) {
        let v = isMax ? 0 : 1;
        for (let k = -r; k <= r; k++) {
          const yy = y + k;
          const s = yy < 0 ? (atT ? pad : 0) : yy >= wh ? (atB ? pad : 0) : tmp[yy * ww + x];
          if (isMax ? s : !s) {
            v = isMax ? 1 : 0;
            break;
          }
        }
        dst[y * ww + x] = v;
      }
    }
    return dst;
  };
  m = pass(pass(m, close, true, 0), close, false, 1); // closing
  m = pass(pass(m, open, false, 1), open, true, 0); // opening
  const seen = new Uint8Array(ww * wh);
  const rects: Rect[] = [];
  const stack: number[] = [];
  for (let s0 = 0; s0 < ww * wh; s0++) {
    if (!m[s0] || seen[s0]) continue;
    let area = 0;
    let x0 = ww;
    let y0 = wh;
    let x1 = 0;
    let y1 = 0;
    stack.push(s0);
    seen[s0] = 1;
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % ww;
      const y = (i / ww) | 0;
      area++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      if (x > 0 && m[i - 1] && !seen[i - 1]) { seen[i - 1] = 1; stack.push(i - 1); }
      if (x < ww - 1 && m[i + 1] && !seen[i + 1]) { seen[i + 1] = 1; stack.push(i + 1); }
      if (y > 0 && m[i - ww] && !seen[i - ww]) { seen[i - ww] = 1; stack.push(i - ww); }
      if (y < wh - 1 && m[i + ww] && !seen[i + ww]) { seen[i + ww] = 1; stack.push(i + ww); }
    }
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;
    if (area >= PANEL.minArea * w * h && area / (bw * bh) >= PANEL.minFill) rects.push([X0 + x0, Y0 + y0, bw, bh]);
  }
  return rects;
}

/* ------------------------------------------------------------ region analysis */

// OKLab (Ottosson), as proto/lib/oklab.mjs
const LIN8 = new Float64Array(256);
for (let i = 0; i < 256; i++) {
  const v = i / 255;
  LIN8[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
function rgb8ToOklab(r8: number, g8: number, b8: number): [number, number, number] {
  const r = LIN8[r8];
  const g = LIN8[g8];
  const b = LIN8[b8];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

// Coverage of ink over paper W (gamma 0..1): the smallest alpha for which
// P = (1 - alpha) W + alpha K has K inside the RGB cube.
function coverage(r: number, g: number, b: number, W: number[]): number {
  let al = 0;
  const one = (p: number, w: number) => {
    const v = p < w ? (w - p) / w : p > w ? (p - w) / (1 - w) : 0;
    if (v > al) al = v;
  };
  one(r, W[0]);
  one(g, W[1]);
  one(b, W[2]);
  return al > 1 ? 1 : al;
}

// Paper colour: the fullest 5 bit bin among the light ones (every channel 200
// or more). `modal` is the fullest bin of all, for the dark deck test.
function estimatePaper(img: Rgb): { W: number[]; modalL: number; modalShare: number } {
  const { d } = img;
  const n = d.length / 3;
  const hist = new Uint32Array(1 << 15);
  for (let i = 0; i < d.length; i += 3) hist[((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)]++;
  let best = -1;
  let modal = 0;
  for (let q = 0; q < hist.length; q++) {
    if (hist[q] > hist[modal]) modal = q;
    if (q >> 10 < 25 || ((q >> 5) & 31) < 25 || (q & 31) < 25) continue;
    if (best < 0 || hist[q] > hist[best]) best = q;
  }
  const mr = ((modal >> 10) << 3) + 4;
  const mg = (((modal >> 5) & 31) << 3) + 4;
  const mb = ((modal & 31) << 3) + 4;
  const out = { W: [1, 1, 1], modalL: rgb8ToOklab(mr, mg, mb)[0], modalShare: hist[modal] / n };
  if (best < 0 || hist[best] / n < K.PAPER_MIN_SHARE) return out;
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let c = 0;
  for (let i = 0; i < d.length; i += 3) {
    if ((((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)) !== best) continue;
    sr += d[i];
    sg += d[i + 1];
    sb += d[i + 2];
    c++;
  }
  const fix = (v: number) => (v / c >= 251 ? 1 : v / c / 255); // a bin that reaches 255 is pure white
  out.W = [fix(sr), fix(sg), fix(sb)];
  return out;
}

function integral(mask: Uint8Array, w: number, h: number): Uint32Array {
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
// share of set pixels in the (2r+1) square around each pixel, clipped at the edges
function boxShare(mask: Uint8Array, w: number, h: number, r: number): Float32Array {
  const I = integral(mask, w, h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(h, y + r + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(w, x + r + 1);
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
    t[q * 3] = lab[0];
    t[q * 3 + 1] = lab[1];
    t[q * 3 + 2] = lab[2];
  }
  return t;
})();

export interface Region { kind: 'photo' | 'dark' | 'lighton' | 'sat' | 'plain'; x: number; y: number; w: number; h: number; area: number }

/**
 * The flat fills and pictures of a slide, from pixels alone (analyse in
 * proto/lib/transforms.mjs, without its per pixel class map). Paper is a near
 * white pixel in a mostly near white neighbourhood; what is left is opened
 * with a 13 px square, and each connected piece is a region, named by its
 * colours: 'photo' (many colour clusters, fills its box, little white),
 * 'dark' (mostly dark with some light text), 'lighton' (light text on a
 * saturated box with no dark ink), 'sat' or 'plain'. darkDeck: the commonest
 * colour of the slide is dark and covers over 30 percent.
 */
export function analyse(img: Rgb): { darkDeck: boolean; regions: Region[] } {
  const { w, h, d } = img;
  const n = w * h;
  const paper = estimatePaper(img);
  if (paper.modalL < 0.5 && paper.modalShare > 0.3) return { darkDeck: true, regions: [] };
  const W = paper.W;
  const near = new Uint8Array(n);
  for (let p = 0, i = 0; p < n; p++, i += 3) near[p] = coverage(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, W) < K.AP ? 1 : 0;
  const nearShare = boxShare(near, w, h, K.R);
  const non = new Uint8Array(n);
  for (let p = 0; p < n; p++) non[p] = near[p] && nearShare[p] >= K.PAPER_LOCAL ? 0 : 1;
  const nonShare = boxShare(non, w, h, K.R);
  const core = new Uint8Array(n);
  for (let p = 0; p < n; p++) core[p] = nonShare[p] >= K.CORE ? 1 : 0;
  const coreShare = boxShare(core, w, h, K.R);
  const fill = new Uint8Array(n);
  for (let p = 0; p < n; p++) fill[p] = non[p] && coreShare[p] > 0 ? 1 : 0;

  const lab = new Int32Array(n);
  const stack = new Int32Array(n);
  const regions: Region[] = [];
  const hist = new Uint32Array(4096);
  for (let s = 0; s < n; s++) {
    if (!fill[s] || lab[s]) continue;
    const id = regions.length + 1;
    let sp = 0;
    let area = 0;
    let x0 = w;
    let y0 = h;
    let x1 = -1;
    let y1 = -1;
    hist.fill(0);
    stack[sp++] = s;
    lab[s] = id;
    while (sp) {
      const c = stack[--sp];
      const cx = c % w;
      const cy = (c - cx) / w;
      area++;
      if (cx < x0) x0 = cx;
      if (cx > x1) x1 = cx;
      if (cy < y0) y0 = cy;
      if (cy > y1) y1 = cy;
      const i = c * 3;
      hist[((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4)]++;
      if (cx > 0 && fill[c - 1] && !lab[c - 1]) { lab[c - 1] = id; stack[sp++] = c - 1; }
      if (cx < w - 1 && fill[c + 1] && !lab[c + 1]) { lab[c + 1] = id; stack[sp++] = c + 1; }
      if (cy > 0 && fill[c - w] && !lab[c - w]) { lab[c - w] = id; stack[sp++] = c - w; }
      if (cy < h - 1 && fill[c + w] && !lab[c + w]) { lab[c + w] = id; stack[sp++] = c + w; }
    }
    const bins: number[] = [];
    let dark = 0;
    let light = 0;
    let sat = 0;
    let nonInk = 0;
    let inkN = 0;
    for (let q = 0; q < 4096; q++) {
      const c = hist[q];
      if (!c) continue;
      bins.push(q);
      const L = BIN_LAB[q * 3];
      const C = Math.hypot(BIN_LAB[q * 3 + 1], BIN_LAB[q * 3 + 2]);
      if (L < K.DARK_L) dark += c;
      if (L > 0.85 && C < 0.05) light += c;
      if (L < 0.35 && C < 0.05) inkN += c;
      else {
        nonInk += c;
        if (C > K.SAT_C) sat += c;
      }
    }
    bins.sort((a, b) => hist[b] - hist[a]);
    // n90: colour clusters needed to cover 90 percent of the region; a bin one
    // 4 bit step from an earlier, fuller centre joins it (lossy noise)
    let acc = 0;
    let n90 = 0;
    const centres: number[] = [];
    for (const q of bins) {
      if (acc >= 0.9 * area) break;
      acc += hist[q];
      const r = q >> 8;
      const g = (q >> 4) & 15;
      const b = q & 15;
      let close = false;
      for (const c of centres) {
        if (Math.abs((c >> 8) - r) <= 1 && Math.abs(((c >> 4) & 15) - g) <= 1 && Math.abs((c & 15) - b) <= 1) {
          close = true;
          break;
        }
      }
      if (!close) {
        centres.push(q);
        n90++;
      }
    }
    const rw = x1 - x0 + 1;
    const rh = y1 - y0 + 1;
    // the reference rounds these shares to 3 places before comparing; so does this port
    const rect = +(area / (rw * rh)).toFixed(3);
    const darkShare = +(dark / area).toFixed(3);
    const lightShare = +(light / area).toFixed(3);
    const satShare = +(nonInk ? sat / nonInk : 0).toFixed(3);
    const inkShare = +(inkN / area).toFixed(3);
    const side = Math.min(rw, rh);
    const photo = area >= K.PHOTO_MIN_AREA && side >= K.PHOTO_MIN_SIDE && rect >= K.PHOTO_RECT && n90 >= K.PHOTO_N90 && lightShare < K.PHOTO_LIGHT_MAX;
    const alreadyDark = darkShare >= K.DARK_SHARE && lightShare >= K.DARK_LIGHT_MIN && area >= K.DARK_MIN_AREA && side >= K.DARK_MIN_SIDE;
    const lightOn = satShare >= K.SAT_SHARE && lightShare >= K.DARK_LIGHT_MIN && inkShare < K.LIGHTON_INK_MAX && rect >= K.PHOTO_RECT && area >= K.DARK_MIN_AREA && side >= K.DARK_MIN_SIDE;
    const kind = photo ? 'photo' : alreadyDark ? 'dark' : lightOn ? 'lighton' : satShare >= K.SAT_SHARE ? 'sat' : 'plain';
    regions.push({ kind, x: x0, y: y0, w: rw, h: rh, area });
  }
  return { darkDeck: false, regions };
}

/* ------------------------------------------------------------ the plan */

const clipRect = (b: Box, w: number, h: number): Rect => {
  const x0 = Math.max(0, Math.floor(b.x));
  const y0 = Math.max(0, Math.floor(b.y));
  const x1 = Math.min(w, Math.ceil(b.x + b.w));
  const y1 = Math.min(h, Math.ceil(b.y + b.h));
  return [x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0)];
};
const overlap = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));

/**
 * The plan of one slide (SPEC 1.4). boxes: the PDF's image boxes of the page
 * in slide pixels; [] when the PDF lists none; null when there is no PDF
 * information (the photo regions of the pixel analysis are kept instead).
 * pixelOnly: photo regions the pixels see where the PDF lists no picture
 * (reported for a person to look at; not kept).
 */
export function planSlide(img: Rgb, boxes: Box[] | null): { plan: SlidePlan | undefined; pixelOnly: Rect[] } {
  const { w, h } = img;
  const page = boxStats(img, null);
  if (page && page.median < PLAN.pageDarkLuma) return { plan: 'keep', pixelOnly: [] };
  const an = analyse(img);
  if (an.darkDeck) return { plan: 'keep', pixelOnly: [] };
  const imgR: Rect[] = [];
  if (boxes) {
    for (const b of boxes) {
      const r = clipRect(b, w, h);
      if (r[2] * r[3] < PLAN.minBoxArea) continue;
      if (classifyBox(boxStats(img, b)) === 'keep') imgR.push(trimRect(img, r));
    }
  } else {
    for (const r of an.regions) if (r.kind === 'photo') imgR.push(trimRect(img, [r.x, r.y, r.w, r.h]));
  }
  let cut: Rect[] = [];
  if (imgR.length) {
    const m = new Uint8Array(w * h);
    for (const r of imgR) for (let y = r[1]; y < r[1] + r[3]; y++) m.fill(1, y * w + r[0], y * w + r[0] + r[2]);
    cut = paperPanels(img, m);
    for (const r of cut) for (let y = r[1]; y < r[1] + r[3]; y++) m.fill(0, y * w + r[0], y * w + r[0] + r[2]);
    let kept = 0;
    for (let i = 0; i < m.length; i++) kept += m[i];
    if (kept >= PLAN.wholeShare * w * h) return { plan: 'keep', pixelOnly: [] };
  }
  const box: Rect[] = [];
  for (const r of an.regions) {
    if (r.kind !== 'dark' && r.kind !== 'lighton') continue;
    if (r.area < PLAN.boxMinArea || Math.min(r.w, r.h) < PLAN.boxMinSide) continue;
    const q: Rect = [r.x, r.y, r.w, r.h];
    let cov = 0;
    for (const i of imgR) cov += overlap(q, i);
    if (cov >= PLAN.coveredShare * r.w * r.h) continue;
    const f = boxStats(img, r);
    if (!f || f.median > PLAN.boxMaxLuma) continue;
    box.push(q);
  }
  const pixelOnly: Rect[] = [];
  if (boxes) {
    for (const r of an.regions) {
      if (r.kind !== 'photo') continue;
      const q: Rect = [r.x, r.y, r.w, r.h];
      let cov = 0;
      for (const b of boxes) cov += overlap(q, clipRect(b, w, h));
      if (cov < PLAN.coveredShare * r.w * r.h) pixelOnly.push(q);
    }
  }
  const plan: SlideRects = {};
  if (imgR.length) plan.img = imgR;
  if (cut.length) plan.cut = cut;
  if (box.length) plan.box = box;
  return { plan: imgR.length || cut.length || box.length ? plan : undefined, pixelOnly };
}

/* ------------------------------------------------------------ dark.json */

export interface DarkJson { v: number; stamp: string; source: Record<string, 'pdf' | 'pixels'>; slides: Record<string, SlidePlan> }

/** What dark.json's stamp must be for an index.json. */
export const darkStamp = (index: { order: string[]; totalBytes: number }) => `${index.order.length}:${index.totalBytes}`;

/** dark.json text: one slide a line, so a diff shows which slides changed. */
export function formatDarkJson(j: DarkJson): string {
  const src = Object.entries(j.source).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ');
  const plan = (p: SlidePlan) => {
    if (p === 'keep') return '"keep"';
    const parts: string[] = [];
    for (const k of ['img', 'cut', 'box'] as const) if (p[k]?.length) parts.push(`${JSON.stringify(k)}:${JSON.stringify(p[k])}`);
    return `{${parts.join(',')}}`;
  };
  const rows = Object.entries(j.slides).map(([k, p]) => `  ${JSON.stringify(k)}: ${plan(p)}`);
  return `{\n "v": ${j.v},\n "stamp": ${JSON.stringify(j.stamp)},\n "source": { ${src} },\n "slides": {\n${rows.join(',\n')}${rows.length ? '\n' : ''} }\n}\n`;
}

const isRectOk = (r: unknown, W: number, H: number): boolean =>
  Array.isArray(r) && r.length === 4 && r.every((v) => Number.isInteger(v)) && r[2] > 0 && r[3] > 0 &&
  r[0] < W && r[1] < H && r[0] + r[2] > 0 && r[1] + r[3] > 0;

/**
 * Problems of one plan value read from JSON (dark.json when !allowFold,
 * notes.json "dark" when allowFold): "keep", "fold" (overrides only) or an
 * object of img, cut and box lists of [x, y, w, h] integers that touch the
 * slide. Empty when the value is fine.
 */
export function planProblems(v: unknown, W: number, H: number, allowFold: boolean): string[] {
  if (v === 'keep' || (allowFold && v === 'fold')) return [];
  if (typeof v === 'string') return [`"${v}" is not ${allowFold ? '"keep", "fold"' : '"keep"'} or an object of img, cut, box`];
  if (!v || typeof v !== 'object' || Array.isArray(v)) return [`must be ${allowFold ? '"keep", "fold"' : '"keep"'} or an object of img, cut, box`];
  const out: string[] = [];
  for (const [k, list] of Object.entries(v)) {
    if (k !== 'img' && k !== 'cut' && k !== 'box') {
      out.push(`unknown list "${k}" (only img, cut, box)`);
      continue;
    }
    if (!Array.isArray(list)) {
      out.push(`${k} must be a list of [x, y, w, h]`);
      continue;
    }
    for (const r of list) {
      if (!isRectOk(r, W, H)) out.push(`${k} rectangle ${JSON.stringify(r)} must be four integers [x, y, w, h] with w and h over 0 that touch the ${W} x ${H} slide`);
    }
  }
  return out;
}

interface IndexLike {
  order: string[];
  totalBytes: number;
  slides: Record<string, { width: number; height: number }>;
}

/**
 * Rule S10 of check-content.ts (SPEC 4.3): dark.json exists, has the current
 * version and the stamp of index.json, names only slides of the index, and
 * every plan is well formed; notes.json "dark" overrides the same way.
 * dark: the parsed dark.json, undefined when missing, or an Error when it is
 * not JSON. Messages are ready to print.
 */
export function checkDarkMeta(index: IndexLike, dark: unknown, notesDark: unknown): string[] {
  const out: string[] = [];
  const fix = 'run node web-app/scripts/build-slides.ts --dark-meta';
  const F = 'web-content/slides/dark.json';
  const each = (where: string, obj: unknown, allowFold: boolean) => {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      out.push(`${where} must be an object of slide keys`);
      return;
    }
    for (const [k, v] of Object.entries(obj)) {
      const s = index.slides[k];
      if (!s) {
        out.push(`${where}: ${k} is not a slide of index.json`);
        continue;
      }
      for (const p of planProblems(v, s.width, s.height, allowFold)) out.push(`${where}: ${k}: ${p}`);
    }
  };
  if (dark === undefined) out.push(`${F} is missing; ${fix}`);
  else if (dark instanceof Error) out.push(`${F} is not valid JSON (${dark.message}); ${fix}`);
  else if (!dark || typeof dark !== 'object') out.push(`${F} is not an object; ${fix}`);
  else {
    const j = dark as Partial<DarkJson>;
    if (j.v !== DARK_VERSION) out.push(`${F} has version ${String(j.v)}, the classifier is version ${DARK_VERSION}; ${fix}`);
    if (j.stamp !== darkStamp(index)) out.push(`${F} was made from another index.json (stamp ${String(j.stamp)}, index.json is ${darkStamp(index)}); ${fix}`);
    each(F, j.slides, false);
  }
  if (notesDark !== undefined) each('web-content/slides/notes.json "dark"', notesDark, true);
  return out;
}

/* ------------------------------------------------------------ previews */

// PNG, 8 bit RGB, one zlib stream (as proto/lib/img.mjs)
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
export function encodePng(img: Rgb): Buffer {
  const { w, h, d } = img;
  const rb = w * 3;
  const raw = Buffer.alloc((rb + 1) * h);
  for (let y = 0; y < h; y++) raw.set(d.subarray(y * rb, (y + 1) * rb), y * (rb + 1) + 1); // filter 0
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}

// area average downscale (gamma space, as a browser scales an <img>)
function resize(img: Rgb, nw: number, nh: number): Rgb {
  const { w, h, d } = img;
  const out = new Uint8Array(nw * nh * 3);
  const sx = w / nw;
  const sy = h / nh;
  for (let y = 0; y < nh; y++) {
    const y0 = y * sy;
    const y1 = (y + 1) * sy;
    for (let x = 0; x < nw; x++) {
      const x0 = x * sx;
      const x1 = (x + 1) * sx;
      let r = 0;
      let g = 0;
      let b = 0;
      let wt = 0;
      for (let yy = Math.floor(y0); yy < Math.min(h, Math.ceil(y1)); yy++) {
        const wy = Math.min(yy + 1, y1) - Math.max(yy, y0);
        for (let xx = Math.floor(x0); xx < Math.min(w, Math.ceil(x1)); xx++) {
          const k = (Math.min(xx + 1, x1) - Math.max(xx, x0)) * wy;
          const i = (yy * w + xx) * 3;
          r += d[i] * k;
          g += d[i + 1] * k;
          b += d[i + 2] * k;
          wt += k;
        }
      }
      const o = (y * nw + x) * 3;
      out[o] = Math.round(r / wt);
      out[o + 1] = Math.round(g / wt);
      out[o + 2] = Math.round(b / wt);
    }
  }
  return { w: nw, h: nh, d: out };
}
function paste(dst: Rgb, src: Rgb, x0: number, y0: number) {
  for (let y = 0; y < src.h; y++) {
    if (y0 + y < 0 || y0 + y >= dst.h) continue;
    const n = Math.min(src.w, dst.w - x0);
    dst.d.set(src.d.subarray(y * src.w * 3, (y * src.w + n) * 3), ((y0 + y) * dst.w + x0) * 3);
  }
}
function outline(img: Rgb, x0: number, y0: number, w: number, h: number, rgb: number[], thick = 2) {
  const set = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= img.w || y >= img.h) return;
    const i = (y * img.w + x) * 3;
    img.d[i] = rgb[0];
    img.d[i + 1] = rgb[1];
    img.d[i + 2] = rgb[2];
  };
  for (let t = 0; t < thick; t++) {
    for (let x = x0; x < x0 + w; x++) {
      set(x, y0 + t);
      set(x, y0 + h - 1 - t);
    }
    for (let y = y0; y < y0 + h; y++) {
      set(x0 + t, y);
      set(x0 + w - 1 - t, y);
    }
  }
}
// 5 by 7 bitmap digits and the few letters a slide key needs
const GLYPHS: Record<string, string> = {
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110',
  2: '01110 10001 00001 00010 00100 01000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
  '-': '00000 00000 00000 11111 00000 00000 00000', ' ': '00000 00000 00000 00000 00000 00000 00000',
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '01110 00100 00100 00100 00100 00100 01110', K: '10001 10010 10100 11000 10100 10010 10001',
  L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001',
  N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110',
  P: '11110 10001 10001 11110 10000 10000 10000', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100',
};
function drawText(img: Rgb, text: string, x: number, y: number, rgb: number[], scale = 2) {
  let cx = x;
  for (const ch of text.toUpperCase()) {
    const g = (GLYPHS[ch] ?? GLYPHS[' ']).split(' ');
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (g[r][c] !== '1') continue;
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const px = cx + c * scale + dx;
            const py = y + r * scale + dy;
            if (px < 0 || py < 0 || px >= img.w || py >= img.h) continue;
            const i = (py * img.w + px) * 3;
            img.d[i] = rgb[0];
            img.d[i + 1] = rgb[1];
            img.d[i + 2] = rgb[2];
          }
        }
      }
    }
    cx += 6 * scale;
  }
}

const SHEET = { perSheet: 24, cols: 2, cell: 480, gap: 8, pad: 16, label: 22, bg: [40, 40, 40] };
const OUTLINE = { img: [0, 200, 0], cut: [235, 200, 0], box: [40, 110, 255] };

type Darken = (rgb: Rgb, plan: SlidePlan | undefined) => Rgb;

/** Contact sheets of one deck: original (with the plan's rectangles outlined) beside dark, 24 slides a sheet. */
function deckSheets(dir: string, deck: string, items: { key: string; file: string; plan: SlidePlan | undefined }[], darken: Darken | null): string[] {
  const written: string[] = [];
  const { perSheet, cols, cell, gap, pad, label } = SHEET;
  for (let s = 0; s * perSheet < items.length; s++) {
    const page = items.slice(s * perSheet, (s + 1) * perSheet);
    const first = readWebp(page[0].file);
    const ch = Math.round((cell * first.h) / first.w);
    const pairW = cell * 2 + gap;
    const rows = Math.ceil(page.length / cols);
    const W = pad + cols * (pairW + pad);
    const H = pad + rows * (label + ch + pad);
    const sheet: Rgb = { w: W, h: H, d: new Uint8Array(W * H * 3) };
    for (let i = 0; i < sheet.d.length; i += 3) sheet.d.set(SHEET.bg, i);
    page.forEach((it, j) => {
      const img = readWebp(it.file);
      const x = pad + (j % cols) * (pairW + pad);
      const y = pad + Math.floor(j / cols) * (label + ch + pad);
      drawText(sheet, it.plan === 'keep' ? `${it.key} KEEP` : it.key, x, y + 4, [235, 235, 235]);
      const sc = cell / img.w;
      const left = resize(img, cell, ch);
      if (it.plan && it.plan !== 'keep') {
        for (const k of ['img', 'cut', 'box'] as const) {
          for (const r of it.plan[k] ?? []) outline(left, Math.floor(r[0] * sc), Math.floor(r[1] * sc), Math.max(4, Math.ceil(r[2] * sc)), Math.max(4, Math.ceil(r[3] * sc)), OUTLINE[k]);
        }
      } else if (it.plan === 'keep') outline(left, 0, 0, cell, ch, OUTLINE.img, 3);
      paste(sheet, left, x, y + label);
      if (darken) paste(sheet, resize(darken(img, it.plan), cell, ch), x + cell + gap, y + label);
    });
    const f = path.join(dir, `${deck}-${s + 1}.png`);
    fs.writeFileSync(f, encodePng(sheet));
    written.push(f);
  }
  return written;
}

/* ------------------------------------------------------------ the build step */

export interface DarkMetaOptions {
  previews: boolean;
  /** The index being written by a full build; default: read <content>/slides/index.json. */
  index?: { decks: Record<string, { width: number; height: number; count: number }>; order: string[]; totalBytes: number; slides: Record<string, { lec: string; n: number; width: number; height: number; file: string }> };
  /** A deck's PDF; default: the project's deck path (or source pdf). */
  pdfOf?: (deck: string) => string | null;
  /** Where the report lines go (default console.log); a full build prints them after its own report. */
  log?: (line: string) => void;
}

const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;

/**
 * Reads index.json (or takes the one a full build is writing), plans every
 * slide, writes <content>/slides/dark.json and prints the report. With
 * previews, contact sheets go to <ratings>/slides/dark/<deck>-<n>.png.
 * index.json and the WebPs are only read.
 */
export async function buildDarkMeta(opts: DarkMetaOptions): Promise<DarkJson> {
  const { loadProject } = await import('./project-env.ts');
  const ENV = await loadProject();
  const project = ENV.config;
  const OUT = path.join(ENV.content, 'slides');
  const index = opts.index ?? JSON.parse(fs.readFileSync(path.join(OUT, 'index.json'), 'utf8'));
  const sources = (project.sources || []).filter((s) => s.show === 'link');
  const pdfOf = opts.pdfOf ?? ((deck: string) => {
    if (project.lectures.some((l) => l.id === deck)) return ENV.deckPdf(deck);
    const s = sources.find((x) => x.id === deck);
    return s ? path.resolve(ENV.decks, s.pdf) : null;
  });
  const cfg = project.slideDark === false ? null : project.slideDark ?? {};
  const keepDecks = new Set(Object.entries(cfg?.decks ?? {}).filter(([, v]) => v === 'keep').map(([k]) => k));
  const decks = Object.keys(index.decks);
  const tmp = fs.mkdtempSync(path.join('/tmp', `${project.tmpPrefix}-dark-`));
  const t0 = Date.now();
  const log = opts.log ?? ((l: string) => console.log(l));
  try {
    // PDF image boxes, decks in parallel (each pdftohtml is its own process)
    const boxesOf = new Map<string, Map<number, Box[]> | null>();
    await Promise.all(
      decks.map(async (deck) => {
        if (keepDecks.has(deck)) return boxesOf.set(deck, null);
        const pdf = pdfOf(deck);
        boxesOf.set(deck, pdf ? await pdfImageBoxes(pdf, index.decks[deck].width, path.join(tmp, deck)) : null);
      }),
    );
    const source: Record<string, 'pdf' | 'pixels'> = {};
    for (const deck of decks) source[deck] = boxesOf.get(deck) ? 'pdf' : 'pixels';

    // plans, slide by slide (the work is synchronous pixel code)
    const slides: Record<string, SlidePlan> = {};
    const planOf = new Map<string, SlidePlan | undefined>();
    const pixelOnly: string[] = [];
    for (const key of index.order) {
      const s = index.slides[key];
      if (keepDecks.has(s.lec)) {
        slides[key] = 'keep';
        planOf.set(key, 'keep');
        continue;
      }
      const img = readWebp(path.join(OUT, s.file));
      const pages = boxesOf.get(s.lec);
      const r = planSlide(img, pages ? pages.get(s.n) ?? [] : null);
      planOf.set(key, r.plan);
      if (r.plan) slides[key] = r.plan;
      if (r.pixelOnly.length) pixelOnly.push(key);
    }
    const json: DarkJson = { v: DARK_VERSION, stamp: darkStamp(index), source, slides };
    const text = formatDarkJson(json);
    fs.writeFileSync(path.join(OUT, 'dark.json'), text);

    // notes.json overrides (checked by check-content S10; listed here)
    let notesDark: Record<string, unknown> = {};
    const nf = path.join(OUT, 'notes.json');
    if (fs.existsSync(nf)) {
      try {
        const n = JSON.parse(fs.readFileSync(nf, 'utf8'));
        if (n && typeof n.dark === 'object' && n.dark) notesDark = n.dark;
      } catch {
        log('warn  dark: web-content/slides/notes.json is not valid JSON; its overrides are not applied to the previews');
      }
    }

    // report (SPEC 4.4)
    const keys = Object.keys(slides);
    const isKeep = (k: string) => slides[k] === 'keep';
    const rects = (k: string, l: 'img' | 'cut' | 'box') => (slides[k] === 'keep' ? [] : ((slides[k] as SlideRects)[l] ?? []));
    // the common box: the one img rectangle that half the slides or more keep alone (a logo banner)
    const solo = new Map<string, number>();
    for (const k of keys) {
      const p = slides[k];
      if (p !== 'keep' && p.img?.length === 1 && !p.cut?.length && !p.box?.length) solo.set(JSON.stringify(p.img[0]), (solo.get(JSON.stringify(p.img[0])) ?? 0) + 1);
    }
    const top = [...solo.entries()].sort((a, b) => b[1] - a[1])[0];
    const common = top && top[1] >= index.order.length / 2 ? top : undefined; // on at least half the slides
    const isCommon = (r: Rect) => !!common && JSON.stringify(r) === common[0];
    const kept = keys.filter(isKeep);
    const withImg = keys.filter((k) => rects(k, 'img').some((r) => !isCommon(r)));
    const withBox = keys.filter((k) => rects(k, 'box').length);
    const list = (a: string[]) => (a.length ? ` (${a.slice(0, 12).join(' ')}${a.length > 12 ? ' ...' : ''})` : '');
    const withCommon = common ? keys.filter((k) => rects(k, 'img').some(isCommon)).length : 0;
    const folded = index.order.length - keys.length;
    log(
      `  dark: ${index.order.length} slides: ${kept.length} kept whole${list(kept)}, ${withImg.length} with kept pictures${list(withImg)}, ${withBox.length} with dark panels${list(withBox)}, ` +
        `${common ? `${withCommon} with the common box ${common[0]} (${common[1]} with nothing else), ` : ''}${folded} with nothing kept`,
    );
    const by = (v: 'pdf' | 'pixels') => decks.filter((d) => source[d] === v && !keepDecks.has(d));
    log(`  dark: boxes from the PDF for ${by('pdf').join(' ') || 'none'}; from pixels for: ${by('pixels').join(' ') || 'none'}`);
    if (by('pixels').length) log(`warn  dark: no PDF image boxes for ${by('pixels').join(' ')} (PDF missing or pdftohtml failed): pictures there were found from pixels only; look at the --dark-previews sheets`);
    if (keepDecks.size) log(`  dark: kept whole by config slideDark.decks: ${[...keepDecks].join(' ')}`);
    log(`  dark: seen by pixels, not a picture in the PDF (darkened; look at them): ${pixelOnly.join(' ') || 'none'}`);
    const ov = Object.entries(notesDark);
    log(`  dark: overrides in notes.json: ${ov.map(([k, v]) => `${k} ${typeof v === 'string' ? v : 'rects'}`).join(', ') || 'none'}`);
    log(`  dark.json: ${kb(Buffer.byteLength(text))} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);

    if (opts.previews) {
      const dir = path.join(ENV.ratings, 'slides', 'dark');
      fs.mkdirSync(dir, { recursive: true });
      for (const f of fs.readdirSync(dir)) if (/^[A-Z]{1,4}\d{1,2}-\d+\.png$/.test(f)) fs.rmSync(path.join(dir, f));
      let darken: Darken | null = null;
      try {
        const SD = await import('../src/lib/slideDark.ts');
        const dk = SD.getDarkener('dark');
        darken = (img, plan) => {
          const rgba = new Uint8Array(img.w * img.h * 4);
          for (let p = 0, i = 0, j = 0; p < img.w * img.h; p++, i += 3, j += 4) {
            rgba[j] = img.d[i];
            rgba[j + 1] = img.d[i + 1];
            rgba[j + 2] = img.d[i + 2];
            rgba[j + 3] = 255;
          }
          dk(rgba, rgba, img.w, img.h, plan);
          const out = new Uint8Array(img.w * img.h * 3);
          for (let p = 0, i = 0, j = 0; p < img.w * img.h; p++, i += 3, j += 4) {
            out[i] = rgba[j];
            out[i + 1] = rgba[j + 1];
            out[i + 2] = rgba[j + 2];
          }
          return { w: img.w, h: img.h, d: out };
        };
        const t = readWebp(path.join(OUT, index.slides[index.order[0]].file));
        darken({ w: 2, h: 1, d: t.d.subarray(0, 6) }, undefined); // fails here when the transform is not built yet
        // overrides from notes.json, as the page applies them
        const over = new Map<string, SlidePlan | undefined>();
        for (const [k, v] of ov) {
          const s = index.slides[k];
          if (!s) continue;
          const o = SD.parsePlan(v, s.width, s.height, true);
          if (o !== null) over.set(k, SD.resolvePlan(planOf.get(k), o));
        }
        for (const [k, p] of over) planOf.set(k, p);
      } catch (e) {
        darken = null;
        log(`warn  dark: previews show the originals only: src/lib/slideDark.ts could not darken (${e instanceof Error ? e.message : String(e)})`);
      }
      const written: string[] = [];
      for (const deck of decks) {
        const items = index.order.filter((k: string) => index.slides[k].lec === deck).map((k: string) => ({ key: k, file: path.join(OUT, index.slides[k].file), plan: planOf.get(k) }));
        if (items.length) written.push(...deckSheets(dir, deck, items, darken));
      }
      const rel = path.relative(ENV.root, dir);
      log(`  dark previews: ${written.length} sheets in ${rel.startsWith('..') ? dir : rel}/ (original with img green, cut yellow, box blue; dark palette on the right)`);
    }
    return json;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
