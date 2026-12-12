// The whole recipe for one slide: decide what is left alone, fold the rest.
import fs from 'node:fs';
import { SLIDES, TMP, readSlide } from './lib.mjs';
import { makeFold } from './transforms.mjs';
import { readImageBoxes, features, classify, pageIsDark, keepMask, paperPanels } from './regions.mjs';

const idx = JSON.parse(fs.readFileSync(SLIDES + '/index.json', 'utf8'));
const boxCache = {};
function boxesFor(key) {
  const [deck, n] = key.split('-');
  if (!boxCache[deck]) {
    const f = `${TMP}/pdfxml/${deck}/d.xml`;
    boxCache[deck] = fs.existsSync(f) ? readImageBoxes(f, idx.decks[deck].width) : {};
  }
  return boxCache[deck][+n] || [];
}

export const RECOMMENDED = { yDark: 0.4, yLight: 0.13, yPow: 2.5, gamma: 1.5, white: 0.98, black: 0.02, core0: 3, core1: 12 };
export const THEMES = {
  dark: { bg: '#1c1f23', fg: '#e9e6e0', dim: 0.9 },
  night: { bg: '#131416', fg: '#d8d5ce', dim: 0.75 },
};

/** The plan for a slide: what the build would store in index.json. */
export function plan(key, img = readSlide(key)) {
  const pf = features(img, null);
  if (pageIsDark(pf)) return { mode: 'keep', keep: [], fold: [], why: `page median luma ${pf.median}` };
  const keep = [];
  for (const b of boxesFor(key)) {
    const f = features(img, b);
    const c = classify(f);
    if (c.mode === 'keep') keep.push({ ...b, why: c.why });
  }
  let panels = [];
  if (keep.length) panels = paperPanels(img, keepMask(img, keep));
  return { mode: 'fold', keep, fold: panels };
}

/** Render a slide dark. Returns { img, plan }. */
export function renderDark(key, theme = 'dark', opts = {}) {
  const img = readSlide(key);
  const p = plan(key, img);
  const T = THEMES[theme];
  const f = makeFold({ ...RECOMMENDED, bg: T.bg, fg: T.fg, ...opts });
  const out = new Uint8Array(img.d.length);
  const n = img.w * img.h;
  let mask = null;
  if (p.mode === 'fold' && p.keep.length) {
    mask = keepMask(img, p.keep);
    for (const r of p.fold) for (let y = r.y; y < r.y + r.h; y++) mask.fill(0, y * img.w + r.x, y * img.w + r.x + r.w);
  }
  // kept pixels are dimmed in linear light terms by a plain multiply of the encoded value
  for (let i = 0; i < n; i++) {
    const o = i * 3;
    if (p.mode === 'keep' || (mask && mask[i])) {
      out[o] = Math.round(img.d[o] * T.dim);
      out[o + 1] = Math.round(img.d[o + 1] * T.dim);
      out[o + 2] = Math.round(img.d[o + 2] * T.dim);
    } else f(img.d[o], img.d[o + 1], img.d[o + 2], out, o);
  }
  return { img: { w: img.w, h: img.h, d: out }, plan: p, src: img };
}
