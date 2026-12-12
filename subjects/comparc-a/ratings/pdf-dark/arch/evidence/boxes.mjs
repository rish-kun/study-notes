// Stats of every pdftohtml image box, measured on the rendered page pixels.
import fs from 'node:fs';
import { boxStats, imageBoxes, readPPM } from './dark.mjs';

const W = 1280, H = 720;
const DECKS = { L1: 46, L4: 41, L7: 51, L10: 14, L12: 25, L13: 31, L14: 35, L16: 34, L18: 62 };
const rows = [];
const perSlide = {};
for (const [lec, pages] of Object.entries(DECKS)) {
  const boxes = imageBoxes(`xmlall/${lec}/d.xml`, W, H);
  const pad = String(pages).length;
  for (let n = 1; n <= pages; n++) {
    const { rgb } = readPPM(`ppm/${lec}-${String(n).padStart(pad, '0')}.ppm`);
    const whole = boxStats(rgb, W, H, 0, 0, W, H);
    perSlide[`${lec}-${n}`] = { whole, boxes: [] };
    for (const b of boxes.get(n) || []) {
      const s = boxStats(rgb, W, H, ...b);
      const area = (b[2] * b[3]) / (W * H);
      rows.push({ key: `${lec}-${n}`, b, area, ...s });
      perSlide[`${lec}-${n}`].boxes.push({ b, area, ...s });
    }
  }
}
fs.writeFileSync('boxes.json', JSON.stringify(perSlide));
// distinct box shapes (the logo repeats on every slide)
const sig = new Map();
for (const r of rows) {
  const k = r.b.join(',');
  if (!sig.has(k)) sig.set(k, { ...r, count: 0 });
  sig.get(k).count++;
}
const list = [...sig.values()].sort((a, b) => b.count - a.count || b.area - a.area);
console.log(`boxes ${rows.length}, distinct ${list.length}, slides with a box ${new Set(rows.map((r) => r.key)).size} of ${Object.keys(perSlide).length}`);
console.log('count  first     box                    area   white  dark  chroma colours');
for (const r of list.slice(0, 400)) {
  if (r.area < 0.004) continue;
  console.log(`${String(r.count).padStart(4)}  ${r.key.padEnd(8)} ${r.b.join(',').padEnd(20)} ${(r.area * 100).toFixed(1).padStart(5)}% ${r.white.toFixed(2)}  ${r.dark.toFixed(2)}  ${r.chroma.toFixed(2)}  ${r.colours}`);
}
console.log('whole slide: slides whose own pixels are under 30 percent white');
for (const [k, v] of Object.entries(perSlide)) if (v.whole.white < 0.3) console.log(`  ${k} white ${v.whole.white.toFixed(2)} dark ${v.whole.dark.toFixed(2)} colours ${v.whole.colours}`);
