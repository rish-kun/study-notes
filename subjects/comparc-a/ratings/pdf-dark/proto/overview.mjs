// Side by side overview of chosen candidates on chosen slides.
//   node proto/overview.mjs <out.png> <panelWidth> <cands e.g. OE or OEH> key key ...
// Candidate letters: O original, A..G as in render.mjs, H = E with GA 0.8
// (coverage boost), N = E in the Night palette.
import path from 'node:path';
import { decodeWebp, SLIDES, resize, blank, paste, drawText, writePng } from './lib/img.mjs';
import { analyse, makeCandidates, K, memo, makeStroke, makeDeep, makeDim, mapByClass } from './lib/transforms.mjs';
const [out, pw, cands, ...keys] = process.argv.slice(2);
const PW = +pw, PH = Math.round(PW * 9 / 16), PAD = 6, LAB = 18;
const cand = makeCandidates('dark'), night = makeCandidates('night');
const kH = { ...K, GA: 0.8 };
const hS = memo(makeStroke('dark', [1, 1, 1], kH)), hD = memo(makeDeep('dark', [1, 1, 1], kH)), hP = memo(makeDim(K.PROTECT_DIM));
const perRow = Math.max(1, Math.floor(1930 / ((PW + PAD) * cands.length)));
const rows = Math.ceil(keys.length / perRow);
const sheet = blank(perRow * cands.length * (PW + PAD) + PAD, rows * (PH + LAB + PAD) + PAD, [21, 23, 26]);
keys.forEach((key, i) => {
  const img = decodeWebp(path.join(SLIDES, key + '.webp'));
  const an = analyse(img);
  [...cands].forEach((c, j) => {
    const r = c === 'O' ? img : c === 'H' ? mapByClass(img, an.cls, [hS, hD, hD, hP, hD]) : c === 'N' ? night.E(img, an) : cand[c](img, an);
    const x = PAD + ((i % perRow) * cands.length + j) * (PW + PAD), y = PAD + Math.floor(i / perRow) * (PH + LAB + PAD);
    drawText(sheet, `${key} ${c}`, x, y + 2, [165, 161, 153], 2);
    paste(sheet, PW === img.w ? r : resize(r, PW, PH), x, y + LAB);
  });
});
writePng(out, sheet);
