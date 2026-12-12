// Scratch prototype of the pure dark transform (no DOM). Measurement only:
// the exact tone curve belongs to the colour proposal, the shape of the code
// (pure function of a pixel, a LUT, keep rects) is what is being tested here.
import fs from 'node:fs';

const DEC = new Float64Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  DEC[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
const ENC = new Uint8Array(4097);
for (let i = 0; i <= 4096; i++) {
  const c = i / 4096;
  const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  ENC[i] = Math.max(0, Math.min(255, Math.round(v * 255)));
}
const enc = (x) => ENC[x <= 0 ? 0 : x >= 1 ? 4096 : (x * 4096 + 0.5) | 0];

export const PALETTE = { dark: { bg: 0.21, fg: 0.93 }, night: { bg: 0.13, fg: 0.86 } };

/** OKLab lightness remap with the hue kept; returns 0xRRGGBB. */
export function darkPixel(r, g, b, P = PALETTE.dark) {
  const R = DEC[r], G = DEC[g], B = DEC[b];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.sqrt(a * a + bb * bb);
  // white (and the few levels around it that a lossy codec leaves) lands on the background
  const t = L >= 0.97 ? 1 : L / 0.97;
  let L2 = P.fg - (P.fg - P.bg) * t;
  // a saturated colour keeps enough lightness to stay a colour on the dark page
  const floor = P.bg + 0.36 * Math.min(1, C / 0.1);
  if (L2 < floor) L2 = floor;
  // chroma reduced until the colour fits sRGB
  let k = 1;
  let o = 0;
  for (let i = 0; i < 6; i++) {
    const A = a * k, Bq = bb * k;
    const l3 = L2 + 0.3963377774 * A + 0.2158037573 * Bq;
    const m3 = L2 - 0.1055613458 * A - 0.0638541728 * Bq;
    const s3 = L2 - 0.0894841775 * A - 1.291485548 * Bq;
    const lc = l3 * l3 * l3, mc = m3 * m3 * m3, sc = s3 * s3 * s3;
    const r2 = 4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc;
    const g2 = -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc;
    const b2 = -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc;
    o = (enc(r2) << 16) | (enc(g2) << 8) | enc(b2);
    if (r2 >= -0.002 && r2 <= 1.002 && g2 >= -0.002 && g2 <= 1.002 && b2 >= -0.002 && b2 <= 1.002) break;
    k *= 0.82;
  }
  return o;
}

/** P6 PPM reader: { w, h, rgb }. */
export function readPPM(file) {
  const buf = fs.readFileSync(file);
  let p = 0;
  const tok = () => {
    while (buf[p] === 0x23 || buf[p] <= 0x20) {
      if (buf[p] === 0x23) while (buf[p] !== 0x0a) p++;
      p++;
    }
    let s = '';
    while (buf[p] > 0x20) s += String.fromCharCode(buf[p++]);
    return s;
  };
  if (tok() !== 'P6') throw new Error('not P6: ' + file);
  const w = +tok(), h = +tok();
  tok();
  p++;
  return { w, h, rgb: buf.subarray(p, p + w * h * 3) };
}
export function writePPM(file, w, h, rgb) {
  fs.writeFileSync(file, Buffer.concat([Buffer.from(`P6\n${w} ${h}\n255\n`), Buffer.from(rgb.buffer, rgb.byteOffset, rgb.byteLength)]));
}
export function toRGBA(rgb, w, h) {
  const out = new Uint8ClampedArray(w * h * 4);
  for (let i = 0, j = 0; i < w * h; i++, j += 4) {
    out[j] = rgb[i * 3];
    out[j + 1] = rgb[i * 3 + 1];
    out[j + 2] = rgb[i * 3 + 2];
    out[j + 3] = 255;
  }
  return out;
}
export function fromRGBA(rgba, w, h) {
  const out = new Uint8Array(w * h * 3);
  for (let i = 0, j = 0; i < w * h; i++, j += 4) {
    out[i * 3] = rgba[j];
    out[i * 3 + 1] = rgba[j + 1];
    out[i * 3 + 2] = rgba[j + 2];
  }
  return out;
}

/* ---- the four runtime strategies, all on an RGBA buffer like ImageData.data ---- */

/** T1: the maths on every pixel. */
export function passDirect(d, P) {
  for (let j = 0; j < d.length; j += 4) {
    const o = darkPixel(d[j], d[j + 1], d[j + 2], P);
    d[j] = o >>> 16;
    d[j + 1] = (o >>> 8) & 255;
    d[j + 2] = o & 255;
  }
}

/** T2: exact, one uint32 per pixel, last pixel reused, then a small open addressing memo. */
const MEMO_BITS = 16;
const MK = new Int32Array(1 << MEMO_BITS).fill(-1);
const MV = new Uint32Array(1 << MEMO_BITS);
let memoP = null;
export function memoReset() {
  MK.fill(-1);
  memoP = null;
}
export function passMemo(d, P, keep = null, w = 0) {
  if (memoP !== P) {
    MK.fill(-1);
    memoP = P;
  }
  const px = new Uint32Array(d.buffer, d.byteOffset, d.length >> 2); // little endian: 0xAABBGGRR
  const mask = (1 << MEMO_BITS) - 1;
  let last = -1, lastOut = 0, misses = 0;
  const n = px.length;
  const run = (from, to) => {
    for (let i = from; i < to; i++) {
      const v = px[i] & 0xffffff;
      if (v === last) {
        px[i] = lastOut;
        continue;
      }
      let h = (Math.imul(v, 0x9e3779b1) >>> (32 - MEMO_BITS)) & mask;
      let out;
      if (MK[h] === v) out = MV[h];
      else {
        const o = darkPixel(v & 255, (v >>> 8) & 255, v >>> 16, P);
        out = (0xff000000 | ((o & 255) << 16) | (o & 0xff00) | (o >>> 16)) >>> 0;
        MK[h] = v;
        MV[h] = out;
        misses++;
      }
      last = v;
      lastOut = out;
      px[i] = out;
    }
  };
  if (!keep || !keep.length) run(0, n);
  else {
    // rows are split at the keep rects (sorted spans per row), the kept spans are skipped
    const h = n / w;
    for (let y = 0; y < h; y++) {
      let x = 0;
      const spans = [];
      for (const k of keep) if (y >= k[1] && y < k[1] + k[3]) spans.push([k[0], k[0] + k[2]]);
      spans.sort((a, b) => a[0] - b[0]);
      for (const [a, b] of spans) {
        if (a > x) run(y * w + x, y * w + Math.min(w, a));
        if (b > x) x = Math.min(w, b);
        last = -1;
      }
      if (x < w) run(y * w + x, y * w + w);
      last = -1;
    }
  }
  return misses;
}

/** T3: a 3D table, nearest entry at `bits` per channel (built once per palette). */
export function buildLUT(bits, P) {
  const n = 1 << bits;
  const lut = new Uint32Array(n * n * n);
  const sh = 8 - bits;
  const mid = sh ? 1 << (sh - 1) : 0;
  for (let r = 0; r < n; r++)
    for (let g = 0; g < n; g++)
      for (let b = 0; b < n; b++) {
        const o = darkPixel(Math.min(255, (r << sh) | mid), Math.min(255, (g << sh) | mid), Math.min(255, (b << sh) | mid), P);
        lut[(b << (2 * bits)) | (g << bits) | r] = (0xff000000 | ((o & 255) << 16) | (o & 0xff00) | (o >>> 16)) >>> 0;
      }
  return lut;
}
export function passLUT(d, lut, bits) {
  const px = new Uint32Array(d.buffer, d.byteOffset, d.length >> 2);
  const sh = 8 - bits;
  const m = (1 << bits) - 1;
  for (let i = 0; i < px.length; i++) {
    const v = px[i];
    px[i] = lut[(((v >>> (16 + sh)) & m) << (2 * bits)) | (((v >>> (8 + sh)) & m) << bits) | ((v >>> sh) & m)];
  }
}

/* ---- classification of one image box from the rendered pixels inside it ---- */
export function boxStats(rgb, w, h, x0, y0, bw, bh) {
  const seen = new Uint8Array(4096);
  let n = 0, white = 0, dark = 0, colours = 0, chroma = 0;
  const step = Math.max(1, Math.floor(Math.sqrt((bw * bh) / 40000)));
  for (let y = y0; y < y0 + bh; y += step)
    for (let x = x0; x < x0 + bw; x += step) {
      const i = (y * w + x) * 3;
      const r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
      n++;
      const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
      if (mn >= 236) white++;
      if (mx <= 48) dark++;
      if (mx - mn > 40) chroma++;
      const q = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      if (!seen[q]) {
        seen[q] = 1;
        colours++;
      }
    }
  return { n, white: white / n, dark: dark / n, chroma: chroma / n, colours };
}

/** Image boxes of every page from pdftohtml -xml, scaled to the render size. */
export function imageBoxes(xmlFile, W, H) {
  const xml = fs.readFileSync(xmlFile, 'utf8');
  const out = new Map();
  for (const pm of xml.matchAll(/<page\b[^>]*\bnumber="(\d+)"[^>]*\bheight="(\d+)"[^>]*\bwidth="(\d+)"[^>]*>([\s\S]*?)<\/page>/g)) {
    const sx = W / +pm[3], sy = H / +pm[2];
    const boxes = [];
    for (const im of pm[4].matchAll(/<image\b[^>]*\btop="(-?\d+)"[^>]*\bleft="(-?\d+)"[^>]*\bwidth="(-?\d+)"[^>]*\bheight="(-?\d+)"/g)) {
      let x = Math.floor(+im[2] * sx), y = Math.floor(+im[1] * sy);
      let x1 = Math.ceil((+im[2] + +im[3]) * sx), y1 = Math.ceil((+im[1] + +im[4]) * sy);
      x = Math.max(0, x); y = Math.max(0, y); x1 = Math.min(W, x1); y1 = Math.min(H, y1);
      if (x1 - x >= 8 && y1 - y >= 8) boxes.push([x, y, x1 - x, y1 - y]);
    }
    out.set(+pm[1], boxes);
  }
  return out;
}
