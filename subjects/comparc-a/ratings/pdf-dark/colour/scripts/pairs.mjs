// Original and fold next to each other for several slides (640 x 360 tiles).
//   node pairs.mjs <name> <json fold opts> <key> [key ...]
import { TMP, readSlide, resize, grid, writePNG, mapPixels } from './lib.mjs';
import { makeFold } from './transforms.mjs';
const [name, optsJson, ...keys] = process.argv.slice(2);
const f = makeFold(JSON.parse(optsJson));
const tiles = [];
for (const key of keys) {
  const img = readSlide(key);
  tiles.push(resize(img, 640, 360), resize(mapPixels(img, f), 640, 360));
}
writePNG(`${TMP}/pairs/${name}.png`, grid(tiles, 2, 6));
