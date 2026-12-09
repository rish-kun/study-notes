// The light slide colours: the original multiplied by a tint, as CSS
// mix-blend-mode: multiply does (per channel on the encoded values).
//   node calc/tints.mjs > calc/tints.txt      the table
//   node calc/tints.mjs sheets                also writes calc/sheets/light-<key>.png
import fs from 'node:fs';
import path from 'node:path';

export const TINTS = { original: '#ffffff', paper: '#f4ecd8', sepia: '#e8dabb' };

const unhex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const lin = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const Y = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const cr = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const mul = (c, t) => c.map((v, i) => (v * t[i]) / 255);
const pad = (s, n) => String(s).padEnd(n);

const INKS = [['black', '#000000'], ['grey 50%', '#808080'], ['dark red', '#c00000'], ['red', '#ff0000'], ['blue', '#0070c0'],
  ['navy', '#002060'], ['purple', '#7030a0'], ['green', '#00b050'], ['orange text', '#ed7d31'], ['gold line', '#ffc000'], ['yellow line', '#ffff00']];
console.log('Ink on the slide paper, WCAG ratio (the paper is white times the tint):');
console.log(pad('ink', 13) + Object.keys(TINTS).map((k) => pad(`${k} ${TINTS[k]}`, 20)).join(''));
for (const [name, h] of INKS) {
  let line = pad(name, 13);
  for (const k of Object.keys(TINTS)) {
    const t = unhex(TINTS[k]);
    const o = mul(unhex(h), t);
    line += pad(`${hex(o)} ${cr(Y(o), Y(t)).toFixed(2)}`, 20);
  }
  console.log(line);
}
console.log('\nSwatch colours (paper, ink #1d1c1a, blue heading #0070c0, gold fill #ffc000):');
for (const k of Object.keys(TINTS)) {
  const t = unhex(TINTS[k]);
  console.log(pad(k, 10), hex(t), hex(mul(unhex('#1d1c1a'), t)), hex(mul(unhex('#0070c0'), t)), hex(mul(unhex('#ffc000'), t)));
}

// what the thumbnail filters do to white, next to the exact tint (CSS filter functions, on encoded values)
const sepiaF = (c, s) => {
  const [r, g, b] = c;
  const m = [[0.393 + 0.607 * (1 - s), 0.769 - 0.769 * (1 - s), 0.189 - 0.189 * (1 - s)], [0.349 - 0.349 * (1 - s), 0.686 + 0.314 * (1 - s), 0.168 - 0.168 * (1 - s)], [0.272 - 0.272 * (1 - s), 0.534 - 0.534 * (1 - s), 0.131 + 0.869 * (1 - s)]];
  return m.map((row) => Math.min(255, row[0] * r + row[1] * g + row[2] * b));
};
const bright = (c, k) => c.map((v) => Math.min(255, v * k));
console.log('\nThumbnail filters on white, against the exact tint:');
for (const [k, s, br] of [['paper', 0.3, 0.95], ['sepia', 0.5, 0.88]]) {
  console.log(pad(k, 8), `sepia(${s}) brightness(${br}) gives`, hex(bright(sepiaF([255, 255, 255], s), br)), 'exact', TINTS[k]);
}

if (process.argv[2] === 'sheets') {
  const L = await import('../../pdf-dark/refine/lib.mjs');
  const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), 'sheets');
  fs.mkdirSync(OUT, { recursive: true });
  for (const key of (process.env.KEYS || 'L12-8,L1-6').split(',')) {
    const s = L.loadSlide(key);
    const tint = (h) => { const t = unhex(h); const d = new Uint8Array(s.rgb.d.length); for (let i = 0; i < d.length; i++) d[i] = Math.round((s.rgb.d[i] * t[i % 3]) / 255); return { w: s.w, h: s.h, d }; };
    L.writePng(path.join(OUT, `light-${key}.png`), L.stack([
      L.sheetRow([['ORIGINAL ' + key, s.rgb], ['PAPER (TODAY\'S PAPER THEME LOOK)', tint(TINTS.paper)]], 560, [232, 218, 187]),
      L.sheetRow([['SEPIA', tint(TINTS.sepia)]], 560, [232, 218, 187]),
    ], [232, 218, 187]));
  }
  console.error('light sheets in', OUT);
}
