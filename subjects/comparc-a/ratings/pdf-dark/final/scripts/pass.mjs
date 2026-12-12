// The runtime pass exactly as the page will run it, on RGBA pixels (what
// getImageData returns), and the BMP encoder that turns the result into an
// <img> source. Reference for src/lib/slideDark.ts (darkenSlide, encodeBmp).
import { FOLD, PALETTES, makeFold, buildRim, paramsFor } from './fold2.mjs';
import { keepMask } from './merged.mjs';

const HASH_BITS = 16;

/** One per palette: the fold, with a direct mapped memo of 65,536 colours. */
export function makeDarkener(palette, P0 = FOLD) {
  const P = paramsFor(palette, P0);
  const rim = buildRim(P);
  const { bg, fg, dim } = PALETTES[palette];
  const f = makeFold(bg, fg, P, rim);
  const keys = new Int32Array(1 << HASH_BITS).fill(-1);
  const vals = new Int32Array(1 << HASH_BITS);
  const dimLut = new Uint8Array(256);
  for (let i = 0; i < 256; i++) dimLut[i] = Math.round(i * dim);
  /** src and dst are RGBA, 4 * w * h bytes. plan is 'keep' or { img, cut, box }. */
  return function darkenSlide(src, dst, w, h, plan) {
    if (src.length !== 4 * w * h || dst.length !== src.length) throw new Error('darkenSlide: buffer size');
    const n = w * h;
    if (plan === 'keep') {
      for (let i = 0; i < 4 * n; i += 4) {
        dst[i] = dimLut[src[i]];
        dst[i + 1] = dimLut[src[i + 1]];
        dst[i + 2] = dimLut[src[i + 2]];
        dst[i + 3] = 255;
      }
      return;
    }
    const m = plan && (plan.img.length || plan.box.length) ? keepMask(src, w, h, plan, 4) : null;
    let lastKey = -1, lastVal = 0;
    for (let p = 0, i = 0; p < n; p++, i += 4) {
      const r = src[i], g = src[i + 1], b = src[i + 2];
      if (m && m[p]) {
        dst[i] = dimLut[r];
        dst[i + 1] = dimLut[g];
        dst[i + 2] = dimLut[b];
        dst[i + 3] = 255;
        continue;
      }
      const key = (r << 16) | (g << 8) | b;
      let v;
      if (key === lastKey) v = lastVal;
      else {
        const hsh = Math.imul(key, 0x9e3779b1) >>> (32 - HASH_BITS);
        if (keys[hsh] === key) v = vals[hsh];
        else {
          v = f(r, g, b);
          keys[hsh] = key;
          vals[hsh] = v;
        }
        lastKey = key;
        lastVal = v;
      }
      dst[i] = v >> 16;
      dst[i + 1] = (v >> 8) & 255;
      dst[i + 2] = v & 255;
      dst[i + 3] = 255;
    }
  };
}

/** 24 bit uncompressed BMP (BITMAPINFOHEADER, bottom up, rows padded to 4 bytes) from RGBA. */
export function encodeBmp(rgba, w, h) {
  const row = (w * 3 + 3) & ~3;
  const size = 54 + row * h;
  const out = new Uint8Array(size);
  const dv = new DataView(out.buffer);
  out[0] = 0x42;
  out[1] = 0x4d;
  dv.setUint32(2, size, true);
  dv.setUint32(10, 54, true);
  dv.setUint32(14, 40, true);
  dv.setInt32(18, w, true);
  dv.setInt32(22, h, true);
  dv.setUint16(26, 1, true);
  dv.setUint16(28, 24, true);
  dv.setUint32(34, row * h, true);
  dv.setInt32(38, 2835, true);
  dv.setInt32(42, 2835, true);
  for (let y = 0; y < h; y++) {
    let o = 54 + (h - 1 - y) * row;
    let i = y * w * 4;
    for (let x = 0; x < w; x++, i += 4, o += 3) {
      out[o] = rgba[i + 2];
      out[o + 1] = rgba[i + 1];
      out[o + 2] = rgba[i];
    }
  }
  return out;
}
