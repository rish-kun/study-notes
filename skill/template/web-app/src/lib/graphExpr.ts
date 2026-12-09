// The expression language of graphs (ratings/graphs/SPEC.md 3.3): a recursive
// descent parser that compiles a formula such as "1 / ((1 - f) + f / P)" into
// a tree of closures, once per graph. Nothing here passes the source to eval,
// the Function constructor, a timer or the DOM. No imports and no DOM, so the
// node checks (graphExpr.check.ts) and the checker (scripts/graph-checks.ts)
// load it as is.
//
//   cmp   := sum (('<' | '<=' | '>' | '>=' | '==' | '!=') sum)?     gives 1 or 0
//   sum   := prod (('+' | '-') prod)*
//   prod  := unary (('*' | '/') unary)*
//   unary := '-' unary | power
//   power := atom ('^' unary)?              right associative; -x^2 is -(x^2)
//   atom  := number | name | name '(' cmp (',' cmp)* ')' | '(' cmp ')'
//
// Names are the x variable, the parameters, pi and e. Functions are looked up
// with hasOwnProperty, so "constructor", "toString" and "window" are unknown.

export const MAX_EXPR = 160;
export const MAX_DEPTH = 24;

export type Env = Record<string, number>;
export type Fn = (env: Env) => number;

type FnDef = [number, (...a: number[]) => number];

const FUNCS: Record<string, FnDef> = {
  abs: [1, Math.abs],
  sqrt: [1, Math.sqrt],
  exp: [1, Math.exp],
  ln: [1, Math.log],
  log2: [1, Math.log2],
  log10: [1, Math.log10],
  floor: [1, Math.floor],
  ceil: [1, Math.ceil],
  round: [1, Math.round],
  min: [2, Math.min],
  max: [2, Math.max],
  pow: [2, Math.pow],
  clamp: [3, (v, lo, hi) => Math.min(hi, Math.max(lo, v))],
  if: [3, (c, a, b) => (c !== 0 ? a : b)],
};
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };
const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** Names a parameter or the x variable may not take. */
export const RESERVED: ReadonlySet<string> = new Set([...Object.keys(FUNCS), ...Object.keys(CONSTS)]);

/** A compile error; `at` is the 0 based character position. */
export class GraphError extends Error {
  at: number;
  constructor(message: string, at: number) {
    super(message);
    this.at = at;
  }
}

export interface Compiled {
  fn: Fn;
  uses: Set<string>; // the variables it reads
}

/** Compiles an expression over the variables `names`. Throws GraphError. */
export function compile(src: unknown, names: readonly string[]): Compiled {
  if (typeof src !== 'string' || !src.trim()) throw new GraphError('empty expression', 0);
  if (src.length > MAX_EXPR) throw new GraphError(`expression longer than ${MAX_EXPR} characters`, MAX_EXPR);
  const s = src;
  const allowed = new Set(names);
  const uses = new Set<string>();
  let i = 0;
  let depth = 0;

  const ws = () => {
    while (i < s.length && s[i] === ' ') i++;
  };
  const fail = (msg: string): never => {
    throw new GraphError(msg, i);
  };
  const eat = (t: string) => {
    ws();
    if (s.startsWith(t, i)) {
      i += t.length;
      return true;
    }
    return false;
  };

  function atom(): Fn {
    ws();
    const c = s[i];
    if (c === '(') {
      i++;
      const v = cmp();
      if (!eat(')')) fail('missing )');
      return v;
    }
    const num = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(s.slice(i));
    if (num) {
      i += num[0].length;
      const n = Number(num[0]);
      return () => n;
    }
    const id = /^[A-Za-z][A-Za-z0-9_]*/.exec(s.slice(i));
    if (!id) return fail(i >= s.length ? 'the expression ends too early' : `unexpected "${c}"`);
    const at = i;
    const name = id[0];
    i += name.length;
    ws();
    if (s[i] === '(') {
      const f = own(FUNCS, name) ? FUNCS[name] : null;
      if (!f) {
        i = at;
        return fail(`unknown function "${name}"`);
      }
      i++;
      const args = [cmp()];
      while (eat(',')) args.push(cmp());
      if (!eat(')')) fail('missing )');
      if (args.length !== f[0]) {
        i = at;
        fail(`${name} takes ${f[0]} value${f[0] === 1 ? '' : 's'}, not ${args.length}`);
      }
      const g = f[1];
      const [a, b, d] = args;
      if (name === 'if') return (env) => (a(env) !== 0 ? b(env) : d(env));
      if (args.length === 1) return (env) => g(a(env));
      if (args.length === 2) return (env) => g(a(env), b(env));
      return (env) => g(a(env), b(env), d(env));
    }
    if (allowed.has(name)) {
      uses.add(name);
      return (env) => env[name];
    }
    if (own(CONSTS, name)) {
      const k = CONSTS[name];
      return () => k;
    }
    i = at;
    return fail(`unknown name "${name}"`);
  }
  function power(): Fn {
    const base = atom();
    if (eat('^')) {
      const ex = unary();
      return (env) => Math.pow(base(env), ex(env));
    }
    return base;
  }
  function unary(): Fn {
    if (++depth > MAX_DEPTH) fail('the expression is nested too deeply');
    ws();
    let out: Fn;
    if (s[i] === '-') {
      i++;
      const v = unary();
      out = (env) => -v(env);
    } else if (s[i] === '+') {
      return fail('write the value without a leading +');
    } else out = power();
    depth--;
    return out;
  }
  function prod(): Fn {
    let left = unary();
    for (;;) {
      ws();
      const c = s[i];
      if (c === '*' && s[i + 1] === '*') fail('write a power as a ^ b');
      if (c !== '*' && c !== '/') return left;
      i++;
      const a = left;
      const b = unary();
      left = c === '*' ? (env) => a(env) * b(env) : (env) => a(env) / b(env);
    }
  }
  function sum(): Fn {
    let left = prod();
    for (;;) {
      ws();
      const c = s[i];
      if (c !== '+' && c !== '-') return left;
      i++;
      const a = left;
      const b = prod();
      left = c === '+' ? (env) => a(env) + b(env) : (env) => a(env) - b(env);
    }
  }
  function cmp(): Fn {
    if (++depth > MAX_DEPTH) fail('the expression is nested too deeply');
    const a = sum();
    ws();
    const m = /^(<=|>=|==|!=|<|>)/.exec(s.slice(i));
    let out = a;
    if (m) {
      i += m[0].length;
      const b = sum();
      const op = m[0];
      out =
        op === '<' ? (env) => +(a(env) < b(env))
        : op === '<=' ? (env) => +(a(env) <= b(env))
        : op === '>' ? (env) => +(a(env) > b(env))
        : op === '>=' ? (env) => +(a(env) >= b(env))
        : op === '==' ? (env) => +(a(env) === b(env))
        : (env) => +(a(env) !== b(env));
    }
    depth--;
    return out;
  }

  const fn = cmp();
  ws();
  if (i < s.length) fail(`unexpected "${s[i]}"`);
  return { fn, uses };
}

/** A number, or an expression of `names` evaluated at `env`; NaN when it does not compile. */
export function valueOf(v: unknown, names: readonly string[], env: Env): number {
  if (typeof v === 'number') return v;
  try {
    return compile(v, names).fn(env);
  } catch {
    return NaN;
  }
}
