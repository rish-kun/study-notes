// How dirty is the paper white (and the ink black) of a slide? Histograms of the
// min channel near white, the max channel near black, and of chroma among near greys.
import { readSlide } from './lib.mjs';
for (const key of process.argv.slice(2)) {
  const { w, h, d } = readSlide(key);
  const n = w * h;
  const hw = new Array(24).fill(0);
  const hc = new Array(16).fill(0);
  let nearWhite = 0;
  let exact = 0;
  for (let i = 0; i < n; i++) {
    const r = d[i * 3], g = d[i * 3 + 1], b = d[i * 3 + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mn >= 232) {
      nearWhite++;
      hw[255 - mn]++;
      if (mn === 255) exact++;
      hc[Math.min(15, mx - mn)]++;
    }
  }
  const pct = (v) => (100 * v / nearWhite).toFixed(2);
  console.log(key, 'near white px', (100 * nearWhite / n).toFixed(1) + '%', 'exactly 255:', pct(exact) + '%');
  console.log('  min channel 255..232 (% of near white):', hw.map(pct).join(' '));
  console.log('  chroma 0..15+ among near white:', hc.map(pct).join(' '));
}
