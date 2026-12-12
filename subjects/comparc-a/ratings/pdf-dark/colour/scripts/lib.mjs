// Shared helpers for the dark slide colour experiments.
// Plain node, no packages: dwebp for decoding, node:zlib for PNG output.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

export const SLIDES = '/Users/rishit/Coding/study-notes/subjects/comparc-a/web-content/slides';
export const OUT = '/Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/colour';
export const TMP = '/tmp/pdfdark-colour';

// ---------------------------------------------------------------- image io

/** Decode a slide WebP to { w, h, d: Uint8Array RGB }. */
export function readSlide(key) {
  const tmp = path.join(os.tmpdir(), `pdfdark-${process.pid}-${key}.ppm`);
  execFileSync('dwebp', ['-quiet', path.join(SLIDES, `${key}.webp`), '-ppm', '-o', tmp]);
  const img = readPPM(tmp);
  fs.unlinkSync(tmp);
  return img;
}

export function readPPM(file) {
  const buf = fs.readFileSync(file);
  // P6\n<w> <h>\n255\n
  let pos = 0;
  const tok = () => {
    while (buf[pos] === 0x0a || buf[pos] === 0x20 || buf[pos] === 0x0d || buf[pos] === 0x09) pos++;
    if (buf[pos] === 0x23) {
      while (buf[pos] !== 0x0a) pos++;
      return tok();
    }
    const s = pos;
    while (buf[pos] > 0x20) pos++;
    return buf.toString('latin1', s, pos);
  };
  const magic = tok();
  if (magic !== 'P6') throw new Error('not a P6 ppm: ' + file);
  const w = +tok();
  const h = +tok();
  tok();
  pos++;
  return { w, h, d: new Uint8Array(buf.buffer, buf.byteOffset + pos, w * h * 3).slice() };
}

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
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

/** Write an RGB image as a PNG (8 bit truecolour, filter 0). */
export function writePNG(file, img) {
  const { w, h, d } = img;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    Buffer.from(d.buffer, d.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, png);
}

/** Box filter downscale by an integer or fractional factor to (w2, h2), in linear light. */
export function resize(img, w2, h2) {
  const { w, h, d } = img;
  const out = new Uint8Array(w2 * h2 * 3);
  const sx = w / w2;
  const sy = h / h2;
  for (let y = 0; y < h2; y++) {
    const y0 = Math.floor(y * sy);
    const y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
    for (let x = 0; x < w2; x++) {
      const x0 = Math.floor(x * sx);
      const x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      for (let yy = y0; yy < y1 && yy < h; yy++) {
        for (let xx = x0; xx < x1 && xx < w; xx++) {
          const i = (yy * w + xx) * 3;
          r += TO_LIN[d[i]];
          g += TO_LIN[d[i + 1]];
          b += TO_LIN[d[i + 2]];
          n++;
        }
      }
      const o = (y * w2 + x) * 3;
      out[o] = fromLin(r / n);
      out[o + 1] = fromLin(g / n);
      out[o + 2] = fromLin(b / n);
    }
  }
  return { w: w2, h: h2, d: out };
}

/** Crop a rectangle. */
export function crop(img, x, y, w2, h2) {
  const out = new Uint8Array(w2 * h2 * 3);
  for (let yy = 0; yy < h2; yy++) {
    out.set(img.d.subarray(((y + yy) * img.w + x) * 3, ((y + yy) * img.w + x + w2) * 3), yy * w2 * 3);
  }
  return { w: w2, h: h2, d: out };
}

/** Nearest neighbour upscale by an integer factor (to look at pixels). */
export function zoom(img, k) {
  const out = new Uint8Array(img.w * k * img.h * k * 3);
  for (let y = 0; y < img.h * k; y++) {
    for (let x = 0; x < img.w * k; x++) {
      const i = ((y / k | 0) * img.w + (x / k | 0)) * 3;
      const o = (y * img.w * k + x) * 3;
      out[o] = img.d[i];
      out[o + 1] = img.d[i + 1];
      out[o + 2] = img.d[i + 2];
    }
  }
  return { w: img.w * k, h: img.h * k, d: out };
}

/** Lay images out in a grid (all the same size), with a gap. */
export function grid(imgs, cols, gap = 6, bg = [40, 40, 44]) {
  const cw = imgs[0].w;
  const ch = imgs[0].h;
  const rows = Math.ceil(imgs.length / cols);
  const W = cols * cw + (cols + 1) * gap;
  const H = rows * ch + (rows + 1) * gap;
  const d = new Uint8Array(W * H * 3);
  for (let i = 0; i < W * H; i++) {
    d[i * 3] = bg[0];
    d[i * 3 + 1] = bg[1];
    d[i * 3 + 2] = bg[2];
  }
  imgs.forEach((im, k) => {
    const ox = gap + (k % cols) * (cw + gap);
    const oy = gap + Math.floor(k / cols) * (ch + gap);
    for (let y = 0; y < im.h; y++) {
      d.set(im.d.subarray(y * im.w * 3, (y + 1) * im.w * 3), ((oy + y) * W + ox) * 3);
    }
  });
  return { w: W, h: H, d };
}

// ------------------------------------------------------------------ colour

export const TO_LIN = new Float64Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  TO_LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
export function toLin(c) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
export function fromLinF(v) {
  return v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
}
export function fromLin(v) {
  const c = fromLinF(Math.min(1, Math.max(0, v)));
  return Math.round(c * 255);
}

/** WCAG relative luminance of an sRGB colour given as 0..255 values. */
export function lum(r, g, b) {
  return 0.2126 * TO_LIN[r] + 0.7152 * TO_LIN[g] + 0.0722 * TO_LIN[b];
}
export function lumF(r, g, b) {
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}
export function contrast(y1, y2) {
  const a = Math.max(y1, y2);
  const b = Math.min(y1, y2);
  return (a + 0.05) / (b + 0.05);
}

/** APCA 0.0.98G-4g lightness contrast (text colour, background colour), 0..255 inputs. */
export function apca(txt, bg) {
  const y = (c) => 0.2126729 * (c[0] / 255) ** 2.4 + 0.7151522 * (c[1] / 255) ** 2.4 + 0.072175 * (c[2] / 255) ** 2.4;
  const clampY = (v) => (v > 0.022 ? v : v + (0.022 - v) ** 1.414);
  const yt = clampY(y(txt));
  const yb = clampY(y(bg));
  if (Math.abs(yb - yt) < 0.0005) return 0;
  let out;
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
    out = s < 0.1 ? 0 : s - 0.027;
  } else {
    const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
    out = s > -0.1 ? 0 : s + 0.027;
  }
  return out * 100;
}

/** Linear sRGB (0..1 floats) to OKLab. Matrices from Ottosson's post (2021-01-25 revision). */
export function linToOklab(r, g, b) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
export function oklabToLin(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
export function rgbToOklab(r, g, b) {
  return linToOklab(TO_LIN[r], TO_LIN[g], TO_LIN[b]);
}
export function inGamut(lin, eps = 1e-4) {
  return lin[0] >= -eps && lin[0] <= 1 + eps && lin[1] >= -eps && lin[1] <= 1 + eps && lin[2] >= -eps && lin[2] <= 1 + eps;
}
/** OKLCH to sRGB 0..255, reducing chroma at constant L and h until in gamut. */
export function oklchToRgb(L, C, h) {
  const ca = Math.cos(h);
  const sa = Math.sin(h);
  let lin = oklabToLin(L, C * ca, C * sa);
  if (!inGamut(lin)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklabToLin(L, mid * ca, mid * sa))) lo = mid;
      else hi = mid;
    }
    lin = oklabToLin(L, lo * ca, lo * sa);
  }
  return [fromLin(lin[0]), fromLin(lin[1]), fromLin(lin[2])];
}
export const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
export const unhex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));

/** Apply a per pixel function f(r,g,b,out,o) to an image, with an optional mask of pixels to skip. */
export function mapPixels(img, f) {
  const out = new Uint8Array(img.d.length);
  const n = img.w * img.h;
  for (let i = 0; i < n; i++) f(img.d[i * 3], img.d[i * 3 + 1], img.d[i * 3 + 2], out, i * 3);
  return { w: img.w, h: img.h, d: out };
}
