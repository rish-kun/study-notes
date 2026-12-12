// Dark slides: the pure pixel helpers of the runtime pipeline (lib/slideDarkUrl.ts;
// ratings/pdf-dark/impl/HELIUM-FIX.md).
//
// A dark slide needs the exact pixels of its WebP. Reading them back from a
// canvas is not exact in every browser: Helium (and other browsers with
// fingerprint protection) adds a level or two of noise to getImageData. So the
// pipeline first decodes with WebCodecs (ImageDecoder), which hands out the
// decoded frame itself, and turns that frame into RGBA here:
//
//   - packed frames (RGBA, RGBX, BGRA, BGRX): the channels are put in order;
//   - I420 frames (a lossy WebP decoded to its own planes): converted to RGB
//     with libwebp's own arithmetic, its "fancy" chroma upsampler and its
//     fixed point BT.601 matrix, so the result is what dwebp, and a browser
//     that decodes WebP with libwebp, puts on the screen.
//
// The decoder has no resize, so a thumbnail is an area average of the full
// size pixels (areaDownscale), made before the pass so the pass stays cheap.
//
// When ImageDecoder is missing or fails its own canary, the canvas is used,
// and canvasVerdict() grades the canvas canary: exact, a little noise (at most
// 4 levels, which the fold's white and black points absorb at paper and ink),
// or unusable. The noisy pixels go through M's pass (slideDark.ts
// getDarkenerM, one rim for every pixel) as they are: measured on every slide
// (scripts/slide-pixels.bench.ts), noise of 2 levels moves a mean channel by
// 0.14, leaves 99.94 % of the paper exactly the background and costs the memo
// under 2 ms a slide, so nothing is snapped. M2's region map is not used on
// them: noise flips its classes (ratings/pdf-dark/refine/PROPOSAL.md 6).
//
// The two canary images are here as well: a lossless WebP of four known
// colours and a small lossy WebP with the RGB that libwebp's dwebp gives for it.
//
// The ImageDecoder side (frameRgba, decodeWebp, checkDecoder) takes the
// decoder class as an argument, so node can check it with a stand in.
//
// Memory (ratings/pdf-dark/impl/PERF-FIX.md): a slide made dark used to leave
// about 12 MB of typed arrays behind for the collector (the frame copy, the
// RGBA, the downscale's float rows, the BMP). The page makes one slide at a
// time, so the big buffers can be reused: decodeWebp and frameRgba take a
// Scratch that keeps the frame copy and the RGBA between slides,
// areaDownscale keeps its float rows and taps for the last size pair, and
// encodeBmpInto writes the BMP into a buffer the caller keeps (a Blob copies
// its bytes when it is made, so the buffer is free again at once).
//
// Pure: no DOM. slidePixels.check.ts checks it in node.

type Pixels = Uint8Array | Uint8ClampedArray;

/* ------------------------------------------------------------- YUV to RGB */

// libwebp src/dsp/yuv.h: 14 bit fixed point, BT.601 limited range
const YUV_FIX2 = 6;
const YUV_MASK2 = (256 << YUV_FIX2) - 1;
const multHi = (v: number, c: number) => (v * c) >> 8;
const clip8 = (v: number) => ((v & ~YUV_MASK2) === 0 ? v >> YUV_FIX2 : v < 0 ? 0 : 255);

/** One pixel, as libwebp's VP8YuvToRgb: [r, g, b]. */
export function yuvToRgb(y: number, u: number, v: number): [number, number, number] {
  const yy = multHi(y, 19077);
  return [
    clip8(yy + multHi(v, 26149) - 14234),
    clip8(yy - multHi(u, 6419) - multHi(v, 13320) + 8708),
    clip8(yy + multHi(u, 33050) - 17685),
  ];
}

function put(out: Pixels, o: number, y: number, u: number, v: number) {
  const yy = multHi(y, 19077);
  out[o] = clip8(yy + multHi(v, 26149) - 14234);
  out[o + 1] = clip8(yy - multHi(u, 6419) - multHi(v, 13320) + 8708);
  out[o + 2] = clip8(yy + multHi(u, 33050) - 17685);
  out[o + 3] = 255;
}

/**
 * One or two output rows, as libwebp's UpsampleRgbaLinePair (src/dsp/upsampling.c):
 * tu and tv are the chroma row above, cu and cv the chroma row below, and the
 * top row takes 3/4 of the upper chroma row. Offsets are into the planes.
 */
function linePair(
  Y: Pixels, ty: number, by: number,
  U: Pixels, V: Pixels, tuv: number, tvv: number, cuv: number, cvv: number,
  out: Pixels, to: number, bo: number, len: number,
) {
  const last = (len - 1) >> 1;
  let tlu = U[tuv], tlv = V[tvv];
  let lu = U[cuv], lv = V[cvv];
  put(out, to, Y[ty], (3 * tlu + lu + 2) >> 2, (3 * tlv + lv + 2) >> 2);
  if (by >= 0) put(out, bo, Y[by], (3 * lu + tlu + 2) >> 2, (3 * lv + tlv + 2) >> 2);
  for (let x = 1; x <= last; x++) {
    const tu = U[tuv + x], tv = V[tvv + x];
    const cu = U[cuv + x], cv = V[cvv + x];
    const au = tlu + tu + lu + cu + 8, av = tlv + tv + lv + cv + 8;
    const d12u = (au + 2 * (tu + lu)) >> 3, d12v = (av + 2 * (tv + lv)) >> 3;
    const d03u = (au + 2 * (tlu + cu)) >> 3, d03v = (av + 2 * (tlv + cv)) >> 3;
    const x1 = 2 * x - 1, x2 = 2 * x;
    put(out, to + x1 * 4, Y[ty + x1], (d12u + tlu) >> 1, (d12v + tlv) >> 1);
    put(out, to + x2 * 4, Y[ty + x2], (d03u + tu) >> 1, (d03v + tv) >> 1);
    if (by >= 0) {
      put(out, bo + x1 * 4, Y[by + x1], (d03u + lu) >> 1, (d03v + lv) >> 1);
      put(out, bo + x2 * 4, Y[by + x2], (d12u + cu) >> 1, (d12v + cv) >> 1);
    }
    tlu = tu; tlv = tv;
    lu = cu; lv = cv;
  }
  if (!(len & 1)) {
    put(out, to + (len - 1) * 4, Y[ty + len - 1], (3 * tlu + lu + 2) >> 2, (3 * tlv + lv + 2) >> 2);
    if (by >= 0) put(out, bo + (len - 1) * 4, Y[by + len - 1], (3 * lu + tlu + 2) >> 2, (3 * lv + tlv + 2) >> 2);
  }
}

export interface Plane { data: Pixels; offset: number; stride: number }

/**
 * I420 planes to RGBA (w * h * 4, alpha 255), the way libwebp's EmitFancyRGB
 * does it: row 0 alone on chroma row 0, then pairs of rows (1, 2), (3, 4), ...
 * between chroma rows j - 1 and j, and the last row of an even height alone
 * on the last chroma row. The chroma planes are ceil(w / 2) by ceil(h / 2).
 */
export function i420ToRgba(y: Plane, u: Plane, v: Plane, w: number, h: number, out: Pixels): void {
  if (!(w > 0 && h > 0) || out.length !== w * h * 4) throw new Error('slidePixels: buffer size');
  const row = (p: Plane, r: number) => p.offset + r * p.stride;
  const rgba = (r: number) => r * w * 4;
  linePair(y.data, row(y, 0), -1, u.data, v.data, row(u, 0), row(v, 0), row(u, 0), row(v, 0), out, rgba(0), -1, w);
  let j = 0;
  for (let r = 1; r + 1 < h; r += 2) {
    j++;
    linePair(
      y.data, row(y, r), row(y, r + 1),
      u.data, v.data, row(u, j - 1), row(v, j - 1), row(u, j), row(v, j),
      out, rgba(r), rgba(r + 1), w,
    );
  }
  if (!(h & 1) && h > 1) {
    const last = (h >> 1) - 1;
    linePair(y.data, row(y, h - 1), -1, u.data, v.data, row(u, last), row(v, last), row(u, last), row(v, last), out, rgba(h - 1), -1, w);
  }
}

/* --------------------------------------------------------- packed frames */

export type PackedFormat = 'RGBA' | 'RGBX' | 'BGRA' | 'BGRX';

/** A packed frame (rows of stride bytes from offset) to tight RGBA, alpha 255. */
export function packedToRgba(src: Pixels, offset: number, stride: number, w: number, h: number, fmt: PackedFormat, out: Pixels): void {
  if (!(w > 0 && h > 0) || out.length !== w * h * 4) throw new Error('slidePixels: buffer size');
  const bgr = fmt === 'BGRA' || fmt === 'BGRX';
  const ri = bgr ? 2 : 0, bi = bgr ? 0 : 2;
  for (let yy = 0, o = 0; yy < h; yy++) {
    for (let x = 0, i = offset + yy * stride; x < w; x++, i += 4, o += 4) {
      out[o] = src[i + ri];
      out[o + 1] = src[i + 1];
      out[o + 2] = src[i + bi];
      out[o + 3] = 255;
    }
  }
}

/* ------------------------------------------------------------- thumbnails */

// Per output index: the first source index and the weight of each source
// index it covers (the overlap of [i * s, (i + 1) * s) with each source cell),
// normalised to 1.
function taps(src: number, dst: number): { start: Int32Array; count: Int32Array; wt: Float32Array; per: number } {
  const s = src / dst;
  const per = Math.ceil(s) + 1;
  const start = new Int32Array(dst), count = new Int32Array(dst), wt = new Float32Array(dst * per);
  for (let i = 0; i < dst; i++) {
    const a = i * s, b = Math.min(src, (i + 1) * s);
    const i0 = Math.floor(a);
    let n = 0;
    for (let k = i0; k < b && n < per; k++, n++) wt[i * per + n] = (Math.min(b, k + 1) - Math.max(a, k)) / s;
    start[i] = i0;
    count[i] = n;
  }
  return { start, count, wt, per };
}

// The taps and the float rows of the last size pair, kept for the next call:
// every thumbnail is 1280 by 720 to 384 by 216, and the rows alone are 3.3 MB.
let lastScratch: { key: string; hx: ReturnType<typeof taps>; hy: ReturnType<typeof taps>; mid: Float32Array } | null = null;
function downscaleScratch(sw: number, sh: number, dw: number, dh: number) {
  const key = `${sw}x${sh}>${dw}x${dh}`;
  if (lastScratch?.key !== key) lastScratch = { key, hx: taps(sw, dw), hy: taps(sh, dh), mid: new Float32Array(sh * dw * 3) };
  return lastScratch;
}

/** Area average of RGBA (sw by sh) to RGBA (dw by dh), alpha 255. dw and dh at most sw and sh. */
export function areaDownscale(src: Pixels, sw: number, sh: number, dw: number, dh: number, out?: Uint8ClampedArray): Uint8ClampedArray {
  if (src.length !== sw * sh * 4 || !(dw > 0 && dh > 0) || dw > sw || dh > sh) throw new Error('slidePixels: downscale size');
  const res = out && out.length === dw * dh * 4 ? out : new Uint8ClampedArray(dw * dh * 4);
  const { hx, hy, mid } = downscaleScratch(sw, sh, dw, dh);
  // across: sh rows of dw pixels, 3 floats each (every float is written before it is read)
  for (let y = 0; y < sh; y++) {
    const srow = y * sw * 4, mrow = y * dw * 3;
    for (let x = 0; x < dw; x++) {
      let r = 0, g = 0, b = 0;
      const n = hx.count[x], t = x * hx.per;
      for (let k = 0, i = srow + hx.start[x] * 4; k < n; k++, i += 4) {
        const wv = hx.wt[t + k];
        r += src[i] * wv;
        g += src[i + 1] * wv;
        b += src[i + 2] * wv;
      }
      const m = mrow + x * 3;
      mid[m] = r;
      mid[m + 1] = g;
      mid[m + 2] = b;
    }
  }
  // down: then round (Uint8ClampedArray rounds half to even, so round here)
  for (let y = 0; y < dh; y++) {
    const n = hy.count[y], t = y * hy.per, y0 = hy.start[y];
    for (let x = 0; x < dw; x++) {
      let r = 0, g = 0, b = 0;
      for (let k = 0; k < n; k++) {
        const wv = hy.wt[t + k], m = ((y0 + k) * dw + x) * 3;
        r += mid[m] * wv;
        g += mid[m + 1] * wv;
        b += mid[m + 2] * wv;
      }
      const o = (y * dw + x) * 4;
      res[o] = Math.floor(r + 0.5);
      res[o + 1] = Math.floor(g + 0.5);
      res[o + 2] = Math.floor(b + 0.5);
      res[o + 3] = 255;
    }
  }
  return res;
}

/* ---------------------------------------------------------------- canaries */

/** Largest difference of any channel (alpha included) between two RGBA arrays; Infinity when the lengths differ. */
export function maxDeviation(got: Pixels, want: Pixels): number {
  if (got.length !== want.length) return Infinity;
  let d = 0;
  for (let i = 0; i < got.length; i++) {
    const e = got[i] > want[i] ? got[i] - want[i] : want[i] - got[i];
    if (e > d) d = e;
  }
  return d;
}

/** The colours of the canvas canary and the lossless canary image, in order. */
export const CANARY_COLOURS: [number, number, number][] = [
  [255, 0, 0],
  [0, 255, 0],
  [0, 0, 255],
  [18, 52, 86],
];

/** The canvas canary: blocks of block by block pixels of CANARY_COLOURS, side by side (4 * block wide), as RGBA. */
export function canaryBlocks(block: number): Uint8ClampedArray {
  const w = 4 * block;
  const out = new Uint8ClampedArray(w * block * 4);
  for (let y = 0; y < block; y++) {
    for (let x = 0; x < w; x++) {
      const c = CANARY_COLOURS[Math.floor(x / block)];
      out.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
    }
  }
  return out;
}

/** Noise in canvas readback that the pass tolerates: the fold's white and black points absorb it at paper and ink. */
export const NOISE_MAX = 4;

export type CanvasVerdict = 'canvas' | 'canvas-noisy' | 'off';

/** How to use the canvas, from the canary's readback: exact, a little noise, or not at all (blocked, zeros, more noise). */
export function canvasVerdict(got: Pixels | null, want: Pixels): { verdict: CanvasVerdict; dev: number } {
  if (!got || got.length !== want.length) return { verdict: 'off', dev: Infinity };
  let zero = true;
  for (let i = 0; i < got.length && zero; i++) if (got[i] !== 0) zero = false;
  const dev = maxDeviation(got, want);
  if (zero) return { verdict: 'off', dev };
  return { verdict: dev === 0 ? 'canvas' : dev <= NOISE_MAX ? 'canvas-noisy' : 'off', dev };
}

/** A lossless WebP, 8 by 2: blocks of 2 by 2 in CANARY_COLOURS (cwebp -lossless -exact). */
export const CANARY_LOSSLESS = {
  w: 8,
  h: 2,
  webp: 'UklGRjIAAABXRUJQVlA4TCYAAAAvB0AAAB8gECB48r9mQyCQ5LA/6wIBgkn/J+Y/8MlRwbXgI/ofCg==',
};

/**
 * A lossy WebP, 16 by 12 (chroma edges, a grey ramp; cwebp -q 80 -sharp_yuv) and
 * its RGB from dwebp -ppm. Even sizes, like the slides, so a browser's copyTo
 * never meets an odd chroma rect here.
 */
export const CANARY_LOSSY = {
  w: 16,
  h: 12,
  webp:
    'UklGRuoAAABXRUJQVlA4IN4AAADQAwCdASoQAAwAAUAmJbACdEyZ2MAR0j/OfZX5sGmAGsJUU69EMQAA/v5lX7wb/Pz/5GT31dc8/f8cPlnc61y53jbCyTwIrxbf03IL' +
    'It505U5yrvjf9yKnryPJ873+Nf5Q4cfXZ/7ycrmkDUdF//fZf+zQEl/Tsh/ix4/Uk+qoRqd/32f+I/y7UfBm25KO6b4fXrB/9T/15pyPevpR8E1ZkKsXAr7C+Pd/5XfW' +
    '5AxcOeNpznR34Zr/s+OzaSaR+TvfgKeGvVl3/u/5yPXXObOP7ir/gdHIw5itIgZiAAA=',
  rgb:
    '/P//9/z//Pr///////7//+3z/+zyxC463h832Q0k2BMm4B0o5Rcb3g8Q2RAW3hkh9///9/7//Pr///r///////P6//L/uTtR1C9Q1iI/1io01Scu2yc02iY12CY52Cc8' +
    '9/7/+f7/+fv//fr///7///P4/+n/n098rzxwwT1juTc4tTY0vT1YvjxovztowDlmNjqG9/z/9fr/NjmK/Pf///X/TDZ0//D///D/dChm//D1/+jqcSld/+j//+b/eCJx' +
    'MDG1+v//8/z/LjWy+/z//P3/NDal9vT//vD/PSuV//n///v/QTWL//T///L/Ry2lQTl3//v/+fr/PDxz///////5Pj9j9/z/+P7/KjKN9f//7///MD6C9v//9/7/MziY' +
    '9NZV9t1d791f7dtb8NZL8tlC8Ng28N9nAAAAAAAQAAEFAAUCAAAAAAADAAAHAAAG/+AT+9wQ9NsS++Ef+tsk99YZ/dsF+d8vCwAAAAAAAAIAAAIABQIABQMAAgQAAAQA' +
    '9OE789898d9G8d1O9dxc9txj+t5k8dx9CwMAAwIAAQIAAgAAAwAAAgAAAAAAAAAAEAkAHhYAMScAPzQATkEAX00RdWItfW5KjYl6mJaUqqinuLa10c/N3tza8e/u/vz7' +
    'CQoAFRUAJiYNMzIeSkg5WlVLbmhjeHRwkJGOnZ6bra6ruru409HQ393b8O7t/fv5AAAECQ8WHyUuMDRAP0FQUVJkaWp+eHqKh4iMlpmVr6+tvr68zMrJ3NrZ8/Hv///+',
};

/** Tolerance of the lossy canary against dwebp: the browser's conversion may round differently. */
export const LOSSY_TOL = 3;

const fromBase64 = (Uint8Array as unknown as { fromBase64?: (s: string) => Uint8Array }).fromBase64;

/** Base64 to bytes: Uint8Array.fromBase64 where there is one (no binary string in between), else atob. */
export function unbase64(s: string): Uint8Array {
  if (typeof fromBase64 === 'function') return fromBase64(s);
  return unbase64Atob(s);
}

/** Base64 to bytes through atob (in browsers and in node); unbase64's fallback, exported for the check. */
export function unbase64Atob(s: string): Uint8Array {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** RGB bytes to RGBA, alpha 255. */
export function rgbToRgba(rgb: Uint8Array): Uint8ClampedArray {
  const n = rgb.length / 3;
  const out = new Uint8ClampedArray(n * 4);
  for (let p = 0; p < n; p++) {
    out[p * 4] = rgb[p * 3];
    out[p * 4 + 1] = rgb[p * 3 + 1];
    out[p * 4 + 2] = rgb[p * 3 + 2];
    out[p * 4 + 3] = 255;
  }
  return out;
}

/** The lossless canary's pixels, as RGBA (CANARY_COLOURS in 2 by 2 blocks). */
export function losslessWant(): Uint8ClampedArray {
  const { w, h } = CANARY_LOSSLESS;
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = CANARY_COLOURS[x >> 1];
    out.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
  }
  return out;
}

/** The decoder's verdict: exact on the lossless canary, within LOSSY_TOL of dwebp on the lossy one. */
export function decoderVerdict(lossless: Pixels | null, lossy: Pixels | null): { ok: boolean; dev: number; devLossy: number } {
  const dev = lossless ? maxDeviation(lossless, losslessWant()) : Infinity;
  const devLossy = lossy ? maxDeviation(lossy, rgbToRgba(unbase64(CANARY_LOSSY.rgb))) : Infinity;
  return { ok: dev === 0 && devLossy <= LOSSY_TOL, dev, devLossy };
}

/* ----------------------------------------------------------- ImageDecoder */

// WebCodecs, typed here for the parts used (not every TS DOM lib has ImageDecoder)
export interface FrameRect { x: number; y: number; width: number; height: number }
export interface PlaneLayout { offset: number; stride: number }
export interface Frame {
  format: string | null;
  visibleRect: FrameRect | null;
  allocationSize(o?: { format?: string }): number;
  copyTo(dst: Uint8Array, o?: { format?: string }): Promise<PlaneLayout[]>;
  close(): void;
}
export interface Decoder {
  decode(o?: { frameIndex?: number }): Promise<{ image: Frame }>;
  close(): void;
}
export interface DecoderCtor {
  new (init: { data: Uint8Array; type: string }): Decoder;
  isTypeSupported(type: string): Promise<boolean>;
}

const PACKED = new Set(['RGBA', 'RGBX', 'BGRA', 'BGRX']);

/**
 * Buffers kept from one decode to the next (lib/slideDarkUrl.ts keeps one):
 * the frame's copy and the RGBA. With a Scratch, the RGBA handed back is
 * scratch.rgba, so it is only good until the next decode with the same Scratch.
 */
export interface Scratch { copy?: Uint8Array; rgba?: Uint8ClampedArray }

// a buffer of n bytes: the scratch one when it is big enough (a view of its first n), else a new one kept in it
function copyBuf(scratch: Scratch | undefined, n: number): Uint8Array {
  if (!scratch) return new Uint8Array(n);
  if (!scratch.copy || scratch.copy.length < n) scratch.copy = new Uint8Array(n);
  return scratch.copy.length === n ? scratch.copy : scratch.copy.subarray(0, n);
}
function rgbaBuf(scratch: Scratch | undefined, n: number): Uint8ClampedArray {
  if (!scratch) return new Uint8ClampedArray(n);
  if (!scratch.rgba || scratch.rgba.length !== n) scratch.rgba = new Uint8ClampedArray(n);
  return scratch.rgba;
}

/** A decoded frame as tight RGBA (alpha 255). format: what the frame was, for the stats. */
export async function frameRgba(frame: Frame, scratch?: Scratch): Promise<{ data: Uint8ClampedArray; w: number; h: number; format: string }> {
  const r = frame.visibleRect;
  if (!r || !(r.width > 0 && r.height > 0)) throw new Error('slidePixels: frame without a rect');
  const w = r.width, h = r.height;
  const out = rgbaBuf(scratch, w * h * 4);
  const fmt = frame.format ?? '';
  if (PACKED.has(fmt)) {
    const buf = copyBuf(scratch, frame.allocationSize());
    const lay = await frame.copyTo(buf);
    packedToRgba(buf, lay[0].offset, lay[0].stride, w, h, fmt as PackedFormat, out);
    return { data: out, w, h, format: fmt };
  }
  if (fmt === 'I420' || fmt === 'I420A') {
    const buf = copyBuf(scratch, frame.allocationSize());
    const lay = await frame.copyTo(buf);
    const plane = (i: number): Plane => ({ data: buf, offset: lay[i].offset, stride: lay[i].stride });
    i420ToRgba(plane(0), plane(1), plane(2), w, h, out);
    return { data: out, w, h, format: fmt };
  }
  // any other layout: the browser converts (copyTo with a format, where supported; the canary catches the rest)
  const buf = copyBuf(scratch, frame.allocationSize({ format: 'RGBA' }));
  const lay = await frame.copyTo(buf, { format: 'RGBA' });
  packedToRgba(buf, lay[0].offset, lay[0].stride, w, h, 'RGBA', out);
  return { data: out, w, h, format: `${fmt || 'opaque'} as RGBA` };
}

/** WebP bytes to RGBA through ImageDecoder D (into scratch, when given). Closes the frame and the decoder whatever happens. */
export async function decodeWebp(D: DecoderCtor, bytes: Uint8Array, scratch?: Scratch): Promise<{ data: Uint8ClampedArray; w: number; h: number; format: string }> {
  const dec = new D({ data: bytes, type: 'image/webp' });
  try {
    const { image } = await dec.decode({ frameIndex: 0 });
    try {
      return await frameRgba(image, scratch);
    } finally {
      image.close();
    }
  } finally {
    dec.close();
  }
}

/** The bytes of a data: URI (base64 or percent encoded), or null for any other URL. */
export function dataUriBytes(src: string): Uint8Array | null {
  if (!src.startsWith('data:')) return null;
  const comma = src.indexOf(',');
  if (comma < 0) return null;
  const body = src.slice(comma + 1);
  return src.slice(0, comma).endsWith(';base64') ? unbase64(body) : new TextEncoder().encode(decodeURIComponent(body));
}

const errText = (err: unknown) => String(err instanceof Error ? err.message : err);

/** The decoder's canary: both canary images through D, then decoderVerdict. Never throws. */
export async function checkDecoder(D: DecoderCtor | null): Promise<{ ok: boolean; dev: number; devLossy: number; format: string | null; error: string | null }> {
  if (!D) return { ok: false, dev: Infinity, devLossy: Infinity, format: null, error: 'no ImageDecoder' };
  try {
    if (!(await D.isTypeSupported('image/webp'))) return { ok: false, dev: Infinity, devLossy: Infinity, format: null, error: 'image/webp not supported' };
    // the two decodes overlap (each closes its own frame and decoder, even when the other throws)
    const [ll, ly] = await Promise.all([decodeWebp(D, unbase64(CANARY_LOSSLESS.webp)), decodeWebp(D, unbase64(CANARY_LOSSY.webp))]);
    const fit = (x: { data: Uint8ClampedArray; w: number; h: number }, w: number, h: number) => (x.w === w && x.h === h ? x.data : null);
    const v = decoderVerdict(fit(ll, CANARY_LOSSLESS.w, CANARY_LOSSLESS.h), fit(ly, CANARY_LOSSY.w, CANARY_LOSSY.h));
    const format = ly.format === ll.format ? ll.format : `${ll.format}, lossy ${ly.format}`;
    return { ...v, format, error: v.ok ? null : 'canary pixels differ' };
  } catch (err) {
    return { ok: false, dev: Infinity, devLossy: Infinity, format: null, error: errText(err) };
  }
}

/* -------------------------------------------------------------------- BMP */

/**
 * The BMP of lib/slideDark.ts encodeBmp (24 bit, bottom up, rows padded to 4
 * bytes), written into out when out is exactly the right size, else into a new
 * array. The same bytes as encodeBmp (slidePixels.check.ts compares them); the
 * page keeps one out per size, since the Blob made from it copies the bytes.
 */
export function encodeBmpInto(rgba: Pixels, w: number, h: number, out?: Uint8Array): Uint8Array {
  if (!(w > 0 && h > 0) || rgba.length < w * h * 4) throw new Error('slidePixels: bmp size');
  const row = (w * 3 + 3) & ~3;
  const size = 54 + row * h;
  const res = out && out.length === size ? out : new Uint8Array(size);
  res.fill(0, 0, 54);
  const dv = new DataView(res.buffer, res.byteOffset, res.byteLength);
  res[0] = 0x42; // 'B'
  res[1] = 0x4d; // 'M'
  dv.setUint32(2, size, true);
  dv.setUint32(10, 54, true); // pixel data offset
  dv.setUint32(14, 40, true); // BITMAPINFOHEADER
  dv.setInt32(18, w, true);
  dv.setInt32(22, h, true); // positive: bottom up
  dv.setUint16(26, 1, true); // planes
  dv.setUint16(28, 24, true); // bits a pixel
  dv.setUint32(34, row * h, true);
  dv.setInt32(38, 2835, true); // 72 dpi
  dv.setInt32(42, 2835, true);
  const pad = row - w * 3;
  for (let y = 0; y < h; y++) {
    let o = 54 + (h - 1 - y) * row;
    let i = y * w * 4;
    for (let x = 0; x < w; x++, i += 4, o += 3) {
      res[o] = rgba[i + 2];
      res[o + 1] = rgba[i + 1];
      res[o + 2] = rgba[i];
    }
    // a reused buffer may hold another slide's bytes in the padding
    for (let k = 0; k < pad; k++) res[o + k] = 0;
  }
  return res;
}
