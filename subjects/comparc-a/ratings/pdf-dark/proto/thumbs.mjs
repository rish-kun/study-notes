// Per deck thumbnail sheets of the originals, used to pick the test set.
//   node proto/thumbs.mjs   (writes /tmp/pdfdark-proto/thumbs-<deck>.png)
import fs from 'node:fs';
import path from 'node:path';
import { decodeWebp, SLIDES, TMP, resize, blank, paste, drawText, writePng } from './lib/img.mjs';
const index = JSON.parse(fs.readFileSync(path.join(SLIDES, 'index.json'), 'utf8'));
const TW = 256, TH = 144, COLS = 7, PAD = 4, LAB = 16;
for (const lec of Object.keys(index.counts)) {
  const n = index.counts[lec];
  const rows = Math.ceil(n / COLS);
  const sheet = blank(COLS * (TW + PAD) + PAD, rows * (TH + LAB + PAD) + PAD, [40, 40, 40]);
  for (let i = 0; i < n; i++) {
    const key = `${lec}-${i + 1}`;
    const t = resize(decodeWebp(path.join(SLIDES, key + '.webp')), TW, TH);
    const x = PAD + (i % COLS) * (TW + PAD), y = PAD + Math.floor(i / COLS) * (TH + LAB + PAD);
    drawText(sheet, `${key} ${index.slides[key].mode === 'lossy' ? 'LOSSY' : ''}`, x, y, [255, 220, 120], 2);
    paste(sheet, t, x, y + LAB);
  }
  writePng(path.join(TMP, `thumbs-${lec}.png`), sheet);
}
