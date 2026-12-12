// Swatch card for tuning the warm hue warp: each row is one source fill
// colour, each column one variant of the pixel function. A chip shows the
// mapped fill, with mapped black text, mapped red text and mapped blue text
// on it, and a stripe of the fill as a line on the mapped paper.
//   node final/scripts/swatch.mjs <out.png>
import { blank, drawText, writePng } from '../../proto/lib/img.mjs';
import { FOLD, PALETTES, makeFold, unhex, hex, lum8, contrast, hueDeg } from './fold2.mjs';

const out = process.argv[2] || '/tmp/pdfdark-final/swatch.png';
const VARIANTS = [
  ['FOLD (NO WARP)', { ...FOLD, warp: [] }],
  ['M: WARP', FOLD],
  ['M: WARP, YLIGHT .11', { ...FOLD, yLight: 0.11 }],
  ['M: WARP X1.4', { ...FOLD, warp: FOLD.warp.map(([h, d]) => [h, d * 1.4]) }],
];
const FILLS = [
  ['YELLOW', '#ffff00'], ['YELLOW 2', '#ffe600'], ['GOLD', '#ffc000'], ['ORANGE', '#ff9900'], ['DK ORANGE', '#ed7d31'],
  ['PALE YEL', '#fff2cc'], ['LT YEL', '#ffe699'], ['PEACH', '#f8cbad'], ['LIME', '#92d050'], ['YEL GREEN', '#c8e000'],
  ['GREEN', '#00b050'], ['CYAN', '#00ffff'], ['RED', '#ff0000'],
];
const CW = 230, CH = 54, PAD = 8, LABW = 150;
const P = PALETTES.dark;
const sheet = blank(LABW + (VARIANTS.length + 1) * (CW + PAD) + PAD, 26 + FILLS.length * (CH + PAD) + PAD, unhex(P.bg));
const fns = VARIANTS.map(([, p]) => makeFold(P.bg, P.fg, p));
const rgb = (v) => [v >> 16, (v >> 8) & 255, v & 255];
drawText(sheet, 'ORIGINAL', LABW + PAD, 6, [165, 161, 153], 2);
VARIANTS.forEach(([n], j) => drawText(sheet, n, LABW + PAD + (j + 1) * (CW + PAD), 6, [165, 161, 153], 2));
const fillRect = (x0, y0, w, h, c) => {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const i = (y * sheet.w + x) * 3;
    sheet.d[i] = c[0]; sheet.d[i + 1] = c[1]; sheet.d[i + 2] = c[2];
  }
};
FILLS.forEach(([name, h], r) => {
  const src = unhex(h);
  const y = 26 + r * (CH + PAD);
  drawText(sheet, name, 6, y + 8, [233, 230, 224], 2);
  drawText(sheet, `${h} H${hueDeg(...src).toFixed(0)}`, 6, y + 30, [165, 161, 153], 1);
  const cell = (j, fill, black, red, blue, paper) => {
    const x = LABW + PAD + j * (CW + PAD);
    fillRect(x, y, CW, CH, paper);
    fillRect(x, y, CW, CH - 12, fill);
    fillRect(x, y + CH - 6, CW, 3, fill); // the same colour as a 3 px line on paper
    drawText(sheet, 'BLACK', x + 6, y + 5, black, 2);
    drawText(sheet, 'RED', x + 76, y + 5, red, 2);
    drawText(sheet, 'BLUE', x + 124, y + 5, blue, 2);
    const yf = lum8(...fill);
    drawText(sheet, `${hex(fill)} ${contrast(yf, lum8(...black)).toFixed(1)} ${contrast(yf, lum8(...red)).toFixed(1)} LINE ${contrast(yf, lum8(...paper)).toFixed(1)}`, x + 6, y + 26, black, 1);
  };
  cell(0, src, [0, 0, 0], [192, 0, 0], [0, 112, 192], [255, 255, 255]);
  fns.forEach((f, j) => cell(j + 1, rgb(f(...src)), rgb(f(0, 0, 0)), rgb(f(192, 0, 0)), rgb(f(0, 112, 192)), rgb(f(255, 255, 255))));
});
writePng(out, sheet);
console.log('wrote', out);
