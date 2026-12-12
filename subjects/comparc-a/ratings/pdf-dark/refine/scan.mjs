// Every slide of a part: timings of M and M2 (one shared pass each, slides in
// deck order, as the page runs them), and the output under canvas noise of
// plus or minus 2 against the noiseless output, for both.
//   node refine/scan.mjs [a|b] [dark|night] [noise level]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createDarkener } from '../../../web-app/src/lib/slideDark.ts';
import { createDarkener2 } from './m2.mjs';
import { SLIDES_A, SLIDES_B } from './lib.mjs';
const part = process.argv[2] ?? 'a', pal = process.argv[3] ?? 'dark', NOISE = +(process.argv[4] ?? 2);
const dir = part === 'a' ? SLIDES_A : SLIDES_B;
const plans = JSON.parse(fs.readFileSync(dir + '/dark.json', 'utf8')).slides;
const keys = fs.readdirSync(dir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5))
  .sort((a, b) => +a.split('-')[0].slice(1) - +b.split('-')[0].slice(1) || +a.split('-')[1] - +b.split('-')[1]);
const dM = createDarkener(pal), d2 = createDarkener2(pal), dMn = createDarkener(pal), d2n = createDarkener2(pal);
let seed = 20261209;
const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8;
const tM = [], t2 = [], t2n = [];
const st = { M: { max: 0, sum: 0, n: 0, o8: 0, o16: 0, o32: 0, paper: 0, paperLost: 0 }, M2: { max: 0, sum: 0, n: 0, o8: 0, o16: 0, o32: 0, paper: 0, paperLost: 0 } };
const worst = [];
const PAPER = pal === 'dark' ? [0x1c, 0x1f, 0x23] : [0x13, 0x14, 0x16];
for (const key of keys) {
  const buf = execFileSync('dwebp', ['-quiet', `${dir}/${key}.webp`, '-ppm', '-o', '-'], { maxBuffer: 1 << 28 });
  let q = 0, nl = 0; while (nl < 3) if (buf[q++] === 10) nl++;
  const [, W, H] = buf.toString('latin1', 0, q).split(/\s+/).map(Number);
  const n = W * H, plan = plans[key];
  const src = new Uint8ClampedArray(n * 4), noisy = new Uint8ClampedArray(n * 4);
  for (let p = 0; p < n; p++) {
    for (let k = 0; k < 3; k++) { const v = buf[q + p * 3 + k]; src[p * 4 + k] = v; noisy[p * 4 + k] = v + (rnd() % (2 * NOISE + 1)) - NOISE; }
    src[p * 4 + 3] = 255; noisy[p * 4 + 3] = 255;
  }
  const a = new Uint8ClampedArray(n * 4), b = new Uint8ClampedArray(n * 4), an = new Uint8ClampedArray(n * 4), bn = new Uint8ClampedArray(n * 4);
  let t = performance.now(); dM(src, a, W, H, plan); tM.push(performance.now() - t);
  t = performance.now(); d2(src, b, W, H, plan); t2.push(performance.now() - t);
  if (plan === 'keep') continue;
  dMn(noisy, an, W, H, plan);
  t = performance.now(); d2n(noisy, bn, W, H, plan); t2n.push(performance.now() - t);
  let w32 = 0;
  for (const [name, x, y] of [['M', a, an], ['M2', b, bn]]) {
    const s = st[name];
    for (let p = 0; p < n; p++) {
      const i = p * 4;
      const d0 = Math.abs(x[i] - y[i]), d1 = Math.abs(x[i + 1] - y[i + 1]), d2_ = Math.abs(x[i + 2] - y[i + 2]);
      const d = d0 > d1 ? (d0 > d2_ ? d0 : d2_) : d1 > d2_ ? d1 : d2_;
      s.sum += d0 + d1 + d2_; s.n += 3;
      if (d > s.max) s.max = d;
      if (d > 8) { s.o8++; if (d > 16) { s.o16++; if (d > 32) { s.o32++; if (name === 'M2') w32++; } } }
      if (x[i] === PAPER[0] && x[i + 1] === PAPER[1] && x[i + 2] === PAPER[2]) { s.paper++; if (d > 0) s.paperLost++; }
    }
  }
  worst.push([w32, key]);
}
const srt = (v) => [...v].sort((x, y) => x - y);
const q = (v, f) => srt(v)[Math.min(v.length - 1, Math.floor(v.length * f))];
const mean = (v) => v.reduce((x, y) => x + y, 0) / v.length;
const row = (name, v) => `${name}: mean ${mean(v).toFixed(1)}, median ${q(v, 0.5).toFixed(1)}, p95 ${q(v, 0.95).toFixed(1)}, max ${Math.max(...v).toFixed(1)} ms`;
console.log(`part ${part}, ${pal}, ${keys.length} slides`);
console.log(row('M pass       ', tM));
console.log(row('M2 pass      ', t2));
console.log(row('M2 extra     ', t2.map((v, i) => v - tM[i])));
console.log(row('M2 pass noisy', t2n));
for (const name of ['M', 'M2']) {
  const s = st[name];
  console.log(`${name} under noise ${NOISE}: max ${s.max}, mean ${(s.sum / s.n).toFixed(3)}, paper lost ${s.paperLost} of ${(s.paper / 1e6).toFixed(1)} M (${((100 * s.paperLost) / s.paper).toFixed(3)} %), moved over 8 / 16 / 32: ${s.o8} / ${s.o16} / ${s.o32} of ${(s.n / 3e6).toFixed(1)} M pixels`);
}
console.log('slides with the most M2 pixels moved over 32:', worst.sort((x, y) => y[0] - x[0]).slice(0, 8).map(([c, k]) => `${k} ${c}`).join(', '));
