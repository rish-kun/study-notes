// WCAG 2 contrast of every theme's token pairs.
//   node calc/contrast.mjs > calc/contrast.txt
// Pairs are the ones the stylesheets use: body text and muted text on the
// three surfaces, links on the page and on a card, each strong colour on its
// soft tint and on a card (callout labels), body text on every tint, the
// button label on the accent, the border against the surfaces (WCAG 1.4.11,
// 3:1, asked only of the Contrast theme).
import { THEMES, ORDER } from './tokens.mjs';

const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
};
export const ratio = (a, b) => {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const PAIRS = [
  ['text on bg', 'text', 'bg', 7], ['text on surface', 'text', 'surface', 7], ['text on surface-2', 'text', 'surface2', 7],
  ['muted on bg', 'muted', 'bg', 4.5], ['muted on surface', 'muted', 'surface', 4.5], ['muted on surface-2', 'muted', 'surface2', 4.5],
  ['accent on bg', 'accent', 'bg', 4.5], ['accent on surface', 'accent', 'surface', 4.5], ['accent on surface-2', 'accent', 'surface2', 4.5],
  ['accent on accent-soft', 'accent', 'accentSoft', 4.5],
  ['ok on ok-soft', 'ok', 'okSoft', 4.5], ['ok on surface', 'ok', 'surface', 4.5],
  ['warn on warn-soft', 'warn', 'warnSoft', 4.5], ['warn on surface', 'warn', 'surface', 4.5],
  ['amber on amber-soft', 'amber', 'amberSoft', 4.5], ['amber on surface', 'amber', 'surface', 4.5],
  ['violet on violet-soft', 'violet', 'violetSoft', 4.5], ['violet on surface', 'violet', 'surface', 4.5],
  ['text on accent-soft', 'text', 'accentSoft', 7], ['text on ok-soft', 'text', 'okSoft', 7], ['text on warn-soft', 'text', 'warnSoft', 7],
  ['text on amber-soft', 'text', 'amberSoft', 7], ['text on violet-soft', 'text', 'violetSoft', 7],
  ['text on hit', 'text', 'hit', 7], ['text on fault', 'text', 'fault', 7], ['text on mark', 'text', 'mark', 4.5],
  ['on-accent on accent', 'onAccent', 'accent', 4.5],
  ['paper-ink on paper', 'paperInk', 'paper', 7],
  ['border on bg', 'border', 'bg', 0], ['border on surface', 'border', 'surface', 0],
];

const pad = (s, n) => String(s).padEnd(n);
console.log('WCAG 2 contrast ratios. Columns: ' + ORDER.join(', ') + '. A value marked ! is under the target in the last column.');
console.log('Light, Paper, Dark and Night are the shipped themes (baseline); Sepia, Dusk and Contrast are proposed.\n');
console.log(pad('pair', 24) + ORDER.map((t) => pad(t, 10)).join('') + 'target');
let bad = 0;
for (const [name, a, b, target] of PAIRS) {
  let line = pad(name, 24);
  for (const t of ORDER) {
    const T = THEMES[t];
    const r = ratio(T[a], T[b]);
    const miss = target && r < target;
    if (miss && !T.shipped) bad++;
    line += pad(r.toFixed(2) + (miss ? '!' : ''), 10);
  }
  console.log(line + (target || 'none'));
}
console.log(`\nproposed themes under a target: ${bad}`);
console.log('\nLuminance of page and text (Y), for the slide palettes:');
for (const t of ORDER) console.log(pad(t, 10), 'bg', lum(THEMES[t].bg).toFixed(4), 'surface', lum(THEMES[t].surface).toFixed(4), 'text', lum(THEMES[t].text).toFixed(4));
