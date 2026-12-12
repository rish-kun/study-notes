// Before and after tiles for a list of slides.
//   node render.mjs <name> <dark|night> <tile width> <key> [key ...]
import { TMP, resize, grid, writePNG } from './lib.mjs';
import { renderDark } from './dark.mjs';
const [name, theme, tw, ...keys] = process.argv.slice(2);
const W = +tw;
const tiles = [];
for (const key of keys) {
  const r = renderDark(key, theme);
  const H = Math.round((W * r.src.h) / r.src.w);
  tiles.push(resize(r.src, W, H), resize(r.img, W, H));
  console.log(key, r.plan.mode, JSON.stringify(r.plan.keep.map((b) => [Math.round(b.x), Math.round(b.y), Math.round(b.w), Math.round(b.h), b.why])), 'panels', JSON.stringify(r.plan.fold));
}
writePNG(name.includes('/') ? name : `${TMP}/render/${name}.png`, grid(tiles, 2, 6, theme === 'night' ? [0, 0, 0] : [40, 40, 44]));
