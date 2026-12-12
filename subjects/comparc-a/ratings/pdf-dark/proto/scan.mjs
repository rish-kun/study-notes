// Cheap scan of every slide: mean luminance, near white share, near black
// share, coloured share, mid grey share and colour count (5 bit bins).
// Writes scan.json and prints the outliers.
//   node proto/scan.mjs
import fs from 'node:fs';
import path from 'node:path';
import { decodeWebp, SLIDES } from './lib/img.mjs';

const index = JSON.parse(fs.readFileSync(path.join(SLIDES, 'index.json'), 'utf8'));
const rows = [];
for (const key of index.order) {
  const meta = index.slides[key];
  const img = decodeWebp(path.join(SLIDES, meta.file));
  const { w, h, d } = img;
  const n = w * h;
  let sum = 0, white = 0, black = 0, col = 0, mid = 0;
  const seen = new Uint8Array(1 << 15); // 5 bits a channel
  let colours = 0;
  for (let i = 0; i < d.length; i += 3) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sum += y;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mn >= 240) white++;
    else if (mx <= 40) black++;
    if (mx - mn >= 48) col++;
    if (y > 60 && y < 200 && mx - mn < 48) mid++;
    const q = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    if (!seen[q]) { seen[q] = 1; colours++; }
  }
  rows.push({
    key, mode: meta.mode, bytes: meta.bytes,
    meanY: +(sum / n).toFixed(1), white: +(white / n).toFixed(3), black: +(black / n).toFixed(3),
    coloured: +(col / n).toFixed(3), midGrey: +(mid / n).toFixed(3), colours,
  });
}
fs.writeFileSync(new URL('./scan.json', import.meta.url), JSON.stringify(rows, null, 1));

const show = (title, list) => {
  console.log('\n' + title);
  for (const r of list) console.log(`  ${r.key.padEnd(7)} ${r.mode.padEnd(8)} Y=${String(r.meanY).padStart(5)} white=${r.white} black=${r.black} col=${r.coloured} mid=${r.midGrey} colours=${r.colours} ${r.bytes}B`);
};
const by = (f) => [...rows].sort(f);
show('darkest (mean luminance)', by((a, b) => a.meanY - b.meanY).slice(0, 14));
show('least white', by((a, b) => a.white - b.white).slice(0, 14));
show('most colours (5 bit bins)', by((a, b) => b.colours - a.colours).slice(0, 14));
show('most coloured pixels', by((a, b) => b.coloured - a.coloured).slice(0, 14));
show('most mid grey', by((a, b) => b.midGrey - a.midGrey).slice(0, 10));
const q = (k, p) => by((a, b) => a[k] - b[k])[Math.floor(p * (rows.length - 1))][k];
console.log('\nquartiles');
for (const k of ['meanY', 'white', 'black', 'coloured', 'colours']) console.log(`  ${k}: min ${q(k, 0)} p10 ${q(k, 0.1)} p50 ${q(k, 0.5)} p90 ${q(k, 0.9)} max ${q(k, 1)}`);
