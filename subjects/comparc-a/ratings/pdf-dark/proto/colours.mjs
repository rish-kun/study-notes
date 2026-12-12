// What each candidate does to the deck's own colours, with the WCAG contrast
// against the dark paper it produces (text on paper) and against the theme
// ink (text on a fill of that colour).   node proto/colours.mjs
import { fA, makeB, makeC, makeStroke, makeDeep, THEMES } from './lib/transforms.mjs';
import { hexToRgb, srgbToLinear } from './lib/oklab.mjs';
const lum = (c) => 0.2126 * srgbToLinear(c[0]) + 0.7152 * srgbToLinear(c[1]) + 0.0722 * srgbToLinear(c[2]);
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hex = (c) => '#' + c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
const paper = hexToRgb(THEMES.dark.paper), ink = hexToRgb(THEMES.dark.ink);
const fns = { A: fA, B: makeB(), C: makeC(), 'E stroke': makeStroke(), 'E fill': makeDeep() };
const COLS = [['black', '#000000'], ['navy', '#001f5f'], ['dark red', '#c00000'], ['red', '#ff0000'], ['blue', '#0070c0'],
  ['green', '#00b050'], ['light green', '#92d050'], ['orange', '#ffc000'], ['dark orange', '#e46c0a'], ['yellow', '#ffff00'],
  ['cyan', '#00ffff'], ['mid grey', '#808080'], ['light grey', '#d9d9d9'], ['white', '#ffffff']];
console.log('colour        source   on white | ' + Object.keys(fns).map((k) => k.padEnd(22)).join('| '));
for (const [name, h] of COLS) {
  const c = hexToRgb(h).map((v) => Math.round(v * 255));
  const src = hexToRgb(h);
  let line = `${name.padEnd(13)} ${h}  ${cr(src, [1, 1, 1]).toFixed(1).padStart(5)}:1  | `;
  for (const [k, f] of Object.entries(fns)) {
    const o = f(c[0], c[1], c[2]);
    const bg = k === 'A' ? [0, 0, 0] : k === 'B' ? fns.B(255, 255, 255) : paper;
    const v = k === 'E fill' ? `ink ${cr(o, ink).toFixed(1)}:1` : `${cr(o, bg).toFixed(1)}:1`;
    line += `${hex(o)} ${v.padEnd(13)} | `;
  }
  console.log(line);
}
