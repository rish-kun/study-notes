// The two proposed dark slide palettes, measured with the shipped transform.
// cand.ts is a scratch copy of web-app/src/lib/slideDark.ts whose only change
// is that it takes more palettes (globalThis.__PALS) and lets a palette name
// its own M2 rim constants; the arithmetic is untouched.
//
//   node calc/palettes.mjs > calc/palettes.txt      the contrast tables
//   node calc/palettes.mjs sheets                   also writes calc/sheets/*.png
//
// Reads the slides of web-content/slides (dwebp) through the helpers of
// ratings/pdf-dark; writes only into this folder.
import fs from 'node:fs';
import path from 'node:path';

const NIGHT_RIMS = { sLo: 0.3, sHi: 0.5, fY: 0.078, lLo: 0.37, lHi: 0.54 }; // M2.night
export const NEW = {
  // bg and fg are the theme's --surface and --text (tokens.mjs), as for Dark and Night
  dusk: { bg: '#26211c', fg: '#dcd2c2', dim: 0.85, fold: { yDark: 0.33, yLight: 0.1 }, rims: NIGHT_RIMS },
  contrast: { bg: '#000000', fg: '#ffffff', dim: 1, fold: {} },
};
globalThis.__PALS = NEW;
const S = await import('./cand.ts');
const SHIPPED = await import('../../../web-app/src/lib/slideDark.ts');

const unhex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (v) => '#' + v.toString(16).padStart(6, '0');
const Y = (v) => S.relLuminance(v >> 16, (v >> 8) & 255, v & 255);
const cr = (a, b) => S.contrastRatio(a, b);
const pad = (s, n) => String(s).padEnd(n);

// 1. the shipped palettes are unchanged by the scratch copy's edit
let same = true;
for (const pal of ['dark', 'night']) {
  const a = S.classColours(pal), b = SHIPPED.classColours(pal);
  for (const c of ['#ff0000', '#0070c0', '#ffff00', '#92d050', '#808080', '#ffffff', '#000000', '#7030a0']) {
    const [r, g, bl] = unhex(c);
    if (a.stroke(r, g, bl) !== b.stroke(r, g, bl) || a.band(r, g, bl) !== b.band(r, g, bl) || a.ground(r, g, bl) !== b.ground(r, g, bl) || a.figure(r, g, bl, 255) !== b.figure(r, g, bl, 255)) same = false;
  }
}
console.log(`Dark and Night through the scratch copy equal the shipped file: ${same ? 'yes' : 'NO'}\n`);

const INKS = [['black', '#000000'], ['grey 50%', '#808080'], ['dark red', '#c00000'], ['red', '#ff0000'], ['blue', '#0070c0'],
  ['navy', '#002060'], ['purple', '#7030a0'], ['green', '#00b050'], ['dark green', '#006400'], ['orange text', '#ed7d31'],
  ['gold line', '#ffc000'], ['yellow line', '#ffff00'], ['pure green', '#00ff00'], ['cyan line', '#00ffff']];
const FILLS = [['yellow', '#ffff00'], ['gold', '#ffc000'], ['orange', '#ff9900'], ['dark orange', '#ed7d31'], ['pale yellow', '#fff2cc'],
  ['peach', '#ffe4c4'], ['lime', '#92d050'], ['green', '#00b050'], ['cyan', '#00ffff'], ['sky', '#00b0f0'], ['pale blue', '#ddebf7'],
  ['light grey', '#bfbfbf']];
const PALS = ['dark', 'night', 'dusk', 'contrast'];
const cc = Object.fromEntries(PALS.map((p) => [p, S.classColours(p)]));
const paper = Object.fromEntries(PALS.map((p) => [p, cc[p].band(255, 255, 255)]));
const ink = Object.fromEntries(PALS.map((p) => [p, cc[p].band(0, 0, 0)]));

console.log('Paper and ink of each palette (white and black through the pass):');
for (const p of PALS) console.log(pad(p, 10), 'paper', hex(paper[p]), 'ink', hex(ink[p]), 'ratio', cr(Y(ink[p]), Y(paper[p])).toFixed(1));

console.log('\nStroke ink (text and lines under 7 px) on the dark paper: result and WCAG ratio. Dark and Night are shipped.');
console.log(pad('ink', 13) + pad('on white', 10) + PALS.map((p) => pad(p, 18)).join(''));
for (const [name, h] of INKS) {
  const [r, g, b] = unhex(h);
  let line = pad(name, 13) + pad(cr(S.relLuminance(r, g, b), 1).toFixed(2), 10);
  for (const p of PALS) {
    const o = cc[p].stroke(r, g, b);
    line += pad(`${hex(o)} ${cr(Y(o), Y(paper[p])).toFixed(2)}`, 18);
  }
  console.log(line);
}

console.log('\nA flat fill (21 px or more across) and black text on it: the fill, then the ratio of the palette ink on it.');
console.log(pad('fill', 13) + pad('before', 8) + PALS.map((p) => pad(p, 18)).join(''));
for (const [name, h] of FILLS) {
  const [r, g, b] = unhex(h);
  let line = pad(name, 13) + pad(cr(S.relLuminance(r, g, b), 0).toFixed(1), 8);
  for (const p of PALS) {
    const o = cc[p].ground(r, g, b);
    line += pad(`${hex(o)} ${cr(Y(ink[p]), Y(o)).toFixed(2)}`, 18);
  }
  console.log(line);
}

// the colours the swatches of the picker draw (a blue heading, a gold fill)
console.log('\nSwatch colours (paper, ink, blue heading #0070c0 as a stroke, gold fill #ffc000 as a ground):');
for (const p of PALS) console.log(pad(p, 10), hex(paper[p]), hex(ink[p]), hex(cc[p].stroke(0, 0x70, 0xc0)), hex(cc[p].ground(0xff, 0xc0, 0)));

if (process.argv[2] === 'sheets') {
  const L = await import('../../pdf-dark/refine/lib.mjs');
  const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), 'sheets');
  fs.mkdirSync(OUT, { recursive: true });
  const KEYS = (process.env.KEYS || 'L12-8,L1-6,L14-12,L7-9,L16-17,L1-4,L18-38,L7-25').split(',');
  const PAGE = { dark: [21, 23, 26], night: [11, 11, 12], dusk: [30, 26, 22], contrast: [0, 0, 0] };
  const run = (pal, s) => { const dst = new Uint8ClampedArray(s.rgba.length); S.getDarkener(pal)(s.rgba, dst, s.w, s.h, s.plan); return L.toRgb(dst, s.w, s.h); };
  const t0 = Date.now();
  for (const key of KEYS) {
    const s = L.loadSlide(key);
    const rows = [L.sheetRow([['ORIGINAL ' + key, s.rgb], ['DARK (SHIPPED)', run('dark', s)]], 560, PAGE.dark)];
    rows.push(L.sheetRow([['DUSK', run('dusk', s)], ['NIGHT (SHIPPED)', run('night', s)]], 560, PAGE.dusk));
    rows.push(L.sheetRow([['CONTRAST', run('contrast', s)]], 560, PAGE.contrast));
    L.writePng(path.join(OUT, `${key}.png`), L.stack(rows, [0, 0, 0]));
  }
  console.error(`sheets for ${KEYS.join(', ')} in ${OUT} (${Date.now() - t0} ms)`);
}
