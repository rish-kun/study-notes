// M with different constants, side by side, on one slide.
//   node final/scripts/variants.mjs <out.png> <key> <full|x,y> '<json overrides>' ['<json>' ...]
// "full" shows the slide at 640 x 360, "x,y" a 640 x 360 crop at 1:1.
// The first panel is always the original.
import path from 'node:path';
import { decodeWebp, SLIDES, resize, blank, paste, drawText, writePng, crop } from '../../proto/lib/img.mjs';
import { renderMerged } from './merged.mjs';
import { FOLD } from './fold2.mjs';

const [out, key, where, ...vars] = process.argv.slice(2);
const img = decodeWebp(path.join(SLIDES, key + '.webp'));
const PW = 640, PH = 360, PAD = 8, LAB = 22;
const view = (im) => (where === 'full' ? resize(im, PW, PH) : crop(im, +where.split(',')[0], +where.split(',')[1], PW, PH));
const panels = [['ORIGINAL', img]];
for (const v of vars) {
  const o = JSON.parse(v);
  const theme = o.theme || 'dark';
  delete o.theme;
  panels.push([v.replace(/["{}]/g, '').toUpperCase() || 'M DEFAULT', renderMerged(key, img, theme, { ...FOLD, ...o }).img]);
}
const cols = panels.length <= 2 ? panels.length : 2;
const rows = Math.ceil(panels.length / cols);
const sheet = blank(cols * (PW + PAD) + PAD, rows * (PH + LAB + PAD) + PAD, [21, 23, 26]);
panels.forEach(([name, im], i) => {
  const x = PAD + (i % cols) * (PW + PAD), y = PAD + Math.floor(i / cols) * (PH + LAB + PAD);
  drawText(sheet, `${key} ${name}`.slice(0, 52), x, y + 3, [165, 161, 153], 2);
  paste(sheet, view(im), x, y + LAB);
});
writePng(out, sheet);
