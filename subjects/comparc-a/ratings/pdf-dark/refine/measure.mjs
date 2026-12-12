// Contrast tables (WCAG 2) for M and M2, Dark and Night.
//   node refine/measure.mjs [variant json] > refine/contrast.txt
// Inks are measured as strokes on the dark paper, fills as flat grounds with
// black (and white) text on them, and coloured text on a fill as a lifted
// figure. The swatch card (swatch.mjs) checks that the region map really gives
// these classes to such areas.
import { makeFold, PALETTES } from '../../../web-app/src/lib/slideDark.ts';
import { makeM2 } from './use.mjs';
import { INKS, FILLS } from './card.mjs';
import { unhex, hex, lum, ratio } from './colour.mjs';
const v = JSON.parse(process.argv[2] ?? '{}');
const TEXT_ON = [['black', '#000000'], ['dark red', '#c00000'], ['red', '#ff0000'], ['blue', '#0070c0'], ['navy', '#002060'], ['green', '#00b050'], ['white', '#ffffff']];
const f2 = (x) => x.toFixed(2).padStart(5), f1 = (x) => x.toFixed(1).padStart(4);
for (const pal of ['dark', 'night']) {
  const M = makeFold(pal), m2 = makeM2(pal, v);
  const paper = lum(M(255, 255, 255));
  console.log(`\n===== ${pal.toUpperCase()}: paper ${PALETTES[pal].bg}, ink ${PALETTES[pal].fg} =====`);
  console.log('\nInk on the dark paper');
  console.log('ink            source   on white |  M (and M2 band) | M2 stroke');
  for (const [name, h] of INKS) {
    const c = unhex(h);
    const a = M(...c), b = m2.outS(...c);
    console.log(`${name.padEnd(14)} ${h} ${f2(ratio(lum((c[0] << 16) | (c[1] << 8) | c[2]), 1))}    |  ${hex(a)} ${f2(ratio(lum(a), paper))} | ${hex(b)} ${f2(ratio(lum(b), paper))}`);
  }
  console.log('\nText on a fill: ratio in the source > M > M2. M2 text is the lifted figure colour (black and white text are neutral ink)');
  console.log('fill                  M fill   M2 fill  vs paper | ' + TEXT_ON.map(([n]) => n.padEnd(17)).join('| '));
  for (const [name, h] of FILLS) {
    const fc = unhex(h);
    const greyFill = Math.max(...fc) - Math.min(...fc) < m2.C.chromaMin; // a grey fill is neutral ink: M's grey path
    const fm = M(...fc), fg = greyFill ? fm : m2.outG(...fc), t = m2.polG(...fc);
    let line = `${name.padEnd(12)} ${h}  ${hex(fm)}  ${hex(fg)}  ${f2(ratio(lum(fg), paper))}   |`;
    for (const [, th] of TEXT_ON) {
      const tc = unhex(th);
      const src = ratio(lum((tc[0] << 16) | (tc[1] << 8) | tc[2]), lum((fc[0] << 16) | (fc[1] << 8) | fc[2]));
      const rm = ratio(lum(M(...tc)), lum(fm));
      const grey = tc[0] === tc[1] && tc[1] === tc[2];
      const t2 = grey ? M(...tc) : m2.outL(...tc, t);
      line += ` ${f1(src)} >${f1(rm)} >${f1(ratio(lum(t2), lum(fg)))} |`;
    }
    console.log(line + (t < 255 ? `  (polarity ${(t / 255).toFixed(2)})` : ''));
  }
}
