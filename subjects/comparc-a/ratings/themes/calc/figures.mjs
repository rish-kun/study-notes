// Diagrams in the proposed dark themes: lib/figTone.ts with the surface and
// text of another theme. figcand.ts is a scratch copy of figTone.ts whose
// only change is that DARK_SURFACE and DARK_TEXT come from globalThis.__FIG.
// Every colour that occurs in web-content/diagrams/*.svg (parts A and B) goes
// through toneDark; the table gives the weakest contrasts per palette.
//   node calc/figures.mjs > calc/figures.txt
import fs from 'node:fs';
import path from 'node:path';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const src = fs.readFileSync(path.join(HERE, '../../../web-app/src/lib/figTone.ts'), 'utf8')
  .replace("export const DARK_SURFACE: RGB = [0x1c / 255, 0x1f / 255, 0x23 / 255];", 'export const DARK_SURFACE: RGB = (globalThis as any).__FIG.surface;')
  .replace("export const DARK_TEXT: RGB = [0xe9 / 255, 0xe6 / 255, 0xe0 / 255];", 'export const DARK_TEXT: RGB = (globalThis as any).__FIG.text;');
if (!src.includes('__FIG.surface') || !src.includes('__FIG.text')) throw new Error('figTone.ts changed: the two constants were not found');
fs.writeFileSync(path.join(HERE, 'figcand.ts'), '// SCRATCH COPY of web-app/src/lib/figTone.ts (made by figures.mjs): surface and text from globalThis.__FIG.\n' + src);

const unhex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const hex = (c) => '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
const PALS = {
  'dark (shipped)': { surface: '#1c1f23', text: '#e9e6e0' },
  dusk: { surface: '#26211c', text: '#dcd2c2' },
  contrast: { surface: '#000000', text: '#ffffff' },
};

// every colour of every diagram
const colours = new Map();
for (const dir of ['../../../web-content/diagrams', '../../../../comparc-b/web-content/diagrams']) {
  const d = path.join(HERE, dir);
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.svg')) continue;
    const s = fs.readFileSync(path.join(d, f), 'utf8');
    for (const m of s.matchAll(/rgb\(\s*([\d.]+)%\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)/g)) {
      const c = [+m[1] / 100, +m[2] / 100, +m[3] / 100];
      colours.set(hex(c), c);
    }
  }
}
console.log(`${colours.size} distinct colours in the diagrams of parts A and B\n`);

let n = 0;
for (const [name, p] of Object.entries(PALS)) {
  globalThis.__FIG = { surface: unhex(p.surface), text: unhex(p.text) };
  const F = await import(`./figcand.ts?p=${n++}`);
  let minStrong = [99, ''], minTint = [99, ''], minNeutralInk = 99;
  for (const [h, c] of colours) {
    const o = F.toneDark(c);
    const kind = F.toneKind(c);
    if (kind === 'strong') { const r = F.contrast(o, F.DARK_SURFACE); if (r < minStrong[0]) minStrong = [r, `${h} to ${hex(o)}`]; }
    else if (kind === 'tint') { const r = F.contrast(o, F.DARK_TEXT); if (r < minTint[0]) minTint = [r, `${h} to ${hex(o)}`]; }
  }
  const white = F.toneDark([1, 1, 1]), ink = F.toneDark([0x1f / 255, 0x23 / 255, 0x28 / 255]);
  minNeutralInk = F.contrast(ink, white);
  console.log(`${name}: surface ${p.surface}, text ${p.text}`);
  console.log(`  white becomes ${hex(white)}, the diagram ink becomes ${hex(ink)}, ratio ${minNeutralInk.toFixed(2)}`);
  console.log(`  weakest stroke or text hue against the surface: ${minStrong[0].toFixed(2)} (${minStrong[1]})`);
  console.log(`  weakest text on a pastel fill: ${minTint[0].toFixed(2)} (${minTint[1]})`);
}
