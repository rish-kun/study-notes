// Self-check of the graph spec's structure test (lib/graphSpec.ts,
// ratings/graphs/SPEC.md 3.2 and 3.5): one passing spec per series type and
// one failing spec per kind of problem of G2, G3, G4, G6 and G8.
// Run with plain node: node web-app/src/lib/graphSpec.check.ts

import { LIMITS, authored, guardSpec, parseSpecSrc, seriesType, specWords, validateSpec, xVarOf } from './graphSpec.ts';
import type { GraphSpec } from './graphSpec.ts';

let passed = 0;
let failed = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a === b) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}\n  got:  ${a}\n  want: ${b}`);
  }
};
const ok = (name: string, cond: boolean, info = '') => {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${info ? `: ${info}` : ''}`);
  }
};
const rules = (spec: unknown) => [...new Set(validateSpec(spec).map((p) => p.rule))].sort();
const msgs = (spec: unknown) => validateSpec(spec).map((p) => p.msg).join(' | ');
const has = (name: string, spec: unknown, part: string) => {
  if (msgs(spec).includes(part)) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}: no message with "${part}" in: ${msgs(spec)}`);
  }
};

const WHY = 'The curve flattens under 1 / (1 - f) however large P gets; the worked values do not show that there is a ceiling.';
const amdahl = {
  why: WHY,
  from: 'own',
  x: { var: 'P', label: 'Improvement factor $P$', min: 1, max: 64, scale: 'log2', snap: 1 },
  y: { label: 'Overall speedup', min: 1, max: 6 },
  params: [{ name: 'f', label: 'Affected fraction $f$', min: 0.1, max: 0.95, step: 0.05, value: 0.8 }],
  series: [{ id: 's', label: 'Speedup', fn: '1 / ((1 - f) + f / P)' }],
  marks: [{ kind: 'hline', y: '1 / (1 - f)', label: 'limit', color: 'grey' }, { kind: 'point', series: 's', x: 16 }],
  readouts: [{ label: 'Limit', expr: '1 / (1 - f)', digits: 2 }],
  presets: [{ label: 'f = 0.1', set: { f: 0.1 } }],
  digits: 2,
};
const bars = {
  why: WHY,
  from: 'L25-8',
  x: { label: 'Benchmark', categories: ['gcc', 'li', 'eqntott'] },
  y: { label: 'Mispredictions', unit: '%' },
  series: [{ id: 'a', label: '4096 entries', data: [12, 10, 18] }, { id: 'b', label: 'Unlimited', data: [11, null, 18], color: 'grey' }],
};
const lines = {
  why: WHY,
  from: 'L30-27',
  x: { label: 'Block size', unit: 'bytes', min: 4, max: 256, scale: 'log2', ticks: [4, 16, 64, 256] },
  y: { label: 'Miss rate', unit: '%', min: 0, max: 40 },
  series: [{ id: 'k1', label: '1 KB', data: [[4, 37.5], [16, 22]] }],
};

/* ---------------------------------------------------------- passing specs */
eq('a function with a slider, marks, readouts and a preset', validateSpec(amdahl), []);
eq('bars over categories with a null', validateSpec(bars), []);
eq('points over categories', validateSpec({ ...bars, series: [{ id: 'p', label: 'P', type: 'points', data: [1, 2, 3] }] }), []);
eq('stacked bars', validateSpec({ ...bars, stack: true, y: { label: 'CPI', min: 0, max: 5 } }), []);
eq('data lines with ticks', validateSpec(lines), []);
eq('an area, a step and points on a numeric axis', validateSpec({ ...lines, series: [{ id: 'a', label: 'A', type: 'area', fn: 'x / 10' }, { id: 's', label: 'S', type: 'step', fn: 'ceil(x / 64)' }, { id: 'p', label: 'P', type: 'points', data: [[4, 1]] }] }), []);
eq('a ramp of six', validateSpec({ ...lines, colors: 'ramp', series: [1, 2, 3, 4, 5, 6].map((k) => ({ id: `c${k}`, label: `${k} KB`, data: [[4, k], [16, k / 2]] })) }), []);
eq('a domain', validateSpec({ ...lines, series: [{ id: 'f', label: 'F', fn: '1 / x', domain: [4, 64] }] }), []);
eq('band, vline and text marks', validateSpec({ ...lines, marks: [{ kind: 'band', x: [8, 32], label: 'b' }, { kind: 'vline', x: 64, label: 'v' }, { kind: 'text', x: 8, y: 30, label: 't' }] }), []);
eq('TeX with doubled backslashes', validateSpec({ ...lines, y: { ...lines.y, label: 'Rate $\\frac{a}{b}$' } }), []);

/* ---------------------------------------------------------- G2 */
eq('G2: an unknown top level field', rules({ ...amdahl, colour: 'blue' }), ['G2']);
eq('G2: an unknown series field', rules({ ...amdahl, series: [{ ...amdahl.series[0], width: 3 }] }), ['G2']);
eq('G2: an unknown axis field', rules({ ...amdahl, x: { ...amdahl.x, lable: 'x' } }), ['G2']);
eq('G2: an unknown parameter field', rules({ ...amdahl, params: [{ ...amdahl.params[0], default: 1 }] }), ['G2']);
eq('G2: an unknown mark field', rules({ ...amdahl, marks: [{ kind: 'hline', y: 2, label: 'l', width: 2 }] }), ['G2']);

/* ---------------------------------------------------------- G3 */
eq('G3: not an object', rules([1, 2]), ['G1']);
eq('G3: x missing', rules({ ...lines, x: undefined }), ['G3']);
eq('G3: min above max', rules({ ...lines, x: { ...lines.x, min: 300 } }), ['G3']);
eq('G3: a log scale from 0', rules({ ...amdahl, x: { ...amdahl.x, min: 0 } }), ['G3']);
eq('G3: fn and data together', rules({ ...amdahl, series: [{ id: 's', label: 'S', fn: 'f * P', data: [[1, 1]] }] }), ['G3']);
eq('G3: neither fn nor data', rules({ ...lines, series: [{ id: 's', label: 'S' }] }), ['G3']);
eq('G3: sliders need a fixed y range', rules({ ...amdahl, y: { label: 'Overall speedup' } }), ['G3']);
eq('G3: a value off its step', rules({ ...amdahl, params: [{ ...amdahl.params[0], value: 0.82 }] }), ['G3']);
eq('G3: a step that does not divide the range', rules({ ...amdahl, params: [{ ...amdahl.params[0], step: 0.07 }] }), ['G3']);
eq('G3: more than 200 steps', rules({ ...amdahl, params: [{ name: 'f', label: 'f', min: 0, max: 1, step: 0.001, value: 0.5 }] }), ['G3']);
eq('G3: bars without categories', rules({ ...lines, series: [{ id: 'b', label: 'B', type: 'bars', data: [[4, 1]] }] }), ['G3']);
eq('G3: bars of the wrong length', rules({ ...bars, series: [{ id: 'a', label: 'A', data: [1, 2] }] }), ['G3']);
eq('G3: data not in rising x', rules({ ...lines, series: [{ id: 'k', label: 'K', data: [[16, 1], [4, 2]] }] }), ['G3']);
eq('G3: a point mark names no series', rules({ ...amdahl, marks: [{ kind: 'point', series: 'zz', x: 4 }] }), ['G3']);
eq('G3: a colour that is not a hue name', rules({ ...lines, series: [{ ...lines.series[0], color: 'orange' }] }), ['G3']);
eq('G3: a ramp sets the colours', rules({ ...lines, colors: 'ramp', series: [{ ...lines.series[0], color: 'blue' }, { id: 'b', label: 'B', data: [[4, 1]] }] }), ['G3']);
eq('G3: a ramp of one series', rules({ ...lines, colors: 'ramp' }), ['G3']);
eq('G3: a preset off its range', rules({ ...amdahl, presets: [{ label: 'p', set: { f: 2 } }] }), ['G3']);
eq('G3: a preset of no parameter', rules({ ...amdahl, presets: [{ label: 'p', set: { g: 0.5 } }] }), ['G3']);
eq('G3: categories with a min', rules({ ...bars, x: { ...bars.x, min: 0 } }), ['G3']);
eq('G3: a parameter named like a function', rules({ ...amdahl, params: [{ ...amdahl.params[0], name: 'sqrt' }], series: [{ id: 's', label: 'S', fn: '1 / P' }], marks: [], readouts: [], presets: [] }), ['G3']);
eq('G3: stack without categories', rules({ ...lines, stack: true }), ['G3']);
eq('G3: ticks out of order', rules({ ...lines, x: { ...lines.x, ticks: [16, 4] } }), ['G3']);
eq('G3: aspect', rules({ ...lines, aspect: 'tall' }), ['G3']);
eq('G3: digits', rules({ ...lines, digits: 9 }), ['G3']);
eq('G3: a duplicate series id', rules({ ...lines, series: [lines.series[0], lines.series[0]] }), ['G3']);

/* ---------------------------------------------------------- G4 */
eq('G4: a series formula that does not compile', rules({ ...amdahl, series: [{ id: 's', label: 'S', fn: '1 / ((1 - f) + f / Q)' }] }), ['G4']);
has('G4: the position is named', { ...amdahl, series: [{ id: 's', label: 'S', fn: '1 / ((1 - f) + f / Q)' }] }, 'at character 20');
eq('G4: a mark formula that uses x', rules({ ...amdahl, marks: [{ kind: 'hline', y: 'P * f', label: 'l' }] }), ['G4']);
eq('G4: a control character (a single backslash)', rules({ ...lines, y: { ...lines.y, label: 'Rate $\frac{a}{b}$' } }), ['G4']);
has('G4: the control character message', { ...lines, y: { ...lines.y, label: 'Rate $\frac{a}{b}$' } }, 'two backslashes');

/* ---------------------------------------------------------- G6 */
eq('G6: six series in hues', rules({ ...lines, series: [1, 2, 3, 4, 5, 6].map((k) => ({ id: `s${k}`, label: `S${k}`, data: [[4, k]] })) }), ['G6']);
eq('G6: seven ramp steps', rules({ ...lines, colors: 'ramp', series: [1, 2, 3, 4, 5, 6, 7].map((k) => ({ id: `s${k}`, label: `S${k}`, data: [[4, k]] })) }), ['G6']);
eq('G6: 41 points', rules({ ...lines, series: [{ id: 'k', label: 'K', data: Array.from({ length: 41 }, (_, i) => [4 + i, i]) }] }), ['G6']);
eq('G6: four sliders', rules({ ...amdahl, params: ['a', 'b', 'c', 'd'].map((n) => ({ name: n, label: n, min: 0, max: 1, step: 0.5, value: 0 })), series: [{ id: 's', label: 'S', fn: 'a + b + c + d + P' }], marks: [], readouts: [], presets: [] }), ['G6']);
eq('G6: seven marks', rules({ ...lines, marks: Array.from({ length: 7 }, (_, i) => ({ kind: 'vline', x: 8 + i, label: `m${i}` })) }), ['G6']);
eq('the limits of SPEC 3.5', [LIMITS.series, LIMITS.ramp, LIMITS.points, LIMITS.params, LIMITS.marks, LIMITS.json], [5, 6, 40, 3, 6, 4000]);

/* ---------------------------------------------------------- G8 */
eq('G8: a slider wired to nothing', rules({ ...amdahl, series: [{ id: 's', label: 'S', fn: '1 / P' }], marks: [], readouts: [] }), ['G8']);
eq('G8: a slider used by a readout only is used', validateSpec({ ...amdahl, series: [{ id: 's', label: 'S', fn: '1 / P' }], marks: [] }), []);

/* ---------------------------------------------------------- the page's guard
   guardSpec passes every spec validateSpec passes (the page never draws a
   checked graph as broken) and refuses what would break the drawing. */
const passing = [
  amdahl,
  bars,
  { ...bars, series: [{ id: 'p', label: 'P', type: 'points', data: [1, 2, 3] }] },
  { ...bars, stack: true, y: { label: 'CPI', min: 0, max: 5 } },
  lines,
  { ...lines, series: [{ id: 'a', label: 'A', type: 'area', fn: 'x / 10' }, { id: 's', label: 'S', type: 'step', fn: 'ceil(x / 64)' }] },
  { ...lines, colors: 'ramp', series: [1, 2, 3, 4, 5, 6].map((k) => ({ id: `c${k}`, label: `${k} KB`, data: [[4, k], [16, k / 2]] })) },
  { ...lines, marks: [{ kind: 'band', x: [8, 32], label: 'b' }, { kind: 'vline', x: 64, label: 'v' }, { kind: 'text', x: 8, y: 30, label: 't' }] },
];
for (const [i, sp] of passing.entries()) eq(`guard passes checked spec ${i + 1}`, [validateSpec(sp).length, guardSpec(sp)], [0, '']);
// problems that only the checker reports leave the graph drawable
eq('guard: an unknown field is drawable', guardSpec({ ...amdahl, colour: 'blue' }), '');
eq('guard: an unused slider is drawable', guardSpec({ ...amdahl, series: [{ id: 's', label: 'S', fn: '1 / P' }], marks: [], readouts: [] }), '');
eq('guard: 41 points are drawable', guardSpec({ ...lines, series: [{ id: 'k', label: 'K', data: Array.from({ length: 41 }, (_, i) => [4 + i, i]) }] }), '');
// what would break the drawing is refused
const refused: [string, unknown][] = [
  ['not an object', [1]],
  ['no x', { ...lines, x: undefined }],
  ['min above max', { ...lines, x: { ...lines.x, min: 300 } }],
  ['a log scale from 0', { ...amdahl, x: { ...amdahl.x, min: 0 } }],
  ['a formula that does not compile', { ...amdahl, series: [{ id: 's', label: 'S', fn: '1 / ((1 - f) + f / Q)' }] }],
  ['a mark formula that uses x', { ...amdahl, marks: [{ kind: 'hline', y: 'P * f', label: 'l' }] }],
  ['sliders without a fixed y range', { ...amdahl, y: { label: 'Overall speedup' } }],
  ['fn and data together', { ...amdahl, series: [{ id: 's', label: 'S', fn: 'f * P', data: [[1, 1]] }] }],
  ['bars of the wrong length', { ...bars, series: [{ id: 'a', label: 'A', data: [1, 2] }] }],
  ['bars without categories', { ...lines, series: [{ id: 'b', label: 'B', type: 'bars', data: [[4, 1]] }] }],
  ['a point mark of no series', { ...amdahl, marks: [{ kind: 'point', series: 'zz', x: 4 }] }],
  ['marks not a list', { ...amdahl, marks: { kind: 'hline' } }],
];
for (const [name, sp] of refused) ok(`guard refuses: ${name}`, guardSpec(sp) !== '' && validateSpec(sp).length > 0, guardSpec(sp));
eq('parse the fence', [parseSpecSrc('{"a": 1}'), parseSpecSrc('[1]'), parseSpecSrc('{')], [{ a: 1 }, null, null]);

/* ---------------------------------------------------------- helpers */
eq('authored values', authored(amdahl as unknown as GraphSpec), { f: 0.8 });
eq('the x variable', [xVarOf(amdahl as unknown as GraphSpec), xVarOf(lines as unknown as GraphSpec)], ['P', 'x']);
eq('series types by default', [seriesType({ id: 'a', label: 'a' }, true), seriesType({ id: 'a', label: 'a' }, false)], ['bars', 'line']);
eq('the search words', specWords(amdahl as unknown as GraphSpec), 'Improvement factor $P$ Overall speedup Speedup Affected fraction $f$');

console.log(`graph specs: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
