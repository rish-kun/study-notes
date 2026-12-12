// Measurements for the M2 port (ratings/pdf-dark/impl/M2-PORT.md). Not a
// check. From the subject folder (comparc-a or comparc-b):
//
//   node ../comparc-a/ratings/pdf-dark/impl/perf/m2.bench.ts [web-app dir] [--cold]
//
// Needs dwebp. Times, in node, the transform's main thread work as
// lib/slideDarkUrl.ts make() schedules it, every slide in deck order, full
// size and the 384 px thumbnail, both palettes, one shared pass per palette:
//
//   pass     the whole pass (M2: the region map, then the rows), as one call
//   step     the longest single step() call
//   task     the longest task of the pass when it is cut as make() cuts it:
//            steps of PASS_ROWS rows, a yield once PASS_SLICE ms have passed
//   tasks    how many tasks the pass took
//   M        M's pass (getDarkenerM, the 'canvas-noisy' path), as one call
//
// --cold: the palette set up in a fresh process (no rim table yet), cut as
// make() and prepare() cut it: prepareRim slices of RIM_SLICE entries, then
// getDarkener. Reports the slices and the first slide.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const cold = args.includes('--cold');
const WEB = path.resolve(args.find((a) => !a.startsWith('--')) ?? 'web-app');
const SLIDES_DIR = path.join(WEB, '../web-content/slides');
const SD = await import(path.join(WEB, 'src/lib/slideDark.ts'));
const PX = await import(path.join(WEB, 'src/lib/slidePixels.ts'));
// the constants of slideDarkUrl.ts (read from its source, so they cannot drift)
const urlSrc = fs.readFileSync(path.join(WEB, 'src/lib/slideDarkUrl.ts'), 'utf8');
const constant = (name: string) => Number(new RegExp(`const ${name} = (\\d+)`).exec(urlSrc)![1]);
const RIM_SLICE = constant('RIM_SLICE'), PASS_ROWS = constant('PASS_ROWS'), PASS_SLICE = constant('PASS_SLICE');

const order = (k: string) => {
  const m = /^L(\d+)-(\d+)$/.exec(k);
  return m ? Number(m[1]) * 10000 + Number(m[2]) : 0;
};
const keys = fs.readdirSync(SLIDES_DIR).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort((a, b) => order(a) - order(b));
const plans = JSON.parse(fs.readFileSync(path.join(SLIDES_DIR, 'dark.json'), 'utf8')).slides;
const now = () => performance.now();

function load(key: string) {
  const buf = execFileSync('dwebp', ['-quiet', path.join(SLIDES_DIR, `${key}.webp`), '-ppm', '-o', '-'], { maxBuffer: 1 << 28 });
  let q = 0, nl = 0;
  while (nl < 3) if (buf[q++] === 10) nl++;
  const [, w, h] = buf.toString('latin1', 0, q).split(/\s+/).map(Number);
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let p = 0; p < w * h; p++) {
    rgba[p * 4] = buf[q + p * 3]; rgba[p * 4 + 1] = buf[q + p * 3 + 1]; rgba[p * 4 + 2] = buf[q + p * 3 + 2]; rgba[p * 4 + 3] = 255;
  }
  return { w, h, rgba };
}

/** One pass cut as make() cuts it: { total, step (longest call), task (longest task), tasks }. */
function cut(pass: any, src: Uint8ClampedArray, w: number, h: number, plan: unknown) {
  let t = now();
  const run = pass.start(src, src, w, h, plan);
  const first = now() - t;
  let total = first, task = first, step = first, tasks = 1;
  let slice = first;
  for (let done = false; !done; ) {
    t = now();
    done = run.step(PASS_ROWS);
    const d = now() - t;
    total += d; slice += d;
    if (d > step) step = d;
    if (!done && slice >= PASS_SLICE) {
      if (slice > task) task = slice;
      tasks++;
      slice = 0;
    }
  }
  if (slice > task) task = slice;
  return { total, step, task, tasks };
}

const srt = (v: number[]) => [...v].sort((x, y) => x - y);
const q = (v: number[], f: number) => srt(v)[Math.min(v.length - 1, Math.floor(v.length * f))];
const row = (name: string, v: number[], ks: string[], unit = 'ms') => {
  const mx = Math.max(...v);
  const d = unit === 'ms' ? 1 : 0;
  return `${name.padEnd(30)} median ${q(v, 0.5).toFixed(d).padStart(5)}  p95 ${q(v, 0.95).toFixed(d).padStart(5)}  max ${mx.toFixed(d).padStart(5)} ${unit} (${ks[v.indexOf(mx)]})`;
};

if (cold) {
  // a fresh process per palette, as the page meets it
  for (const pal of ['dark', 'night']) {
    if (process.env.BENCH_PAL && process.env.BENCH_PAL !== pal) continue;
    if (!process.env.BENCH_PAL) {
      const out = execFileSync(process.execPath, [new URL(import.meta.url).pathname, WEB, '--cold'], { env: { ...process.env, BENCH_PAL: pal }, encoding: 'utf8' });
      process.stdout.write(out);
      continue;
    }
    const slices: number[] = [];
    for (;;) {
      const t = now();
      const done = SD.prepareRim(pal, RIM_SLICE);
      slices.push(now() - t);
      if (done) break;
    }
    let t = now();
    const pass = SD.getDarkener(pal);
    const memo = now() - t;
    const s = load('L12-8');
    const c = cut(pass, s.rgba, s.w, s.h, plans['L12-8']);
    console.log(`cold ${pal}: rims in ${slices.length} slices of ${RIM_SLICE}, ${slices.reduce((a, b) => a + b, 0).toFixed(1)} ms in all, longest ${Math.max(...slices).toFixed(1)} ms; getDarkener after ${memo.toFixed(1)} ms; first slide L12-8 (cold memos): pass ${c.total.toFixed(1)} ms in ${c.tasks} tasks, longest task ${c.task.toFixed(1)} ms, longest step ${c.step.toFixed(1)} ms`);
  }
  process.exit(0);
}

for (const pal of ['dark', 'night']) while (!SD.prepareRim(pal, 100000));
const R: Record<string, Record<string, number[]>> = {};
const add = (k: string, n: string, v: number) => ((R[k] ??= {})[n] ??= []).push(v);
for (const key of keys) {
  const s = load(key);
  const tw = 384, th = Math.round((tw * s.h) / s.w);
  const thumb = PX.areaDownscale(s.rgba, s.w, s.h, tw, th);
  for (const pal of ['dark', 'night']) {
    for (const [size, src, w, h, plan] of [
      ['full', s.rgba, s.w, s.h, plans[key]],
      ['thumb', thumb, tw, th, SD.scalePlan(plans[key], tw / s.w, th / s.h, tw, th)],
    ] as const) {
      const k = `${pal} ${size}`;
      // the whole pass as one call, on a copy (the timing of the pass itself)
      const a = src.slice();
      let t = now();
      SD.getDarkener(pal)(a, a, w, h, plan);
      add(k, 'pass', now() - t);
      const b = src.slice();
      const c = cut(SD.getDarkener(pal), b, w, h, plan);
      add(k, 'task', c.task); add(k, 'step', c.step); add(k, 'tasks', c.tasks);
      const m = src.slice();
      t = now();
      SD.getDarkenerM(pal)(m, m, w, h, plan);
      add(k, 'M', now() - t);
    }
  }
}
console.log(`${keys.length} slides; PASS_ROWS ${PASS_ROWS}, PASS_SLICE ${PASS_SLICE} ms`);
for (const [k, r] of Object.entries(R)) {
  console.log(`\n${k}`);
  console.log(row('M2 pass, one call', r.pass, keys));
  console.log(row('M2 longest step() call', r.step, keys));
  console.log(row('M2 longest task, cut as make()', r.task, keys));
  console.log(row('M2 tasks', r.tasks, keys, 'tasks'));
  console.log(row('M pass, one call', r.M, keys));
}
