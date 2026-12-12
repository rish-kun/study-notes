// Runs the analysis on every slide of the course and renders E for all of
// them as per deck thumbnail sheets (a bulk check for misclassified regions).
//   node proto/allscan.mjs            -> proto/allscan.json, proto/sheets/deck-<L>-E.png
import fs from 'node:fs';
import path from 'node:path';
import { decodeWebp, SLIDES, resize, blank, paste, drawText, writePng } from './lib/img.mjs';
import { analyse, makeCandidates } from './lib/transforms.mjs';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const index = JSON.parse(fs.readFileSync(path.join(SLIDES, 'index.json'), 'utf8'));
const cand = makeCandidates('dark');
const TW = 256, TH = 144, COLS = 7, PAD = 4, LAB = 16;
const out = {}; const kinds = {}; let ms = 0; const logo = {};
for (const lec of Object.keys(index.counts)) {
  const n = index.counts[lec];
  const sheet = blank(COLS * (TW + PAD) + PAD, Math.ceil(n / COLS) * (TH + LAB + PAD) + PAD, [21, 23, 26]);
  for (let i = 0; i < n; i++) {
    const key = `${lec}-${i + 1}`;
    const img = decodeWebp(path.join(SLIDES, key + '.webp'));
    const t0 = performance.now(); const an = analyse(img); ms += performance.now() - t0;
    const big = an.regions.filter((r) => r.area >= 900 && Math.min(r.w, r.h) >= 24);
    out[key] = { mode: index.slides[key].mode, paperShare: +an.paper.share.toFixed(3), darkDeck: an.darkDeck, regions: big.map((r) => [r.kind, r.x, r.y, r.w, r.h, r.area, r.n90, r.rect, r.satShare]) };
    for (const r of big) {
      const isLogo = r.y < 4 && r.x > 900 && r.h < 80;
      if (isLogo) logo[r.kind] = (logo[r.kind] ?? 0) + 1; else kinds[r.kind] = (kinds[r.kind] ?? 0) + 1;
    }
    const x = PAD + (i % COLS) * (TW + PAD), y = PAD + Math.floor(i / COLS) * (TH + LAB + PAD);
    drawText(sheet, key, x, y, [165, 161, 153], 2);
    paste(sheet, resize(cand.E(img, an), TW, TH), x, y + LAB);
  }
  writePng(path.join(HERE, 'sheets', `deck-${lec}-E.png`), sheet);
}
fs.writeFileSync(path.join(HERE, 'allscan.json'), JSON.stringify(out));
console.log('mean analyse ms', (ms / index.order.length).toFixed(1));
console.log('regions by kind (logo excluded)', kinds, 'logo', logo);
const prot = Object.entries(out).filter(([, v]) => v.regions.some((r) => (r[0] === 'photo' || r[0] === 'dark' || r[0] === 'lighton') && !(r[2] < 4 && r[1] > 900 && r[4] < 80)));
console.log('slides with a protected region besides the logo:', prot.length);
console.log(prot.map(([k, v]) => k + ':' + v.regions.filter((r) => (r[0] === 'photo' || r[0] === 'dark' || r[0] === 'lighton') && !(r[2] < 4 && r[1] > 900)).map((r) => `${r[0]}${r[3]}x${r[4]}`).join('+')).join('  '));
