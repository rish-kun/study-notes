// Shared helpers for the M2 prototype. Node standard library only.
// Images are { w, h, d } with d RGB triples (the proto helpers), and the
// transforms work on RGBA like the page does.
import fs from 'node:fs';
import path from 'node:path';
import { decodeWebp, resize, blank, paste, drawText, writePng, crop } from '../proto/lib/img.mjs';
import { getDarkener } from '../../../web-app/src/lib/slideDark.ts';

export { resize, blank, paste, drawText, writePng, crop };
export const HERE = path.dirname(new URL(import.meta.url).pathname);
export const SLIDES_A = path.join(HERE, '../../../web-content/slides');
export const SLIDES_B = path.join(HERE, '../../../../comparc-b/web-content/slides');
export const TMP = '/tmp/pdfdark-refine';

const plansA = JSON.parse(fs.readFileSync(path.join(SLIDES_A, 'dark.json'), 'utf8')).slides;
let plansB = {};
try { plansB = JSON.parse(fs.readFileSync(path.join(SLIDES_B, 'dark.json'), 'utf8')).slides; } catch {}

export function slideFile(key) {
  const a = path.join(SLIDES_A, key + '.webp');
  return fs.existsSync(a) ? a : path.join(SLIDES_B, key + '.webp');
}
export function planOf(key) { return plansA[key] ?? plansB[key]; }

const cache = new Map();
/** { w, h, rgb (the proto image), rgba, plan } of a slide. */
export function loadSlide(key) {
  if (cache.has(key)) return cache.get(key);
  const img = decodeWebp(slideFile(key));
  const n = img.w * img.h;
  const rgba = new Uint8ClampedArray(n * 4);
  for (let p = 0; p < n; p++) {
    rgba[p * 4] = img.d[p * 3];
    rgba[p * 4 + 1] = img.d[p * 3 + 1];
    rgba[p * 4 + 2] = img.d[p * 3 + 2];
    rgba[p * 4 + 3] = 255;
  }
  const s = { key, w: img.w, h: img.h, rgb: img, rgba, plan: planOf(key) };
  cache.set(key, s);
  return s;
}
export function toRgb(rgba, w, h) {
  const d = new Uint8Array(w * h * 3);
  for (let p = 0; p < w * h; p++) {
    d[p * 3] = rgba[p * 4];
    d[p * 3 + 1] = rgba[p * 4 + 1];
    d[p * 3 + 2] = rgba[p * 4 + 2];
  }
  return { w, h, d };
}
/** The shipped M. */
export function renderM(s, palette = 'dark') {
  const dst = new Uint8ClampedArray(s.rgba.length);
  getDarkener(palette)(s.rgba, dst, s.w, s.h, s.plan);
  return toRgb(dst, s.w, s.h);
}

export const FOCUS = ['L12-8', 'L7-9', 'L14-12', 'L13-16', 'L18-30', 'L18-38', 'L1-31'];

/** A row of labelled panels. panels: [label, img][]; each is scaled to pw wide. */
export function sheetRow(panels, pw, bg = [21, 23, 26]) {
  const PAD = 6, LAB = 16;
  const ph = Math.round((pw * panels[0][1].h) / panels[0][1].w);
  const sheet = blank(panels.length * (pw + PAD) + PAD, ph + LAB + 2 * PAD, bg);
  panels.forEach(([label, img], i) => {
    const x = PAD + i * (pw + PAD);
    drawText(sheet, label, x, PAD, [165, 161, 153], 1);
    paste(sheet, img.w === pw ? img : resize(img, pw, ph), x, PAD + LAB);
  });
  return sheet;
}
export function stack(sheets, bg = [21, 23, 26]) {
  const w = Math.max(...sheets.map((s) => s.w));
  const h = sheets.reduce((a, s) => a + s.h, 0);
  const out = blank(w, h, bg);
  let y = 0;
  for (const s of sheets) { paste(out, s, 0, y); y += s.h; }
  return out;
}
