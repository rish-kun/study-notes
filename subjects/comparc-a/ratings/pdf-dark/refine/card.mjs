// A synthetic test card: every ink as text and lines on paper, every fill
// with black, red and blue text on it. Used for the swatch sheet and to check
// that the region map gives each area the class the contrast tables assume.
import { blank, drawText } from './lib.mjs';
export const INKS = [['black', '#000000'], ['grey 50%', '#808080'], ['dark red', '#c00000'], ['red', '#ff0000'], ['blue', '#0070c0'],
  ['navy', '#002060'], ['pure blue', '#0000ff'], ['purple', '#7030a0'], ['green', '#00b050'], ['dark green', '#006400'],
  ['orange text', '#ed7d31'], ['gold', '#ffc000'], ['yellow', '#ffff00'], ['pure green', '#00ff00'], ['cyan', '#00ffff'], ['magenta', '#ff00ff']];
export const FILLS = [['yellow', '#ffff00'], ['gold', '#ffc000'], ['orange', '#ff9900'], ['dark orange', '#ed7d31'], ['red', '#ff0000'],
  ['pale yellow', '#fff2cc'], ['peach', '#ffe4c4'], ['lime', '#92d050'], ['green', '#00b050'], ['pure green', '#00ff00'], ['cyan', '#00ffff'],
  ['sky', '#00b0f0'], ['blue', '#0070c0'], ['pale blue', '#ddebf7'], ['light grey', '#bfbfbf'], ['purple', '#7030a0']];
export const TEXTS = [['black', '#000000'], ['dark red', '#c00000'], ['red', '#ff0000'], ['blue', '#0070c0'], ['navy', '#002060'], ['green', '#00b050']];
const unhex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
function box(img, x0, y0, w, h, rgb) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const i = (y * img.w + x) * 3;
    img.d[i] = rgb[0]; img.d[i + 1] = rgb[1]; img.d[i + 2] = rgb[2];
  }
}
/** { img, probes }: probes are [kind, name, x, y] of pixels whose class is known. */
export function makeCard() {
  const img = blank(1280, 720, [255, 255, 255]);
  const probes = [];
  // inks: text, then lines of 2, 4, 8 and 12 px
  INKS.forEach(([name, h], i) => {
    const y = 12 + i * 44, c = unhex(h);
    drawText(img, name, 14, y + 4, c, 3);
    drawText(img, 'thin 2x', 250, y + 10, c, 2);
    box(img, 350, y + 2, 70, 2, c); probes.push(['ink', name, 360, y + 2]);
    box(img, 350, y + 10, 70, 4, c);
    box(img, 350, y + 20, 70, 8, c); probes.push(['ink8', name, 360, y + 24]);
    box(img, 430, y + 4, 12, 30, c); probes.push(['ink12', name, 436, y + 20]);
  });
  // fills: 2 columns of boxes with text of several colours (32 px apart, so no box is within reach of another's ground)
  FILLS.forEach(([name, h], i) => {
    const x = 470 + (i % 2) * 405, y = 10 + Math.floor(i / 2) * 88, c = unhex(h);
    box(img, x, y, 373, 56, c);
    probes.push(['fill', name, x + 360, y + 48]);
    drawText(img, name + ' ' + h, x + 8, y + 4, [0, 0, 0], 2);
    TEXTS.forEach(([tn, th], k) => {
      const tx = x + 8 + (k % 3) * 122, ty = y + 22 + Math.floor(k / 3) * 17;
      drawText(img, tn, tx, ty, unhex(th), 2);
      box(img, tx + 100, ty, 4, 14, unhex(th)); // a 4 px bar of the text colour, to probe
      probes.push(['on', name + '|' + tn, tx + 101, ty + 7]);
    });
  });
  return { img, probes };
}
