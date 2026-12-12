// Runtime cost in node (V8, the same engine as Chrome) on what the page
// really holds: the shipped WebP of a slide, decoded.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { PALETTE, buildLUT, darkPixel, fromRGBA, memoReset, passDirect, passLUT, passMemo, readPPM, toRGBA, writePPM } from './dark.mjs';
import { half, sheet } from './sheet.mjs';

const S = '/Users/rishit/Coding/study-notes/subjects/comparc-a/web-content/slides';
const INDEX = JSON.parse(fs.readFileSync(`${S}/index.json`, 'utf8'));
const P = PALETTE.dark;
fs.mkdirSync('shipped', { recursive: true });
const shipped = (key) => {
  const f = `shipped/${key}.ppm`;
  if (!fs.existsSync(f)) execFileSync('dwebp', ['-quiet', '-ppm', `${S}/${key}.webp`, '-o', f]);
  return readPPM(f);
};
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
function time(fn, n = 9) {
  const t = [];
  for (let i = 0; i < n; i++) {
    const t0 = performance.now();
    fn();
    t.push(performance.now() - t0);
  }
  return med(t);
}

// warm up the JIT
{
  const { rgb, w, h } = shipped('L1-5');
  for (let i = 0; i < 3; i++) passDirect(toRGBA(rgb, w, h), P);
}

console.log('LUT build (once per palette):');
for (const bits of [5, 6]) {
  const t0 = performance.now();
  const lut = buildLUT(bits, P);
  console.log(`  ${bits} bits per channel: ${lut.length} entries, ${(lut.byteLength / 1024).toFixed(0)} KB, ${(performance.now() - t0).toFixed(1)} ms`);
}
const lut5 = buildLUT(5, P), lut6 = buildLUT(6, P);

const SAMPLES = ['L1-5', 'L18-30', 'L4-12', 'L1-40', 'L7-25', 'L7-12', 'L16-16', 'L1-9', 'L1-1'];
console.log('\nper slide, 1280 x 720, median of 9 (ms)      mode      direct  memo-cold  memo-warm  lut5   lut6   colours');
for (const key of SAMPLES) {
  const { rgb, w, h } = shipped(key);
  const base = toRGBA(rgb, w, h);
  const e = INDEX.slides[key];
  const direct = time(() => passDirect(base.slice(), P), 5);
  let misses = 0;
  const cold = time(() => {
    memoReset();
    misses = passMemo(base.slice(), P);
  });
  passMemo(base.slice(), P);
  const warm = time(() => passMemo(base.slice(), P));
  const copy = time(() => base.slice());
  const t5 = time(() => passLUT(base.slice(), lut5, 5));
  const t6 = time(() => passLUT(base.slice(), lut6, 6));
  console.log(`  ${key.padEnd(8)} ${(e.mode + (e.mode === 'lossy' ? ' q' + e.q : ' nl' + e.nl)).padEnd(13)} ${(direct - copy).toFixed(1).padStart(22)} ${(cold - copy).toFixed(1).padStart(8)} ${(warm - copy).toFixed(1).padStart(10)} ${(t5 - copy).toFixed(1).padStart(8)} ${(t6 - copy).toFixed(1).padStart(6)} ${String(misses).padStart(8)}`);
}

// every shipped slide, memo pass, cold memo per slide (worst case) and warm across the deck
{
  const keys = INDEX.order;
  const cold = [], warm = [];
  let lossyT = [], llT = [];
  for (const key of keys) {
    const { rgb, w, h } = shipped(key);
    const d = toRGBA(rgb, w, h);
    memoReset();
    const t0 = performance.now();
    passMemo(d, P);
    const t = performance.now() - t0;
    cold.push(t);
    (INDEX.slides[key].mode === 'lossy' ? lossyT : llT).push(t);
  }
  memoReset();
  for (const key of keys) {
    const { rgb, w, h } = shipped(key);
    const d = toRGBA(rgb, w, h);
    const t0 = performance.now();
    passMemo(d, P);
    warm.push(performance.now() - t0);
  }
  const q = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
  const line = (name, a) => console.log(`  ${name.padEnd(34)} median ${q(a, 0.5).toFixed(1)}  p90 ${q(a, 0.9).toFixed(1)}  max ${q(a, 1).toFixed(1)} ms`);
  console.log(`\nall ${keys.length} shipped slides, exact memo pass:`);
  line('memo emptied before each slide', cold);
  line('  lossless slides only (' + llT.length + ')', llT);
  line('  lossy slides only (' + lossyT.length + ')', lossyT);
  line('memo kept across slides', warm);
}

// what a PNG encode of the result would cost (zlib on the filtered rows is the bulk of canvas.toBlob), and a BMP
{
  console.log('\nresult to an <img> (proxy): deflate of the dark RGBA rows, and a raw BMP');
  for (const key of ['L1-5', 'L18-30', 'L1-40', 'L1-9']) {
    const { rgb, w, h } = shipped(key);
    const d = toRGBA(rgb, w, h);
    passMemo(d, P);
    const raw = Buffer.alloc((w * 4 + 1) * h);
    for (let y = 0; y < h; y++) Buffer.from(d.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
    const out = [];
    for (const level of [1, 3, 6]) {
      const ms = time(() => zlib.deflateSync(raw, { level }), 5);
      out.push(`level ${level}: ${ms.toFixed(0)} ms, ${(zlib.deflateSync(raw, { level }).length / 1024).toFixed(0)} KB`);
    }
    const bmp = time(() => {
      const b = new Uint8Array(54 + w * h * 3);
      for (let i = 0, j = 54; i < d.length; i += 4, j += 3) {
        b[j] = d[i + 2];
        b[j + 1] = d[i + 1];
        b[j + 2] = d[i];
      }
      return b;
    }, 5);
    console.log(`  ${key.padEnd(7)} ${out.join(' | ')} | BMP 24 bit: ${bmp.toFixed(1)} ms, ${((54 + w * h * 3) / 1024).toFixed(0)} KB`);
  }
}

// thumbnail size
{
  const { rgb, w, h } = shipped('L18-30');
  const t = half(half(rgb, w, h).rgb, w >> 1, h >> 1); // 320 x 180
  const d = toRGBA(t.rgb, t.w, t.h);
  console.log(`\nthumbnail ${t.w} x ${t.h}: memo pass ${time(() => passMemo(d.slice(), P)).toFixed(2)} ms`);
}

// lossy source: the runtime transforms the decoded lossy WebP; compare with the ideal (the pristine render transformed)
{
  const psnr = (a, b) => {
    let se = 0;
    for (let i = 0; i < a.length; i++) se += (a[i] - b[i]) ** 2;
    return se ? 10 * Math.log10((255 * 255) / (se / a.length)) : Infinity;
  };
  const DECKS = { L1: 46, L4: 41, L7: 51, L10: 14, L12: 25, L13: 31, L14: 35, L16: 34, L18: 62 };
  const meta = JSON.parse(fs.readFileSync('meta.json', 'utf8'));
  const rows = [];
  for (const key of INDEX.order) {
    const e = INDEX.slides[key];
    if (meta[key] === 'keep') continue;
    const [lec, n] = key.split('-');
    const pr = readPPM(`ppm/${lec}-${String(n).padStart(String(DECKS[lec]).length, '0')}.ppm`);
    const sh = shipped(key);
    const ideal = readPPM(`dark/${key}.ppm`).rgb;
    const d = toRGBA(sh.rgb, sh.w, sh.h);
    passMemo(d, P, Array.isArray(meta[key]) ? meta[key] : null, sh.w);
    const rt = fromRGBA(d, sh.w, sh.h);
    rows.push({ key, mode: e.mode, light: psnr(sh.rgb, pr.rgb), dark: psnr(rt, ideal) });
  }
  const q = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
  for (const mode of ['lossless', 'lossy']) {
    const r = rows.filter((x) => x.mode === mode);
    const fin = (a) => a.filter(Number.isFinite);
    console.log(`\n${mode} slides (${r.length}): PSNR against the pristine render, dB`);
    console.log(`  shipped original vs pristine:        median ${q(fin(r.map((x) => x.light)), 0.5).toFixed(1)}  p10 ${q(fin(r.map((x) => x.light)), 0.1).toFixed(1)}  min ${q(fin(r.map((x) => x.light)), 0).toFixed(1)}`);
    console.log(`  runtime dark vs ideal dark:          median ${q(fin(r.map((x) => x.dark)), 0.5).toFixed(1)}  p10 ${q(fin(r.map((x) => x.dark)), 0.1).toFixed(1)}  min ${q(fin(r.map((x) => x.dark)), 0).toFixed(1)}`);
    const worst = [...r].sort((a, b) => a.dark - b.dark).slice(0, 5);
    console.log(`  lowest: ${worst.map((x) => `${x.key} ${x.dark.toFixed(1)} (light ${x.light.toFixed(1)})`).join(', ')}`);
  }
  // baked alternative for the worst lossy slide: the ideal dark, encoded lossy at q68
  const worst = rows.filter((x) => x.mode === 'lossy').sort((a, b) => a.dark - b.dark)[0];
  execFileSync('dwebp', ['-quiet', '-ppm', `enc/${worst.key}.d.ly.webp`, '-o', 'baked.ppm']);
  console.log(`\nworst lossy slide ${worst.key}: runtime dark ${worst.dark.toFixed(1)} dB, baked dark WebP at q68 ${psnr(readPPM('baked.ppm').rgb, readPPM(`dark/${worst.key}.ppm`).rgb).toFixed(1)} dB (both against the ideal dark)`);
  // crops for the eye: ideal | runtime, at full size
  const crop = (rgb, w, x0, y0, cw, ch) => {
    const o = new Uint8Array(cw * ch * 3);
    for (let y = 0; y < ch; y++) o.set(rgb.subarray(((y0 + y) * w + x0) * 3, ((y0 + y) * w + x0 + cw) * 3), y * cw * 3);
    return { w: cw, h: ch, rgb: o };
  };
  const sh = shipped(worst.key);
  const d = toRGBA(sh.rgb, sh.w, sh.h);
  passMemo(d, P, Array.isArray(meta[worst.key]) ? meta[worst.key] : null, sh.w);
  const rt = fromRGBA(d, sh.w, sh.h);
  const ideal = readPPM(`dark/${worst.key}.ppm`).rgb;
  sheet('lossy-crop.png', 2, [crop(ideal, 1280, 160, 150, 600, 330), crop(rt, 1280, 160, 150, 600, 330), crop(readPPM('baked.ppm').rgb, 1280, 160, 150, 600, 330), crop(sh.rgb, 1280, 160, 150, 600, 330)]);
  console.log(`  lossy-crop.png: ideal dark | runtime dark | baked q68 dark | shipped original (${worst.key}, 600 x 330 crop at 160,150)`);
}

// what the reader rejected: CSS invert(1) hue-rotate(180deg), computed exactly as the filter spec defines it
{
  const css = (rgb) => {
    const o = new Uint8Array(rgb.length);
    for (let i = 0; i < rgb.length; i += 3) {
      const r = 255 - rgb[i], g = 255 - rgb[i + 1], b = 255 - rgb[i + 2];
      o[i] = Math.max(0, Math.min(255, Math.round(-0.574 * r + 1.43 * g + 0.144 * b)));
      o[i + 1] = Math.max(0, Math.min(255, Math.round(0.426 * r + 0.43 * g + 0.144 * b)));
      o[i + 2] = Math.max(0, Math.min(255, Math.round(0.426 * r + 1.43 * g - 0.856 * b)));
    }
    return o;
  };
  const tiles = [];
  for (const [key, file] of [['L1-4', 'ppm/L1-04.ppm'], ['L1-8', 'ppm/L1-08.ppm'], ['L1-35', 'ppm/L1-35.ppm']]) {
    const p = readPPM(file);
    tiles.push(half(css(p.rgb), p.w, p.h));
    const dk = readPPM(`dark/${key}.ppm`);
    tiles.push(half(dk.rgb, dk.w, dk.h));
  }
  sheet('css-vs-remap.png', 2, tiles);
  console.log('\ncss-vs-remap.png: left CSS invert(1) hue-rotate(180deg), right the OKLab remap with keep rects');
  // how often the CSS filter clips a channel (a hue error) on the colours of a text slide
  const p = readPPM('ppm/L1-05.ppm');
  let clip = 0, n = 0;
  for (let i = 0; i < p.rgb.length; i += 3) {
    const r = 255 - p.rgb[i], g = 255 - p.rgb[i + 1], b = 255 - p.rgb[i + 2];
    if (Math.max(r, g, b) - Math.min(r, g, b) < 24) continue;
    n++;
    const v = [-0.574 * r + 1.43 * g + 0.144 * b, 0.426 * r + 0.43 * g + 0.144 * b, 0.426 * r + 1.43 * g - 0.856 * b];
    if (v.some((x) => x < -1 || x > 256)) clip++;
  }
  console.log(`  L1-5: ${((clip / n) * 100).toFixed(0)} percent of its coloured pixels clip a channel under the CSS filter`);
}
