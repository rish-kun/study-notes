// Side by side of the prior art transforms and the fold on one slide.
//   node compare.mjs L12-8 [L4-10 ...]
// Writes /tmp/pdfdark-colour/compare/<key>.png: original, invert+hue (Dark Reader
// filter), CIELAB flip (Chromium, Android), zathura keephue, OKLab flip, fold.
import { TMP, readSlide, resize, grid, writePNG, mapPixels } from './lib.mjs';
import { makeInvertHue, makeLabInvert, makeZathura, makeOklabInvert, makeFold } from './transforms.mjs';
import { RECOMMENDED } from './dark.mjs';

const BG = '#1c1f23';
const FG = '#e9e6e0';
const fs = [
  null,
  makeInvertHue(),
  makeLabInvert(),
  makeZathura(FG, BG),
  makeOklabInvert(BG, FG),
  makeFold({ ...RECOMMENDED, bg: BG, fg: FG }),
];
for (const key of process.argv.slice(2)) {
  const img = readSlide(key);
  const tiles = fs.map((f) => resize(f ? mapPixels(img, f) : img, 640, 360));
  writePNG(`${process.env.OUT_DIR || TMP + '/compare'}/${key}.png`, grid(tiles, 2, 6));
  console.log(key);
}
