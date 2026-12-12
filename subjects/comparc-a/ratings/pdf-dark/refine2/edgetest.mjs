// The synthetic slides of the new checks (3c, 6c), with numbers for both the shipped M2 copy and the new pass.
import * as N from '../../../web-app/src/lib/slideDark.ts';
import * as O from './slideDark.shipped-m2.ts';
const W = 1280, H = 720;
export function edgeSlide(fill, ts) {
  const px = new Uint8ClampedArray(W * H * 4).fill(255);
  for (let y = 200; y < 500; y++) for (let x = 300; x < 900; x++) { const i = (y * W + x) * 4; px[i] = fill[0]; px[i + 1] = fill[1]; px[i + 2] = fill[2]; }
  ts.forEach((t, j) => { const x = 340 + j * 24; for (let y = 260; y < 440; y++) { const i = (y * W + x) * 4; for (let c = 0; c < 3; c++) px[i + c] = Math.round(fill[c] * (1 - t)); } });
  return px;
}
const TS = [0.02, 0.05, 0.1, 0.15, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1];
for (const fill of [[0, 176, 240], [0, 112, 192], [255, 255, 0], [0, 176, 80], [146, 208, 80], [237, 125, 49]]) for (const pal of ['dark']) {
  const px = edgeSlide(fill, TS);
  const res = [];
  for (const L of [O, N]) {
    const out = new Uint8ClampedArray(px.length);
    L.createDarkener(pal)(px, out, W, H, undefined);
    const at = (x, y) => { const i = (y * W + x) * 4; return [out[i], out[i + 1], out[i + 2]]; };
    const g = at(600, 450), F = [1, 3, 5].map((i) => parseInt(N.PALETTES[pal].fg.slice(i, i + 2), 16));
    res.push(TS.map((t, j) => { const o = at(340 + j * 24, 350); const s = [0, 1, 2].map((c) => (o[c] - g[c]) / (F[c] - g[c] || 1)); return ((s[0] + s[1] + s[2]) / 3).toFixed(2); }).join(' '));
  }
  console.log(fill.join(','), '\n  old', res[0], '\n  new', res[1]);
}
