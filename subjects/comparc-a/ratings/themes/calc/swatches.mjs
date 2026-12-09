// A picture of the two pickers of ../SPEC.md section 3, drawn with rectangles
// at 3 device pixels per CSS pixel (no browser): the Aa panel's Theme and
// Slide colours blocks in three themes. Geometry and colours are the ones of
// the SPEC; the 5 by 7 label font is only a stand in for the interface face.
//   node calc/swatches.mjs        writes swatch-sheet.png beside SPEC.md
import path from 'node:path';
import { blank, paste, drawText, writePng } from '../../pdf-dark/proto/lib/img.mjs';
import { THEMES } from './tokens.mjs';

const S = 3;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const fill = (img, x, y, w, h, c) => {
  const col = typeof c === 'string' ? rgb(c) : c;
  for (let yy = Math.max(0, Math.round(y * S)); yy < Math.min(img.h, Math.round((y + h) * S)); yy++)
    for (let xx = Math.max(0, Math.round(x * S)); xx < Math.min(img.w, Math.round((x + w) * S)); xx++) {
      const i = (yy * img.w + xx) * 3; img.d[i] = col[0]; img.d[i + 1] = col[1]; img.d[i + 2] = col[2];
    }
};
const frame = (img, x, y, w, h, c, t = 1) => { fill(img, x, y, w, t, c); fill(img, x, y + h - t, w, t, c); fill(img, x, y, t, h, c); fill(img, x + w - t, y, t, h, c); };
const text = (img, s, x, y, c, scale = 2) => drawText(img, s, Math.round(x * S), Math.round(y * S), rgb(c), scale);
const textW = (s, scale = 2) => (s.length * 6 * scale) / S;

// slide looks: paper, ink, heading (a blue heading), fill (a gold box). calc/palettes.txt and calc/tints.txt
export const LOOKS = {
  original: ['#ffffff', '#1d1c1a', '#0070c0', '#ffc000'],
  paper: ['#f4ecd8', '#1c1a16', '#0068a3', '#f4b200'],
  sepia: ['#e8dabb', '#1a1813', '#00608d', '#e8a400'],
  dark: ['#1c1f23', '#e9e6e0', '#72b7fb', '#814d00'],
  dusk: ['#26211c', '#dcd2c2', '#5dacf7', '#734400'],
  night: ['#131416', '#d8d5ce', '#5cacf9', '#734400'],
  contrast: ['#000000', '#ffffff', '#75baff', '#814d00'],
};
const MATCH = { light: 'original', paper: 'paper', sepia: 'sepia', dark: 'dark', dusk: 'dusk', night: 'night', contrast: 'contrast' };
const THEME_ROWS = [['system', 'light', 'paper', 'sepia'], ['dark', 'dusk', 'night', 'contrast']];
const LOOK_ROWS = [['match', 'original', 'paper', 'sepia'], ['dark', 'dusk', 'night', 'contrast']];
const NAME = { system: 'System', light: 'Light', paper: 'Paper', sepia: 'Sepia', dark: 'Dark', dusk: 'Dusk', night: 'Night', contrast: 'Contrast', match: 'Match', original: 'Original' };

const CW = 61.5, CH = 34, GAP = 6, PAD = 16, PW = 296;

// the mini slide: x, y is the swatch's corner; w its width (61.5, or 41 beside the Aa strip)
function miniSlide(img, x, y, w, look) {
  const [paper, ink, head, fillc] = LOOKS[look];
  fill(img, x, y, w, CH, paper);
  const narrow = w < 50;
  const bw = narrow ? 9 : 13;
  const lw = w - 6 - bw - (narrow ? 9 : 12); // room left of the block
  fill(img, x + 6, y + 6, lw * 0.9, 4, head);
  fill(img, x + 6, y + 14, lw, 2, ink);
  fill(img, x + 6, y + 19, lw * 0.75, 2, ink);
  fill(img, x + 6, y + 24, lw * 0.88, 2, ink);
  fill(img, x + w - (narrow ? 5 : 6) - bw, y + 13, bw, bw, fillc);
}

function panel(themeId, themeChoice, lookChoice) {
  const T = THEMES[themeId];
  const H = 16 + 2 * (20 + 8 + 2 * (CH + 4 + 14) + GAP) + 12 + 8;
  const img = blank(PW * S, Math.round(H * S), rgb(T.surface));
  frame(img, 0, 0, PW, H, T.border);
  let y = 16;
  const ring = (x, yy) => { frame(img, x - 4, yy - 4, CW + 8, CH + 8, T.accent, 2); };
  const block = (label, value, rows, chosen, draw) => {
    text(img, label, PAD, y + 3, T.muted);
    text(img, value, PW - PAD - textW(value), y + 3, T.text);
    y += 20 + 8;
    for (const row of rows) {
      row.forEach((id, i) => {
        const x = PAD + i * (CW + GAP);
        draw(id, x, y);
        frame(img, x, y, CW, CH, [128, 128, 128]);
        if (id === chosen) ring(x, y);
        const n = NAME[id];
        text(img, n, x + (CW - textW(n, 1) * 1) / 2, y + CH + 5, id === chosen ? T.text : T.muted, 1);
      });
      y += CH + 4 + 14 + GAP;
    }
    y += 12;
  };
  block('Theme', themeChoice === 'system' ? `System (${NAME[themeId]})` : NAME[themeChoice], THEME_ROWS, themeChoice, (id, x, yy) => {
    if (id === 'system') {
      for (let k = 0; k < CH * S; k++) {
        const cut = Math.round((1 - k / (CH * S)) * CW * S);
        for (let xx = 0; xx < Math.round(CW * S); xx++) {
          const c = xx < cut ? rgb('#fbfaf7') : rgb('#15171a');
          const i = ((Math.round(yy * S) + k) * img.w + Math.round(x * S) + xx) * 3; img.d[i] = c[0]; img.d[i + 1] = c[1]; img.d[i + 2] = c[2];
        }
      }
      return;
    }
    fill(img, x, yy, CW, CH, THEMES[id].bg);
    text(img, 'Aa', x + CW / 2 - 6, yy + CH / 2 - 5, THEMES[id].text, 3);
  });
  const resolved = lookChoice === 'match' ? MATCH[themeId] : lookChoice;
  block('Slide colours', lookChoice === 'match' ? `Match theme (${NAME[resolved]})` : NAME[lookChoice], LOOK_ROWS, lookChoice, (id, x, yy) => {
    if (id === 'match') {
      fill(img, x, yy, 20, CH, T.bg);
      text(img, 'Aa', x + 4, yy + CH / 2 - 4, T.text, 2);
      fill(img, x + 20, yy, 0.5, CH, T.border);
      miniSlide(img, x + 20.5, yy, CW - 20.5, MATCH[themeId]);
      return;
    }
    miniSlide(img, x, yy, CW, id);
  });
  return img;
}

const shots = [panel('paper', 'paper', 'match'), panel('paper', 'paper', 'original'), panel('dusk', 'dusk', 'match'), panel('contrast', 'contrast', 'sepia')];
const M = 24;
const sheet = blank(shots.reduce((a, s) => a + s.w + M, M), shots[0].h + 2 * M + 30, [96, 96, 96]);
let x = M;
const caps = ['PAPER THEME, MATCH THEME', 'PAPER THEME, ORIGINAL (THE REQUEST)', 'DUSK THEME, MATCH THEME', 'CONTRAST THEME, SEPIA SLIDES'];
shots.forEach((s, i) => { drawText(sheet, caps[i], x, 10, [240, 240, 240], 2); paste(sheet, s, x, M + 14); x += s.w + M; });
const out = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'swatch-sheet.png');
writePng(out, sheet);
console.log('wrote', out, sheet.w, 'x', sheet.h);
