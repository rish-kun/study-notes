// Self-check of the graph expression compiler (lib/graphExpr.ts,
// ratings/graphs/SPEC.md 3.3): the grammar and its precedence, every
// function, every refusal with its position, the length and depth limits and
// the prototype names. The numbers are the Comparc notes' own worked values.
// Run with plain node: node web-app/src/lib/graphExpr.check.ts

import { MAX_EXPR, RESERVED, compile, valueOf } from './graphExpr.ts';

let passed = 0;
let failed = 0;
const near = (name: string, got: number, want: number, tol = 1e-9) => {
  if (Math.abs(got - want) <= tol || (Number.isNaN(got) && Number.isNaN(want))) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}: got ${got}, want ${want}`);
  }
};
const eq = (name: string, got: unknown, want: unknown) => {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a === b) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}\n  got:  ${a}\n  want: ${b}`);
  }
};
const throws = (name: string, src: unknown, names: string[], part: string, at?: number) => {
  try {
    compile(src, names);
    failed++;
    console.log(`FAIL ${name}: compiled`);
  } catch (e) {
    const err = e as Error & { at?: number };
    if (String(err.message).includes(part) && (at === undefined || err.at === at)) passed++;
    else {
      failed++;
      console.log(`FAIL ${name}: message "${err.message}" at ${err.at}, want "${part}"${at === undefined ? '' : ` at ${at}`}`);
    }
  }
};
const ev = (src: string, env: Record<string, number> = {}) => compile(src, Object.keys(env)).fn(env);

// the notes' own numbers
near('amdahl example 1', ev('1 / ((1 - f) + f / P)', { f: 0.1, P: 2 }), 20 / 19);
near('amdahl example 2', ev('1 / ((1 - f) + f / P)', { f: 0.8, P: 16 }), 4);
near('amdahl limit', ev('1 / (1 - f)', { f: 0.8 }), 5);
near('cpi with stalls', ev('base + (mi + 0.36 * md) * pen', { base: 2, mi: 0.02, md: 0.04, pen: 40 }), 3.376);
near('stall share', ev('s * p / (b + s * p)', { s: 0.0344, p: 40, b: 2 }), 1.376 / 3.376);

// grammar and precedence
near('precedence', ev('2 + 3 * 4 ^ 2 / 8'), 8);
near('power is right associative', ev('2 ^ 3 ^ 2'), 512);
near('unary minus under a power', ev('-x ^ 2', { x: 3 }), -9);
near('a power of a negative in brackets', ev('(-x) ^ 2', { x: 3 }), 9);
near('minus of a negative', ev('2 - -3'), 5);
near('left to right', ev('8 / 4 / 2'), 1);
near('subtraction left to right', ev('10 - 4 - 3'), 3);
near('scientific notation', ev('1.5e3 + .5'), 1500.5);
near('exponent with a sign', ev('2e-3 * 1000'), 2);
near('spaces anywhere', ev('  ( 1 +2 )*  3 '), 9);
near('a power with a unary exponent', ev('2 ^ -1'), 0.5);

// every function
near('abs', ev('abs(-2)'), 2);
near('sqrt', ev('sqrt(16)'), 4);
near('exp', ev('exp(0)'), 1);
near('ln', ev('ln(e)'), 1);
near('log2', ev('log2(8)'), 3);
near('log10', ev('log10(1000)'), 3);
near('floor', ev('floor(2.7)'), 2);
near('ceil', ev('ceil(2.1)'), 3);
near('round', ev('round(2.5)'), 3);
near('min', ev('min(3, 2)'), 2);
near('max', ev('max(3, 2)'), 3);
near('pow', ev('pow(2, 10)'), 1024);
near('clamp high', ev('clamp(x, 0, 1)', { x: 7 }), 1);
near('clamp low', ev('clamp(x, 0, 1)', { x: -7 }), 0);
near('if true', ev('if(x <= 64, 0.5 * x, 32)', { x: 10 }), 5);
near('if false', ev('if(x <= 64, 0.5 * x, 32)', { x: 100 }), 32);
near('nested functions', ev('max(1, min(x, 4)) + log2(8) + sqrt(16) + abs(-2)', { x: 9 }), 13);
near('comparisons give 1 or 0', ev('(x > 2) + (x == 3) + (x != 3) + (x < 3) + (x >= 3)', { x: 3 }), 3);
near('constants', ev('pi + e'), Math.PI + Math.E);
eq('uses: the variables read', [...compile('a * x + 0 * pi', ['x', 'a', 'b']).uses].sort(), ['a', 'x']);
eq('no value is not finite', Number.isFinite(ev('1 / (x - 2)', { x: 2 })), false);
eq('a root of a negative is not finite', Number.isFinite(ev('sqrt(x)', { x: -1 })), false);
near('valueOf: a number', valueOf(3, ['f'], {}), 3);
near('valueOf: an expression', valueOf('1 / (1 - f)', ['f'], { f: 0.8 }), 5);
near('valueOf: a broken expression is NaN', valueOf('1 / (1 - g)', ['f'], { f: 0.8 }), NaN);

// nothing but the grammar gets in, with the position (0 based) of the fault
throws('unknown name', 'window', ['x'], 'unknown name "window"', 0);
throws('unknown name in the middle', '2 * x + Q', ['x'], 'unknown name "Q"', 8);
throws('member access', 'x.constructor', ['x'], 'unexpected "."', 1);
throws('call of a variable', 'x(1)', ['x'], 'unknown function "x"', 0);
throws('prototype name', 'constructor', ['x'], 'unknown name "constructor"');
throws('prototype function', 'toString(1)', ['x'], 'unknown function "toString"');
throws('hasOwnProperty as a function', 'hasOwnProperty(1)', ['x'], 'unknown function');
throws('__proto__', '__proto__', ['x'], 'unexpected "_"');
throws('string', '"a"', ['x'], 'unexpected');
throws('assignment', 'x = 1', ['x'], 'unexpected "="');
throws('double star', 'x ** 2', ['x'], 'a ^ b');
throws('implicit product', '2 x', ['x'], 'unexpected "x"', 2);
throws('leading plus', '+x', ['x'], 'leading +');
throws('logical word', 'x and 1', ['x'], 'unexpected "a"');
throws('arity, one too few', 'min(1)', ['x'], 'min takes 2 values', 0);
throws('arity, one too many', 'sqrt(1, 2)', ['x'], 'sqrt takes 1 value, not 2');
throws('open bracket', '(1 + 2', ['x'], 'missing )');
throws('stray close', '1 + 2)', ['x'], 'unexpected ")"', 5);
throws('ends too early', '1 +', ['x'], 'ends too early');
throws('too long', 'x + '.repeat(60) + 'x', ['x'], 'longer than', MAX_EXPR);
throws('too deep', '('.repeat(30) + 'x' + ')'.repeat(30), ['x'], 'nested too deeply');
throws('empty', '  ', ['x'], 'empty');
throws('not a string', 42, ['x'], 'empty');
throws('a reserved word is not a variable', 'e(1)', ['x'], 'unknown function "e"');
eq('reserved names', ['pi', 'e', 'if', 'min', 'clamp'].every((n) => RESERVED.has(n)), true);

console.log(`graph expressions: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
