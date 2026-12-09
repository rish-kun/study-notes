// Self-check of the prototype core. Run: node graph-core.check.mjs
// The cases here are the starting list for the app's graphExpr.check.ts,
// graphSpec.check.ts and graphScale.check.ts (SPEC.md section 12).
import { compile, validateSpec, makeScale, niceTicks, logTicks, fmt, sampleXs, sampleFn, snapX, autoRange, pathOf, decimalsFor } from './graph-core.mjs';

let passed = 0;
let failed = 0;
const eq = (name, got, want) => {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a === b) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}\n  got:  ${a}\n  want: ${b}`);
  }
};
const near = (name, got, want, tol = 1e-9) => {
  if (Math.abs(got - want) <= tol) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}: got ${got}, want ${want}`);
  }
};
const throws = (name, src, names, part) => {
  try {
    compile(src, names);
    failed++;
    console.log(`FAIL ${name}: compiled`);
  } catch (e) {
    if (String(e.message).includes(part)) passed++;
    else {
      failed++;
      console.log(`FAIL ${name}: message "${e.message}" lacks "${part}"`);
    }
  }
};
const ev = (src, env = {}) => compile(src, Object.keys(env)).fn(env);

// expressions: the numbers are the Comparc notes' own worked values
near('amdahl example 1', ev('1 / ((1 - f) + f / P)', { f: 0.1, P: 2 }), 20 / 19);
near('amdahl example 2', ev('1 / ((1 - f) + f / P)', { f: 0.8, P: 16 }), 4);
near('amdahl limit', ev('1 / (1 - f)', { f: 0.8 }), 5);
near('cpi with stalls', ev('base + (mi + 0.36 * md) * pen', { base: 2, mi: 0.02, md: 0.04, pen: 40 }), 3.376);
near('precedence', ev('2 + 3 * 4 ^ 2 / 8'), 8);
near('power is right associative', ev('2 ^ 3 ^ 2'), 512);
near('unary minus under a power', ev('-x ^ 2', { x: 3 }), -9);
near('minus of a negative', ev('2 - -3'), 5);
near('scientific', ev('1.5e3 + .5'), 1500.5);
near('functions', ev('max(1, min(x, 4)) + log2(8) + sqrt(16) + abs(-2)', { x: 9 }), 13);
near('if and comparison', ev('if(x <= 64, 0.5 * x, 32)', { x: 100 }), 32);
near('comparison value', ev('(x > 2) + (x == 3)', { x: 3 }), 2);
near('clamp', ev('clamp(x, 0, 1)', { x: 7 }), 1);
near('constants', ev('pi + e'), Math.PI + Math.E);
eq('uses', [...compile('a * x + 0 * pi', ['x', 'a', 'b']).uses].sort(), ['a', 'x']);
eq('division by zero is not finite', Number.isFinite(ev('1 / (x - 2)', { x: 2 })), false);

// nothing but the grammar gets in
throws('unknown name', 'window', ['x'], 'unknown name "window"');
throws('member access', 'x.constructor', ['x'], 'unexpected "."');
throws('call of a variable', 'x(1)', ['x'], 'unknown function "x"');
throws('prototype name', 'constructor', ['x'], 'unknown name "constructor"');
throws('prototype function', 'toString(1)', ['x'], 'unknown function "toString"');
throws('string', '"a"', ['x'], 'unexpected');
throws('assignment', 'x = 1', ['x'], 'unexpected "="');
throws('double star', 'x ** 2', ['x'], 'a ^ b');
throws('implicit product', '2 x', ['x'], 'unexpected "x"');
throws('arity', 'min(1)', ['x'], 'min takes 2 values');
throws('open bracket', '(1 + 2', ['x'], 'missing )');
throws('too long', 'x + '.repeat(60) + 'x', ['x'], 'longer than');
throws('too deep', '('.repeat(30) + 'x' + ')'.repeat(30), ['x'], 'nested too deeply');
throws('empty', '  ', ['x'], 'empty');

// scales and ticks
const lin = makeScale('linear', 0, 10, 0, 100);
near('linear to', lin.to(2.5), 25);
near('linear from', lin.from(25), 2.5);
const lg = makeScale('log2', 1, 64, 0, 600);
near('log2 to', lg.to(8), 300);
near('log2 from', lg.from(300), 8, 1e-9);
eq('nice ticks 0..6', niceTicks(0, 6), [0, 1, 2, 3, 4, 5, 6]);
eq('nice ticks 0..40', niceTicks(0, 40), [0, 10, 20, 30, 40]);
eq('nice ticks 1..6 by 4', niceTicks(1, 6, 4), [1, 2, 3, 4, 5, 6]);
eq('nice ticks 0..1', niceTicks(0, 1), [0, 0.2, 0.4, 0.6, 0.8, 1]);
eq('nice ticks 0..0.05', niceTicks(0, 0.05), [0, 0.01, 0.02, 0.03, 0.04, 0.05]);
eq('log2 ticks 1..64', logTicks(1, 64, 'log2'), [1, 2, 4, 8, 16, 32, 64]);
eq('log2 ticks 4..256', logTicks(4, 256, 'log2'), [4, 8, 16, 32, 64, 128, 256]);
eq('log2 ticks thinned', logTicks(1, 65536, 'log2', 6), [1, 8, 64, 512, 4096, 32768]);
eq('log10 ticks', logTicks(1000, 1e10, 'log10'), [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10]);
eq('auto range', autoRange([1.2, 37.5]), [0, 40]);
eq('auto range with zero', autoRange([2.4, 8.04], true), [0, 10]);

// numbers
eq('fmt 3 sig', [fmt(6.4), fmt(1.0526), fmt(3.376), fmt(0.0144), fmt(12345.6), fmt(100), fmt(-0)], ['6.4', '1.05', '3.38', '0.0144', '12 346', '100', '0']);
eq('fmt digits', [fmt(4, 2), fmt(1.0526, 3), fmt(2.365, 3)], ['4.00', '1.053', '2.365']);
eq('fmt no value', fmt(NaN), 'no value');
eq('decimals', [decimalsFor(0.05), decimalsFor(1), decimalsFor(0.5), decimalsFor(4), decimalsFor(0.001)], [2, 0, 1, 0, 3]);

// sampling
eq('snap grid', sampleXs({ min: 1, max: 5, snap: 1 }), [1, 2, 3, 4, 5]);
eq('even in log space', sampleXs({ min: 1, max: 64, scale: 'log2' }, 6).map((v) => +v.toFixed(6)), [1, 2, 4, 8, 16, 32, 64]);
eq('sample count', sampleXs({ min: 0, max: 1 }).length, 161);
const f = compile('1 / (x - 2)', ['x']).fn;
eq('a gap where the function has no value', sampleFn(f, 'x', [1, 2, 3], {}).map((p) => (Number.isNaN(p[1]) ? 'gap' : p[1])), [-1, 'gap', 1]);
eq('domain', sampleFn(compile('x', ['x']).fn, 'x', [1, 2, 3], {}, [2, 3]).map((p) => (Number.isNaN(p[1]) ? 'gap' : p[1])), ['gap', 2, 3]);
eq('snap to grid', [snapX({ min: 1, max: 64, snap: 1 }, 15.6), snapX({ min: 1, max: 64, snap: 1 }, 99)], [16, 64]);
eq('snap to data', snapX({ min: 4, max: 256 }, 50, [4, 16, 64, 256]), 64);
eq('path with a gap', pathOf([[0, 0], [1, 1], [2, NaN], [3, 3]], (v) => v * 10, (v) => 100 - v * 10), 'M0 100L10 90M30 70');
eq('step path', pathOf([[0, 0], [1, 1]], (v) => v * 10, (v) => 100 - v * 10, true), 'M0 100H10V90');

// specs
const amdahl = {
  why: 'The curve flattens towards 1 / (1 - f) however large P gets; four worked values do not show that there is a ceiling or how early the curve bends.',
  from: 'own',
  x: { var: 'P', label: 'Improvement factor $P$', min: 1, max: 64, scale: 'log2', snap: 1 },
  y: { label: 'Overall speedup', min: 1, max: 6 },
  params: [{ name: 'f', label: 'Affected fraction $f$', min: 0.1, max: 0.95, step: 0.05, value: 0.8 }],
  series: [{ id: 's', label: 'Speedup', fn: '1 / ((1 - f) + f / P)' }],
  marks: [{ kind: 'hline', y: '1 / (1 - f)', label: 'limit', color: 'grey' }, { kind: 'point', series: 's', x: 16 }],
  readouts: [{ label: 'Limit', expr: '1 / (1 - f)', digits: 2 }],
};
eq('a good spec has no problems', validateSpec(amdahl), []);
const rules = (spec) => [...new Set(validateSpec(spec).map((p) => p.rule))].sort();
eq('unknown field', rules({ ...amdahl, colour: 'blue' }), ['G2']);
eq('unknown series field', rules({ ...amdahl, series: [{ ...amdahl.series[0], width: 3 }] }), ['G2']);
eq('bad expression', rules({ ...amdahl, series: [{ id: 's', label: 'S', fn: '1 / ((1 - f) + f / Q)' }] }), ['G4']);
eq('unused slider', rules({ ...amdahl, series: [{ id: 's', label: 'S', fn: '1 / P' }], marks: [], readouts: [] }), ['G8']);
eq('too many series', rules({ ...amdahl, params: [], marks: [], readouts: [], series: [1, 2, 3, 4, 5, 6].map((k) => ({ id: `s${k}`, label: `S${k}`, fn: `P * ${k}` })) }), ['G6']);
eq('fn and data together', rules({ ...amdahl, series: [{ id: 's', label: 'S', fn: 'f * P', data: [[1, 1]] }] }), ['G3']);
eq('parameters need a fixed y range', rules({ ...amdahl, y: { label: 'Overall speedup' } }), ['G3']);
eq('value off its step', rules({ ...amdahl, params: [{ ...amdahl.params[0], value: 0.82 }] }), ['G3']);
eq('log scale from zero', rules({ ...amdahl, x: { ...amdahl.x, min: 0 } }), ['G3']);
const bars = {
  why: 'x',
  from: 'L25-8',
  x: { label: 'Benchmark', categories: ['gcc', 'li', 'eqntott'] },
  y: { label: 'Mispredictions', unit: '%' },
  series: [{ id: 'a', label: '4096 entries', data: [12, 10, 18] }, { id: 'b', label: 'Unlimited', data: [11, 10, 18], color: 'grey' }],
};
eq('bars', validateSpec(bars), []);
eq('bars of the wrong length', rules({ ...bars, series: [{ id: 'a', label: 'A', data: [1, 2] }] }), ['G3']);
eq('ramp of six', validateSpec({ ...bars, x: { label: 'Block size', unit: 'bytes', min: 4, max: 256, scale: 'log2' }, colors: 'ramp', series: [1, 2, 3, 4, 5, 6].map((k) => ({ id: `c${k}`, label: `${k} KB`, data: [[4, k], [16, k / 2]] })) }), []);

console.log(`graph core: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
