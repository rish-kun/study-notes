// Measured contrast (WCAG 2 ratio) for the main ink and fill pairs, for the
// fold, E (stroke rule and fill rule) and the final M, in Dark and Night.
//   node final/scripts/measure.mjs > final/contrast.txt
import { makeFold as makeFoldOld } from '../../colour/scripts/transforms.mjs';
import { RECOMMENDED, THEMES as CT } from '../../colour/scripts/dark.mjs';
import { makeStroke, makeDeep } from '../../proto/lib/transforms.mjs';
import { PALETTES, makeFold, paramsFor, unhex, hex, lum8, contrast } from './fold2.mjs';

const INKS = [['black', '#000000'], ['grey 50%', '#808080'], ['dark red', '#c00000'], ['red', '#ff0000'], ['blue', '#0070c0'],
  ['navy', '#002060'], ['purple', '#7030a0'], ['green', '#00b050'], ['dark green', '#006400'], ['orange text', '#ed7d31'],
  ['gold', '#ffc000'], ['yellow', '#ffff00'], ['pure green', '#00ff00'], ['cyan', '#00ffff']];
const FILLS = [['yellow', '#ffff00'], ['gold', '#ffc000'], ['orange', '#ff9900'], ['dark orange', '#ed7d31'], ['pale yellow', '#fff2cc'],
  ['peach', '#ffe4c4'], ['lime', '#92d050'], ['green', '#00b050'], ['cyan', '#00ffff'], ['sky', '#00b0f0'], ['pale blue', '#ddebf7'],
  ['blue', '#0070c0']];
const PAIRS = [['black', '#000000'], ['dark red', '#c00000'], ['red', '#ff0000'], ['blue', '#0070c0'], ['navy', '#002060'], ['white', '#ffffff']];

function memoBy(make) { const m = new Map(); return (t) => { if (!m.has(t)) m.set(t, make(t)); return m.get(t); }; }
const makeStrokeC = memoBy((t) => makeStroke(t));
const makeDeepC = memoBy((t) => makeDeep(t));
const mf = memoBy((t) => makeFold(PALETTES[t].bg, PALETTES[t].fg, paramsFor(t)));

const rgb = (v) => [v >> 16, (v >> 8) & 255, v & 255];
const to8 = (a) => a.map((v) => Math.round(v * 255));
for (const theme of ['dark', 'night']) {
  const P = PALETTES[theme];
  const old = makeFoldOld({ ...RECOMMENDED, bg: CT[theme].bg, fg: CT[theme].fg });
  const tf = {
    fold: (c) => { const o = [0, 0, 0]; old(c[0], c[1], c[2], o, 0); return o; },
    'E stroke': (c) => to8(makeStrokeC(theme)(c[0], c[1], c[2])),
    'E fill': (c) => to8(makeDeepC(theme)(c[0], c[1], c[2])),
    M: (c) => rgb(mf(theme)(c[0], c[1], c[2])),
  };
  console.log(`\n===== ${theme.toUpperCase()}: paper ${P.bg}, ink ${P.fg} =====`);
  const paper = Object.fromEntries(Object.entries(tf).map(([k, f]) => [k, f([255, 255, 255])]));
  console.log('\nInk on paper (source, on white before | per transform: result, ratio on its own dark paper)');
  for (const [name, h] of INKS) {
    const c = unhex(h);
    let line = `${name.padEnd(12)} ${h} ${contrast(lum8(...c), 1).toFixed(2).padStart(5)} |`;
    for (const k of ['fold', 'E stroke', 'M']) {
      const o = tf[k](c);
      line += ` ${k} ${hex(o)} ${contrast(lum8(...o), lum8(...paper[k])).toFixed(2).padStart(5)} |`;
    }
    console.log(line);
  }
  console.log('\nText on a fill (ratio before | fold | E fill rule | M), text colour down, fill across');
  for (const [fn, fh] of FILLS) {
    const fc = unhex(fh);
    let line = `on ${fn.padEnd(11)} ${fh}:`;
    for (const [tn, th] of PAIRS) {
      const tc = unhex(th);
      const before = contrast(lum8(...tc), lum8(...fc));
      const r = (k) => contrast(lum8(...tf[k](tc)), lum8(...tf[k](fc))).toFixed(1);
      line += ` ${tn} ${before.toFixed(1)}>${r('fold')}/${r('E fill')}/${r('M')} |`;
    }
    console.log(line);
    console.log(`   M fill ${hex(tf.M(fc))}, against paper ${contrast(lum8(...tf.M(fc)), lum8(...paper.M)).toFixed(2)}; fold fill ${hex(tf.fold(fc))}; E fill ${hex(tf['E fill'](fc))}`);
  }
}
