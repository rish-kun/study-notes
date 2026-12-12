import { M2, regionMap } from '../../../web-app/src/lib/slideDark.ts';
const W = 1280, H = 720;
const px = new Uint8ClampedArray(W * H * 4).fill(255);
const box = (x0, y0, w, h, c) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const i = (y * W + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; } };
for (const [ox, oy] of [[400, 200], [801, 201]]) { // two parities of the 2 x 2 cells
  box(ox - 3, oy - 3, 306, 206, [176, 92, 4]);
  box(ox, oy, 300, 200, [146, 208, 80]);
  for (let j = 0; j < 10; j++) box(ox + 30 + j * 12, oy + 60, 3, 30, [0, 0, 0]); // text
  for (let j = 0; j < 6; j++) box(ox + 30 + j * 12, oy + 120, 3, 30, [192, 0, 0]); // dark red text
}
for (const C of [M2, { ...M2, outline: 0 }]) {
  const m = regionMap(px, W, H, null, C);
  let ring = 0, ringL = 0, red = 0, redL = 0;
  for (let p = 0; p < W * H; p++) {
    const i = p * 4;
    if (px[i] === 176 && px[i + 1] === 92) { ring++; if (m.cls[p] === 2) ringL++; }
    if (px[i] === 192 && px[i + 1] === 0) { red++; if (m.cls[p] === 2) redL++; }
  }
  console.log('outline', C.outline, 'ring', ring, 'ring L', ringL, 'red text', red, 'red L', redL);
}
