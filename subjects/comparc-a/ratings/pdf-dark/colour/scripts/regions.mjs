// What to leave alone. Candidate rectangles come from the PDF (pdftohtml -xml
// lists every image with its box), the decision for each comes from the pixels
// of the rendered slide inside the box. A slide whose page is already dark is
// left alone as a whole.
import fs from 'node:fs';

/** Image boxes of a deck from pdftohtml -xml output, scaled to slide pixels: { pageNo: [{x,y,w,h}] }. */
export function readImageBoxes(xmlFile, slideW) {
  const xml = fs.readFileSync(xmlFile, 'utf8');
  const pages = {};
  const pageRe = /<page number="(\d+)"[^>]*height="(\d+)" width="(\d+)">([\s\S]*?)<\/page>/g;
  let m;
  while ((m = pageRe.exec(xml))) {
    const n = +m[1];
    const s = slideW / +m[3];
    const boxes = [];
    const imgRe = /<image top="(-?\d+)" left="(-?\d+)" width="(\d+)" height="(\d+)"/g;
    let im;
    while ((im = imgRe.exec(m[4]))) {
      boxes.push({ x: +im[2] * s, y: +im[1] * s, w: +im[3] * s, h: +im[4] * s });
    }
    pages[n] = boxes;
  }
  return pages;
}

/** Pixel statistics of a rectangle of the slide (or of the whole slide). */
export function features(img, box) {
  const x0 = Math.max(0, Math.round(box ? box.x : 0));
  const y0 = Math.max(0, Math.round(box ? box.y : 0));
  const x1 = Math.min(img.w, Math.round(box ? box.x + box.w : img.w));
  const y1 = Math.min(img.h, Math.round(box ? box.y + box.h : img.h));
  const n = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
  if (n < 64) return null;
  const d = img.d;
  const hist = new Uint32Array(256);
  const buckets = new Map();
  let light = 0;
  let paper = 0;
  let mid = 0;
  let dark = 0;
  let sat = 0;
  let flat = 0;
  let flatN = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * img.w + x) * 3;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const luma = (r * 299 + g * 587 + b * 114) / 1000;
      hist[luma | 0]++;
      if (luma >= 180) light++;
      else if (luma >= 70) mid++;
      else dark++;
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      if (mx - mn >= 80) sat++;
      // paper: light and close to neutral (white, off white, pastel tints)
      if (luma >= 180 && mx - mn <= 64) paper++;
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      buckets.set(key, (buckets.get(key) || 0) + 1);
      if (x + 1 < x1 && y + 1 < y1) {
        const j = i + 3;
        const k = i + img.w * 3;
        flatN++;
        if (
          Math.abs(d[j] - r) <= 3 && Math.abs(d[j + 1] - g) <= 3 && Math.abs(d[j + 2] - b) <= 3 &&
          Math.abs(d[k] - r) <= 3 && Math.abs(d[k + 1] - g) <= 3 && Math.abs(d[k + 2] - b) <= 3
        ) flat++;
      }
    }
  }
  // colour buckets (4 bits a channel) that hold at least 0.05 percent of the pixels
  let nb = 0;
  for (const v of buckets.values()) if (v >= n * 0.0005) nb++;
  let acc = 0;
  let median = 0;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= n / 2) {
      median = v;
      break;
    }
  }
  return {
    n,
    paper: paper / n,
    light: light / n,
    mid: mid / n,
    dark: dark / n,
    sat: sat / n,
    flat: flatN ? flat / flatN : 1,
    buckets: nb,
    median,
  };
}

/**
 * The decision for one image box:
 *   'fold'  at least half of it is paper (a diagram, a chart, a screenshot, a
 *           scanned page): darken it like the rest of the slide
 *   'keep'  anything else: a photograph, a picture that is already dark, flat
 *           brand colours. Left alone (only dimmed).
 * "why" is for the report only.
 */
export function classify(f) {
  if (!f) return { mode: 'fold', why: 'tiny' };
  if (f.median < 100) return { mode: 'keep', why: 'dark' };
  if (f.paper >= 0.5) return { mode: 'fold', why: 'paper' };
  const continuous = f.flat < 0.55 || f.buckets >= 60;
  return { mode: 'keep', why: continuous ? 'photo' : 'flat colour' };
}

/** A page is already dark when the median luma of the whole slide is low. */
export function pageIsDark(f) {
  return f.median < 110;
}

/**
 * Keep mask for a slide: 1 where the pixel is left alone. The inside of each
 * box (one pixel in from its edge) is always kept. The ring of edge pixels,
 * where the rasteriser mixed the picture with the paper around it, is kept
 * only where the pixel is not paper (dark or coloured), so a picture gets
 * neither a white rim nor a recoloured one.
 */
export function keepMask(img, boxes) {
  const { w, h, d } = img;
  const mask = new Uint8Array(w * h);
  for (const b of boxes) {
    const ox0 = Math.max(0, Math.floor(b.x));
    const oy0 = Math.max(0, Math.floor(b.y));
    const ox1 = Math.min(w, Math.ceil(b.x + b.w));
    const oy1 = Math.min(h, Math.ceil(b.y + b.h));
    const ix0 = Math.max(0, Math.ceil(b.x + 0.5));
    const iy0 = Math.max(0, Math.ceil(b.y + 0.5));
    const ix1 = Math.min(w, Math.floor(b.x + b.w - 0.5));
    const iy1 = Math.min(h, Math.floor(b.y + b.h - 0.5));
    for (let y = oy0; y < oy1; y++) {
      for (let x = ox0; x < ox1; x++) {
        const i = y * w + x;
        if (x >= ix0 && x < ix1 && y >= iy0 && y < iy1) {
          mask[i] = 1;
          continue;
        }
        const r = d[i * 3];
        const g = d[i * 3 + 1];
        const bl = d[i * 3 + 2];
        const luma = (r * 299 + g * 587 + bl * 114) / 1000;
        const chroma = Math.max(r, g, bl) - Math.min(r, g, bl);
        if (luma < 180 || chroma > 64) mask[i] = 1;
      }
    }
  }
  return mask;
}

/**
 * White panels drawn over a kept picture (a title box over a full page
 * photograph): rectangles of clean paper inside the kept boxes, found by
 * morphology on the near white pixels. Closing fills the text on the panel,
 * opening removes everything thinner than 2 * open + 1 pixels, and only large
 * rectangular pieces count, so highlights and clouds in a photograph stay.
 */
export function paperPanels(img, mask, { white = 245, close = 10, open = 14, minArea = 0.03, minFill = 0.85 } = {}) {
  const { w, h, d } = img;
  let m = new Uint8Array(w * h);
  let any = false;
  for (let i = 0; i < w * h; i++) {
    if (mask[i] && d[i * 3] >= white && d[i * 3 + 1] >= white && d[i * 3 + 2] >= white) {
      m[i] = 1;
      any = true;
    }
  }
  if (!any) return [];
  // separable box max (dilate) or min (erode); outside the image counts as "pad"
  const pass = (src, r, isMax, pad) => {
    const tmp = new Uint8Array(w * h);
    const dst = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let v = isMax ? 0 : 1;
        for (let k = -r; k <= r; k++) {
          const xx = x + k;
          const s = xx < 0 || xx >= w ? pad : src[y * w + xx];
          if (isMax ? s : !s) {
            v = isMax ? 1 : 0;
            break;
          }
        }
        tmp[y * w + x] = v;
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let v = isMax ? 0 : 1;
        for (let k = -r; k <= r; k++) {
          const yy = y + k;
          const s = yy < 0 || yy >= h ? pad : tmp[yy * w + x];
          if (isMax ? s : !s) {
            v = isMax ? 1 : 0;
            break;
          }
        }
        dst[y * w + x] = v;
      }
    }
    return dst;
  };
  m = pass(pass(m, close, true, 0), close, false, 1); // closing
  m = pass(pass(m, open, false, 1), open, true, 0); // opening
  // connected components
  const seen = new Uint8Array(w * h);
  const rects = [];
  const stack = [];
  for (let s0 = 0; s0 < w * h; s0++) {
    if (!m[s0] || seen[s0]) continue;
    let area = 0;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    stack.push(s0);
    seen[s0] = 1;
    while (stack.length) {
      const i = stack.pop();
      const x = i % w;
      const y = (i / w) | 0;
      area++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      if (x > 0 && m[i - 1] && !seen[i - 1]) { seen[i - 1] = 1; stack.push(i - 1); }
      if (x < w - 1 && m[i + 1] && !seen[i + 1]) { seen[i + 1] = 1; stack.push(i + 1); }
      if (y > 0 && m[i - w] && !seen[i - w]) { seen[i - w] = 1; stack.push(i - w); }
      if (y < h - 1 && m[i + w] && !seen[i + w]) { seen[i + w] = 1; stack.push(i + w); }
    }
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;
    if (area >= minArea * w * h && area / (bw * bh) >= minFill) rects.push({ x: x0, y: y0, w: bw, h: bh });
  }
  return rects;
}
