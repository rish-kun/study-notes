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
eq('set operations', texToPlain('\\Gamma \\setminus \\Sigma; A \\cup B \\cap C; x \\notin \\emptyset'), 'Gamma minus Sigma ; A union B intersect C; x not in empty set');
eq('iff and implies', texToPlain('a \\iff b \\implies c'), 'a <=> b => c');
eq('dots', texToPlain('a_1, \\dots, a_n'), 'a_1, ..., a_n');
eq('escaped specials', texToPlain('50\\% \\# \\_'), '50% # _');
eq('left and right braces', texToPlain('\\left\\{ x \\right\\}'), '{ x }');
eq('a line break before a brace', texToPlain('a \\\\ \\{b\\}'), 'a {b}');
eq('text and frac still work', texToPlain('\\text{accepts } \\frac{a}{b}'), 'accepts a / b');
eq('grouping braces still go', texToPlain('a^{n+1}'), 'a^n+1');
eq('le does not eat left arrows', texToPlain('\\leftarrow'), 'leftarrow');
eq('ne does not eat neg', texToPlain('\\neg p'), 'neg p');
eq('heading text', plainInline(parseInline('A machine for $\\{a^nb^n \\mid n \\ge 1\\}$')), 'A machine for {a^nb^n | n >= 1}');

console.log(`parserText: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
