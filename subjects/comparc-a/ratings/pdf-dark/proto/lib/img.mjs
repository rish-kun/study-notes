// Minimal image helpers for the dark slide prototype. Node standard library
// only. Images are { w, h, d } with d a Uint8Array of RGB triples (no alpha).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';

export const SLIDES = '/Users/rishit/Coding/study-notes/subjects/comparc-a/web-content/slides';
export const TMP = '/tmp/pdfdark-proto';

// dwebp writes a binary PPM (P6) to stdout: "P6\n<w> <h>\n255\n" then RGB.
export function decodeWebp(file) {
  const buf = execFileSync('dwebp', ['-quiet', file, '-ppm', '-o', '-'], { maxBuffer: 1 << 28 });
  return parsePpm(buf);
}

export function parsePpm(buf) {
  let p = 0;
  const tok = () => {
    while (buf[p] === 0x20 || buf[p] === 0x0a || buf[p] === 0x0d || buf[p] === 0x09) p++;
    if (buf[p] === 0x23) { while (buf[p] !== 0x0a) p++; return tok(); }
    const s = p;
    while (buf[p] > 0x20) p++;
    return buf.toString('latin1', s, p);
  };
  if (tok() !== 'P6') throw new Error('not a P6 PPM');
  const w = +tok(), h = +tok(), max = +tok();
  if (max !== 255) throw new Error('PPM max ' + max);
  p++; // the single whitespace byte after maxval
  return { w, h, d: new Uint8Array(buf.buffer, buf.byteOffset + p, w * h * 3) };
}

export function writePpm(file, img) {
  const head = Buffer.from(`P6\n${img.w} ${img.h}\n255\n`, 'latin1');
  fs.writeFileSync(file, Buffer.concat([head, Buffer.from(img.d.buffer, img.d.byteOffset, img.d.length)]));
}

// PNG: 8 bit RGB, filter 0 or 2 per row, one zlib stream.
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
export function encodePng(img, level = 9) {
  const { w, h, d } = img;
  // per row: filter 0 (none) or 2 (up), whichever leaves the smaller residue
  const raw = Buffer.alloc((w * 3 + 1) * h);
  const rb = w * 3;
  for (let y = 0; y < h; y++) {
    const o = y * (rb + 1), r0 = y * rb;
    let sNone = 0, sUp = 0;
    for (let i = 0; i < rb; i++) {
      const v = d[r0 + i], u = y ? d[r0 - rb + i] : 0;
      sNone += v < 128 ? v : 256 - v;
      const e = (v - u) & 255; sUp += e < 128 ? e : 256 - e;
    }
    if (y && sUp < sNone) {
      raw[o] = 2;
      for (let i = 0; i < rb; i++) raw[o + 1 + i] = (d[r0 + i] - d[r0 - rb + i]) & 255;
    } else {
      raw[o] = 0;
      raw.set(d.subarray(r0, r0 + rb), o + 1);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
export function writePng(file, img) { fs.writeFileSync(file, encodePng(img)); }

export function blank(w, h, rgb = [0, 0, 0]) {
  const d = new Uint8Array(w * h * 3);
  for (let i = 0; i < d.length; i += 3) { d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; }
  return { w, h, d };
}

// Area average downscale by an integer or fractional factor (box filter in
// linear light would be more correct; gamma space matches what a browser
// does when it scales an <img>, which is what the reader will see).
export function resize(img, nw, nh) {
  const { w, h, d } = img;
  const out = new Uint8Array(nw * nh * 3);
  const sx = w / nw, sy = h / nh;
  for (let y = 0; y < nh; y++) {
    const y0 = y * sy, y1 = (y + 1) * sy;
    for (let x = 0; x < nw; x++) {
      const x0 = x * sx, x1 = (x + 1) * sx;
      let r = 0, g = 0, b = 0, wt = 0;
      for (let yy = Math.floor(y0); yy < Math.ceil(y1); yy++) {
        const wy = Math.min(yy + 1, y1) - Math.max(yy, y0);
        for (let xx = Math.floor(x0); xx < Math.ceil(x1); xx++) {
          const wx = Math.min(xx + 1, x1) - Math.max(xx, x0);
          const k = wx * wy, i = (yy * w + xx) * 3;
          r += d[i] * k; g += d[i + 1] * k; b += d[i + 2] * k; wt += k;
        }
      }
      const o = (y * nw + x) * 3;
      out[o] = Math.round(r / wt); out[o + 1] = Math.round(g / wt); out[o + 2] = Math.round(b / wt);
    }
  }
  return { w: nw, h: nh, d: out };
}

export function crop(img, x0, y0, cw, ch) {
  const out = new Uint8Array(cw * ch * 3);
  for (let y = 0; y < ch; y++) {
    out.set(img.d.subarray(((y0 + y) * img.w + x0) * 3, ((y0 + y) * img.w + x0 + cw) * 3), y * cw * 3);
  }
  return { w: cw, h: ch, d: out };
}

export function paste(dst, src, x0, y0) {
  for (let y = 0; y < src.h; y++) {
    if (y0 + y < 0 || y0 + y >= dst.h) continue;
    const n = Math.min(src.w, dst.w - x0);
    dst.d.set(src.d.subarray(y * src.w * 3, (y * src.w + n) * 3), ((y0 + y) * dst.w + x0) * 3);
  }
}

// A 5x7 bitmap font, enough for labels on the contact sheets.
const GLYPHS = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '01110 00100 00100 00100 00100 00100 01110', J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110',
  2: '01110 10001 00001 00010 00100 01000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
  '-': '00000 00000 00000 11111 00000 00000 00000', '.': '00000 00000 00000 00000 00000 01100 01100',
  ':': '00000 01100 01100 00000 01100 01100 00000', '+': '00000 00100 00100 11111 00100 00100 00000',
  '(': '00010 00100 01000 01000 01000 00100 00010', ')': '01000 00100 00010 00010 00010 00100 01000',
  '/': '00001 00001 00010 00100 01000 10000 10000', '%': '11001 11001 00010 00100 01000 10011 10011',
  '=': '00000 00000 11111 00000 11111 00000 00000', ',': '00000 00000 00000 00000 01100 00100 01000',
  ' ': '00000 00000 00000 00000 00000 00000 00000',
};
export function drawText(img, text, x, y, rgb = [230, 230, 230], scale = 2) {
  let cx = x;
  for (const ch of String(text).toUpperCase()) {
    const g = (GLYPHS[ch] ?? GLYPHS[' ']).split(' ');
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
      if (g[r][c] !== '1') continue;
      for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
        const px = cx + c * scale + dx, py = y + r * scale + dy;
        if (px < 0 || py < 0 || px >= img.w || py >= img.h) continue;
        const i = (py * img.w + px) * 3;
        img.d[i] = rgb[0]; img.d[i + 1] = rgb[1]; img.d[i + 2] = rgb[2];
      }
    }
    cx += 6 * scale;
  }
}

export function rect(img, x0, y0, w, h, rgb, thick = 2) {
  const set = (x, y) => {
    if (x < 0 || y < 0 || x >= img.w || y >= img.h) return;
    const i = (y * img.w + x) * 3; img.d[i] = rgb[0]; img.d[i + 1] = rgb[1]; img.d[i + 2] = rgb[2];
  };
  for (let t = 0; t < thick; t++) {
    for (let x = x0; x < x0 + w; x++) { set(x, y0 + t); set(x, y0 + h - 1 - t); }
    for (let y = y0; y < y0 + h; y++) { set(x0 + t, y); set(x0 + w - 1 - t, y); }
  }
}
