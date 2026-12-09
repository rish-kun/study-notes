// Self-check of scripts/subject-icon.ts (plain node, run by publish.ts): the
// PNG codec, the badge, the default letters and the index.html rewrite.
// Exit 1 on any failure.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  BADGE,
  CREAM,
  FONT_CHARS,
  GREEN,
  STYLE_16,
  STYLE_64,
  badgeBox,
  badgeFromTitle,
  badgeIndexHtml,
  badgeProblem,
  decodePng,
  downscale,
  drawBadge,
  encodePng,
  iconSet,
  pageIconBase64,
  projectBadge,
  subjectTitle,
  type Rgba,
} from './subject-icon.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB_APP = path.resolve(HERE, '..');
let pass = 0;
let fail = 0;
const ok = (name: string, cond: boolean, info = '') => {
  if (cond) pass++;
  else {
    fail++;
    console.log(`FAIL  ${name}${info ? `\n      ${info}` : ''}`);
  }
};
const throws = (f: () => unknown, re: RegExp) => {
  try {
    f();
    return false;
  } catch (e) {
    return re.test(String((e as Error).message));
  }
};

/* ---- the base icon: the one in index.html, the same as skill/assets/favicon-64.png when the skill is whole */
const indexHtml = fs.readFileSync(path.join(WEB_APP, 'index.html'), 'utf8');
const b64 = pageIconBase64(indexHtml);
ok('index.html has a data:image/png icon link', !!b64);
const png = Buffer.from(b64 ?? '', 'base64');
const asset = path.resolve(WEB_APP, '..', '..', 'assets', 'favicon-64.png');
if (fs.existsSync(asset)) ok('the index.html icon is skill/assets/favicon-64.png', fs.readFileSync(asset).equals(png));

/* ---- codec: the base icon round trips pixel for pixel */
const base = decodePng(png);
ok('base icon is 64 x 64', base.width === 64 && base.height === 64 && base.data.length === 64 * 64 * 4);
// a reference decode: inflate the IDAT and undo the filters with a separate, plain loop
function refDecode(buf: Buffer): Buffer {
  let i = 8;
  const idat: Buffer[] = [];
  let w = 0;
  let h = 0;
  while (i < buf.length) {
    const n = buf.readUInt32BE(i);
    const t = buf.toString('latin1', i + 4, i + 8);
    if (t === 'IHDR') [w, h] = [buf.readUInt32BE(i + 8), buf.readUInt32BE(i + 12)];
    if (t === 'IDAT') idat.push(buf.subarray(i + 8, i + 8 + n));
    i += 12 + n;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const s = w * 4;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < s; x++) {
      const f = raw[y * (s + 1)];
      const v = raw[y * (s + 1) + 1 + x];
      const a = x >= 4 ? out[y * s + x - 4] : 0;
      const b = y ? out[(y - 1) * s + x] : 0;
      const c = x >= 4 && y ? out[(y - 1) * s + x - 4] : 0;
      const p = a + b - c;
      const pr = Math.abs(p - a) <= Math.abs(p - b) && Math.abs(p - a) <= Math.abs(p - c) ? a : Math.abs(p - b) <= Math.abs(p - c) ? b : c;
      out[y * s + x] = (v + [0, a, b, (a + b) >> 1, pr][f]) & 255;
    }
  }
  return out;
}
ok('decode agrees with a reference decoder', decodePng(png).data.equals(refDecode(png)));
const again = decodePng(encodePng(base));
ok('encode then decode gives the base icon byte for byte', again.width === 64 && again.height === 64 && again.data.equals(base.data));
ok('encoding is deterministic', encodePng(base).equals(encodePng(base)));

// every filter type: rows built so each of 0 to 4 is the best choice somewhere, then a forced round trip of each filter
{
  const w = 7;
  const h = 9;
  const img: Rgba = { width: w, height: h, data: Buffer.alloc(w * h * 4) };
  for (let k = 0; k < img.data.length; k++) img.data[k] = (k * 37 + ((k >> 3) * 11) ** 2) & 255;
  ok('a noisy 7 x 9 image round trips', decodePng(encodePng(img)).data.equals(img.data));
  // hand-made PNGs, one per filter type, against the reference decoder
  for (let f = 0; f <= 4; f++) {
    const s = w * 4;
    const raw = Buffer.alloc(h * (s + 1));
    for (let y = 0; y < h; y++) {
      raw[y * (s + 1)] = f;
      for (let x = 0; x < s; x++) raw[y * (s + 1) + 1 + x] = (x * 13 + y * 29 + f * 7) & 255;
    }
    const enc = encodePng({ width: w, height: h, data: Buffer.alloc(w * h * 4) });
    // swap the IDAT of a valid PNG for this raw stream (and fix its CRC) by rebuilding the file
    const ihdr = enc.subarray(8, 8 + 25);
    const body = zlib.deflateSync(raw);
    const head = Buffer.alloc(8);
    head.writeUInt32BE(body.length, 0);
    head.write('IDAT', 4, 'latin1');
    const crcOf = (b: Buffer) => {
      let c = 0xffffffff;
      for (const byte of b) {
        c ^= byte;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      return (c ^ 0xffffffff) >>> 0;
    };
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crcOf(Buffer.concat([head.subarray(4), body])), 0);
    const file = Buffer.concat([enc.subarray(0, 8), ihdr, head, body, crc, enc.subarray(enc.length - 12)]);
    const d = decodePng(file);
    ok(`filter type ${f} decodes as the reference does`, d.data.equals(refDecode(file)));
    ok(`filter type ${f} image round trips through the encoder`, decodePng(encodePng(d)).data.equals(d.data));
  }
}
ok('a bad CRC is refused', throws(() => {
  const bad = Buffer.from(png);
  bad[30] ^= 1;
  decodePng(bad);
}, /CRC/));
ok('a non-PNG is refused', throws(() => decodePng(Buffer.from('GIF89a')), /not a PNG/));
{
  // an 8-bit RGB (colour type 2) header is refused
  const rgb = Buffer.from(png);
  rgb[25] = 2;
  let c = 0xffffffff;
  for (const byte of rgb.subarray(12, 29)) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  rgb.writeUInt32BE((c ^ 0xffffffff) >>> 0, 29);
  ok('a PNG that is not RGBA is refused', throws(() => decodePng(rgb), /8-bit RGBA/));
}

/* ---- badge letters */
const cases: [string, string][] = [
  ['Computer Architecture', 'CA'],
  ['Operating Systems', 'OS'],
  ['Theory of Computation', 'TC'],
  ['Section pin fixture', 'SP'],
  ['The Theory of Computation', 'TC'],
  ['Introduction to Algorithms', 'IA'],
  ['Chemistry', 'CH'],
  ['Signals and Systems', 'SS'],
  ['Physics 2', 'P2'],
  ['data structures', 'DS'],
];
for (const [t, want] of cases) ok(`default badge of "${t}" is ${want}`, badgeFromTitle(t) === want, `got ${badgeFromTitle(t)}`);
ok('every default badge is valid', cases.every(([t]) => BADGE.test(badgeFromTitle(t))));
ok('the subject title is course.name, then ui.subject, then docTitle', subjectTitle({ course: { name: 'A B' }, ui: { subject: 'C D' }, docTitle: 'E F' }) === 'A B' && subjectTitle({ ui: { subject: 'C D' }, docTitle: 'E F' }) === 'C D' && subjectTitle({ docTitle: 'E F' }) === 'E F');
ok('iconBadge wins over the title', projectBadge({ docTitle: 'Computer Architecture', iconBadge: 'AR' }) === 'AR');
ok('no iconBadge gives the initials', projectBadge({ docTitle: 'Computer Architecture' }) === 'CA');
for (const bad of ['', 'ABC', 'ca', 'C-', 'C A', 'É', 3, null]) {
  ok(`iconBadge ${JSON.stringify(bad)} is rejected`, badgeProblem(bad) !== null && throws(() => projectBadge({ docTitle: 'X', iconBadge: bad as string }), /iconBadge/));
}
for (const good of ['C', 'CA', 'C2', '42']) ok(`iconBadge "${good}" is accepted`, badgeProblem(good) === null);
ok('both fonts hold A-Z and 0-9', FONT_CHARS === '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ');

/* ---- the badge: inside its box only, crisp, the icon's colours */
const same = (img: Rgba, i: number, c: [number, number, number]) => img.data[i] === c[0] && img.data[i + 1] === c[1] && img.data[i + 2] === c[2] && img.data[i + 3] === 255;
function checkBadge(label: string, src: Rgba, out: Rgba, text: string, st = STYLE_64) {
  const b = badgeBox(text, src.width, src.height, st);
  let outside = 0;
  let inside = 0;
  let offPalette = 0;
  let cream = 0;
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const i = (y * src.width + x) * 4;
      const changed = !src.data.subarray(i, i + 4).equals(out.data.subarray(i, i + 4));
      const inBox = x >= b.x && y >= b.y && x < b.x + b.w && y < b.y + b.h;
      if (changed && !inBox) outside++;
      if (changed && inBox) inside++;
      if (changed && !same(out, i, CREAM) && !same(out, i, GREEN)) offPalette++;
      if (inBox && x > b.x + st.outline && x < b.x + b.w - st.outline - 1 && y > b.y + st.outline && y < b.y + b.h - st.outline - 1 && same(out, i, CREAM)) cream++;
    }
  }
  ok(`${label}: no pixel changes outside the badge box`, outside === 0, `${outside} pixel(s)`);
  ok(`${label}: the badge changes pixels`, inside > 0);
  ok(`${label}: every changed pixel is opaque cream or green (no anti-aliasing)`, offPalette === 0, `${offPalette} pixel(s)`);
  ok(`${label}: there are cream letter pixels inside the green`, cream > 0);
  ok(`${label}: the badge is flush with the bottom-right corner`, b.x + b.w === src.width && b.y + b.h === src.height);
}
for (const t of ['CA', 'OS', 'TC', 'M', '42']) checkBadge(`64 px ${t}`, base, drawBadge(base, t), t);
ok('the 64 px two letter badge is 30 x 22 (letters 22 x 14)', (() => { const b = badgeBox('CA'); return b.w === 30 && b.h === 22; })());
ok('the 16 px two letter badge is 11 x 9 (letters 7 x 5)', (() => { const b = badgeBox('CA', 16, 16, STYLE_16); return b.w === 11 && b.h === 9; })());
ok('the 64 px badge sits on even pixels (it halves crisply to 32 px)', ['CA', 'M'].every((t) => { const b = badgeBox(t); return b.x % 2 === 0 && b.y % 2 === 0 && b.w % 2 === 0 && b.h % 2 === 0; }));
ok('drawBadge leaves its input alone', (() => { const copy = Buffer.from(base.data); drawBadge(base, 'CA'); return copy.equals(base.data); })());
ok('a letter is drawn from the font (the C of CA: top bar cream, its gap green)', (() => {
  const img = drawBadge(base, 'CA');
  const b = badgeBox('CA');
  const x0 = b.x + STYLE_64.outline + STYLE_64.pad;
  const y0 = b.y + STYLE_64.outline + STYLE_64.pad;
  const at = (fx: number, fy: number) => ((y0 + fy * 2) * 64 + x0 + fx * 2) * 4;
  // C row 0 is ".###.": column 0 green, columns 1 to 3 cream; row 2 "#....": column 1 green
  return same(img, at(0, 0), GREEN) && same(img, at(1, 0), CREAM) && same(img, at(3, 0), CREAM) && same(img, at(0, 2), CREAM) && same(img, at(1, 2), GREEN);
})());
ok('a badge too large for the icon is refused', throws(() => drawBadge({ width: 8, height: 8, data: Buffer.alloc(256) }, 'CA'), /smaller than the badge/));
ok('drawBadge refuses lower case', throws(() => drawBadge(base, 'ca'), /iconBadge/));

/* ---- the three sizes */
{
  const set = iconSet(base, 'CA');
  ok('icon set sizes are 64, 32 and 16', set.s64.width === 64 && set.s32.width === 32 && set.s16.width === 16 && set.s16.height === 16);
  ok('the 64 px icon of the set is the drawn badge', set.s64.data.equals(drawBadge(base, 'CA').data));
  ok('the 32 px icon is the 64 px one halved', set.s32.data.equals(downscale(set.s64, 32).data));
  const plain16 = downscale(base, 16);
  checkBadge('16 px CA', plain16, set.s16, 'CA', STYLE_16);
  checkBadge('16 px M', plain16, iconSet(base, 'M').s16, 'M', STYLE_16);
  // the 32 px badge: every pixel of the halved badge box (but its cut corners) is pure cream or green
  const b = badgeBox('CA');
  let mixed = 0;
  for (let y = b.y / 2; y < (b.y + b.h) / 2; y++) {
    for (let x = b.x / 2; x < (b.x + b.w) / 2; x++) {
      const i = (y * 32 + x) * 4;
      const corner = (x === b.x / 2 || x === (b.x + b.w) / 2 - 1) && (y === b.y / 2 || y === (b.y + b.h) / 2 - 1);
      if (!corner && !same(set.s32, i, CREAM) && !same(set.s32, i, GREEN)) mixed++;
    }
  }
  ok('32 px: the halved badge stays crisp (only cream and green)', mixed === 0, `${mixed} mixed pixel(s)`);
  ok('the icon set is deterministic', iconSet(base, 'TC').s16.data.equals(iconSet(base, 'TC').s16.data));
}

/* ---- index.html */
{
  const out = badgeIndexHtml(indexHtml, 'CA');
  const links = out.match(/<link\b[^>]*\brel="icon"[^>]*>/g) || [];
  ok('index.html gets three icon links: 64, 32, 16', links.length === 3 && /sizes="64x64"/.test(links[0]) && /sizes="32x32"/.test(links[1]) && /sizes="16x16"/.test(links[2]));
  const first = pageIconBase64(out);
  ok('the first icon link is the badged 64 px icon', !!first && decodePng(Buffer.from(first!, 'base64')).data.equals(drawBadge(base, 'CA').data));
  ok('nothing else in index.html changes', out.replace(/<link\b[^>]*\brel="icon"[^>]*>(\s*<link\b[^>]*\brel="icon"[^>]*>)*/, 'ICON') === indexHtml.replace(/<link\b[^>]*\brel="icon"[^>]*>/, 'ICON'));
  ok('the rewrite is deterministic', badgeIndexHtml(indexHtml, 'CA') === out);
  ok('another badge gives another icon', pageIconBase64(badgeIndexHtml(indexHtml, 'OS')) !== first);
  ok('a page without a data icon is unchanged', badgeIndexHtml('<link rel="icon" href="data:,">x', 'CA') === '<link rel="icon" href="data:,">x');
  ok('pageIconBase64 reads only the first icon link', pageIconBase64('<link rel="icon" href="data:,"><link rel="icon" type="image/png" href="data:image/png;base64,AAAA">') === null);
  ok('no em or en dash in the output', !/[\u2013\u2014]/.test(out));
}

console.log(`subject-icon.check: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
