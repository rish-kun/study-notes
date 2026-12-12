// The page icon of a subject (plain node: node:zlib only, nothing installed).
//
// Every page of one course carries the same icon, so a reader can tell the
// subjects' tabs apart: the default pixel-art icon of index.html (a 64 px
// RGBA PNG in a data URI) with a small badge in its bottom-right corner
// holding one or two letters, for example "CA" for Computer Architecture.
// The badge is drawn in the icon's own style: a hand-written 5x7 pixel font
// at 2x, cream letters on a dark green rounded rectangle with a 2 px cream
// outline, every pixel on the integer grid and no anti-aliasing. The page
// gets three sizes (iconSet): 64 px, that halved to 32 px (still crisp, the
// badge sits on even pixels), and a 16 px icon with its own badge in a 3x5
// font at 1x, because the 64 px letters shrunk to 16 px are a blur.
//
// The letters come from the config's `iconBadge` (1 or 2 of A-Z and 0-9) or,
// when it is absent, from the subject title: the initials of its first two
// significant words, or the first two letters of a one word title
// (badgeFromTitle). vite.config.js applies it to the index.html link at build
// time (transformIndexHtml); publish.ts checks `iconBadge` and that the built
// page carries the badged icon. Self-check: scripts/subject-icon.check.ts.

import zlib from 'node:zlib';

/* ------------------------------------------------------------ PNG codec */

export interface Rgba {
  width: number;
  height: number;
  data: Buffer; // width * height * 4 bytes, rows top to bottom, RGBA
}

const SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

/** Decode an 8-bit RGBA, non-interlaced PNG (all five row filters). Anything else throws. */
export function decodePng(png: Buffer): Rgba {
  if (png.length < 8 || !png.subarray(0, 8).equals(SIG)) throw new Error('not a PNG file');
  let width = 0;
  let height = 0;
  const idat: Buffer[] = [];
  let i = 8;
  let sawEnd = false;
  while (i + 8 <= png.length) {
    const len = png.readUInt32BE(i);
    const type = png.toString('latin1', i + 4, i + 8);
    const body = png.subarray(i + 8, i + 8 + len);
    if (body.length !== len) throw new Error(`PNG chunk ${type} is cut short`);
    if (crc32(png.subarray(i + 4, i + 8 + len)) !== png.readUInt32BE(i + 8 + len)) throw new Error(`PNG chunk ${type} has a bad CRC`);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      const [depth, colour, comp, filter, interlace] = body.subarray(8, 13);
      if (depth !== 8 || colour !== 6) throw new Error(`only 8-bit RGBA PNGs are supported (bit depth ${depth}, colour type ${colour})`);
      if (comp !== 0 || filter !== 0 || interlace !== 0) throw new Error('only non-interlaced PNGs with the standard compression and filter are supported');
    } else if (type === 'IDAT') idat.push(body);
    else if (type === 'IEND') {
      sawEnd = true;
      break;
    }
    i += 12 + len;
  }
  if (!width || !height || !idat.length || !sawEnd) throw new Error('PNG without IHDR, IDAT or IEND');
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * 4;
  if (raw.length !== height * (stride + 1)) throw new Error(`PNG data is ${raw.length} bytes, expected ${height * (stride + 1)}`);
  const data = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const out = y * stride;
    const prev = out - stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? data[out + x - 4] : 0;
      const b = y > 0 ? data[prev + x] : 0;
      const c = x >= 4 && y > 0 ? data[prev + x - 4] : 0;
      const v = raw[src + x];
      let r: number;
      if (f === 0) r = v;
      else if (f === 1) r = v + a;
      else if (f === 2) r = v + b;
      else if (f === 3) r = v + ((a + b) >> 1);
      else if (f === 4) r = v + paeth(a, b, c);
      else throw new Error(`PNG row ${y} has unknown filter ${f}`);
      data[out + x] = r & 255;
    }
  }
  return { width, height, data };
}

function chunk(type: string, body: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(type, 4, 'latin1');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0);
  return Buffer.concat([head, body, crc]);
}

/**
 * Encode 8-bit RGBA, non-interlaced. Each row takes the filter whose output has
 * the smallest sum of absolute values (the usual heuristic); the output is
 * deterministic for given pixels (fixed zlib level).
 */
export function encodePng(img: Rgba): Buffer {
  const { width, height, data } = img;
  const stride = width * 4;
  if (data.length !== height * stride) throw new Error('pixel buffer size does not match width and height');
  const raw = Buffer.alloc(height * (stride + 1));
  const cand = [0, 1, 2, 3, 4].map(() => Buffer.alloc(stride));
  for (let y = 0; y < height; y++) {
    const row = y * stride;
    const prev = row - stride;
    for (let x = 0; x < stride; x++) {
      const v = data[row + x];
      const a = x >= 4 ? data[row + x - 4] : 0;
      const b = y > 0 ? data[prev + x] : 0;
      const c = x >= 4 && y > 0 ? data[prev + x - 4] : 0;
      cand[0][x] = v;
      cand[1][x] = (v - a) & 255;
      cand[2][x] = (v - b) & 255;
      cand[3][x] = (v - ((a + b) >> 1)) & 255;
      cand[4][x] = (v - paeth(a, b, c)) & 255;
    }
    let best = 0;
    let bestSum = Infinity;
    for (let f = 0; f < 5; f++) {
      let s = 0;
      for (let x = 0; x < stride; x++) s += cand[f][x] < 128 ? cand[f][x] : 256 - cand[f][x];
      if (s < bestSum) {
        bestSum = s;
        best = f;
      }
    }
    raw[y * (stride + 1)] = best;
    cand[best].copy(raw, y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([SIG, chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/* ------------------------------------------------------------ badge letters */

const SMALL_WORDS = new Set(['of', 'and', 'the', 'to', 'in', 'for', 'a', 'an']);
export const BADGE = /^[A-Z0-9]{1,2}$/;

/** Why `iconBadge` is not usable, or null when it is (1 or 2 characters, A-Z and 0-9). */
export function badgeProblem(v: unknown): string | null {
  if (typeof v !== 'string') return `iconBadge must be a string of 1 or 2 characters (A-Z, 0-9), got ${JSON.stringify(v)}`;
  return BADGE.test(v) ? null : `iconBadge must be 1 or 2 characters, each A-Z or 0-9 (upper case), got ${JSON.stringify(v)}`;
}

/**
 * The default badge of a subject title: the initials of its first two
 * significant words ("of", "and", "the", "to", "in", "for", "a", "an" are
 * skipped), or the first two letters of a one word title, upper case.
 * "Computer Architecture" gives CA, "Theory of Computation" TC, "Chemistry" CH.
 */
export function badgeFromTitle(title: string): string {
  const words = title
    .normalize('NFKD')
    .toUpperCase()
    .replace(/[^A-Z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const sig = words.filter((w) => !SMALL_WORDS.has(w.toLowerCase()));
  const use = sig.length ? sig : words;
  if (!use.length) return 'SN'; // no letters at all: "study notes"
  if (use.length === 1) return use[0].slice(0, 2);
  return use[0][0] + use[1][0];
}

/** The subject title a project's badge defaults to: course.name, then ui.subject, then docTitle. */
export function subjectTitle(cfg: { course?: { name?: string }; ui?: { subject?: string }; docTitle?: string; pageTitle?: string }): string {
  return cfg.course?.name || cfg.ui?.subject || cfg.docTitle || cfg.pageTitle || '';
}

/** The badge letters of a project: iconBadge when set (it must pass badgeProblem), else the default from the subject title. */
export function projectBadge(cfg: Parameters<typeof subjectTitle>[0] & { iconBadge?: string }): string {
  if (cfg.iconBadge !== undefined) {
    const p = badgeProblem(cfg.iconBadge);
    if (p) throw new Error(p);
    return cfg.iconBadge;
  }
  return badgeFromTitle(subjectTitle(cfg));
}

/* ------------------------------------------------------------ pixel fonts */

// Each glyph: rows separated by spaces, '#' a lit pixel.
// FONT_5X7 is the badge of the 64 px icon (drawn at 2x); FONT_3X5 is the
// badge of the 16 px icon (drawn at 1x), where a 2x 5x7 letter would shrink
// to strokes half a pixel wide and blur away.
const FONT_5X7: Record<string, string> = {
  A: '.###. #...# #...# ##### #...# #...# #...#',
  B: '####. #...# #...# ####. #...# #...# ####.',
  C: '.###. #...# #.... #.... #.... #...# .###.',
  D: '####. #...# #...# #...# #...# #...# ####.',
  E: '##### #.... #.... ####. #.... #.... #####',
  F: '##### #.... #.... ####. #.... #.... #....',
  G: '.###. #...# #.... #.### #...# #...# .####',
  H: '#...# #...# #...# ##### #...# #...# #...#',
  I: '.###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.',
  J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
  K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#',
  L: '#.... #.... #.... #.... #.... #.... #####',
  M: '#...# ##.## #.#.# #.#.# #...# #...# #...#',
  N: '#...# #...# ##..# #.#.# #..## #...# #...#',
  O: '.###. #...# #...# #...# #...# #...# .###.',
  P: '####. #...# #...# ####. #.... #.... #....',
  Q: '.###. #...# #...# #...# #.#.# #..#. .##.#',
  R: '####. #...# #...# ####. #.#.. #..#. #...#',
  S: '.#### #.... #.... .###. ....# ....# ####.',
  T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
  U: '#...# #...# #...# #...# #...# #...# .###.',
  V: '#...# #...# #...# #...# #...# .#.#. ..#..',
  W: '#...# #...# #...# #.#.# #.#.# #.#.# .#.#.',
  X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
  Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',
  Z: '##### ....# ...#. ..#.. .#... #.... #####',
  '0': '.###. #...# #..## #.#.# ##..# #...# .###.',
  '1': '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
  '2': '.###. #...# ....# ...#. ..#.. .#... #####',
  '3': '####. ....# ....# .###. ....# ....# ####.',
  '4': '...#. ..##. .#.#. #..#. ##### ...#. ...#.',
  '5': '##### #.... ####. ....# ....# #...# .###.',
  '6': '..##. .#... #.... ####. #...# #...# .###.',
  '7': '##### ....# ...#. ..#.. .#... .#... .#...',
  '8': '.###. #...# #...# .###. #...# #...# .###.',
  '9': '.###. #...# #...# .#### ....# ...#. .##..',
};
const FONT_3X5: Record<string, string> = {
  A: '.#. #.# ### #.# #.#',
  B: '##. #.# ##. #.# ##.',
  C: '.## #.. #.. #.. .##',
  D: '##. #.# #.# #.# ##.',
  E: '### #.. ##. #.. ###',
  F: '### #.. ##. #.. #..',
  G: '.## #.. #.# #.# .##',
  H: '#.# #.# ### #.# #.#',
  I: '### .#. .#. .#. ###',
  J: '..# ..# ..# #.# .#.',
  K: '#.# #.# ##. #.# #.#',
  L: '#.. #.. #.. #.. ###',
  M: '#.# ### #.# #.# #.#',
  N: '##. #.# #.# #.# #.#',
  O: '.#. #.# #.# #.# .#.',
  P: '##. #.# ##. #.. #..',
  Q: '.#. #.# #.# ##. .##',
  R: '##. #.# ##. #.# #.#',
  S: '.## #.. .#. ..# ##.',
  T: '### .#. .#. .#. .#.',
  U: '#.# #.# #.# #.# ###',
  V: '#.# #.# #.# #.# .#.',
  W: '#.# #.# ### ### #.#',
  X: '#.# #.# .#. #.# #.#',
  Y: '#.# #.# .#. .#. .#.',
  Z: '### ..# .#. #.. ###',
  '0': '### #.# #.# #.# ###',
  '1': '.#. ##. .#. .#. ###',
  '2': '##. ..# .#. #.. ###',
  '3': '##. ..# .#. ..# ##.',
  '4': '#.# #.# ### ..# ..#',
  '5': '### #.. ##. ..# ##.',
  '6': '.## #.. ### #.# ###',
  '7': '### ..# .#. .#. .#.',
  '8': '### #.# ### #.# ###',
  '9': '### #.# ### ..# ##.',
};
for (const [font, w, h] of [[FONT_5X7, 5, 7], [FONT_3X5, 3, 5]] as const) {
  for (const [k, g] of Object.entries(font)) {
    const rows = g.split(' ');
    if (rows.length !== h || rows.some((r) => r.length !== w || /[^#.]/.test(r))) throw new Error(`subject-icon font: glyph ${k} is not ${w}x${h}`);
  }
}
export const FONT_CHARS = Object.keys(FONT_5X7).sort().join('');
if (Object.keys(FONT_3X5).sort().join('') !== FONT_CHARS) throw new Error('subject-icon fonts: the two fonts must hold the same characters');

/* ------------------------------------------------------------ the badge */

/** The icon's palette (sampled from skill/assets/favicon-64.png). */
export const CREAM: [number, number, number] = [0xf8, 0xea, 0xdc];
export const GREEN: [number, number, number] = [0x2d, 0x4f, 0x3c];

/** How a badge is drawn at one icon size. All lengths are icon pixels. */
export interface BadgeStyle {
  font: Record<string, string>;
  glyphW: number;
  glyphH: number;
  scale: number; // each font pixel is scale x scale
  gap: number; // between the two letters
  pad: number; // green around the letters
  outline: number; // cream ring around the green
  outerCut: number[]; // corner cut of the cream shape, per row from the edge
  innerCut: number[]; // corner cut of the green shape
}
/**
 * The 64 px icon: 5x7 letters at 2x, 2 px gaps, padding and outline; letters
 * 22 x 14, badge 30 x 22. Like the letters, the corners are on the 2x grid
 * (a 2 x 2 notch at each corner of the cream and of the green shape), so the
 * badge halves to a crisp 1x badge in the 32 px icon.
 */
export const STYLE_64: BadgeStyle = { font: FONT_5X7, glyphW: 5, glyphH: 7, scale: 2, gap: 2, pad: 2, outline: 2, outerCut: [2, 2], innerCut: [2, 2] };
/** The 16 px icon: 3x5 letters at 1x, 1 px gaps, padding and outline; letters 7 x 5, badge 11 x 9. */
export const STYLE_16: BadgeStyle = { font: FONT_3X5, glyphW: 3, glyphH: 5, scale: 1, gap: 1, pad: 1, outline: 1, outerCut: [1], innerCut: [] };

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Where the badge of `text` sits on a width x height icon: flush with the bottom-right corner. */
export function badgeBox(text: string, width = 64, height = width, st: BadgeStyle = STYLE_64): Box {
  const n = text.length;
  const letters = n * st.glyphW * st.scale + (n - 1) * st.gap;
  const w = letters + 2 * (st.pad + st.outline);
  const h = st.glyphH * st.scale + 2 * (st.pad + st.outline);
  return { x: width - w, y: height - h, w, h };
}

// a rounded rectangle on the pixel grid: row k from the top or bottom edge loses cut[k] pixels at each end
function inRound(x: number, y: number, r: Box, cut: number[]): boolean {
  if (x < r.x || y < r.y || x >= r.x + r.w || y >= r.y + r.h) return false;
  const dy = Math.min(y - r.y, r.y + r.h - 1 - y);
  const dx = Math.min(x - r.x, r.x + r.w - 1 - x);
  return dy >= cut.length || dx >= cut[dy];
}

/**
 * Draw the badge onto a copy of `img`; `img` is left as it was. A cream
 * rounded rectangle (the outline) holding a green one, the letters in cream,
 * every pixel opaque and on the integer grid. Pixels outside badgeBox are
 * never changed; inside it, the cut corners of the cream shape keep the icon.
 */
export function drawBadge(img: Rgba, text: string, st: BadgeStyle = STYLE_64): Rgba {
  if (!BADGE.test(text)) throw new Error(badgeProblem(text) ?? 'bad badge');
  const out: Rgba = { width: img.width, height: img.height, data: Buffer.from(img.data) };
  const b = badgeBox(text, img.width, img.height, st);
  if (b.x < 0 || b.y < 0) throw new Error(`the icon (${img.width} x ${img.height}) is smaller than the badge`);
  const put = (x: number, y: number, [r, g, bl]: [number, number, number]) => {
    const i = (y * img.width + x) * 4;
    out.data[i] = r;
    out.data[i + 1] = g;
    out.data[i + 2] = bl;
    out.data[i + 3] = 255;
  };
  const o = st.outline;
  const inner: Box = { x: b.x + o, y: b.y + o, w: b.w - 2 * o, h: b.h - 2 * o };
  for (let y = b.y; y < b.y + b.h; y++) {
    for (let x = b.x; x < b.x + b.w; x++) {
      if (inRound(x, y, inner, st.innerCut)) put(x, y, GREEN);
      else if (inRound(x, y, b, st.outerCut)) put(x, y, CREAM);
    }
  }
  const x0 = inner.x + st.pad;
  const y0 = inner.y + st.pad;
  [...text].forEach((ch, k) => {
    const rows = st.font[ch].split(' ');
    const gx = x0 + k * (st.glyphW * st.scale + st.gap);
    for (let ry = 0; ry < st.glyphH; ry++) {
      for (let rx = 0; rx < st.glyphW; rx++) {
        if (rows[ry][rx] !== '#') continue;
        for (let sy = 0; sy < st.scale; sy++) for (let sx = 0; sx < st.scale; sx++) put(gx + rx * st.scale + sx, y0 + ry * st.scale + sy, CREAM);
      }
    }
  });
  return out;
}

/* ------------------------------------------------------------ data URIs */

export interface IconSet {
  s64: Rgba; // the base icon with the 2x 5x7 badge
  s32: Rgba; // s64 halved (the badge sits on even pixels, so it stays crisp)
  s16: Rgba; // the base icon at a quarter with its own 1x 3x5 badge
}

/** The three sizes of a subject's icon from the 64 px base icon. */
export function iconSet(base: Rgba, text: string): IconSet {
  if (base.width !== 64 || base.height !== 64) throw new Error(`the page icon must be 64 x 64, got ${base.width} x ${base.height}`);
  const s64 = drawBadge(base, text, STYLE_64);
  return { s64, s32: downscale(s64, 32), s16: drawBadge(downscale(base, 16), text, STYLE_16) };
}

const ICON_LINK = /<link\b[^>]*\brel=["']?icon["']?[^>]*>/i;
const DATA_PNG = /\bhref=(["'])data:image\/png;base64,([A-Za-z0-9+/=]+)\1/;

/** The base64 PNG of the first <link rel="icon"> of a page when that link holds a data:image/png URI, or null. */
export function pageIconBase64(html: string): string | null {
  const link = ICON_LINK.exec(html)?.[0];
  if (!link) return null;
  return DATA_PNG.exec(link)?.[2] ?? null;
}

/**
 * index.html with its first <link rel="icon"> (a 64 px data:image/png URI)
 * replaced by the subject's icon: three links, 64x64 first (the one the
 * study-notes home page shows), then 32x32 and 16x16 for the browser's tab.
 * A page without such a link is returned unchanged.
 */
export function badgeIndexHtml(html: string, text: string): string {
  const link = ICON_LINK.exec(html)?.[0];
  const b64 = link ? DATA_PNG.exec(link)?.[2] : null;
  if (!link || !b64) return html;
  const set = iconSet(decodePng(Buffer.from(b64, 'base64')), text);
  const indent = /([ \t]*)$/.exec(html.slice(0, html.indexOf(link)))?.[1] ?? '';
  const tag = (img: Rgba) => `<link rel="icon" type="image/png" sizes="${img.width}x${img.height}" href="data:image/png;base64,${encodePng(img).toString('base64')}">`;
  const next = [tag(set.s64), tag(set.s32), tag(set.s16)].join(`\n${indent}`);
  return html.replace(link, () => next);
}

/* ------------------------------------------------------------ previews */

/** A box-filter downscale (area average, alpha weighted): the 32 and 16 px icons, and review previews. */
export function downscale(img: Rgba, size: number): Rgba {
  const out = Buffer.alloc(size * size * 4);
  const fx = img.width / size;
  const fy = img.height / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let bl = 0;
      let a = 0;
      let wsum = 0;
      const sx0 = x * fx;
      const sx1 = (x + 1) * fx;
      const sy0 = y * fy;
      const sy1 = (y + 1) * fy;
      for (let sy = Math.floor(sy0); sy < Math.ceil(sy1); sy++) {
        const wy = Math.min(sy + 1, sy1) - Math.max(sy, sy0);
        for (let sx = Math.floor(sx0); sx < Math.ceil(sx1); sx++) {
          const w = (Math.min(sx + 1, sx1) - Math.max(sx, sx0)) * wy;
          const i = (sy * img.width + sx) * 4;
          const al = img.data[i + 3] / 255;
          r += img.data[i] * al * w;
          g += img.data[i + 1] * al * w;
          bl += img.data[i + 2] * al * w;
          a += al * w;
          wsum += w;
        }
      }
      const o = (y * size + x) * 4;
      out[o] = a ? Math.round(r / a) : 0;
      out[o + 1] = a ? Math.round(g / a) : 0;
      out[o + 2] = a ? Math.round(bl / a) : 0;
      out[o + 3] = Math.round((a / wsum) * 255);
    }
  }
  return { width: size, height: size, data: out };
}
