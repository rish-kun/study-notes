// Head to head: the fold (colour/scripts) against E (proto/lib), plus the
// merged candidate M when final/scripts/merged.mjs exists.
//   node final/scripts/compare.mjs [--crops] [--theme night] [key ...]
// Output: final/sheets/h2h-<key>.png   2 x 2 panels at 640 x 360
//           Original | Fold
//           E        | M (merged)
//         final/sheets/crop-<key>.png  the same four at 1:1 (with --crops)
//         /tmp/pdfdark-final/full/<key>-<F|E|M>.png  full size
import fs from 'node:fs';
import path from 'node:path';
import { decodeWebp, SLIDES, resize, blank, paste, drawText, writePng, crop } from '../../proto/lib/img.mjs';
import { analyse, makeCandidates } from '../../proto/lib/transforms.mjs';
import { renderDark } from '../../colour/scripts/dark.mjs';
import { HARD_SET } from './hardset.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, '..', 'sheets');
const TMP = '/tmp/pdfdark-final';
fs.mkdirSync(path.join(TMP, 'full'), { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const args = process.argv.slice(2);
const wantCrops = args.includes('--crops');
const ti = args.indexOf('--theme');
const theme = ti >= 0 ? args[ti + 1] : 'dark';
const only = args.filter((a, i) => !a.startsWith('--') && !(ti >= 0 && i === ti + 1));

let merged = null;
try {
  merged = await import('./merged.mjs');
} catch (e) {
  if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e;
}

const cand = makeCandidates(theme);
const PW = 640, PH = 360, PAD = 8, LAB = 22;
const bg = theme === 'night' ? [11, 11, 12] : [21, 23, 26];
const NAMES = { O: 'ORIGINAL', F: 'FOLD (COLOUR PROPOSAL)', E: 'E (PROTO WINNER)', M: 'M (MERGED, FINAL)' };

for (const [key, why, cx, cy] of HARD_SET) {
  if (only.length && !only.includes(key)) continue;
  const img = decodeWebp(path.join(SLIDES, key + '.webp'));
  const res = { O: img };
  res.F = renderDark(key, theme).img;
  res.E = cand.E(img, analyse(img));
  if (merged) res.M = merged.renderMerged(key, img, theme).img;
  const order = merged ? 'OFEM' : 'OFE';
  const cols = 2, rows = Math.ceil(order.length / cols);
  const sheet = blank(cols * (PW + PAD) + PAD, rows * (PH + LAB + PAD) + PAD + 26, bg);
  drawText(sheet, `${key}: ${why} (${theme})`, PAD, 6, [233, 230, 224], 2);
  [...order].forEach((c, i) => {
    const x = PAD + (i % cols) * (PW + PAD), y = 26 + PAD + Math.floor(i / cols) * (PH + LAB + PAD);
    drawText(sheet, NAMES[c], x, y + 3, [165, 161, 153], 2);
    paste(sheet, resize(res[c], PW, PH), x, y + LAB);
  });
  const suffix = theme === 'dark' ? '' : `-${theme}`;
  writePng(path.join(OUT, `h2h-${key}${suffix}.png`), sheet);
  if (wantCrops) {
    const cs = blank(cols * (PW + PAD) + PAD, rows * (PH + LAB + PAD) + PAD, bg);
    [...order].forEach((c, i) => {
      const x = PAD + (i % cols) * (PW + PAD), y = PAD + Math.floor(i / cols) * (PH + LAB + PAD);
      drawText(cs, `${NAMES[c]} 1:1 AT ${cx},${cy}`, x, y + 3, [165, 161, 153], 2);
      paste(cs, crop(res[c], cx, cy, PW, PH), x, y + LAB);
    });
    writePng(path.join(OUT, `crop-${key}${suffix}.png`), cs);
  }
  for (const c of order.slice(1)) writePng(path.join(TMP, 'full', `${key}-${c}${suffix}.png`), res[c]);
  console.log('done', key);
}
