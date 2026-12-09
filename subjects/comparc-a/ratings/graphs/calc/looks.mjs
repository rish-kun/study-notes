// The seven graph looks: surface, ink and muted ink from each notes theme
// (themes/SPEC.md 5.2 and 5.4), the grid and axis colours mixed from them,
// and the contrast of every series colour on every surface.
// Usage: node looks.mjs <path to the dataviz skill's validate_palette.js>
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
const V = await import(pathToFileURL(process.argv[2]).href);
const P = JSON.parse(fs.readFileSync(new URL('./palette-final.json', import.meta.url), 'utf8'));
const LOOKS = {
  light: { kind: 'light', surface: '#fffefb', ink: '#1d1c1a', muted: '#5d5a53' },
  paper: { kind: 'light', surface: '#fbf6e8', ink: '#3a2e21', muted: '#6b5c48' },
  sepia: { kind: 'light', surface: '#f3ead4', ink: '#2e2316', muted: '#594a36' },
  dark: { kind: 'dark', surface: '#1c1f23', ink: '#e9e6e0', muted: '#a5a199' },
  dusk: { kind: 'dark', surface: '#26211c', ink: '#dcd2c2', muted: '#a69a88' },
  night: { kind: 'dark', surface: '#131416', ink: '#d8d5ce', muted: '#918d85' },
  contrast: { kind: 'dark', surface: '#000000', ink: '#ffffff', muted: '#cfcfcf' },
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const out = {};
console.log('look      surface  ink      muted    grid     axis     | contrast: ink, muted, axis, grid on surface');
for (const [id, l] of Object.entries(LOOKS)) {
  const grid = mix(l.surface, l.ink, id === 'contrast' ? 0.22 : 0.11);
  const axis = mix(l.surface, l.ink, id === 'contrast' ? 0.6 : 0.42);
  out[id] = { ...l, grid, axis };
  const c = (x) => V.contrast(x, l.surface).toFixed(2);
  console.log(`${id.padEnd(9)} ${l.surface}  ${l.ink}  ${l.muted}  ${grid}  ${axis}  | ${c(l.ink)}, ${c(l.muted)}, ${c(axis)}, ${c(grid)}`);
}
for (const kind of ['light', 'dark']) {
  const set = P[`match-${kind}`];
  console.log(`\n${kind} series on each surface (WCAG contrast):`);
  for (const [id, l] of Object.entries(LOOKS)) if (l.kind === kind) console.log(`  ${id.padEnd(9)} ${Object.entries(set).map(([n, h]) => `${n} ${V.contrast(h, l.surface).toFixed(2)}`).join('  ')}`);
}
// a calmer grey for reference lines: the lightest (light kind) or darkest (dark kind) neutral that still holds 3:1 everywhere
for (const kind of ['light', 'dark']) {
  const surfaces = Object.values(LOOKS).filter((l) => l.kind === kind).map((l) => l.surface);
  let pick = null;
  for (let v = kind === 'light' ? 150 : 90; kind === 'light' ? v >= 60 : v <= 200; v += kind === 'light' ? -1 : 1) {
    const hex = '#' + [v, v - 2, v - 6].map((c) => Math.max(0, c).toString(16).padStart(2, '0')).join('');
    if (surfaces.every((s) => V.contrast(hex, s) >= 3.05)) { pick = hex; break; }
  }
  console.log(`\ncalm grey for ${kind}: ${pick} (${surfaces.map((s) => V.contrast(pick, s).toFixed(2)).join(', ')})`);
  out[`grey-${kind}`] = pick;
}
fs.writeFileSync(new URL('./looks.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
