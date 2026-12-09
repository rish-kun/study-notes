// Prints the CSS token blocks of the three proposed themes and the contrast
// rows quoted in ../SPEC.md, from tokens.mjs (one source for both).
//   node calc/emit.mjs > calc/tokens.css.txt
import { THEMES } from './tokens.mjs';
import { ratio } from './contrast.mjs';
const EXTRA = {
  sepia: { 'shadow-sm': '0 1px 2px rgba(70, 50, 20, 0.1), 0 2px 8px rgba(70, 50, 20, 0.07)', 'shadow-lg': '0 12px 40px rgba(60, 42, 14, 0.22), 0 2px 8px rgba(60, 42, 14, 0.12)', scrim: 'rgba(45, 32, 12, 0.5)' },
  dusk: { 'shadow-sm': '0 1px 2px rgba(0, 0, 0, 0.35), 0 2px 8px rgba(0, 0, 0, 0.26)', 'shadow-lg': '0 12px 40px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.35)', scrim: 'rgba(8, 6, 4, 0.55)' },
  contrast: { 'shadow-sm': 'none', 'shadow-lg': '0 0 0 1px #7a7a7a', scrim: 'rgba(0, 0, 0, 0.75)' },
};
const NAMES = [['bg', 'bg'], ['surface', 'surface'], ['surface-2', 'surface2'], ['text', 'text'], ['text-muted', 'muted'], ['border', 'border'], ['accent', 'accent'], ['accent-soft', 'accentSoft'],
  ['ok', 'ok'], ['ok-soft', 'okSoft'], ['warn', 'warn'], ['warn-soft', 'warnSoft'], ['amber', 'amber'], ['amber-soft', 'amberSoft'], ['violet', 'violet'], ['violet-soft', 'violetSoft'],
  ['hit', 'hit'], ['fault', 'fault']];
const TAIL = [['paper', 'paper'], ['paper-ink', 'paperInk'], ['paper-border', 'paperBorder']];
const TAIL2 = [['mark', 'mark'], ['on-accent', 'onAccent']];
for (const t of ['sepia', 'dusk', 'contrast']) {
  const T = THEMES[t], X = EXTRA[t];
  const L = [`[data-tone='${t}'] {`];
  for (const [n, k] of NAMES) L.push(`  --${n}: ${T[k]};`);
  L.push(`  --shadow-sm: ${X['shadow-sm']};`);
  for (const [n, k] of TAIL) L.push(`  --${n}: ${T[k]};`);
  L.push(`  --shadow-lg: ${X['shadow-lg']};`);
  for (const [n, k] of TAIL2) L.push(`  --${n}: ${T[k]};`);
  L.push(`  --scrim: ${X.scrim};`, `  --switch-thumb: ${T.switchThumb};`, '}');
  console.log(L.join('\n') + '\n');
}
const rows = [['Body text on the page', 'text', 'bg'], ['Body text on a card', 'text', 'surface'], ['Body text on the second surface', 'text', 'surface2'],
  ['Muted text on the page', 'muted', 'bg'], ['Muted text on a card', 'muted', 'surface'], ['Muted text on the second surface', 'muted', 'surface2'],
  ['Link on the page', 'accent', 'bg'], ['Link on a card', 'accent', 'surface'], ['Link on its soft tint', 'accent', 'accentSoft'],
  ['Weakest label on its tint', null, null], ['Body text on the weakest tint', null, null], ['Body text on a search mark', 'text', 'mark'], ['Button label on the accent', 'onAccent', 'accent'], ['Border against the page', 'border', 'bg']];
const order = ['light', 'paper', 'sepia', 'dark', 'dusk', 'night', 'contrast'];
console.log('| Pair | ' + order.map((t) => t[0].toUpperCase() + t.slice(1)).join(' | ') + ' |');
console.log('|---|' + order.map(() => '---').join('|') + '|');
for (const [name, a, b] of rows) {
  const cells = order.map((t) => {
    const T = THEMES[t];
    if (a) return ratio(T[a], T[b]).toFixed(1);
    if (name.startsWith('Weakest')) return Math.min(...['ok', 'warn', 'amber', 'violet'].map((k) => ratio(T[k], T[k + 'Soft']))).toFixed(1);
    return Math.min(...['accentSoft', 'okSoft', 'warnSoft', 'amberSoft', 'violetSoft', 'hit', 'fault'].map((k) => ratio(T.text, T[k]))).toFixed(1);
  });
  console.log(`| ${name} | ${cells.join(' | ')} |`);
}
