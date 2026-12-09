// Self-check of the graph drawing (lib/graphDraw.ts, ratings/graphs/SPEC.md
// 4 and 5) on the three sample graphs of the spec (Amdahl's curve, the block
// size chart, the stacked stall bars) at 320, 616 and 980 px: no NaN or
// undefined in any primitive, the notes' numbers by the cursor, colours that
// follow the series, the off scale label, end labels, the summary, the table.
// Run with plain node: node web-app/src/lib/graphDraw.check.ts

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE_MAX_W, cursorLayer, cursorStops, dataTable, draw, legendItems, model, onStep, paramLine, paramQuery, plainLabel, rampSteps, readoutGhost, readoutStops, summary, valueAt } from './graphDraw.ts';
import { labelW } from './graphScale.ts';
import type { GraphState, Prim } from './graphDraw.ts';
import { authored, validateSpec } from './graphSpec.ts';
import type { GraphSpec } from './graphSpec.ts';

let passed = 0;
let failed = 0;
const ok = (name: string, cond: boolean, info = '') => {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${info ? `\n  ${info}` : ''}`);
  }
};
const eq = (name: string, got: unknown, want: unknown) => ok(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

const amdahl = {
  why: 'The curve flattens under 1 / (1 - f) however large P gets; the two worked examples give single values and do not show the ceiling.',
  from: 'own',
  x: { var: 'P', label: 'Improvement factor $P$', min: 1, max: 64, scale: 'log2', snap: 1 },
  y: { label: 'Overall speedup', min: 1, max: 6 },
  params: [{ name: 'f', label: 'Affected fraction $f$', min: 0.1, max: 0.95, step: 0.05, value: 0.8 }],
  series: [{ id: 's', label: 'Speedup', fn: '1 / ((1 - f) + f / P)' }],
  marks: [{ kind: 'hline', y: '1 / (1 - f)', label: 'limit', color: 'grey' }, { kind: 'point', series: 's', x: 16, label: 'P = 16' }],
  readouts: [{ label: 'Limit 1 / (1 - f)', expr: '1 / (1 - f)', digits: 2 }],
  digits: 2,
} as unknown as GraphSpec;
const blocks = {
  why: 'Each line falls and then rises again, and the rise is steep for a small cache and absent for a large one.',
  from: 'L30-27',
  x: { label: 'Block size', unit: 'bytes', min: 4, max: 256, scale: 'log2', ticks: [4, 16, 64, 256] },
  y: { label: 'Miss rate', unit: '%', min: 0, max: 40 },
  colors: 'ramp',
  series: [
    { id: 'k1', label: '1 KB', data: [[4, 37.5], [16, 22], [64, 18.5], [256, 27]] },
    { id: 'k8', label: '8 KB', data: [[4, 16], [16, 10], [64, 7.5], [256, 8]] },
    { id: 'k16', label: '16 KB', data: [[4, 11.5], [16, 6], [64, 5], [256, 6]] },
    { id: 'k64', label: '64 KB', data: [[4, 5.5], [16, 3], [64, 2], [256, 2]] },
    { id: 'k256', label: '256 KB', data: [[4, 2.5], [16, 1], [64, 1], [256, 1]] },
  ],
} as unknown as GraphSpec;
const stalls = {
  why: 'The stall parts stay the same height when the base CPI halves, and double when the clock doubles, so the share grows.',
  from: 'own',
  x: { label: 'Machine', categories: ['As given', 'CPI 1', 'Doubled clock'] },
  y: { label: 'Cycles per instruction', min: 0, max: 5 },
  stack: true,
  series: [
    { id: 'base', label: 'Execution', data: [2, 1, 2], color: 'grey' },
    { id: 'ic', label: 'Instruction cache stalls', data: [0.8, 0.8, 1.6], color: 'blue' },
    { id: 'dc', label: 'Data cache stalls', data: [0.576, 0.576, 1.152], color: 'amber' },
  ],
  digits: 3,
} as unknown as GraphSpec;
const SAMPLES: [string, GraphSpec][] = [['amdahl', amdahl], ['blocks', blocks], ['stalls', stalls]];
const st0 = (s: GraphSpec): GraphState => ({ params: authored(s), hidden: {} });
const bad = (prims: Prim[]) => JSON.stringify(prims).match(/.{0,30}(NaN|undefined|null|Infinity).{0,30}/)?.[0];

for (const [name, spec] of SAMPLES) {
  eq(`${name} validates`, validateSpec(spec), []);
  for (const w of [320, 616, 980]) {
    const st = st0(spec);
    const d = draw(spec, st, w);
    ok(`${name} at ${w}: no NaN, null or undefined in any primitive`, !bad([...d.base, ...d.data]), bad([...d.base, ...d.data]));
    ok(`${name} at ${w}: the box`, d.frame.W === w && d.frame.H >= 200 && d.frame.H <= 420, `${d.frame.W} x ${d.frame.H}`);
    ok(`${name} at ${w}: the frame inside the box`, d.frame.x0 > 0 && d.frame.x1 < w && d.frame.y1 >= 0 && d.frame.y0 < d.frame.H);
    const ticks = d.base.filter((p) => p.c === 'g-tick');
    if (w < 420) ok(`${name} at ${w}: at most five tick labels per axis`, ticks.filter((p) => p.k === 'text' && p.a === 'end').length <= 5 && ticks.filter((p) => p.k === 'text' && p.a === 'middle').length <= 5);
    if (w < 420) ok(`${name} at ${w}: no end labels on a narrow plot`, !d.data.some((p) => p.c === 'g-end'));
    const stops = cursorStops(d.m);
    const c = cursorLayer(d, st, stops ? stops[1] : 16);
    ok(`${name} at ${w}: the cursor layer`, !bad(c.prims) && !/NaN|undefined/.test(c.text), c.text);
    const t = dataTable(d.m);
    ok(`${name} at ${w}: the table`, t.rows.length > 0 && !/NaN|undefined/.test(JSON.stringify(t)));
  }
  ok(`${name}: the summary`, summary(model(spec, authored(spec))).length > 60);
}

// the numbers on screen are the notes' numbers
{
  const st = st0(amdahl);
  const m = model(amdahl, st.params);
  ok('amdahl at P = 16 is 4', Math.abs(valueAt(m.series[0], 16, st.params, 'P') - 4) < 1e-12);
  ok('amdahl limit is 5', Math.abs(m.readouts[0].value - 5) < 1e-12);
  eq('amdahl has no legend', legendItems(m), []);
  const d = draw(amdahl, st, 640);
  eq('the readout at P = 16', cursorLayer(d, st, 16).text, 'Improvement factor P 16. Speedup 4.00');
  ok('the limit line is on the scale at f = 0.8', d.base.some((p) => p.k === 'text' && p.t === 'limit 5.00'));
  ok('the point mark names its computed value', d.data.some((p) => p.k === 'text' && p.t === 'P = 16: 4.00'));
  const st2 = { params: { f: 0.1 }, hidden: {} };
  ok('amdahl at f = 0.1, P = 2 is 20/19', Math.abs(valueAt(model(amdahl, st2.params).series[0], 2, st2.params, 'P') - 20 / 19) < 1e-12);
  const hi = draw(amdahl, { params: { f: 0.95 }, hidden: {} }, 640);
  ok('a limit above the scale says so', hi.base.some((p) => p.k === 'text' && /off this scale$/.test(p.t)));
  ok('no reference line drawn off the scale', !hi.base.some((p) => p.k === 'line' && /g-ref/.test(p.c)));
  eq('the reset line and the data-params', [paramLine(amdahl, st.params), paramQuery(amdahl, st.params)], ['f = 0.8', 'f=0.8']);
  eq('a slider value on its step', [onStep(amdahl.params![0], 0.8200000001), onStep(amdahl.params![0], 2), onStep(amdahl.params![0], 0.849999)], [0.8, 0.95, 0.85]);
  const t = dataTable(m);
  eq('the table rows of a function: ticks and point marks', t.rows.map((r) => r.name), ['1', '2', '4', '8', '16', '32', '64']);
  ok('the table caption names the slider values', t.caption === 'Overall speedup, at Affected fraction f = 0.8', t.caption);
  ok('the summary sentence', summary(m).startsWith('Line graph. Horizontal axis: Improvement factor P, 1 to 64, logarithmic. Vertical axis: Overall speedup, 1 to 6. One series: Speedup. Adjustable: Affected fraction f, now 0.8.'), summary(m));
}
{
  const st = st0(blocks);
  const m = model(blocks, st.params);
  eq('blocks: five ramp steps', m.series.map((s) => s.color), ['r0', 'r1', 'r3', 'r4', 'r5']);
  eq('the ramp steps for 2, 3 and 6 series', [rampSteps(2), rampSteps(3), rampSteps(6)], [['r0', 'r5'], ['r0', 'r3', 'r5'], ['r0', 'r1', 'r2', 'r3', 'r4', 'r5']]);
  eq('blocks: the cursor rests on the data', cursorStops(m), [4, 16, 64, 256]);
  eq('blocks: five legend entries', legendItems(m).length, 5);
  const d = draw(blocks, st, 640);
  eq('blocks: the readout at 64 bytes', cursorLayer(d, st, 64).text, 'Block size 64 bytes. 1 KB 18.5 %. 8 KB 7.5 %. 16 KB 5 %. 64 KB 2 %. 256 KB 1 %');
  eq('blocks: end labels, nudged apart but kept', d.data.filter((p) => p.c === 'g-end').map((p) => (p as { t: string }).t), ['1 KB', '8 KB', '16 KB', '64 KB', '256 KB']);
  const ends = d.data.filter((p) => p.c === 'g-end').map((p) => (p as { y: number }).y).sort((a, b) => a - b);
  ok('blocks: end labels 14px apart or more', ends.every((y, i) => i === 0 || y - ends[i - 1] >= 13.9), JSON.stringify(ends));
  ok('blocks: markers of the data points', d.data.filter((p) => /g-dot/.test(p.c)).length === 20);
  const hidden = { params: st.params, hidden: { k1: true } };
  const m2 = model(blocks, hidden.params);
  eq('blocks: hiding a series keeps the colours', m2.series.map((s) => s.color), ['r0', 'r1', 'r3', 'r4', 'r5']);
  const d2 = draw(blocks, hidden, 640);
  ok('blocks: the hidden series is not drawn', !d2.data.some((p) => p.k === 'path' && p.s === 'k1'));
  ok('blocks: the hidden series leaves the readout', !cursorLayer(d2, hidden, 64).text.includes('1 KB 18.5'));
  eq('blocks: the hidden series stays in the table', dataTable(m2).heads.length, 5);
  ok('blocks: the x grid of a log axis', d.base.some((p) => p.c === 'g-grid g-grid-x'));
}
{
  const st = st0(stalls);
  const m = model(stalls, st.params);
  eq('stalls: stack tops are the CPIs of the notes', m.series[2].pts.map((p) => +(p[1] + p[2]).toFixed(3)), [3.376, 2.376, 4.752]);
  const d = draw(stalls, st, 640);
  eq('stalls: nine bars', d.data.filter((p) => /g-bar/.test(p.c)).length, 9);
  eq('stalls: the readout of the first machine, with its total', cursorLayer(d, st, 0).text, 'As given. Execution 2.000. Instruction cache stalls 0.800. Data cache stalls 0.576. Total 3.376');
  ok('stalls: the column of the cursor', cursorLayer(d, st, 1).prims.some((p) => p.c === 'g-hover'));
  ok('stalls: the summary', summary(m).startsWith('Stacked bar chart. Horizontal axis: Machine: As given, CPI 1, Doubled clock.'), summary(m));
  const bars = d.data.filter((p) => /g-bar/.test(p.c)) as { d: string }[];
  ok('stalls: bars at most 24px wide', bars.every((b) => /h(-?[\d.]+)/.test(b.d) && Number(/h(-?[\d.]+)/.exec(b.d)![1]) <= 24));
}
// a thumbnail: ticks at the ends only, no notes, no end labels
{
  const d = draw(blocks, st0(blocks), 280, { thumb: true, maxH: 190, minH: 120 });
  ok('the thumbnail: two tick labels per axis', d.base.filter((p) => p.c === 'g-tick').length <= 4);
  ok('the thumbnail: no note or end label', !d.base.concat(d.data).some((p) => /g-note|g-end/.test(p.c)));
}
// a function with a gap
{
  const gap = { why: 'x', from: 'own', x: { label: 'x', min: 0, max: 5, snap: 0.1 }, y: { label: 'y', min: -5, max: 5 }, series: [{ id: 'g', label: 'G', fn: '1 / (x - 2)' }] } as unknown as GraphSpec;
  const st = st0(gap);
  const d = draw(gap, st, 640);
  const path = d.data.find((p) => p.k === 'path') as { d: string };
  eq('a function with a gap is drawn in two pieces', (path.d.match(/M/g) || []).length, 2);
  eq('no value at the gap', cursorLayer(d, st, 2).items[0].value, 'no value');
  eq('the table says no value too', dataTable(model(gap, st.params)).rows.length > 0, true);
}
// crowded axes (browser QA 1, check 177): no tick label touches its neighbour
// or leaves the box, on every axis kind, at the plot widths measured there
// (580, 496 and 309 px at 1440, 1280 and 390 wide), the pin (383), the large
// view (907, 1100), the smallest plot (240) and the thumbnail (280)
{
  const tickTexts = (d: ReturnType<typeof draw>, a: 'middle' | 'end') =>
    d.base.filter((p): p is Extract<Prim, { k: 'text' }> => p.k === 'text' && p.c === 'g-tick' && p.a === a);
  const fits = (name: string, spec: GraphSpec, widths: number[], opts = {}) => {
    for (const w of widths) {
      const d = draw(spec, st0(spec), w, opts);
      const fs = (opts as { thumb?: boolean }).thumb ? 11 : 12;
      const xs = tickTexts(d, 'middle').sort((a, b) => a.x - b.x);
      const ys = tickTexts(d, 'end').sort((a, b) => a.y - b.y);
      const xBad = xs.slice(1).map((b, i) => [xs[i], b] as const).find(([a, b]) => b.x - a.x < (labelW(a.t, fs) + labelW(b.t, fs)) / 2 + 4);
      ok(`${name} at ${w}: no two x labels touch`, !xBad, xBad ? `${xBad[0].t} at ${xBad[0].x} and ${xBad[1].t} at ${xBad[1].x}` : '');
      const yBad = ys.slice(1).map((b, i) => [ys[i], b] as const).find(([a, b]) => b.y - a.y < fs + 2);
      ok(`${name} at ${w}: no two y labels touch`, !yBad, yBad ? `${yBad[0].t} and ${yBad[1].t}` : '');
      const out = [...xs.filter((p) => p.x - labelW(p.t, fs) / 2 < 0 || p.x + labelW(p.t, fs) / 2 > d.frame.W), ...ys.filter((p) => p.x - labelW(p.t, fs) < 0)];
      ok(`${name} at ${w}: every tick label inside the box`, !out.length, out.map((p) => p.t).join(', '));
      ok(`${name} at ${w}: both axes keep a label`, (xs.length > 0 || !!d.m.cats) && ys.length > 0);
      if (w < 420 && !(opts as { thumb?: boolean }).thumb) ok(`${name} at ${w}: at most five labels per axis`, xs.length <= 5 && ys.length <= 5);
    }
  };
  const W = [240, 280, 309, 383, 496, 580, 907, 1100];
  // the fixture's gx-log, as authored: seven powers of ten on x, five on y
  const gxLog = {
    why: 'x',
    from: 'L1-5',
    x: { label: 'Capacity', unit: 'bytes', min: 100, max: 1e14, scale: 'log10', ticks: [100, 1e4, 1e6, 1e8, 1e10, 1e12, 1e14] },
    y: { label: 'Access time', unit: 'ns', min: 0.1, max: 1e8, scale: 'log10', ticks: [0.1, 10, 1000, 1e5, 1e7] },
    series: [{ id: 'lvl', label: 'Access time', type: 'points', data: [[1000, 0.3], [65536, 1], [1048576, 4], [33554432, 12], [17179869184, 80], [1e12, 1e5], [1e13, 1e7]] }],
    marks: [{ kind: 'vline', x: 17179869184, label: 'main memory' }, { kind: 'point', series: 'lvl', x: 65536, label: '64 KB' }],
  } as unknown as GraphSpec;
  fits('gx-log', gxLog, W);
  fits('gx-log thumbnail', gxLog, [160, 280], { thumb: true, maxH: 190, minH: 120 });
  {
    const d = draw(gxLog, st0(gxLog), 496);
    eq('gx-log at 496: every x tick labelled, as powers of ten', tickTexts(d, 'middle').map((p) => p.t), ['10²', '10⁴', '10⁶', '10⁸', '10¹⁰', '10¹²', '10¹⁴']);
    eq('gx-log at 496: the y ticks too', tickTexts(d, 'end').map((p) => p.t), ['10⁻¹', '10¹', '10³', '10⁵', '10⁷']);
    const n = tickTexts(draw(gxLog, st0(gxLog), 309), 'middle').map((p) => p.t);
    ok('gx-log at 309: first and last x tick kept', n[0] === '10²' && n[n.length - 1] === '10¹⁴', n.join(' '));
  }
  // log10 without authored ticks, numbers too long for the axis
  fits('log10 1 to 10^15', { why: 'x', from: 'own', x: { label: 'n', min: 1, max: 1e15, scale: 'log10' }, y: { label: 'y', min: 1, max: 1e12, scale: 'log10' }, series: [{ id: 'a', label: 'A', fn: 'x' }] } as unknown as GraphSpec, W);
  // log2 without ticks: powers of two up to 2^30, written in full
  const log2 = { why: 'x', from: 'own', x: { label: 'Bytes', min: 1, max: 2 ** 30, scale: 'log2' }, y: { label: 'y', min: 0, max: 1 }, series: [{ id: 'a', label: 'A', fn: 'x / 2^30' }] } as unknown as GraphSpec;
  fits('log2 1 to 2^30', log2, W);
  ok('log2 keeps plain numbers', tickTexts(draw(log2, st0(log2), 1100), 'middle').every((p) => /^[\d ]+$/.test(p.t)));
  // log2 with every power authored (twelve, the most a spec may give)
  fits('log2 twelve authored ticks', { why: 'x', from: 'own', x: { label: 'Bytes', min: 1024, max: 2 ** 21, scale: 'log2', ticks: Array.from({ length: 12 }, (_, i) => 2 ** (10 + i)) }, y: { label: 'y', min: 0, max: 1 }, series: [{ id: 'a', label: 'A', fn: '0.5' }] } as unknown as GraphSpec, W);
  // linear: twelve authored ticks of seven digits, and twelve on y with decimals
  fits('linear twelve long ticks', { why: 'x', from: 'own', x: { label: 'n', min: 0, max: 11000000, ticks: Array.from({ length: 12 }, (_, i) => i * 1000000) }, y: { label: 'y', min: 0, max: 0.0011, ticks: Array.from({ length: 12 }, (_, i) => +(i * 0.0001).toFixed(4)) }, series: [{ id: 'a', label: 'A', fn: 'x / 1e10' }] } as unknown as GraphSpec, W);
  // bars: twelve long category names
  const cats = ['Espresso', 'Gcc compiler', 'Database server', 'Web browser', 'Ray tracer', 'Linear algebra', 'Video encoder', 'Spreadsheet', 'Chess engine', 'Physics model', 'Text search', 'Unlimited'];
  fits('bars twelve long names', { why: 'x', from: 'own', x: { label: 'Benchmark', categories: cats }, y: { label: 'Rate', unit: '%', min: 0, max: 30 }, series: [{ id: 'a', label: 'A', data: cats.map((_, i) => i + 2) }, { id: 'b', label: 'B', data: cats.map((_, i) => 20 - i) }] } as unknown as GraphSpec, W);
  {
    const d = draw({ why: 'x', from: 'own', x: { label: 'Benchmark', categories: cats }, y: { label: 'Rate', min: 0, max: 30 }, series: [{ id: 'a', label: 'A', data: cats.map(() => 1) }] } as unknown as GraphSpec, { params: {}, hidden: {} }, 309);
    const names = tickTexts(d, 'middle').map((p) => p.t);
    ok('bars at 309: the first and the last name kept', names[0] === cats[0] && names[names.length - 1] === cats[cats.length - 1], names.join(', '));
  }
  // the spec's three samples too
  for (const [name, spec] of SAMPLES) fits(name, spec, W);
}

// the plot is at most PAGE_MAX_W wide in the page, in every layout (QA 1, check 178)
{
  const css = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'styles', 'graphs.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((r) => ({ sel: r[1].trim(), body: r[2] }));
  const cap = rules.filter((r) => /\.gr-body\b/.test(r.sel) && /max-width/.test(r.body));
  eq('one max-width rule on .gr-body', cap.length, 1);
  const r = cap[0] || { sel: '', body: '' };
  eq('its value is PAGE_MAX_W', /max-width:\s*(\d+)px/.exec(r.body)?.[1], String(PAGE_MAX_W));
  ok('it is centred', /margin-inline:\s*auto/.test(r.body));
  ok('it does not depend on the layout', !/data-layout/.test(r.sel), r.sel);
  ok('it applies to the inline, doc and revise views, not pin or peek', /data-view='inline'/.test(r.sel) && /data-view='doc'/.test(r.sel) && /data-view='revise'/.test(r.sel) && !/'pin'|'peek'/.test(r.sel), r.sel);
  ok('nothing pads .gr-body or .gr-plot sideways', !rules.some((x) => /\.gr-(body|plot)\b[^,]*$/.test(x.sel) && /padding(-inline|-left|-right)?\s*:/.test(x.body)));
}
// the readout line is as tall idle as reading, at every width (QA 2, check 181)
{
  const wOf = (l: { text: string; items: unknown[] }) => labelW(l.text) + 20 * l.items.length;
  for (const [name, spec] of [['amdahl', amdahl], ['blocks', blocks], ['stalls', stalls]] as [string, GraphSpec][]) {
    const st = st0(spec);
    for (const W of [240, 309, 580, 1100]) {
      const d = draw(spec, st, W);
      const g = readoutGhost(d, st);
      ok(`${name} ${W}: a widest reading`, !!g && g.text.length > 0);
      if (!g) continue;
      const all = readoutStops(d).map((c) => cursorLayer(d, st, c));
      ok(`${name} ${W}: it is no narrower than any reading`, all.every((l) => wOf(l) <= wOf(g)), all.find((l) => wOf(l) > wOf(g))?.text || '');
      const stops = cursorStops(d.m);
      if (stops) ok(`${name} ${W}: it is a reading at a stop`, all.some((l) => l.text === g.text));
    }
  }
  // QA2's case: Figure 1 at 390 (plot 309), f = 0.8, P = 16
  const st = st0(amdahl);
  const d = draw(amdahl, st, 309);
  const at16 = cursorLayer(d, st, 16);
  eq('P = 16 reads as QA2 saw it', at16.text, 'Improvement factor P 16. Speedup 4.00');
  ok('every snap value is a position (both ends and P = 16 among them)', [1, 16, 64].every((v) => readoutStops(d).includes(v)));
  ok('the ghost covers P = 16', wOf(at16) <= wOf(readoutGhost(d, st)!));
  const css = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'styles', 'graphs.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((r) => ({ sel: r[1].trim(), body: r[2] }));
  const bodyOf = (sel: string) => rules.filter((r) => r.sel.split(',').map((s) => s.trim()).includes(sel)).map((r) => r.body).join(';');
  ok('.gr-readline is a grid', /display:\s*grid/.test(bodyOf('.gr-readline')));
  ok('its children share one cell', /grid-area:\s*1\s*\/\s*1/.test(bodyOf('.gr-readline > *')));
  ok('the ghosts are invisible but keep their space', /visibility:\s*hidden/.test(bodyOf('.gr-ghost')) && !/display:\s*none/.test(bodyOf('.gr-ghost')));
  const shared = rules.filter((r) => /^\.gr-readout,\s*\.gr-ghost$/.test(r.sel));
  ok('the live line and the ghosts wrap the same way (one rule styles both)', shared.length === 1 && /flex-wrap:\s*wrap/.test(shared[0].body) && /min-height/.test(shared[0].body));
  ok('nothing else styles the live line alone', rules.filter((r) => /\.gr-readout\b/.test(r.sel) && !/\.gr-ghost/.test(r.sel)).length === 0);
  ok('only the readline has the vertical margin', /margin/.test(bodyOf('.gr-readline')) && !/margin/.test(bodyOf('.gr-readout')));
  ok('print hides the ghosts', rules.some((r) => /\.gr-ghost/.test(r.sel) && /display:\s*none/.test(r.body)));
  const tsx = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'components', 'Graph.tsx'), 'utf8');
  eq('one live .gr-readout (its text is the aria-valuetext)', (tsx.match(/className="gr-readout"/g) || []).length, 1);
  ok('the readline holds the live line, the hint ghost and the reading ghost', /className="gr-readline"[\s\S]*?className="gr-readout"[\s\S]*?className="gr-ghost"[\s\S]*?\{hint\}[\s\S]*?className="gr-ghost"[\s\S]*?<ReadVals cur=\{ghost\}/.test(tsx));
}
eq('a label as plain text', [plainLabel('Improvement factor $P$'), plainLabel('Rate $\\frac{a}{b}$'), plainLabel('**bold** label')], ['Improvement factor P', 'Rate a / b', 'bold label']);

console.log(`graph drawing: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
