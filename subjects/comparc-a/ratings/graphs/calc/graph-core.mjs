// Prototype of the pure parts of the graph module (SPEC.md sections 3, 4 and
// 9): the expression compiler, the spec validation, scales, ticks, number
// formatting and sampling. No DOM, no imports. graph-core.check.mjs runs it
// with plain node; build-mockup.mjs inlines it into ../mockup.html.
//
// In the app these become src/lib/graphExpr.ts, graphSpec.ts and
// graphScale.ts. Nothing here uses eval or the Function constructor.

/* ------------------------------------------------------------ expressions
   Grammar (lowest binding first):
     cmp   := sum (('<' | '<=' | '>' | '>=' | '==' | '!=') sum)?
     sum   := prod (('+' | '-') prod)*
     prod  := unary (('*' | '/') unary)*
     unary := '-' unary | power
     power := atom ('^' unary)?            right associative, -x^2 is -(x^2)
     atom  := number | name | name '(' cmp (',' cmp)* ')' | '(' cmp ')'
   A comparison gives 1 or 0. Names are the x variable, the parameters and the
   constants pi and e. Anything else is a compile error with a position. */

export const MAX_EXPR = 160;
const MAX_DEPTH = 24;

const FUNCS = {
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
const CONSTS = { pi: Math.PI, e: Math.E };
export const RESERVED = new Set([...Object.keys(FUNCS), ...Object.keys(CONSTS)]);

export class GraphError extends Error {
  constructor(message, at) {
    super(message);
    this.at = at;
  }
}

/**
 * Compiles an expression into a function of an environment object.
 * `names` lists the variables it may use (the x variable and the parameters).
 * Returns { fn, uses } where uses is the set of variables it reads.
 */
export function compile(src, names) {
  if (typeof src !== 'string' || !src.trim()) throw new GraphError('empty expression', 0);
  if (src.length > MAX_EXPR) throw new GraphError(`expression longer than ${MAX_EXPR} characters`, MAX_EXPR);
  const allowed = new Set(names);
  const uses = new Set();
  let i = 0;
  let depth = 0;

  const ws = () => {
    while (i < src.length && src[i] === ' ') i++;
  };
  const fail = (msg) => {
    throw new GraphError(msg, i);
  };
  const eat = (s) => {
    ws();
    if (src.startsWith(s, i)) {
      i += s.length;
      return true;
    }
    return false;
  };

  function atom() {
    ws();
    const c = src[i];
    if (c === '(') {
      i++;
      const v = cmp();
      if (!eat(')')) fail('missing )');
      return v;
    }
    const num = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i));
    if (num) {
      i += num[0].length;
      const n = Number(num[0]);
      return () => n;
    }
    const id = /^[A-Za-z][A-Za-z0-9_]*/.exec(src.slice(i));
    if (!id) fail(i >= src.length ? 'the expression ends too early' : `unexpected "${c}"`);
    const at = i;
    const name = id[0];
    i += name.length;
    ws();
    if (src[i] === '(') {
      const f = Object.prototype.hasOwnProperty.call(FUNCS, name) ? FUNCS[name] : null;
      if (!f) {
        i = at;
        fail(`unknown function "${name}"`);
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
      if (name === 'if') return (env) => (args[0](env) !== 0 ? args[1](env) : args[2](env));
      if (args.length === 1) return (env) => g(args[0](env));
      if (args.length === 2) return (env) => g(args[0](env), args[1](env));
      return (env) => g(args[0](env), args[1](env), args[2](env));
    }
    if (allowed.has(name)) {
      uses.add(name);
      return (env) => env[name];
    }
    if (Object.prototype.hasOwnProperty.call(CONSTS, name)) {
      const k = CONSTS[name];
      return () => k;
    }
    i = at;
    return fail(`unknown name "${name}"`);
  }
  function power() {
    const base = atom();
    if (eat('^')) {
      const exp = unary();
      return (env) => Math.pow(base(env), exp(env));
    }
    return base;
  }
  function unary() {
    if (++depth > MAX_DEPTH) fail('the expression is nested too deeply');
    ws();
    let out;
    if (src[i] === '-') {
      i++;
      const v = unary();
      out = (env) => -v(env);
    } else if (src[i] === '+') {
      fail('write the value without a leading +');
    } else out = power();
    depth--;
    return out;
  }
  function prod() {
    let left = unary();
    for (;;) {
      ws();
      const c = src[i];
      if (c === '*' && src[i + 1] === '*') fail('write a power as a ^ b');
      if (c !== '*' && c !== '/') return left;
      i++;
      const a = left;
      const b = unary();
      left = c === '*' ? (env) => a(env) * b(env) : (env) => a(env) / b(env);
    }
  }
  function sum() {
    let left = prod();
    for (;;) {
      ws();
      const c = src[i];
      if (c !== '+' && c !== '-') return left;
      i++;
      const a = left;
      const b = prod();
      left = c === '+' ? (env) => a(env) + b(env) : (env) => a(env) - b(env);
    }
  }
  function cmp() {
    if (++depth > MAX_DEPTH) fail('the expression is nested too deeply');
    const a = sum();
    ws();
    const m = /^(<=|>=|==|!=|<|>)/.exec(src.slice(i));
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
  if (i < src.length) fail(`unexpected "${src[i]}"`);
  return { fn, uses };
}

/* ------------------------------------------------------------------ spec */

export const HUES = ['blue', 'red', 'green', 'amber', 'violet'];
export const COLORS = [...HUES, 'grey'];
export const LIMITS = { series: 5, ramp: 6, params: 3, marks: 6, points: 40, readouts: 3, presets: 4, json: 4000, samples: 160 };

const TOP = ['why', 'from', 'x', 'y', 'params', 'series', 'colors', 'marks', 'readouts', 'presets', 'stack', 'aspect', 'digits'];
const X_KEYS = ['var', 'label', 'unit', 'min', 'max', 'scale', 'ticks', 'snap', 'categories'];
const Y_KEYS = ['label', 'unit', 'min', 'max', 'scale', 'ticks'];
const PARAM_KEYS = ['name', 'label', 'unit', 'min', 'max', 'step', 'value'];
const SERIES_KEYS = ['id', 'label', 'type', 'fn', 'data', 'color', 'dash', 'domain'];
const MARK_KEYS = { hline: ['kind', 'y', 'label', 'color'], vline: ['kind', 'x', 'label', 'color'], point: ['kind', 'series', 'x', 'label'], band: ['kind', 'x', 'label', 'color'], text: ['kind', 'x', 'y', 'label'] };
const TYPES = ['line', 'points', 'bars', 'area', 'step'];
const SCALES = ['linear', 'log2', 'log10'];
const RE_NAME = /^[A-Za-z][A-Za-z0-9_]{0,11}$/;
const RE_ID = /^[a-z][a-z0-9-]{0,23}$/;

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isStr = (v) => typeof v === 'string' && v.trim() !== '';

/**
 * Structure of a spec: fields, types, limits and expressions that compile.
 * Returns problems as { rule, msg }. The page runs this too and draws the
 * fallback when it returns any; the checker (scripts/graph-checks.ts) adds
 * the rules that need the document around the graph.
 */
export function validateSpec(spec) {
  const out = [];
  const bad = (rule, msg) => out.push({ rule, msg });
  const unknown = (obj, keys, where) => {
    for (const k of Object.keys(obj)) if (!keys.includes(k)) bad('G2', `unknown field "${k}" in ${where}`);
  };
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) return [{ rule: 'G1', msg: 'the graph block is not a JSON object' }];
  unknown(spec, TOP, 'the graph');

  const x = spec.x && typeof spec.x === 'object' ? spec.x : null;
  const y = spec.y && typeof spec.y === 'object' ? spec.y : null;
  if (!x) bad('G3', 'x is missing');
  if (!y) bad('G3', 'y is missing');
  const cats = x && Array.isArray(x.categories) ? x.categories : null;
  const xVar = x && isStr(x.var) ? x.var : 'x';
  if (x) {
    unknown(x, X_KEYS, 'x');
    if (!isStr(x.label)) bad('G3', 'x.label is missing');
    if (x.var !== undefined && (!RE_NAME.test(String(x.var)) || RESERVED.has(x.var))) bad('G3', `x.var "${x.var}" is not a usable name`);
    if (cats) {
      if (cats.length < 2 || cats.length > 12 || !cats.every(isStr)) bad('G3', 'x.categories holds 2 to 12 names');
      for (const k of ['min', 'max', 'scale', 'snap', 'ticks']) if (x[k] !== undefined) bad('G3', `x.${k} does not go with x.categories`);
    } else {
      if (!isNum(x.min) || !isNum(x.max) || !(x.min < x.max)) bad('G3', 'x.min and x.max are numbers with min below max');
      if (x.scale !== undefined && !SCALES.includes(x.scale)) bad('G3', `x.scale is one of ${SCALES.join(', ')}`);
      if (x.scale && x.scale !== 'linear' && !(x.min > 0)) bad('G3', 'a log scale needs x.min above 0');
      if (x.snap !== undefined && !(isNum(x.snap) && x.snap > 0)) bad('G3', 'x.snap is a step above 0');
    }
  }
  if (y) {
    unknown(y, Y_KEYS, 'y');
    if (!isStr(y.label)) bad('G3', 'y.label is missing');
    if ((y.min === undefined) !== (y.max === undefined)) bad('G3', 'give both y.min and y.max, or neither');
    if (y.min !== undefined && (!isNum(y.min) || !isNum(y.max) || !(y.min < y.max))) bad('G3', 'y.min and y.max are numbers with min below max');
    if (y.scale !== undefined && !SCALES.includes(y.scale)) bad('G3', `y.scale is one of ${SCALES.join(', ')}`);
    if (y.scale && y.scale !== 'linear' && !(y.min > 0)) bad('G3', 'a log scale needs y.min above 0');
  }

  const params = Array.isArray(spec.params) ? spec.params : [];
  if (spec.params !== undefined && !Array.isArray(spec.params)) bad('G3', 'params is a list');
  if (params.length > LIMITS.params) bad('G3', `at most ${LIMITS.params} parameters`);
  const names = [xVar];
  for (const p of params) {
    if (!p || typeof p !== 'object') { bad('G3', 'a parameter is an object'); continue; }
    unknown(p, PARAM_KEYS, `parameter "${p.name}"`);
    if (!RE_NAME.test(String(p.name)) || RESERVED.has(p.name) || names.includes(p.name)) bad('G3', `parameter name "${p.name}" is not usable (letters and digits, not a function name, not used twice)`);
    else names.push(p.name);
    if (!isStr(p.label)) bad('G3', `parameter "${p.name}" has no label`);
    if (!isNum(p.min) || !isNum(p.max) || !isNum(p.step) || !isNum(p.value) || !(p.min < p.max) || !(p.step > 0)) bad('G3', `parameter "${p.name}" needs min, max, step and value as numbers`);
    else {
      if (p.value < p.min || p.value > p.max) bad('G3', `parameter "${p.name}": value is outside min to max`);
      const n = (p.max - p.min) / p.step;
      if (Math.abs(n - Math.round(n)) > 1e-6 || n > 200) bad('G3', `parameter "${p.name}": step must divide the range into at most 200 steps`);
      const k = (p.value - p.min) / p.step;
      if (Math.abs(k - Math.round(k)) > 1e-6) bad('G3', `parameter "${p.name}": value is not on a step`);
    }
  }
  if (params.length && y && y.min === undefined) bad('G3', 'a graph with parameters fixes y.min and y.max, so the frame holds still while a slider moves');

  const ramp = spec.colors === 'ramp';
  if (spec.colors !== undefined && spec.colors !== 'hues' && spec.colors !== 'ramp') bad('G3', 'colors is "hues" or "ramp"');
  const series = Array.isArray(spec.series) ? spec.series : [];
  if (!series.length) bad('G3', 'series is missing or empty');
  if (series.length > (ramp ? LIMITS.ramp : LIMITS.series)) bad('G6', `${series.length} series: at most ${LIMITS.series} hues, or ${LIMITS.ramp} steps with "colors": "ramp"`);
  const ids = new Set();
  const used = new Set();
  const compiled = [];
  series.forEach((s, k) => {
    if (!s || typeof s !== 'object') { bad('G3', 'a series is an object'); return; }
    unknown(s, SERIES_KEYS, `series "${s.id}"`);
    if (!RE_ID.test(String(s.id)) || ids.has(s.id)) bad('G3', `series id "${s.id}" is not usable or is used twice`);
    ids.add(s.id);
    if (!isStr(s.label)) bad('G3', `series "${s.id}" has no label`);
    const type = s.type === undefined ? (cats ? 'bars' : 'line') : s.type;
    if (!TYPES.includes(type)) bad('G3', `series "${s.id}": type is one of ${TYPES.join(', ')}`);
    if (cats && type !== 'bars' && type !== 'points') bad('G3', `series "${s.id}": with x.categories the type is bars or points`);
    if (!cats && type === 'bars') bad('G3', `series "${s.id}": bars need x.categories`);
    if (s.color !== undefined && (ramp || !COLORS.includes(s.color))) bad('G3', ramp ? `series "${s.id}": a ramp sets the colours itself` : `series "${s.id}": color is one of ${COLORS.join(', ')}`);
    if ((s.fn === undefined) === (s.data === undefined)) bad('G3', `series "${s.id}": give exactly one of fn and data`);
    if (s.fn !== undefined) {
      if (cats) bad('G3', `series "${s.id}": fn needs a numeric x`);
      try {
        const c = compile(s.fn, names);
        c.uses.forEach((n) => used.add(n));
        compiled[k] = c.fn;
      } catch (e) {
        bad('G4', `series "${s.id}": ${e.message} at character ${e.at + 1} of "${s.fn}"`);
      }
    }
    if (s.data !== undefined) {
      const ok = Array.isArray(s.data) && s.data.length >= 1 && s.data.length <= LIMITS.points &&
        (cats ? s.data.length === cats.length && s.data.every((v) => v === null || isNum(v)) : s.data.every((p) => Array.isArray(p) && p.length === 2 && isNum(p[0]) && isNum(p[1])));
      if (!ok) bad('G3', cats ? `series "${s.id}": data is one number (or null) per category` : `series "${s.id}": data is a list of [x, y] pairs, at most ${LIMITS.points}`);
      else if (!cats && s.data.some((p, j) => j > 0 && p[0] <= s.data[j - 1][0])) bad('G3', `series "${s.id}": data is in rising x order`);
    }
    if (s.domain !== undefined && !(Array.isArray(s.domain) && s.domain.length === 2 && s.domain.every(isNum) && s.domain[0] < s.domain[1])) bad('G3', `series "${s.id}": domain is [from, to]`);
  });

  const exprOrNum = (v, where) => {
    if (isNum(v)) return;
    try {
      const c = compile(v, names.slice(1)); // marks and readouts use parameters, not x
      c.uses.forEach((n) => used.add(n));
    } catch (e) {
      bad('G4', `${where}: ${e.message}${typeof v === 'string' ? ` at character ${e.at + 1} of "${v}"` : ''}`);
    }
  };
  const marks = Array.isArray(spec.marks) ? spec.marks : [];
  if (marks.length > LIMITS.marks) bad('G3', `at most ${LIMITS.marks} marks`);
  for (const m of marks) {
    const keys = m && MARK_KEYS[m.kind];
    if (!keys) { bad('G3', `a mark's kind is one of ${Object.keys(MARK_KEYS).join(', ')}`); continue; }
    unknown(m, keys, `the ${m.kind} mark`);
    if (m.kind !== 'point' && !isStr(m.label)) bad('G3', `the ${m.kind} mark has no label`);
    if (m.kind === 'hline') exprOrNum(m.y, 'hline y');
    if (m.kind === 'vline') exprOrNum(m.x, 'vline x');
    if (m.kind === 'point') {
      if (!ids.has(m.series)) bad('G3', `a point mark names series "${m.series}", which does not exist`);
      exprOrNum(m.x, 'point x');
    }
    if (m.kind === 'band' && !(Array.isArray(m.x) && m.x.length === 2 && m.x.every(isNum) && m.x[0] < m.x[1])) bad('G3', 'band x is [from, to]');
    if (m.kind === 'text' && !(isNum(m.x) && isNum(m.y))) bad('G3', 'a text mark needs x and y');
    if (m.color !== undefined && !COLORS.includes(m.color)) bad('G3', `mark color is one of ${COLORS.join(', ')}`);
  }
  const readouts = Array.isArray(spec.readouts) ? spec.readouts : [];
  if (readouts.length > LIMITS.readouts) bad('G3', `at most ${LIMITS.readouts} readouts`);
  for (const r of readouts) {
    if (!r || !isStr(r.label)) { bad('G3', 'a readout needs a label'); continue; }
    unknown(r, ['label', 'expr', 'unit', 'digits'], `readout "${r.label}"`);
    exprOrNum(r.expr, `readout "${r.label}"`);
  }
  for (const p of params) if (RE_NAME.test(String(p.name)) && !used.has(p.name)) bad('G8', `parameter "${p.name}" is used by no series, mark or readout`);
  const presets = Array.isArray(spec.presets) ? spec.presets : [];
  if (presets.length > LIMITS.presets) bad('G3', `at most ${LIMITS.presets} presets`);
  for (const p of presets) {
    if (!p || !isStr(p.label) || !p.set || typeof p.set !== 'object') { bad('G3', 'a preset needs a label and a set'); continue; }
    for (const [k, v] of Object.entries(p.set)) {
      const q = params.find((a) => a.name === k);
      if (!q) bad('G3', `preset "${p.label}" sets "${k}", which is not a parameter`);
      else if (!isNum(v) || v < q.min || v > q.max) bad('G3', `preset "${p.label}": ${k} is outside its range`);
    }
  }
  if (spec.stack !== undefined && typeof spec.stack !== 'boolean') bad('G3', 'stack is true or false');
  if (spec.aspect !== undefined && !['wide', 'standard', 'square'].includes(spec.aspect)) bad('G3', 'aspect is wide, standard or square');
  if (spec.digits !== undefined && !(Number.isInteger(spec.digits) && spec.digits >= 0 && spec.digits <= 6)) bad('G3', 'digits is a whole number from 0 to 6');
  return out;
}

/* ---------------------------------------------------------------- scales */

const LOG = { log2: Math.log2, log10: Math.log10 };

/** A scale from data to pixels and back. kind is linear, log2 or log10. */
export function makeScale(kind, d0, d1, p0, p1) {
  const f = LOG[kind] || ((v) => v);
  const inv = kind === 'log2' ? (v) => 2 ** v : kind === 'log10' ? (v) => 10 ** v : (v) => v;
  const a = f(d0);
  const b = f(d1);
  return {
    to: (v) => p0 + ((f(v) - a) / (b - a)) * (p1 - p0),
    from: (p) => inv(a + ((p - p0) / (p1 - p0)) * (b - a)),
  };
}

/** Round tick values on a linear axis: about `want` of them, steps of 1, 2 or 5 times a power of ten. */
export function niceTicks(min, max, want = 5) {
  const span = max - min;
  if (!(span > 0)) return [min];
  const raw = span / Math.max(1, want);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm >= 7.5 ? 10 : norm >= 3.5 ? 5 : norm >= 1.5 ? 2 : 1) * mag;
  const out = [];
  for (let k = Math.ceil(min / step - 1e-9); k * step <= max + step * 1e-9; k++) out.push(+(k * step).toPrecision(12));
  return out;
}

/** Ticks on a log axis: the powers of the base inside the range, thinned to at most `max` of them. */
export function logTicks(min, max, kind, most = 8) {
  const base = kind === 'log2' ? 2 : 10;
  const f = LOG[kind];
  const out = [];
  for (let k = Math.ceil(f(min) - 1e-9); k <= Math.floor(f(max) + 1e-9); k++) out.push(base ** k);
  const every = Math.ceil(out.length / most);
  return every > 1 ? out.filter((_, i) => i % every === 0) : out;
}

/** Decimal places that show a step of this size (0.05 gives 2, 4 gives 0). */
export function decimalsFor(step) {
  if (!(step > 0)) return 0;
  const s = step.toPrecision(6);
  const m = /\.(\d*?)0*(?:e|$)/.exec(Number(s).toString());
  if (/e-/.test(Number(s).toString())) return Math.min(6, -Math.floor(Math.log10(step)));
  return m ? Math.min(6, m[1].length) : 0;
}

/** A number for a readout or a tick. Without digits: three significant figures, plain notation, thousands grouped by a thin space. */
export function fmt(v, digits) {
  if (!Number.isFinite(v)) return 'no value';
  let s;
  if (digits !== undefined) s = v.toFixed(digits);
  else {
    const a = Math.abs(v);
    if (a !== 0 && (a >= 1e9 || a < 1e-4)) return v.toExponential(2).replace('e+', 'e');
    s = a >= 100 ? String(Math.round(v)) : String(+v.toPrecision(3));
  }
  if (s === '-0') s = '0';
  const [int, frac] = s.split('.');
  const grouped = Math.abs(Number(int)) >= 10000 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : int;
  return frac !== undefined ? `${grouped}.${frac}` : grouped;
}

/* -------------------------------------------------------------- sampling */

/** The x positions a function series is drawn at: the snap grid when it has at most `n` points, else n + 1 positions even in scale space. */
export function sampleXs(x, n = LIMITS.samples) {
  const out = [];
  if (x.snap && (x.max - x.min) / x.snap <= n) {
    for (let k = 0; x.min + k * x.snap <= x.max + x.snap * 1e-9; k++) out.push(+(x.min + k * x.snap).toPrecision(12));
    return out;
  }
  const s = makeScale(x.scale || 'linear', x.min, x.max, 0, n);
  for (let k = 0; k <= n; k++) out.push(k === 0 ? x.min : k === n ? x.max : s.from(k));
  return out;
}

/** Points of a function series: [x, y] with y NaN where the function has no finite value (the line breaks there). */
export function sampleFn(fn, xVar, xs, params, domain) {
  const env = { ...params };
  return xs.map((v) => {
    if (domain && (v < domain[0] || v > domain[1])) return [v, NaN];
    env[xVar] = v;
    const y = fn(env);
    return [v, Number.isFinite(y) ? y : NaN];
  });
}

/** The x a pointer or a key lands on: the nearest snap position, or the nearest of `xs`. */
export function snapX(x, v, xs) {
  const c = Math.min(x.max, Math.max(x.min, v));
  if (x.snap) return +(x.min + Math.round((c - x.min) / x.snap) * x.snap).toPrecision(12);
  if (xs && xs.length) return xs.reduce((best, p) => (Math.abs(p - c) < Math.abs(best - c) ? p : best), xs[0]);
  return c;
}

/** The y range of everything drawn, padded to round ticks, for a graph that fixes none. */
export function autoRange(values, includeZero) {
  const fin = values.filter(Number.isFinite);
  if (!fin.length) return [0, 1];
  let lo = Math.min(...fin);
  let hi = Math.max(...fin);
  if (includeZero) lo = Math.min(0, lo);
  if (lo === hi) hi = lo + 1;
  const t = niceTicks(lo, hi, 5);
  const step = t.length > 1 ? t[1] - t[0] : hi - lo;
  return [Math.floor(lo / step + 1e-9) * step, Math.ceil(hi / step - 1e-9) * step];
}

/** An SVG path through the points, broken where y is NaN. step draws a staircase. */
export function pathOf(points, sx, sy, step = false) {
  let d = '';
  let pen = false;
  let prevY = 0;
  for (const [x, y] of points) {
    if (Number.isNaN(y)) {
      pen = false;
      continue;
    }
    const px = +sx(x).toFixed(1);
    const py = +sy(y).toFixed(1);
    if (!pen) d += `M${px} ${py}`;
    else d += step ? `H${px}V${py}` : `L${px} ${py}`;
    pen = true;
    prevY = py;
  }
  return d;
}
