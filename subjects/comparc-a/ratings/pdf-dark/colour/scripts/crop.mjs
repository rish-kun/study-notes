// Crop a region of a slide and show original and fold results stacked, optionally zoomed.
//   node crop.mjs <key> <x> <y> <w> <h> <zoom> [name] [json opts for the fold]
import { TMP, readSlide, crop, zoom, grid, writePNG, mapPixels } from './lib.mjs';
import { makeFold, makeLabInvert, makeOklabInvert } from './transforms.mjs';
const [key, x, y, w, h, z, name = 'crop', optsJson = '{}'] = process.argv.slice(2);
const img = readSlide(key);
const opts = JSON.parse(optsJson);
const variants = Array.isArray(opts) ? opts : [opts];
const tiles = [img, ...variants.map((o) => mapPixels(img, o === 'lab' ? makeLabInvert() : o === 'oklab' ? makeOklabInvert('#1c1f23', '#e9e6e0') : makeFold(o)))];
const cr = tiles.map((t) => zoom(crop(t, +x, +y, +w, +h), +z));
writePNG(`${TMP}/crop/${name}.png`, grid(cr, 1, 4));
