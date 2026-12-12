// Failure case: white text on a colour fill that the plan does not keep.
//   node refine/whitetext.mjs
// Output: sheets/whitetext.png and the measured colours.
import path from 'node:path';
import { blank, drawText, toRgb, sheetRow, stack, writePng, HERE } from './lib.mjs';
import { getDarkener } from '../../../web-app/src/lib/slideDark.ts';
import { getDarkener2 } from './m2.mjs';
import { hex, lum, ratio } from './colour.mjs';
const FILLS = [['green', [0, 176, 80]], ['blue', [0, 112, 192]], ['dark orange', [237, 125, 49]], ['dark red', [192, 0, 0]], ['navy', [0, 32, 96]]];
const W = 1280, H = 200;
const img = blank(W, H, [255, 255, 255]);
FILLS.forEach(([name, c], k) => {
  const x0 = 10 + k * 254;
  for (let y = 20; y < 180; y++) for (let x = x0; x < x0 + 244; x++) { const i = (y * W + x) * 3; img.d[i] = c[0]; img.d[i + 1] = c[1]; img.d[i + 2] = c[2]; }
  drawText(img, 'White text on', x0 + 12, 36, [255, 255, 255], 3);
  drawText(img, name, x0 + 12, 66, [255, 255, 255], 3);
  drawText(img, 'small 12345 abc', x0 + 12, 100, [255, 255, 255], 2);
});
const src = new Uint8ClampedArray(W * H * 4);
for (let p = 0; p < W * H; p++) { src[p * 4] = img.d[p * 3]; src[p * 4 + 1] = img.d[p * 3 + 1]; src[p * 4 + 2] = img.d[p * 3 + 2]; src[p * 4 + 3] = 255; }
const a = new Uint8ClampedArray(src.length), b = new Uint8ClampedArray(src.length);
getDarkener('dark')(src, a, W, H, undefined);
getDarkener2('dark')(src, b, W, H, undefined);
writePng(path.join(HERE, 'sheets', 'whitetext.png'), stack([sheetRow([['SOURCE', img]], 1280), sheetRow([['M', toRgb(a, W, H)]], 1280), sheetRow([['M2', toRgb(b, W, H)]], 1280)]));
const at = (o, x, y) => (o[(y * W + x) * 4] << 16) | (o[(y * W + x) * 4 + 1] << 8) | o[(y * W + x) * 4 + 2];
const paper = lum(at(a, 2, 2));
FILLS.forEach(([name], k) => {
  const x0 = 10 + k * 254;
  // the fill far from the text and the fill between the letters (x0 + 12 + 5 * 3 + 1 is the gap after the first glyph)
  const far = [x0 + 200, 160], near = [x0 + 12 + 16, 40];
  console.log(`${name.padEnd(12)} M fill ${hex(at(a, ...far))} text on it ${ratio(paper, lum(at(a, ...far))).toFixed(1)} | M2 fill away from the text ${hex(at(b, ...far))} (${ratio(paper, lum(at(b, ...far))).toFixed(1)}), between the letters ${hex(at(b, ...near))} (${ratio(paper, lum(at(b, ...near))).toFixed(1)})`);
});
