// Self-check of graph scales, ticks, formats, sampling, snapping and paths
// (lib/graphScale.ts, ratings/graphs/SPEC.md 3.4 and 4.3).
// Run with plain node: node web-app/src/lib/graphScale.check.ts

import { compile } from './graphExpr.ts';
import { autoRange, decimalsFor, fitLabels, fmt, labelW, logTicks, makeScale, niceTicks, pathOf, powerLabel, sampleFn, sampleXs, snapX, thinTicks, tickLabels } from './graphScale.ts';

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
const ok = (name: string, cond: boolean) => eq(name, cond, true);
const near = (name: string, got: number, want: number, tol = 1e-9) => {
  if (Math.abs(got - want) <= tol) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}: got ${got}, want ${want}`);
  }
};

// scales, both ways
const lin = makeScale('linear', 0, 10, 0, 100);
near('linear to', lin.to(2.5), 25);
near('linear from', lin.from(25), 2.5);
const flip = makeScale('linear', 0, 40, 300, 10);
near('a y scale runs upward on screen', flip.to(40), 10);
near('a y scale from the pixel', flip.from(300), 0);
const lg = makeScale('log2', 1, 64, 0, 600);
near('log2 to', lg.to(8), 300);
near('log2 from', lg.from(300), 8);
const l10 = makeScale('log10', 1, 1000, 0, 300);
near('log10 to', l10.to(10), 100);
near('log10 from', l10.from(200), 100);

// ticks
eq('nice ticks 0..6', niceTicks(0, 6), [0, 1, 2, 3, 4, 5, 6]);
eq('nice ticks 0..40', niceTicks(0, 40), [0, 10, 20, 30, 40]);
eq('nice ticks 1..6 by 4', niceTicks(1, 6, 4), [1, 2, 3, 4, 5, 6]);
eq('nice ticks 0..1', niceTicks(0, 1), [0, 0.2, 0.4, 0.6, 0.8, 1]);
eq('nice ticks 0..0.05', niceTicks(0, 0.05), [0, 0.01, 0.02, 0.03, 0.04, 0.05]);
eq('nice ticks -5..5', niceTicks(-5, 5), [-4, -2, 0, 2, 4]);
eq('nice ticks of an empty range', niceTicks(3, 3), [3]);
eq('log2 ticks 1..64', logTicks(1, 64, 'log2'), [1, 2, 4, 8, 16, 32, 64]);
eq('log2 ticks 4..256', logTicks(4, 256, 'log2'), [4, 8, 16, 32, 64, 128, 256]);
eq('log2 ticks thinned', logTicks(1, 65536, 'log2', 6), [1, 8, 64, 512, 4096, 32768]);
eq('log10 ticks', logTicks(1000, 1e10, 'log10'), [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10]);
eq('thinned ticks keep both ends', thinTicks([1, 2, 4, 8, 16, 32, 64], 4), [1, 4, 16, 64]);
eq('thinned ticks: few enough already', thinTicks([0, 10, 20], 5), [0, 10, 20]);
// tick labels that fit (browser QA 1, check 177)
eq('powers of ten written short', [1e2, 1e14, 1, 0.1, 0.001].map(powerLabel), ['10²', '10¹⁴', '10⁰', '10⁻¹', '10⁻³']);
eq('not a power of ten', [0, -100, 2, 65536, 300].map(powerLabel), [null, null, null, null, null]);
eq('log10 labels: 10ⁿ once a label is long', tickLabels([100, 1e4, 1e6, 1e8, 1e10, 1e12, 1e14], 'log10'), ['10²', '10⁴', '10⁶', '10⁸', '10¹⁰', '10¹²', '10¹⁴']);
eq('log10 labels: plain while short', tickLabels([1, 10, 100, 1000, 10000], 'log10'), ['1', '10', '100', '1000', '10 000']);
eq('log10 labels: plain when a tick is not a power', tickLabels([1, 3, 1e7], 'log10'), ['1', '3', '10 000 000']);
eq('log2 labels stay plain', tickLabels([1, 1024, 1048576], 'log2'), ['1', '1024', '1 048 576']);
eq('linear labels keep the step decimals', tickLabels([0, 0.25, 0.5], 'linear'), ['0', '0.25', '0.50']);
ok('label widths no smaller than measured (QA 1: the last two gx-log labels, 238.5px at 12px)', labelW('1 000 000 000 000') + labelW('100 000 000 000 000') >= 238.5);
ok('a power label is narrow', labelW('10¹⁴') < 30);
eq('all labels fit', fitLabels([0, 50, 100, 150], [20, 20, 20, 20]), [0, 1, 2, 3]);
eq('every other label', fitLabels([0, 25, 50, 75, 100], [30, 30, 30, 30, 30]), [0, 2, 4]);
eq('the last kept in place of the one before', fitLabels([0, 20, 40, 60, 80, 100], [24, 24, 24, 24, 24, 24]), [0, 2, 5]);
eq('falling positions (a y axis)', fitLabels([200, 150, 100, 50], [12, 12, 12, 12], 4), [0, 1, 2, 3]);
eq('at most most', fitLabels([0, 50, 100, 150, 200], [10, 10, 10, 10, 10], 8, 3), [0, 2, 4]);
eq('first and last only', fitLabels([0, 10, 20, 100], [40, 40, 40, 40]), [0, 3]);
eq('the first alone when nothing else fits', fitLabels([0, 10], [40, 40]), [0]);
eq('no labels', fitLabels([], []), []);
// the QA geometry: seven gx-log labels at 1280 wide, as drawn before the fix, overlapped
{
  const plain = tickLabels([100, 1e4, 1e6, 1e8, 1e10, 1e12, 1e14], 'linear');
  const pos = plain.map((_, i) => 80 + i * 57.65);
  ok('the old labels at 1280 could not all be shown', fitLabels(pos, plain.map((s) => labelW(s)), 8).length < 7);
}
eq('auto range', autoRange([1.2, 37.5]), [0, 40]);
eq('auto range with zero', autoRange([2.4, 8.04], true), [0, 10]);
eq('auto range of nothing', autoRange([NaN]), [0, 1]);
eq('auto range of one value', autoRange([3, 3]), [3, 4]);

// numbers
eq('three significant figures', [fmt(6.4), fmt(1.0526), fmt(3.376), fmt(0.0144), fmt(12345.6), fmt(100), fmt(-0)], ['6.4', '1.05', '3.38', '0.0144', '12 346', '100', '0']);
eq('fixed digits', [fmt(4, 2), fmt(1.0526, 3), fmt(2.365, 3), fmt(20 / 19, 3)], ['4.00', '1.053', '2.365', '1.053']);
eq('no negative zero with digits', fmt(-0.0001, 2), '0.00');
eq('grouping from 10 000', [fmt(9999), fmt(10000), fmt(1234567)], ['9999', '10 000', '1 234 567']);
eq('very large and very small', [fmt(2.5e9), fmt(3e-6)], ['2.50e9', '3.00e-6']);
eq('no value', [fmt(NaN), fmt(Infinity)], ['no value', 'no value']);
eq('decimals of a step', [decimalsFor(0.05), decimalsFor(1), decimalsFor(0.5), decimalsFor(4), decimalsFor(0.001), decimalsFor(0.25)], [2, 0, 1, 0, 3, 2]);

// sampling
eq('the snap grid', sampleXs({ min: 1, max: 5, snap: 1 }), [1, 2, 3, 4, 5]);
eq('a fine snap grid', sampleXs({ min: 0, max: 0.5, snap: 0.1 }), [0, 0.1, 0.2, 0.3, 0.4, 0.5]);
eq('even in log space', sampleXs({ min: 1, max: 64, scale: 'log2' }, 6).map((v) => +v.toFixed(6)), [1, 2, 4, 8, 16, 32, 64]);
eq('161 positions by default', sampleXs({ min: 0, max: 1 }).length, 161);
eq('too fine a snap grid falls back to 161', sampleXs({ min: 0, max: 1000, snap: 1 }).length, 161);
const f = compile('1 / (x - 2)', ['x']).fn;
eq('a gap where the function has no value', sampleFn(f, 'x', [1, 2, 3], {}).map((p) => (Number.isNaN(p[1]) ? 'gap' : p[1])), [-1, 'gap', 1]);
eq('the domain', sampleFn(compile('x', ['x']).fn, 'x', [1, 2, 3], {}, [2, 3]).map((p) => (Number.isNaN(p[1]) ? 'gap' : p[1])), ['gap', 2, 3]);
eq('parameters reach the function', sampleFn(compile('a * x', ['x', 'a']).fn, 'x', [1, 2], { a: 3 }).map((p) => p[1]), [3, 6]);

// snapping
eq('snap to the grid', [snapX({ min: 1, max: 64, snap: 1 }, 15.6), snapX({ min: 1, max: 64, snap: 1 }, 99), snapX({ min: 0, max: 5, snap: 0.1 }, 2.04)], [16, 64, 2]);
eq('snap to the data', snapX({ min: 4, max: 256 }, 50, [4, 16, 64, 256]), 64);
eq('no grid: the value, inside the axis', [snapX({ min: 0, max: 10 }, 3.3), snapX({ min: 0, max: 10 }, -2)], [3.3, 0]);

// paths
eq('a path with a gap', pathOf([[0, 0], [1, 1], [2, NaN], [3, 3]], (v) => v * 10, (v) => 100 - v * 10), 'M0 100L10 90M30 70');
eq('a step path', pathOf([[0, 0], [1, 1]], (v) => v * 10, (v) => 100 - v * 10, true), 'M0 100H10V90');
eq('an empty path', pathOf([[0, NaN]], (v) => v, (v) => v), '');

console.log(`graph scales: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
