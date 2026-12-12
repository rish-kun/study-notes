// The test card through M and M2: sheet, and a check of the classes.
//   node refine/swatch.mjs [variant json] [name]
import { makeCard } from './card.mjs';
import { renderM, toRgb, sheetRow, stack, writePng, TMP } from './lib.mjs';
import { makeM2 } from './use.mjs';
const v = JSON.parse(process.argv[2] ?? '{}');
const name = process.argv[3] ?? 'swatch';
const { img, probes } = makeCard();
const n = img.w * img.h;
const rgba = new Uint8ClampedArray(n * 4);
for (let p = 0; p < n; p++) { rgba[p * 4] = img.d[p * 3]; rgba[p * 4 + 1] = img.d[p * 3 + 1]; rgba[p * 4 + 2] = img.d[p * 3 + 2]; rgba[p * 4 + 3] = 255; }
const s = { w: img.w, h: img.h, rgba, rgb: img, plan: undefined };
for (const pal of ['dark', 'night']) {
  const m2 = makeM2(pal, v);
  const dst = new Uint8ClampedArray(rgba.length), dbg = {};
  m2.pass(rgba, dst, img.w, img.h, undefined, dbg);
  const want = { ink: 0, ink8: 3, ink12: 3, fill: 1, on: 2 };
  let bad = 0;
  for (const [kind, nm, x, y] of probes) {
    const c = dbg.phi[y * img.w + x];
    const src = (rgba[(y * img.w + x) * 4] << 16) | (rgba[(y * img.w + x) * 4 + 1] << 8) | rgba[(y * img.w + x) * 4 + 2];
    const grey = (src >> 16) === ((src >> 8) & 255) && (src >> 16) === (src & 255);
    if (grey) continue;
    // text of the fill's own hue on the fill is ground by design
    if (c !== want[kind]) { bad++; console.log(pal, 'class', c, 'want', want[kind], kind, nm); }
  }
  console.log(pal, 'probes', probes.length, 'unexpected', bad);
  writePng(`${TMP}/${name}-${pal}.png`, stack([sheetRow([['CARD', img], ['M ' + pal, renderM(s, pal)]], 640), sheetRow([['M2 ' + pal, toRgb(dst, img.w, img.h)]], 1280)]));
}
