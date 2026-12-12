// Bytes of a pre-rendered dark slide (E) against the original WebP, with the
// build's own rule: cwebp lossless (-z 8) and lossy (-q 75 -sharp_yuv -m 6),
// keep the smaller. Also the deflated class map of every slide of the course
// (the data a build step would ship so the browser can skip analyse()).
//   node proto/bytes.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { decodeWebp, SLIDES, TMP, writePpm } from './lib/img.mjs';
import { analyse, makeCandidates } from './lib/transforms.mjs';
const index = JSON.parse(fs.readFileSync(path.join(SLIDES, 'index.json'), 'utf8'));
const KEYS = ['L12-8', 'L7-9', 'L14-12', 'L18-38', 'L12-21', 'L16-26', 'L1-4', 'L18-30', 'L7-25', 'L1-8'];
const cand = makeCandidates('dark');
const enc = (ppm, args) => { const o = ppm + '.webp'; execFileSync('cwebp', ['-quiet', ...args, ppm, '-o', o]); return fs.statSync(o).size; };
let so = 0, sd = 0;
console.log('slide    mode      original   dark lossless   dark lossy q75   dark kept   ratio');
for (const key of KEYS) {
  const img = decodeWebp(path.join(SLIDES, key + '.webp'));
  const E = cand.E(img, analyse(img));
  const ppm = path.join(TMP, `bytes-${key}.ppm`); writePpm(ppm, E);
  const ll = enc(ppm, ['-lossless', '-z', '8']), ly = enc(ppm, ['-q', '75', '-sharp_yuv', '-m', '6']);
  const m = index.slides[key]; const kept = Math.min(ll, ly);
  so += m.bytes; sd += kept;
  console.log(`${key.padEnd(8)} ${m.mode.padEnd(9)} ${String(m.bytes).padStart(8)} ${String(ll).padStart(15)} ${String(ly).padStart(16)} ${String(kept).padStart(11)}   ${(kept / m.bytes).toFixed(2)}`);
  fs.unlinkSync(ppm); fs.unlinkSync(ppm + '.webp');
}
console.log(`total    ${so} -> ${sd}  (${(sd / so).toFixed(2)} x)`);

let maskRaw = 0, maskB64 = 0, empty = 0, rects = 0;
for (const key of index.order) {
  const an = analyse(decodeWebp(path.join(SLIDES, key + '.webp')));
  if (!an.cls.some((v) => v)) { empty++; continue; }
  // 2 bits would do; one byte a pixel deflates to nearly the same size
  const z = zlib.deflateSync(Buffer.from(an.cls), { level: 9 }).length;
  maskRaw += z; maskB64 += Math.ceil(z / 3) * 4;
  rects += an.regions.filter((r) => r.kind === 'photo' || r.kind === 'dark' || r.kind === 'lighton').length;
}
console.log(`class maps, all ${index.order.length} slides: ${maskRaw} B deflated, ${maskB64} B as base64 in the HTML; ${empty} slides have an empty map; ${rects} protected regions in all`);
console.log(`slide WebP total today: ${index.totalBytes} B`);
