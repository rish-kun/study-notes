// Contrast report for the fold: common slide colours as ink on the background and
// as fills under text, plus text on fill pairs. WCAG 2 ratio and APCA Lc.
//   node palette.mjs ['{"yLight":0.16}']
import { lum, contrast, apca, hex, unhex } from './lib.mjs';
import { makeFold } from './transforms.mjs';
const opts = JSON.parse(process.argv[2] || '{}');
const f = makeFold(opts);
const P = f.params;
const o = new Uint8Array(3);
const map = (h) => { const c = unhex(h); f(c[0], c[1], c[2], o, 0); return [o[0], o[1], o[2]]; };
const Y = (c) => lum(c[0], c[1], c[2]);
const B = unhex(P.bg), F = unhex(P.fg);
console.log('params', JSON.stringify(P));
console.log(`bg ${P.bg} Y=${Y(B).toFixed(4)}  fg ${P.fg} Y=${Y(F).toFixed(3)}  fg on bg ${contrast(Y(B), Y(F)).toFixed(2)}:1, APCA ${apca(F, B).toFixed(0)}`);
const colours = {
  white: '#ffffff', black: '#000000', 'grey 50%': '#808080', 'grey 25%': '#bfbfbf', 'dark red': '#c00000', red: '#ff0000',
  maroon: '#800000', orange: '#ffc000', 'orange 2': '#ff9900', 'orange text': '#ed7d31', yellow: '#ffff00', lime: '#92d050',
  green: '#00b050', 'pure green': '#00ff00', 'dark green': '#006400', cyan: '#00ffff', 'light blue': '#00b0f0', blue: '#0070c0',
  'pure blue': '#0000ff', navy: '#002060', 'header blue': '#005a9c', purple: '#7030a0', magenta: '#ff00ff', peach: '#ffe4c4',
  'pale yellow': '#ffffcc', 'pale blue': '#ddebf7', 'grey fill': '#f2f2f2', sky: '#6ec1e4',
};
console.log('\ncolour        in       out      on white  on bg (WCAG, APCA)   fg text on it   bg text on it');
for (const [n, h] of Object.entries(colours)) {
  const c = unhex(h), m = map(h);
  console.log(
    n.padEnd(13), h, '->', hex(m),
    contrast(Y(c), 1).toFixed(2).padStart(6) + ':1',
    (contrast(Y(m), Y(B)).toFixed(2) + ':1').padStart(9), ('Lc ' + apca(m, B).toFixed(0)).padStart(7),
    (contrast(Y(m), Y(F)).toFixed(2) + ':1').padStart(12),
    (contrast(Y(m), Y(B)).toFixed(2) + ':1').padStart(12),
  );
}
const pairs = [
  ['#000000', '#ffff00'], ['#000000', '#92d050'], ['#000000', '#ffc000'], ['#000000', '#00ffff'], ['#000000', '#ffe4c4'],
  ['#ffffff', '#00b050'], ['#ffffff', '#0070c0'], ['#ffffff', '#c00000'], ['#ffffff', '#005a9c'], ['#ffffff', '#ff9900'],
  ['#ffffff', '#7030a0'], ['#ff0000', '#ffff00'], ['#c00000', '#ffff00'], ['#002060', '#92d050'], ['#0070c0', '#ffff00'],
  ['#c00000', '#ddebf7'], ['#0000ff', '#ffffcc'], ['#ff0000', '#000000'], ['#ffff00', '#000000'], ['#ffffff', '#000000'],
  ['#ffff00', '#0000ff'], ['#ffffff', '#002060'],
];
console.log('\ntext on fill      before      after           after colours');
for (const [t, b] of pairs) {
  const mt = map(t), mb = map(b);
  console.log(
    `${t} on ${b}`, (contrast(Y(unhex(t)), Y(unhex(b))).toFixed(2) + ':1').padStart(8),
    (contrast(Y(mt), Y(mb)).toFixed(2) + ':1').padStart(8), ('Lc ' + apca(mt, mb).toFixed(0)).padStart(8), ' ', hex(mt), 'on', hex(mb),
  );
}
