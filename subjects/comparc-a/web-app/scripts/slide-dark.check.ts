// Self-check of scripts/slide-dark.ts (the build time plans of the dark slides:
// what the page must not darken). Synthetic slides only, no project config
// and no deck, so it runs in the template too; publish.ts runs it. Exit 1 on
// any failure.
//
//   node scripts/slide-dark.check.ts
//
// The plans of the real course are checked against the reference elsewhere
// (ratings/pdf-dark/final/golden.json "plans", by running build-slides.ts
// --dark-meta). Here each rule of SPEC 1.4 gets one small slide that only it
// can explain: a picture box with a white margin, a photograph with a white
// title panel, a navy bar with white marks, a lime box with dark marks, a dark
// page, line art inside a picture box, a picture with no PDF information.
// fixtures/slide-dark/pages.xml is pdftohtml -xml output cut down to three
// pages (a scaled page, a page with no image, boxes outside the page). Then
// the dark.json writer and the S10 rules of check-content.ts.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DARK_VERSION } from '../src/lib/slideDark.ts';
import type { Rect, SlidePlan } from '../src/lib/slideDark.ts';
import { checkDarkMeta, darkStamp, formatDarkJson, parsePdfImages, parsePpm, planProblems, planSlide } from './slide-dark.ts';
import type { DarkJson, Rgb } from './slide-dark.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let passed = 0;
let failed = 0;
function ok(name: string, cond: boolean, detail = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${detail ? `\n  ${detail}` : ''}`);
  }
}
const show = (v: unknown) => JSON.stringify(v);
const near = (a: Rect | undefined, b: Rect, tol: number) => !!a && a.every((v, i) => Math.abs(v - b[i]) <= tol);

/* ------------------------------------------------------------ synthetic slides */

const W = 1280;
const H = 720;
function page(rgb: number[]): Rgb {
  const d = new Uint8Array(W * H * 3);
  for (let i = 0; i < d.length; i += 3) d.set(rgb, i);
  return { w: W, h: H, d };
}
function fill(img: Rgb, [x0, y0, w, h]: Rect, rgb: number[]) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) img.d.set(rgb, (y * img.w + x) * 3);
}
let seed = 12345;
const rand = () => {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
  return seed >>> 24;
};
/** Photographic noise: every pixel its own colour, kept off pure white. */
function noise(img: Rgb, [x0, y0, w, h]: Rect) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) img.d.set([rand() % 230, rand() % 230, rand() % 230], (y * img.w + x) * 3);
}
/** Three lines of "text": glyph sized dark blocks with gaps. */
function textLines(img: Rgb, x0: number, y0: number, lines: number, len: number, rgb: number[]) {
  for (let l = 0; l < lines; l++) for (let c = 0; c < len; c++) fill(img, [x0 + c * 12, y0 + l * 26, 8, 14], rgb);
}
const plainPlan = (p: SlidePlan | undefined) => (p && p !== 'keep' ? p : {});

{
  // a picture on a white page, its PDF box 3 px larger (a white margin inside the box)
  const img = page([255, 255, 255]);
  noise(img, [300, 200, 400, 250]);
  const r = planSlide(img, [{ x: 297, y: 197, w: 406, h: 256 }]);
  const p = plainPlan(r.plan);
  ok('picture box: one img rectangle', p.img?.length === 1 && !p.cut && !p.box, show(r.plan));
  ok('picture box: trimmed to the picture within 1 px', near(p.img?.[0], [300, 200, 400, 250], 1), show(p.img));
  ok('picture box: the pixels see no other picture', r.pixelOnly.length === 0, show(r.pixelOnly));
}
{
  // a full page photograph with a white title panel holding three lines of text
  const img = page([0, 0, 0]);
  noise(img, [0, 0, W, H]);
  fill(img, [100, 450, 1080, 200], [255, 255, 255]);
  textLines(img, 140, 480, 3, 60, [20, 20, 20]);
  const r = planSlide(img, [{ x: 0, y: 0, w: W, h: H }]);
  const p = plainPlan(r.plan);
  ok('photo with a panel: the photo is kept', near(p.img?.[0], [0, 0, W, H], 1) && p.img?.length === 1, show(r.plan));
  ok('photo with a panel: one cut within 2 px of the panel', p.cut?.length === 1 && near(p.cut[0], [100, 450, 1080, 200], 2), show(p.cut));
}
{
  // a navy bar with white marks (a dark table header): a box
  const img = page([255, 255, 255]);
  fill(img, [100, 300, 900, 60], [0, 32, 96]);
  for (let x = 120; x < 980; x += 9) fill(img, [x, 322, 3, 14], [255, 255, 255]); // white glyph strokes
  textLines(img, 100, 420, 3, 50, [0, 0, 0]);
  const r = planSlide(img, []);
  const p = plainPlan(r.plan);
  ok('navy bar: one box on the bar', p.box?.length === 1 && near(p.box[0], [100, 300, 900, 60], 1) && !p.img, show(r.plan));
}
{
  // a lime box with dark text: a light fill, darkened like the page
  const img = page([255, 255, 255]);
  fill(img, [200, 250, 700, 200], [146, 208, 80]);
  textLines(img, 230, 290, 3, 40, [0, 0, 64]);
  const r = planSlide(img, []);
  ok('lime box with dark marks: nothing kept', r.plan === undefined, show(r.plan));
}
{
  // a page that is already dark
  const img = page([24, 30, 48]);
  textLines(img, 100, 100, 5, 60, [240, 240, 240]);
  ok('dark page: kept whole', planSlide(img, []).plan === 'keep');
  ok('dark page without PDF information: kept whole', planSlide(img, null).plan === 'keep');
}
{
  // line art inside an image box (a diagram drawn as a picture): darkened
  const img = page([255, 255, 255]);
  for (let y = 150; y < 600; y += 50) fill(img, [150, y, 900, 2], [0, 0, 0]);
  for (let x = 150; x < 1050; x += 90) fill(img, [x, 150, 2, 450], [0, 0, 0]);
  fill(img, [400, 300, 200, 3], [200, 0, 0]);
  const r = planSlide(img, [{ x: 140, y: 140, w: 920, h: 470 }]);
  ok('line art in a picture box: nothing kept', r.plan === undefined, show(r.plan));
}
{
  // no PDF information: the pixels find the picture
  const img = page([255, 255, 255]);
  noise(img, [300, 200, 400, 250]);
  textLines(img, 100, 520, 3, 60, [0, 0, 0]);
  const r = planSlide(img, null);
  const p = plainPlan(r.plan);
  ok('no PDF: one img from pixels', p.img?.length === 1 && near(p.img[0], [300, 200, 400, 250], 2), show(r.plan));
  // with PDF information that lists no image there, the same picture is only reported
  const q = planSlide(img, []);
  ok('PDF lists no image: nothing kept, the picture is reported', q.plan === undefined && q.pixelOnly.length === 1 && near(q.pixelOnly[0], [300, 200, 400, 250], 2), show(q));
}

/* ------------------------------------------------------------ pdftohtml -xml */

{
  const pages = parsePdfImages(fs.readFileSync(path.join(HERE, 'fixtures', 'slide-dark', 'pages.xml'), 'utf8'), 1280);
  ok('xml: three pages', pages.size === 3, show([...pages.keys()]));
  const p1 = pages.get(1) ?? [];
  const s = 1280 / 960;
  ok('xml: page 1 scaled from 960 to 1280', p1.length === 2 && p1[0].w === 1280 && p1[0].h === 720 && Math.abs(p1[1].x - 696 * s) < 1e-9 && Math.abs(p1[1].w - 230 * s) < 1e-9, show(p1));
  ok('xml: a page with no image has an empty list', Array.isArray(pages.get(2)) && pages.get(2)!.length === 0, show(pages.get(2)));
  const p3 = pages.get(3) ?? [];
  ok('xml: negative coordinates clipped to the page', p3[0] && p3[0].x === 0 && p3[0].y === 0 && Math.abs(p3[0].w - 300 * s) < 1e-9 && Math.abs(p3[0].h - 150 * s) < 1e-9, show(p3[0]));
  ok('xml: a box over the edge clipped, one wholly outside dropped', p3.length === 2 && Math.abs(p3[1].x + p3[1].w - 1280) < 1e-9 && Math.abs(p3[1].y + p3[1].h - 720) < 1e-9, show(p3));
}

/* ------------------------------------------------------------ PPM */

{
  const head = Buffer.from('P6\n# dwebp\n2 1\n255\n', 'latin1');
  const img = parsePpm(Buffer.concat([head, Buffer.from([1, 2, 3, 4, 5, 6])]));
  ok('ppm: size and pixels, comment skipped', img.w === 2 && img.h === 1 && show([...img.d]) === show([1, 2, 3, 4, 5, 6]));
}

/* ------------------------------------------------------------ dark.json and S10 */

{
  const index = {
    order: ['L1-1', 'L1-2', 'L1-3'],
    totalBytes: 9000,
    slides: { 'L1-1': { width: 1280, height: 720 }, 'L1-2': { width: 1280, height: 720 }, 'L1-3': { width: 1280, height: 720 } },
  };
  const good: DarkJson = { v: DARK_VERSION, stamp: darkStamp(index), source: { L1: 'pdf' }, slides: { 'L1-1': 'keep', 'L1-2': { img: [[0, 0, 1280, 719], [928, 0, 307, 73]], cut: [[0, 450, 1280, 270]] } } };
  const text = formatDarkJson(good);
  ok('dark.json: one slide a line', text.split('\n').filter((l) => l.startsWith('  "L1-')).length === 2, text);
  const back = JSON.parse(text);
  ok('dark.json: reads back equal', show(back) === show(good), text);
  ok('S10: a good file passes', checkDarkMeta(index, back, undefined).length === 0, show(checkDarkMeta(index, back, undefined)));
  ok('S10: a good override passes', checkDarkMeta(index, back, { 'L1-3': 'fold', 'L1-1': { img: [[0, 0, 10, 10]] }, 'L1-2': 'keep' }).length === 0);
  const has = (msgs: string[], re: RegExp) => msgs.some((m) => re.test(m));
  ok('S10: missing', has(checkDarkMeta(index, undefined, undefined), /missing.*--dark-meta/));
  ok('S10: not JSON', has(checkDarkMeta(index, new Error('bad'), undefined), /not valid JSON/));
  ok('S10: old version', has(checkDarkMeta(index, { ...good, v: DARK_VERSION + 1 }, undefined), /version/));
  ok('S10: wrong stamp', has(checkDarkMeta(index, { ...good, stamp: '3:1' }, undefined), /stamp/));
  ok('S10: unknown slide in dark.json', has(checkDarkMeta(index, { ...good, slides: { 'L9-1': 'keep' } }, undefined), /L9-1 is not a slide/));
  ok('S10: "fold" is an override only', has(checkDarkMeta(index, { ...good, slides: { 'L1-3': 'fold' } }, undefined), /"fold"/));
  ok('S10: unknown slide in notes.json dark', has(checkDarkMeta(index, good, { 'L2-4': 'keep' }), /notes\.json.*L2-4 is not a slide/));
  ok('S10: rectangle outside the slide', has(checkDarkMeta(index, good, { 'L1-1': { img: [[1300, 0, 10, 10]] } }), /touch the 1280 x 720 slide/));
  ok('S10: rectangle not integers', planProblems({ box: [[1.5, 0, 10, 10]] }, 1280, 720, true).length === 1);
  ok('S10: rectangle of three numbers', planProblems({ cut: [[0, 0, 10]] }, 1280, 720, true).length === 1);
  ok('S10: zero width', planProblems({ img: [[0, 0, 0, 10]] }, 1280, 720, true).length === 1);
  ok('S10: unknown list', planProblems({ pic: [] }, 1280, 720, true).length === 1);
  ok('S10: a bad word', planProblems('dark', 1280, 720, true).length === 1 && planProblems(['keep'], 1280, 720, true).length === 1);
  ok('S10: a rectangle partly outside is fine', planProblems({ img: [[-5, 700, 100, 100]] }, 1280, 720, false).length === 0);
}

console.log(`slide-dark.check: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
