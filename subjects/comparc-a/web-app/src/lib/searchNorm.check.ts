// Node test for the search normaliser and the lecture aliases
// (lib/searchNorm.ts, UX round 1). Run with plain node (v23.6 or newer
// strips the types):
//
//   node web-app/src/lib/searchNorm.check.ts
//
// Exits 1 if any case fails.

import { isSymbolic, lectureAliases, lectureNumbers, lectureQuery, normSearch, rangeQuery, rankGroups, slideQuery } from './searchNorm.ts';

let failed = 0;
let passed = 0;
function ok(name: string, cond: boolean, info = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${info ? `\n  ${info}` : ''}`);
  }
}
const eq = (name: string, got: unknown, want: unknown) =>
  ok(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

// The index side gets plain text from searchIndex.ts cleanMath ("\times" is
// written " x "); the reader types or pastes any of the other forms. A query
// matches when its normal form is a substring of the entry's normal form.
const INDEX = 'Performance Equation II T CPU = (IC x CPI) / f';
const finds = (q: string, text = INDEX) => normSearch(text).includes(normSearch(q));

// Multiplication
for (const q of ['IC × CPI', 'IC x CPI', 'IC * CPI', 'IC \\times CPI', 'IC⋅CPI', 'ic×cpi', 'IC  ×  CPI', 'IC \\cdot CPI']) {
  ok(`multiply: "${q}" finds the formula`, finds(q), `${normSearch(q)} in ${normSearch(INDEX)}`);
}
eq('x between digits is a product', normSearch('4x10^9'), '4*10^9');
eq('hex is not a product', normSearch('0x1f'), '0x1f');
eq('x inside a word stays', normSearch('max index'), 'max index');
eq('CPI_X keeps its subscript letter', normSearch('CPI_X'), 'cpi_x');

// Division
for (const q of ['(IC × CPI) / f', '(IC x CPI) ÷ f', '(IC*CPI)/f', '\\frac{IC \\times CPI}{f}', '(IC \\times CPI) \\div f']) {
  ok(`divide: "${q}" finds the formula`, finds(q), `${normSearch(q)} in ${normSearch(INDEX)}`);
}

// Comparisons
const CMP = 'requires 0.85 <= 1.00 and CPI >= 1 and x != y';
for (const q of ['0.85 ≤ 1.00', '0.85 <= 1.00', '0.85 \\le 1.00', '0.85 \\leq 1.00']) ok(`le: "${q}"`, finds(q, CMP));
for (const q of ['CPI ≥ 1', 'CPI >= 1', 'CPI \\ge 1', 'CPI \\geq 1']) ok(`ge: "${q}"`, finds(q, CMP));
for (const q of ['x ≠ y', 'x != y', 'x \\neq y', 'x \\ne y']) ok(`ne: "${q}"`, finds(q, CMP));
ok('Unicode comparisons in the index', finds('a <= b', 'a ≤ b'));

// Greek
eq('alpha by symbol', normSearch('α'), 'alpha');
eq('alpha by TeX', normSearch('\\alpha'), 'alpha');
eq('Delta upper case', normSearch('Δt'), 'delta t');
eq('micro sign is mu', normSearch('1.1 µs'), normSearch('1.1 \\mu s'));
eq('varepsilon is epsilon', normSearch('varepsilon'), 'epsilon');
ok('Greek name finds the symbol text', finds('lambda', 'arrival rate λ = 4'));

// Subscripts
const SUB = 'Weighted CPI = sum of CPI_i x F_i';
for (const q of ['CPI_i', 'CPI_{i}', 'CPIᵢ', '$CPI_i$', 'CPI_i × F_i', 'CPI_i x F_i']) ok(`subscript: "${q}"`, finds(q, SUB), `${normSearch(q)} in ${normSearch(SUB)}`);
// "CPI i" is two query terms; each is found on its own
ok('subscript as two words', normSearch('CPI i').split(' ').every((t) => normSearch(SUB).includes(t)));
eq('superscript digits', normSearch('10⁹'), '10^9');

// Spacing
eq('spaces around operators go', normSearch('  T  =  IC × CPI / f '), 't=ic*cpi/f');
eq('words keep single spaces', normSearch('Pipeline   Hazards'), 'pipeline hazards');

// Symbolic
ok('IC × CPI is symbolic', isSymbolic('IC × CPI'));
ok('CPI_i is symbolic', isSymbolic('CPI_i'));
ok('forwarding is not symbolic', !isSymbolic('forwarding'));
ok('a long sentence is not symbolic', !isSymbolic('why does the load use hazard need one stall = always'));

// Lecture numbers
eq('range label', lectureNumbers('Lectures 18 to 20', 18), [18, 19, 20]);
eq('pair label', lectureNumbers('Lectures 7 and 8', 7), [7, 8]);
eq('single label', lectureNumbers('Lecture 13', 13), [13]);
eq('no number in the label', lectureNumbers('Week one', 4), [4]);
eq('part title', lectureNumbers('Lectures 21 to 43'), Array.from({ length: 23 }, (_, i) => 21 + i));

const AL = lectureAliases('Lectures 18 to 20', [18, 19, 20]);
for (const q of ['lecture 18', 'l18', 'lec 18', '18 to 20', 'lecture 19', 'l20', 'lectures 18 to 20']) {
  ok(`alias "${q}"`, AL.includes(q), AL);
}
ok('aliases survive normalising', normSearch(AL).includes(normSearch('18 to 20')) && normSearch(AL).includes('lecture 19'));

eq('Lecture 18', lectureQuery('Lecture 18'), 18);
eq('lecture 19 (lower case)', lectureQuery('lecture 19'), 19);
eq('L18', lectureQuery('L18'), 18);
eq('l 18', lectureQuery('l 18'), 18);
eq('Lec 18', lectureQuery('Lec 18'), 18);
eq('lec. 18', lectureQuery('lec. 18'), 18);
eq('lectures 18', lectureQuery('lectures 18'), 18);
eq('a slide key is not a lecture', lectureQuery('l18 5'), null);
eq('a word is not a lecture', lectureQuery('latency'), null);

eq('18 to 20', rangeQuery('18 to 20'), [18, 20]);
eq('18-20', rangeQuery('18-20'), [18, 20]);
eq('Lectures 18 to 20', rangeQuery('Lectures 18 to 20'), [18, 20]);
eq('normalised 18 - 20', rangeQuery(normSearch('18 - 20')), [18, 20]);
eq('backwards range', rangeQuery('20 to 18'), null);
eq('a sentence is not a range', rangeQuery('cycle 4 to 5 stall'), null);

// Slide aliases (UX round 3): every typed form of "L1, slide 8" means the
// slide, before any lecture range reading; the compact "L18" is flagged as
// unseparated so a lecture of that number can win
const IDS = ['L1', 'L4', 'L7', 'L10', 'L12', 'L13', 'L14', 'L16', 'L18'];
for (const q of ['L1-8', 'L1 8', 'l1\u20138', 'L1 \u2013 8', 'L1:8', 'L1 slide 8', 'L1slide8', 'l1 - 8']) {
  eq(`slide alias "${q}"`, slideQuery(q, IDS), { id: 'L1', n: 8, sep: true });
  eq(`slide alias "${q}" after normalising`, slideQuery(normSearch(q), IDS), { id: 'L1', n: 8, sep: true });
}
eq('widget label L1-21', slideQuery('L1-21', IDS), { id: 'L1', n: 21, sep: true });
eq('L18-5 is slide 5 of L18', slideQuery('L18-5', IDS), { id: 'L18', n: 5, sep: true });
eq('compact L18 is unseparated', slideQuery('L18', IDS), { id: 'L1', n: 8, sep: false });
eq('not a slide', slideQuery('lecture 18', IDS), null);
eq('unknown lecture id', slideQuery('L2-8', IDS), null);
ok('long dash range normalises', normSearch('18\u201320') === '18-20');

// Overlapping lecture groups (UX round 4): the group that starts at the lecture first
const B_GROUPS = [{ nums: [21, 22, 23, 24, 25] }, { nums: [25, 26, 27] }, { nums: [30, 31] }];
eq('lecture 25 prefers the group starting at 25', rankGroups(B_GROUPS, 25), [1, 0]);
eq('lecture 22 has one group', rankGroups(B_GROUPS, 22), [0]);
eq('lecture 28 has none', rankGroups(B_GROUPS, 28), []);
eq('range 25 to 30: the one starting at 25, then page order', rankGroups(B_GROUPS, 25, 30), [1, 0, 2]);
const A_GROUPS = [{ nums: [12, 13] }, { nums: [13] }];
eq('lecture 13: the group starting at 13', rankGroups(A_GROUPS, 13), [1, 0]);
eq('lecture 12', rankGroups(A_GROUPS, 12), [0]);

console.log(`searchNorm: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
