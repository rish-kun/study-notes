// Self-check of Graph colours (lib/graphLookCore.ts, ratings/graphs/SPEC.md
// 7): Match theme resolves to the theme on screen for every theme and for
// System; an unknown stored value reads as Match; the picker's order; the
// colours of styles/graphs.css are the table's (the swatches draw from the
// table, the graphs from the CSS); and the contrasts of SPEC 7.2 to 7.4: ink
// 7 or more and muted ink 5.5 or more on every surface, every series colour
// 3 or more on every surface of its kind.
// Run with plain node: node web-app/src/lib/graphLookCore.check.ts

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GRAPH_CHOICES, GRAPH_LOOK_NAME, KIND_SERIES, LOOK_NEUTRALS, isGraphChoice, lookKind, readChoice, resolveGraphLook } from './graphLookCore.ts';
import { THEME_IDS, THEME_KIND, themeOnScreen } from './themes.ts';

let passed = 0;
let failed = 0;
const ok = (name: string, cond: boolean, info = '') => {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${info ? `\n  ${info}` : ''}`);
  }
};
const eq = (name: string, got: unknown, want: unknown) => ok(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

// the choice
eq('the picker order: Match, then the theme grid', GRAPH_CHOICES, ['match', 'light', 'paper', 'sepia', 'dark', 'dusk', 'night', 'contrast']);
eq('the Match name', GRAPH_LOOK_NAME.match, 'Match theme');
for (const t of THEME_IDS) {
  eq(`Match theme in ${t}`, resolveGraphLook('match', t), t);
  eq(`the kind of ${t}`, lookKind(t), THEME_KIND[t]);
  for (const c of THEME_IDS) if (resolveGraphLook(c, t) !== c) ok(`${c} in ${t}`, false);
}
// System: the theme on screen is what html[data-theme] and html[data-tone] say
eq('System showing dark', resolveGraphLook('match', themeOnScreen('dark', null)), 'dark');
eq('System showing light', resolveGraphLook('match', themeOnScreen('light', null)), 'light');
eq('Dusk on screen', resolveGraphLook('match', themeOnScreen('dark', 'dusk')), 'dusk');
eq('a tone of the other kind is ignored', resolveGraphLook('match', themeOnScreen('light', 'night')), 'light');
eq('stored values', [readChoice('dusk'), readChoice('match'), readChoice('banana'), readChoice(null), readChoice(undefined), readChoice('system')], ['dusk', 'match', 'match', 'match', 'match', 'match']);
eq('isGraphChoice', [isGraphChoice('contrast'), isGraphChoice('original'), isGraphChoice(3)], [true, false, false]);

// the CSS holds the same colours
const css = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'styles', 'graphs.css'), 'utf8');
const block = (sel: string) => {
  const at = css.indexOf(sel);
  return at === -1 ? '' : css.slice(at, css.indexOf('}', at));
};
const val = (b: string, v: string) => new RegExp(`--g-${v}:\\s*(#[0-9a-f]{6})`).exec(b)?.[1] || '';
for (const [look, n] of Object.entries(LOOK_NEUTRALS)) {
  const b = block(`.gr[data-look='${look}']`);
  eq(`graphs.css ${look}`, [val(b, 'surface'), val(b, 'ink'), val(b, 'muted'), val(b, 'grid'), val(b, 'axis')], [n.surface, n.ink, n.muted, n.grid, n.axis]);
}
for (const [kind, s] of Object.entries(KIND_SERIES)) {
  const b = block(`.gr[data-kind='${kind}']`);
  for (const [name, hex] of Object.entries(s)) eq(`graphs.css ${kind} ${name}`, val(b, name), hex);
}
// print uses the light set
{
  const at = css.indexOf('@media print {');
  const p = css.slice(at, css.indexOf('}', css.indexOf('.gr {', at)));
  for (const [name, hex] of Object.entries(KIND_SERIES.light)) ok(`print ${name} is the light set`, p.includes(`--g-${name}: ${hex}`));
}

// contrasts (WCAG 2)
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const cr = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
for (const [look, n] of Object.entries(LOOK_NEUTRALS)) {
  ok(`ink on ${look}: 7 or more`, cr(n.ink, n.surface) >= 7, cr(n.ink, n.surface).toFixed(2));
  ok(`muted ink on ${look}: 5.5 or more`, cr(n.muted, n.surface) >= 5.5, cr(n.muted, n.surface).toFixed(2));
  const kind = THEME_KIND[look as keyof typeof THEME_KIND];
  for (const name of ['blue', 'red', 'green', 'amber', 'violet', 'grey']) {
    const c = KIND_SERIES[kind][name];
    ok(`${name} on ${look}: 3 or more`, cr(c, n.surface) >= 3, `${cr(c, n.surface).toFixed(2)}`);
  }
}

console.log(`graph colours: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
