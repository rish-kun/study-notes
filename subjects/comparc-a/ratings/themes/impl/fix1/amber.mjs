// Slides with large amber or orange fills: pixels of hue 25 to 50 degrees,
// saturation over 0.55 and value over 0.75, and the largest 24x24 block share.
import fs from 'node:fs';
import path from 'node:path';
const L = await import(path.resolve(process.argv[2]));
const keys = fs.readdirSync(L.SLIDES_A).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5));
const rows = [];
for (const k of keys) {
  const s = L.loadSlide(k);
  const { w, h, rgba } = s;
  const B = 24, bw = Math.floor(w / B), bh = Math.floor(h / B);
  const blocks = new Uint16Array(bw * bh);
  let n = 0;
  for (let y = 0; y < bh * B; y++) for (let x = 0; x < bw * B; x++) {
    const i = (y * w + x) * 4, r = rgba[i] / 255, g = rgba[i + 1] / 255, b = rgba[i + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (x >= 920 && y < 80) continue;
    if (mx < 0.75 || d / mx < 0.55 || mx !== r) continue;
    const hue = 60 * ((g - b) / d);
    if (hue < 25 || hue > 50) continue;
    n++; blocks[Math.floor(y / B) * bw + Math.floor(x / B)]++;
  }
  let full = 0; for (const c of blocks) if (c >= B * B * 0.9) full++;
  if (full) rows.push([k, full, (n / (w * h) * 100).toFixed(1), JSON.stringify(s.plan ?? null).slice(0, 60)]);
}
rows.sort((a, b) => b[1] - a[1]);
for (const r of rows.slice(0, 25)) console.log(r.join('  '));
