// Contact sheets of every slide, to see what kinds of slide the course has.
import fs from 'node:fs';
import { SLIDES, TMP, readSlide, resize, grid, writePNG } from './lib.mjs';
const idx = JSON.parse(fs.readFileSync(SLIDES + '/index.json', 'utf8'));
const keys = idx.order;
const per = 48;
for (let s = 0; s * per < keys.length; s++) {
  const part = keys.slice(s * per, (s + 1) * per);
  const thumbs = part.map((k) => resize(readSlide(k), 160, 90));
  writePNG(`${TMP}/sheets/sheet-${s}.png`, grid(thumbs, 8, 4));
  console.log(s, part[0], part[part.length - 1]);
}
