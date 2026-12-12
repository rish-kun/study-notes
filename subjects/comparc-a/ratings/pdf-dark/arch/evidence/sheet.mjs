// contact sheet: node sheet.mjs out.png cols file.ppm...   (each tile half size)
import { execFileSync } from 'node:child_process';
import { readPPM, writePPM } from './dark.mjs';
export function half(rgb, w, h) {
  const W = w >> 1, H = h >> 1, o = new Uint8Array(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
    const i = ((y * 2) * w + x * 2) * 3 + c;
    o[(y * W + x) * 3 + c] = (rgb[i] + rgb[i + 3] + rgb[i + w * 3] + rgb[i + w * 3 + 3] + 2) >> 2;
  }
  return { w: W, h: H, rgb: o };
}
export function sheet(out, cols, tiles) {
  const tw = tiles[0].w, th = tiles[0].h, rows = Math.ceil(tiles.length / cols), gap = 6;
  const W = cols * tw + (cols + 1) * gap, H = rows * th + (rows + 1) * gap;
  const o = new Uint8Array(W * H * 3).fill(96);
  tiles.forEach((t, k) => {
    const x0 = gap + (k % cols) * (tw + gap), y0 = gap + Math.floor(k / cols) * (th + gap);
    for (let y = 0; y < t.h; y++) o.set(t.rgb.subarray(y * t.w * 3, (y + 1) * t.w * 3), ((y0 + y) * W + x0) * 3);
  });
  writePPM(out + '.ppm', W, H, o);
  execFileSync('cwebp', ['-quiet', '-lossless', '-z', '3', out + '.ppm', '-o', out + '.webp']);
  execFileSync('dwebp', ['-quiet', out + '.webp', '-o', out]);
}
if (import.meta.main) {
  const [out, cols, ...files] = process.argv.slice(2);
  sheet(out, +cols, files.map((f) => { const p = readPPM(f); return half(p.rgb, p.w, p.h); }));
}
