// Self-check of the parser's math text helpers: mathSlips (the inline
// formulas the page shows as raw TeX because of a space just inside a "$",
// rule MX1 of check-content.ts) and texToPlain (the plain text of math in
// headings, the crumb, figure labels and aria labels).
// Run: node src/lib/parserText.check.ts
import { mathSlips, parseInline, plainInline, texToPlain } from './parser.ts';

let passed = 0;
let failed = 0;
function eq(name: string, got: unknown, want: unknown) {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  if (g === w) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}\n  got  ${g}\n  want ${w}`);
  }
}

// Which forms the parser refuses: every span mathSlips returns must also be
// text, not math, in parseInline, and every span it does not return renders.
const isRaw = (src: string) => !parseInline(src).some((n) => n.t === 'math');

// mathSlips: the forms that fail (QA TOC C, finding F2)
eq('space before the closing $', mathSlips('the set $L(M) = $ holds'), ['$L(M) = $']);
eq('space after the opening $', mathSlips('the string $ x$ here'), ['$ x$']);
eq('spaces on both sides', mathSlips('so $ x $ is'), ['$ x $']);
eq('backslashes inside the span', mathSlips('$H(\\langle M, w \\rangle) = $ accepts'), ['$H(\\langle M, w \\rangle) = $']);
eq('a slip before a good formula keeps the good one', mathSlips('$f(3) = $ ==$4$== and $n_0$'), ['$f(3) = $']);
eq('two slips on one line', mathSlips('$P(\\emptyset) = $ and $P(\\emptyset) = $ again'), ['$P(\\emptyset) = $', '$P(\\emptyset) = $']);
eq('a span broken over two lines (joined with a space)', mathSlips('the set $a +' + ' ' + '$ ends'), ['$a + $']);
for (const s of ['$L(M) = $', '$ x$', '$ x $']) eq(`the page shows ${s} raw`, isRaw(`a ${s} b`), true);

// mathSlips: what must not be reported
eq('good inline math', mathSlips('$x$, $a + b$ and $\\{a^nb^n \\mid n \\ge 1\\}$'), []);
eq('a code span', mathSlips('type `$L(M) = $` here'), []);
eq('a double backtick code span', mathSlips('type ``$ x$ ` y`` here'), []);
eq('display math', mathSlips('$$ x = 1 $$ and $$a $$'), []);
eq('an escaped dollar', mathSlips('costs \\$ 5 and \\$x'), []);
eq('an escaped dollar does not close a span', mathSlips('$x \\$ y$ is good'), []);
eq('money', mathSlips('costs $5 and $10 today'), []);
eq('money then a good formula', mathSlips('costs $5 and $10 and $x$'), []);
eq('a lone dollar', mathSlips('a lone $ sign'), []);
eq('an empty pair', mathSlips('a $ $ pair'), []);
eq('a good formula then a lone dollar', mathSlips('$x$ costs $ 5'), []);
for (const s of ['$x$', '$a + b$', '$5 and $10']) eq(`mathSlips agrees with parseInline on ${s}`, mathSlips(s).length === 0, !isRaw(s) || s.startsWith('$5'));

// texToPlain: set braces, \mid, relations
eq('set builder', texToPlain('\\{a^nb^n \\mid n \\ge 1\\}'), '{a^nb^n | n >= 1}');
eq('le and ne', texToPlain('n \\le 3, q_A \\ne q_R'), 'n <= 3, q_A != q_R');
eq('geq and leq', texToPlain('x \\geq 1 \\leq y'), 'x >= 1 <= y');
eq('angle brackets', texToPlain('H(\\langle M, w \\rangle)'), 'H(<M, w>)');
eq('set operations', texToPlain('\\Gamma \\setminus \\Sigma; A \\cup B \\cap C; x \\notin \\emptyset'), 'Gamma minus Sigma; A union B intersect C; x not in empty set');
eq('iff and implies', texToPlain('a \\iff b \\implies c'), 'a <=> b => c');
eq('dots', texToPlain('a_1, \\dots, a_n'), 'a_1, ..., a_n');
eq('escaped specials', texToPlain('50\\% \\# \\_'), '50% # _');
eq('left and right braces', texToPlain('\\left\\{ x \\right\\}'), '{x}');
eq('a line break before a brace', texToPlain('a \\\\ \\{b\\}'), 'a {b}');
eq('text and frac still work', texToPlain('\\text{accepts } \\frac{a}{b}'), 'accepts a / b');
eq('grouping braces still go', texToPlain('a^{n+1}'), 'a^n+1');
eq('le does not eat left arrows', texToPlain('\\leftarrow'), 'leftarrow');
eq('ne does not eat neg', texToPlain('\\neg p'), 'not p');
// QA round 2: accessible names of figure ud2-copy-reductions and the 7 tuple at #b62
eq('subscripted relation le_m', texToPlain('E_{TM} \\le_m EQ_{TM}'), 'E_TM <=_m EQ_TM');
eq('subscripted relation le_p and leq_{m}', texToPlain('A \\le_p B, C \\leq_{m} D, E \\le_{\\mathrm{P}} F'), 'A <=_p B, C <=_m D, E <=_P F');
eq('ge with a subscript', texToPlain('a \\ge_m b'), 'a >=_m b');
eq('varepsilon in set braces', texToPlain('L(M_2) \\cdot \\{\\varepsilon\\}'), 'L(M_2) · {epsilon}');
eq('the 7 tuple', texToPlain('M = (Q, \\Sigma, \\Gamma, \\delta, q_0, q_A, q_R)'), 'M = (Q, Sigma, Gamma, delta, q_0, q_A, q_R)');
eq('the blank symbol', texToPlain('\\sqcup \\in \\Gamma \\setminus \\Sigma'), 'blank in Gamma minus Sigma');
eq('a transition function', texToPlain('\\delta: Q \\times \\Gamma \\to Q \\times \\Gamma \\times \\{L, R\\}'), 'delta: Q x Gamma to Q x Gamma x {L, R}');
eq('times before a digit', texToPlain('2\\times10^3'), '2 x 10^3');
eq('rightarrow and subseteq', texToPlain('A \\subseteq B \\rightarrow C \\subset D'), 'A subset of B to C subset of D');
eq('complement bar', texToPlain('\\overline{A_{TM}}'), 'A_TM bar');
eq('a bar over an expression', texToPlain('\\overline{A \\cup B}'), '(A union B) bar');
eq('bar without braces', texToPlain('\\bar x + 1'), 'x bar + 1');
eq('quantifiers and negation', texToPlain('\\forall x \\exists y \\lnot P(x, y)'), 'for all x there exists y not P(x, y)');
eq('and, or, infinity', texToPlain('a \\land b \\lor c, n \\to \\infty'), 'a and b or c, n to infinity');
eq('in does not eat infty or int', texToPlain('x \\in S, \\int f'), 'x in S, int f');
eq('other Greek letters are names', texToPlain('\\alpha \\beta \\Omega \\varphi \\vartheta'), 'alpha beta Omega phi theta');
eq('no backslash is left', /\\/.test(texToPlain('\\{w \\mid M \\text{ accepts } w\\} \\le_m \\overline{E_{TM}} \\sqcup \\varepsilon \\forall \\exists \\lnot')), false);
eq('heading text', plainInline(parseInline('A machine for $\\{a^nb^n \\mid n \\ge 1\\}$')), 'A machine for {a^nb^n | n >= 1}');

console.log(`parserText: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
