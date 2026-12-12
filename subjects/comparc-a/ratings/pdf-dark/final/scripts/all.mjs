// M on every slide of the course: the plan of each slide (what the build would
// store), thumbnails per deck, and timings.
//   node final/scripts/all.mjs
// Output: final/plans.json, final/sheets/deck-<L>-M.png, a summary on stdout.
import fs from 'node:fs';
import path from 'node:path';
import { decodeWebp, SLIDES, resize, blank, paste, drawText, writePng } from '../../proto/lib/img.mjs';
import { planSlide, pdfBoxes, renderPlan } from './merged.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const idx = JSON.parse(fs.readFileSync(SLIDES + '/index.json', 'utf8'));
const TW = 240, TH = 135, PAD = 4, COLS = 8;
const plans = {};
const byDeck = {};
let tPlan = 0, tRender = 0, n = 0;
for (const key of idx.order) {
  const img = decodeWebp(path.join(SLIDES, key + '.webp'));
  let t0 = performance.now();
  const p = planSlide(img, pdfBoxes(key));
  tPlan += performance.now() - t0;
  t0 = performance.now();
  const out = renderPlan(img, p.plan);
  tRender += performance.now() - t0;
  n++;
  plans[key] = p;
  (byDeck[key.split('-')[0]] ||= []).push([key, resize(out, TW, TH)]);
}
for (const [deck, list] of Object.entries(byDeck)) {
  const rows = Math.ceil(list.length / COLS);
  const sheet = blank(COLS * (TW + PAD) + PAD, rows * (TH + 14 + PAD) + PAD, [21, 23, 26]);
  list.forEach(([key, im], i) => {
    const x = PAD + (i % COLS) * (TW + PAD), y = PAD + Math.floor(i / COLS) * (TH + 14 + PAD);
    drawText(sheet, key, x, y + 2, [165, 161, 153], 1);
    paste(sheet, im, x, y + 12);
  });
  writePng(path.join(HERE, '..', 'sheets', `deck-${deck}-M.png`), sheet);
}
// what index.json would carry: the logo rectangle is on nearly every slide
const meta = {};
for (const [k, p] of Object.entries(plans)) {
  if (p.plan === 'keep') meta[k] = 'keep';
  else {
    const o = {};
    for (const f of ['img', 'cut', 'box']) if (p.plan[f].length) o[f] = p.plan[f];
    if (Object.keys(o).length) meta[k] = o;
  }
}
fs.writeFileSync(path.join(HERE, '..', 'plans.json'), JSON.stringify(meta));
const seen = Object.entries(plans).filter(([, p]) => p.pixelOnly && p.pixelOnly.length).map(([k, p]) => `${k} ${JSON.stringify(p.pixelOnly)}`);
console.log('seen by pixels, not a picture in the PDF:', seen.join(' ') || 'none');
const isLogo = (r) => r[1] < 2 && r[0] > 900 && r[3] < 90;
let whole = 0, withImg = 0, withBox = 0, withCut = 0, logos = 0, none = 0;
for (const [k, p] of Object.entries(plans)) {
  if (p.plan === 'keep') { whole++; console.log(k, 'keep whole:', p.why); continue; }
  const im = p.plan.img.filter((r) => !isLogo(r));
  logos += p.plan.img.length - im.length;
  if (im.length) withImg++;
  if (p.plan.box.length) withBox++;
  if (p.plan.cut.length) withCut++;
  if (!p.plan.img.length && !p.plan.box.length) none++;
  if (im.length || p.plan.box.length || p.plan.cut.length) {
    console.log(k, im.length ? 'img ' + JSON.stringify(im) : '', p.plan.cut.length ? 'cut ' + JSON.stringify(p.plan.cut) : '', p.plan.box.length ? 'box ' + JSON.stringify(p.plan.box) : '');
  }
}
console.log({ slides: n, whole, withImg, withBox, withCut, logos, noRects: none, metaBytes: JSON.stringify(meta).length, planMsPerSlide: +(tPlan / n).toFixed(1), renderMsPerSlide: +(tRender / n).toFixed(1) });
