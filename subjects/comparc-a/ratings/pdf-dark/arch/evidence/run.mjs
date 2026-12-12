// For every slide: classify its image boxes, transform the pristine render,
// encode the dark slide exactly as build-slides.ts encodes today (step 1 of
// the budget loop: lossless -z 8 -near_lossless 60, lossy -q 68), keep the
// smaller, and compare with the bytes in index.json.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { promisify } from 'node:util';
import { PALETTE, boxStats, fromRGBA, imageBoxes, passMemo, readPPM, toRGBA, writePPM } from './dark.mjs';

const run = promisify(execFile);
const W = 1280, H = 720;
const DECKS = { L1: 46, L4: 41, L7: 51, L10: 14, L12: 25, L13: 31, L14: 35, L16: 34, L18: 62 };
const INDEX = JSON.parse(fs.readFileSync('/Users/rishit/Coding/study-notes/subjects/comparc-a/web-content/slides/index.json', 'utf8'));
fs.mkdirSync('dark', { recursive: true });
fs.mkdirSync('enc', { recursive: true });

/** keep = shown as it is: an image that is already dark, or a photograph. */
export function classify(s) {
  if (s.light < 0.5) return 'keep'; // not a light picture: dark chart, book cover, photo
  if (s.colours >= 400 && s.chroma >= 0.5 && s.white < 0.5) return 'keep'; // a bright photograph
  return 'remap';
}
function lightStats(rgb, x0, y0, bw, bh) {
  let n = 0, light = 0;
  const step = Math.max(1, Math.floor(Math.sqrt((bw * bh) / 40000)));
  for (let y = y0; y < y0 + bh; y += step)
    for (let x = x0; x < x0 + bw; x += step) {
      const i = (y * W + x) * 3;
      n++;
      if (0.2126 * rgb[i] + 0.7152 * rgb[i + 1] + 0.0722 * rgb[i + 2] > 150) light++;
    }
  return light / n;
}

const jobs = [];
const meta = {};
const times = [];
const missList = [];
const classRows = [];
for (const [lec, pages] of Object.entries(DECKS)) {
  const boxes = imageBoxes(`xmlall/${lec}/d.xml`, W, H);
  const pad = String(pages).length;
  for (let n = 1; n <= pages; n++) {
    const key = `${lec}-${n}`;
    const { rgb } = readPPM(`ppm/${lec}-${String(n).padStart(pad, '0')}.ppm`);
    const keep = [];
    for (const b of boxes.get(n) || []) {
      if (b[2] * b[3] < 0.004 * W * H) continue; // a bullet picture: remap with the page
      const s = { ...boxStats(rgb, W, H, ...b), light: lightStats(rgb, ...b) };
      const c = classify(s);
      classRows.push({ key, b, c, ...s });
      if (c === 'keep') keep.push(b);
    }
    const area = keep.reduce((a, b) => a + b[2] * b[3], 0) / (W * H);
    const whole = keep.some((b) => b[2] * b[3] >= 0.85 * W * H);
    if (whole) meta[key] = 'keep';
    else if (keep.length) meta[key] = keep;
    const d = toRGBA(rgb, W, H);
    const t0 = performance.now();
    const misses = whole ? 0 : passMemo(d, PALETTE.dark, keep, W);
    times.push(performance.now() - t0);
    missList.push(misses);
    writePPM(`dark/${key}.ppm`, W, H, fromRGBA(d, W, H));
    jobs.push({ key, lec, pristine: `ppm/${lec}-${String(n).padStart(pad, '0')}.ppm`, whole, keepArea: area });
  }
}

async function pool(items, n, fn) {
  let next = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (next < items.length) await fn(items[next++]);
  }));
}
const size = (f) => fs.statSync(f).size;
const res = {};
await pool(jobs, os.cpus().length, async (j) => {
  const a = `enc/${j.key}`;
  await Promise.all([
    run('cwebp', ['-quiet', '-lossless', '-z', '8', '-near_lossless', '60', `dark/${j.key}.ppm`, '-o', `${a}.d.ll.webp`]),
    run('cwebp', ['-quiet', '-q', '68', '-sharp_yuv', '-m', '6', `dark/${j.key}.ppm`, '-o', `${a}.d.ly.webp`]),
    run('cwebp', ['-quiet', '-lossless', '-z', '8', '-near_lossless', '60', j.pristine, '-o', `${a}.o.ll.webp`]),
    run('cwebp', ['-quiet', '-q', '68', '-sharp_yuv', '-m', '6', j.pristine, '-o', `${a}.o.ly.webp`]),
  ]);
  res[j.key] = { dll: size(`${a}.d.ll.webp`), dly: size(`${a}.d.ly.webp`), oll: size(`${a}.o.ll.webp`), oly: size(`${a}.o.ly.webp`), whole: j.whole, lec: j.lec };
});

const keys = jobs.map((j) => j.key);
const sum = (f) => keys.reduce((a, k) => a + f(res[k], k), 0);
const mb = (n) => (n / 1048576).toFixed(2) + ' MB';
const shipped = sum((r, k) => INDEX.slides[k].bytes);
const orig = sum((r) => Math.min(r.oll, r.oly));
const dark = sum((r) => Math.min(r.dll, r.dly));
const darkNoKeep = sum((r) => (r.whole ? 0 : Math.min(r.dll, r.dly)));
console.log(`slides ${keys.length}`);
console.log(`shipped today (index.json)            ${mb(shipped)}`);
console.log(`original, re-encoded here             ${mb(orig)}   (check on the method: should match the line above)`);
console.log(`dark set, same settings               ${mb(dark)}   (${((dark / orig) * 100).toFixed(1)} percent of the original set)`);
console.log(`dark set without the whole-keep slides ${mb(darkNoKeep)}`);
console.log(`dark lossless-only total ${mb(sum((r) => r.dll))}, original lossless-only ${mb(sum((r) => r.oll))}`);
console.log(`dark lossy-only total    ${mb(sum((r) => r.dly))}, original lossy-only    ${mb(sum((r) => r.oly))}`);
const dMode = keys.filter((k) => res[k].dll <= res[k].dly).length;
const oMode = keys.filter((k) => res[k].oll <= res[k].oly).length;
console.log(`lossless wins: dark ${dMode} of ${keys.length}, original ${oMode} of ${keys.length}`);
const ratio = keys.filter((k) => !res[k].whole).map((k) => Math.min(res[k].dll, res[k].dly) / Math.min(res[k].oll, res[k].oly)).sort((a, b) => a - b);
console.log(`per slide dark/original bytes: min ${ratio[0].toFixed(2)}, median ${ratio[ratio.length >> 1].toFixed(2)}, p90 ${ratio[Math.floor(ratio.length * 0.9)].toFixed(2)}, max ${ratio[ratio.length - 1].toFixed(2)}`);
for (const lec of Object.keys(DECKS)) {
  const ks = keys.filter((k) => res[k].lec === lec);
  const o = ks.reduce((a, k) => a + Math.min(res[k].oll, res[k].oly), 0), d = ks.reduce((a, k) => a + Math.min(res[k].dll, res[k].dly), 0);
  console.log(`  ${lec.padEnd(4)} original ${mb(o)}  dark ${mb(d)}  ${((d / o) * 100).toFixed(0)}%`);
}
const st = [...times].sort((a, b) => a - b);
console.log(`transform (memo pass, node, pristine render): median ${st[st.length >> 1].toFixed(1)} ms, p90 ${st[Math.floor(st.length * 0.9)].toFixed(1)} ms, max ${st[st.length - 1].toFixed(1)} ms, total ${st.reduce((a, b) => a + b, 0).toFixed(0)} ms`);
const sm = [...missList].sort((a, b) => a - b);
console.log(`distinct colours computed per slide (memo misses): median ${sm[sm.length >> 1]}, p90 ${sm[Math.floor(sm.length * 0.9)]}, max ${sm[sm.length - 1]}`);
const metaJson = JSON.stringify(meta);
console.log(`metadata: ${Object.keys(meta).length} slides carry a "dark" field (${Object.values(meta).filter((v) => v === 'keep').length} whole keep), ${metaJson.length} bytes of JSON`);
console.log(metaJson);
fs.writeFileSync('meta.json', metaJson);
fs.writeFileSync('res.json', JSON.stringify(res));
const seen = new Set();
console.log('classified boxes (distinct, logo left out):');
for (const r of classRows) {
  const sig = r.b.join(',');
  if (seen.has(sig) || sig === '928,0,307,73') continue;
  seen.add(sig);
  if (r.c === 'keep' || r.light < 0.7 || r.colours >= 400) console.log(`  ${r.c.padEnd(5)} ${r.key.padEnd(7)} ${sig.padEnd(18)} light ${r.light.toFixed(2)} white ${r.white.toFixed(2)} chroma ${r.chroma.toFixed(2)} colours ${r.colours}`);
}
