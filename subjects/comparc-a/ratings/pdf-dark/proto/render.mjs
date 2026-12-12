// Renders every candidate on every test slide and builds the contact sheets.
//   node proto/render.mjs                 all test slides
//   node proto/render.mjs L18-30 L7-9     only these
//   node proto/render.mjs --theme night   the Night palette
// Output: proto/sheets/sheet-<key>.png  (3 x 3 panels, each 640 x 360)
//           Original | A | B
//           C        | D | E
//           F        | G | class map
//         proto/sheets/crop-<key>.png   (1:1 crops: Original, C, D / E, F, G)
//         proto/regions.json            (analysis of each test slide)
//         /tmp/pdfdark-proto/full/<key>-<X>.png  (full size, for close reading)
import fs from 'node:fs';
import path from 'node:path';
import { decodeWebp, SLIDES, TMP, resize, blank, paste, drawText, writePng, crop, rect } from './lib/img.mjs';
import { analyse, makeCandidates, THEMES } from './lib/transforms.mjs';
import { hexToRgb } from './lib/oklab.mjs';
import { TEST_SET } from './testset.mjs';

const args = process.argv.slice(2);
const ti = args.indexOf('--theme');
const theme = ti >= 0 ? args.splice(ti, 2)[1] : 'dark';
const only = args.filter((a) => !a.startsWith('--'));
const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, theme === 'dark' ? 'sheets' : `sheets-${theme}`);
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.join(TMP, 'full'), { recursive: true });

const cand = makeCandidates(theme);
const PW = 640, PH = 360, PAD = 8, LAB = 22;
const pageBg = hexToRgb(theme === 'night' ? '#0b0b0c' : '#15171a').map((v) => Math.round(v * 255));
const NAMES = {
  O: 'ORIGINAL', A: 'A CSS INVERT + HUE-ROTATE', B: 'B OKLAB LIGHTNESS REMAP', C: 'C CURVE + CHROMA BAND',
  D: 'D = C + REGIONS', E: 'E RECOMPOSITE + FILL RULE', F: 'F RECOMPOSITE + STICKER FILLS',
  G: 'G HYBRID: E + STICKER BOXES', M: 'CLASS MAP',
};

const regionsOut = fs.existsSync(path.join(HERE, 'regions.json')) ? JSON.parse(fs.readFileSync(path.join(HERE, 'regions.json'), 'utf8')) : {};
for (const [key, why, cx, cy] of TEST_SET) {
  if (only.length && !only.includes(key)) continue;
  const img = decodeWebp(path.join(SLIDES, key + '.webp'));
  const t0 = performance.now();
  const an = analyse(img);
  const tAn = performance.now() - t0;
  const res = { O: img };
  for (const c of 'ABC') res[c] = cand[c](img);
  for (const c of 'DEFG') res[c] = cand[c](img, an);
  // class map: paper side dark grey, plain fill blue, saturated box amber, protected green,
  // saturated irregular fill magenta
  const M = blank(img.w, img.h);
  const COL = [[40, 40, 44], [70, 110, 200], [220, 160, 40], [60, 190, 110], [200, 80, 170]];
  for (let p = 0; p < img.w * img.h; p++) {
    const c = COL[an.cls[p]], i = p * 3;
    const y = (img.d[i] * 2 + img.d[i + 1] * 5 + img.d[i + 2]) >> 3;
    const f = an.cls[p] ? 0.55 + 0.45 * (y / 255) : 0.35 + 0.65 * (1 - y / 255);
    M.d[i] = c[0] * f; M.d[i + 1] = c[1] * f; M.d[i + 2] = c[2] * f;
  }
  res.M = M;

  const sheet = blank(3 * (PW + PAD) + PAD, 3 * (PH + LAB + PAD) + PAD + 26, pageBg);
  drawText(sheet, `${key}: ${why} (${theme})`, PAD, 6, [233, 230, 224], 2);
  'OABCDEFGM'.split('').forEach((c, i) => {
    const x = PAD + (i % 3) * (PW + PAD), y = 26 + PAD + Math.floor(i / 3) * (PH + LAB + PAD);
    drawText(sheet, NAMES[c], x, y + 3, [165, 161, 153], 2);
    paste(sheet, resize(res[c], PW, PH), x, y + LAB);
  });
  writePng(path.join(OUT, `sheet-${key}.png`), sheet);

  const cs = blank(3 * (PW + PAD) + PAD, 2 * (PH + LAB + PAD) + PAD, pageBg);
  'OCDEFG'.split('').forEach((c, i) => {
    const x = PAD + (i % 3) * (PW + PAD), y = PAD + Math.floor(i / 3) * (PH + LAB + PAD);
    drawText(cs, `${NAMES[c]} (1:1 AT ${cx},${cy})`, x, y + 3, [165, 161, 153], 2);
    paste(cs, crop(res[c], cx, cy, PW, PH), x, y + LAB);
  });
  writePng(path.join(OUT, `crop-${key}.png`), cs);
  if (theme === 'dark') for (const c of 'DEG') writePng(path.join(TMP, 'full', `${key}-${c}.png`), res[c]);

  const big = an.regions.filter((r) => r.area >= 400);
  regionsOut[key] = { paper: an.paper, darkDeck: an.darkDeck, analyseMs: +tAn.toFixed(1), regions: big };
  console.log(`${key.padEnd(7)} analyse ${tAn.toFixed(0)} ms, regions: ` +
    (big.map((r) => `${r.kind}[${r.x},${r.y} ${r.w}x${r.h} a=${r.area} rect=${r.rect} n90=${r.n90} dk=${r.darkShare} lt=${r.lightShare} sat=${r.satShare}]`).join(' ') || 'none'));
}
if (theme === 'dark') fs.writeFileSync(path.join(HERE, 'regions.json'), JSON.stringify(regionsOut, null, 1));
