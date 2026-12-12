// A keep box that is partly a light page (L1-2: photo above, white band below):
// cut it into bands by its row profile, keep only the bands that are not light.
import { PALETTE, fromRGBA, passMemo, readPPM, toRGBA } from './dark.mjs';
import { half, sheet } from './sheet.mjs';
const W = 1280, H = 720, MIN = 24;
const isLight = (rgb, i) => Math.min(rgb[i], rgb[i + 1], rgb[i + 2]) >= 236;
export function bands(rgb, [x, y, w, h], axis) {
  // light share of every row (axis 'y') or column (axis 'x') of the box
  const n = axis === 'y' ? h : w, m = axis === 'y' ? w : h;
  const light = new Uint8Array(n);
  for (let a = 0; a < n; a++) {
    let c = 0;
    for (let b = 0; b < m; b += 2) {
      const px = axis === 'y' ? x + b : x + a, py = axis === 'y' ? y + a : y + b;
      if (isLight(rgb, (py * W + px) * 3)) c++;
    }
    light[a] = c / (m / 2) > 0.8 ? 1 : 0;
  }
  // runs of non light lines; a short run inside a light stretch (a rule line, a line of text) is light too
  const out = [];
  let a = 0;
  while (a < n) {
    if (light[a]) { a++; continue; }
    let b = a;
    while (b < n && !light[b]) b++;
    if (b - a >= MIN) out.push([a, b - a]);
    a = b;
  }
  return out;
}
export function keepRects(rgb, box) {
  const out = [];
  for (const [ry, rh] of bands(rgb, box, 'y')) {
    const row = [box[0], box[1] + ry, box[2], rh];
    for (const [cx, cw] of bands(rgb, row, 'x')) out.push([row[0] + cx, row[1], cw, rh]);
  }
  return out;
}
const tiles = [];
for (const f of ['ppm/L1-02.ppm', 'ppm/L1-01.ppm', 'ppm/L1-08.ppm']) {
  const p = readPPM(f);
  const box = f.includes('L1-08') ? [156, 148, 870, 527] : [0, 0, W, H];
  const keep = keepRects(p.rgb, box);
  console.log(f, 'box', box.join(','), '-> keep', JSON.stringify(keep));
  const d = toRGBA(p.rgb, W, H);
  passMemo(d, PALETTE.dark, keep, W);
  tiles.push(half(p.rgb, W, H), half(fromRGBA(d, W, H), W, H));
}
sheet('xycut.png', 2, tiles);
