// The spec of one graph (ratings/graphs/SPEC.md 3.2): its types, the limits
// of 3.5 and validateSpec, the structure test shared by the page (a spec
// that fails it is drawn as "This graph could not be drawn") and the checker
// (scripts/graph-checks.ts adds the rules that need the document around the
// graph). No DOM; the only import is the expression compiler, so node loads it.

import { RESERVED, compile } from './graphExpr.ts';

export type Scale = 'linear' | 'log2' | 'log10';
export type SeriesType = 'line' | 'points' | 'bars' | 'area' | 'step';
export type HueName = 'blue' | 'red' | 'green' | 'amber' | 'violet';
export type ColorName = HueName | 'grey';

export interface GraphAxis {
  label: string;
  unit?: string;
  var?: string;
  min?: number;
  max?: number;
  scale?: Scale;
  ticks?: number[];
  snap?: number;
  categories?: string[];
}
export interface GraphParam {
  name: string;
  label: string;
  unit?: string;
  min: number;
  max: number;
  step: number;
  value: number;
}
export interface GraphSeries {
  id: string;
  label: string;
  type?: SeriesType;
  fn?: string;
  data?: (number | null)[] | [number, number][];
  color?: ColorName;
  dash?: boolean;
  domain?: [number, number];
}
export interface GraphMark {
  kind: 'hline' | 'vline' | 'point' | 'band' | 'text';
  x?: number | string | [number, number];
  y?: number | string;
  label?: string;
  color?: ColorName;
  series?: string;
}
export interface GraphReadout {
  label: string;
  expr: number | string;
  unit?: string;
  digits?: number;
}
export interface GraphPreset {
  label: string;
  set: Record<string, number>;
}
export interface GraphSpec {
  why: string;
  from: string;
  x: GraphAxis;
  y: GraphAxis;
  series: GraphSeries[];
  params?: GraphParam[];
  marks?: GraphMark[];
  readouts?: GraphReadout[];
  presets?: GraphPreset[];
  colors?: 'hues' | 'ramp';
  stack?: boolean;
  aspect?: 'standard' | 'wide' | 'square';
  digits?: number;
}

export interface SpecProblem {
  rule: 'G1' | 'G2' | 'G3' | 'G4' | 'G6' | 'G8';
  msg: string;
}

export const HUES: readonly HueName[] = ['blue', 'red', 'green', 'amber', 'violet'];
export const COLORS: readonly ColorName[] = [...HUES, 'grey'];
export const LIMITS = { series: 5, ramp: 6, params: 3, marks: 6, points: 40, readouts: 3, presets: 4, json: 4000, samples: 160, categories: 12, ticks: 12, steps: 200 };

const TOP = ['why', 'from', 'x', 'y', 'params', 'series', 'colors', 'marks', 'readouts', 'presets', 'stack', 'aspect', 'digits'];
const X_KEYS = ['var', 'label', 'unit', 'min', 'max', 'scale', 'ticks', 'snap', 'categories'];
const Y_KEYS = ['label', 'unit', 'min', 'max', 'scale', 'ticks'];
const PARAM_KEYS = ['name', 'label', 'unit', 'min', 'max', 'step', 'value'];
const SERIES_KEYS = ['id', 'label', 'type', 'fn', 'data', 'color', 'dash', 'domain'];
const READOUT_KEYS = ['label', 'expr', 'unit', 'digits'];
const MARK_KEYS: Record<string, string[]> = {
  hline: ['kind', 'y', 'label', 'color'],
  vline: ['kind', 'x', 'label', 'color'],
  point: ['kind', 'series', 'x', 'label'],
  band: ['kind', 'x', 'label', 'color'],
  text: ['kind', 'x', 'y', 'label'],
};
const TYPES: readonly SeriesType[] = ['line', 'points', 'bars', 'area', 'step'];
const SCALES: readonly Scale[] = ['linear', 'log2', 'log10'];
const RE_NAME = /^[A-Za-z][A-Za-z0-9_]{0,11}$/;
const RE_SERIES_ID = /^[a-z][a-z0-9-]{0,23}$/;

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** The name of x inside expressions. */
export const xVarOf = (spec: GraphSpec): string => (spec.x && isStr(spec.x.var) ? spec.x.var : 'x');
/** The type a series is drawn as. */
export const seriesType = (s: GraphSeries, cats: boolean): SeriesType => s.type || (cats ? 'bars' : 'line');
/** The authored slider values. */
export function authored(spec: GraphSpec): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of spec.params || []) out[p.name] = p.value;
  return out;
}

/**
 * The page's guard (SPEC 9.5, "spec guard for the page"): '' when the drawing
 * can use the spec, else a short reason. It tests only what the drawing reads
 * (types, ranges, expressions that compile), so it passes every spec that
 * validateSpec passes, and it carries no checker messages: a page with graphs
 * ships this, never validateSpec. graphSpec.check.ts holds the two together.
 */
export function guardSpec(raw: unknown): string {
  if (!isObj(raw)) return 'not a JSON object';
  const s = raw as unknown as GraphSpec;
  const x = s.x;
  const y = s.y;
  if (!isObj(x) || !isObj(y) || !isStr(x.label) || !isStr(y.label)) return 'x or y';
  const cats = Array.isArray(x.categories) ? x.categories : null;
  const logOk = (a: GraphAxis) => !a.scale || a.scale === 'linear' || ((a.scale === 'log2' || a.scale === 'log10') && isNum(a.min) && a.min > 0);
  if (cats ? cats.length < 2 || !cats.every(isStr) : !isNum(x.min) || !isNum(x.max) || !(x.min < x.max) || !logOk(x) || (x.snap !== undefined && !(isNum(x.snap) && x.snap > 0))) return 'x';
  if ((y.min === undefined) !== (y.max === undefined) || (y.min !== undefined && !(isNum(y.min) && isNum(y.max) && y.min < y.max)) || !logOk(y)) return 'y';
  for (const a of [x, y]) if (a.ticks !== undefined && !(Array.isArray(a.ticks) && a.ticks.every(isNum))) return 'ticks';
  const params = s.params === undefined ? [] : s.params;
  if (!Array.isArray(params)) return 'params';
  const names = [xVarOf(s)];
  for (const p of params) {
    if (!isObj(p) || !RE_NAME.test(String(p.name)) || RESERVED.has(p.name) || names.includes(p.name) || !isStr(p.label) || !isNum(p.min) || !isNum(p.max) || !isNum(p.step) || !isNum(p.value) || !(p.min < p.max) || !(p.step > 0)) return 'a parameter';
    names.push(p.name);
  }
  if (params.length && y.min === undefined) return 'y range';
  const ok = (v: unknown, n: string[]) => {
    if (isNum(v)) return true;
    try {
      compile(v, n);
      return true;
    } catch {
      return false;
    }
  };
  if (!Array.isArray(s.series) || !s.series.length) return 'series';
  const ids = new Set<string>();
  for (const se of s.series) {
    if (!isObj(se) || !isStr(se.id) || !isStr(se.label) || ids.has(se.id)) return 'a series';
    ids.add(se.id);
    const t = se.type === undefined ? (cats ? 'bars' : 'line') : se.type;
    if (!TYPES.includes(t) || (cats ? t !== 'bars' && t !== 'points' : t === 'bars')) return `series ${se.id}: type`;
    if ((se.fn === undefined) === (se.data === undefined)) return `series ${se.id}: fn or data`;
    if (se.fn !== undefined && (cats || !ok(se.fn, names))) return `series ${se.id}: fn`;
    const d = se.data as unknown[] | undefined;
    if (d !== undefined && !(Array.isArray(d) && d.length && (cats ? d.length === cats.length && d.every((v) => v === null || isNum(v)) : d.every((q) => Array.isArray(q) && q.length === 2 && isNum(q[0]) && isNum(q[1]))))) return `series ${se.id}: data`;
    if (se.domain !== undefined && !(Array.isArray(se.domain) && se.domain.length === 2 && se.domain.every(isNum))) return `series ${se.id}: domain`;
  }
  if ([s.marks, s.readouts, s.presets].some((v) => v !== undefined && !Array.isArray(v))) return 'marks, readouts or presets';
  const pn = names.slice(1);
  for (const m of s.marks || []) {
    if (!isObj(m)) return 'a mark';
    if (m.kind === 'hline' ? !ok(m.y, pn) : m.kind === 'vline' ? !ok(m.x, pn) : m.kind === 'point' ? !ids.has(String(m.series)) || !ok(m.x, pn) : m.kind === 'band' ? !(Array.isArray(m.x) && m.x.length === 2 && m.x.every(isNum)) : m.kind === 'text' ? !isNum(m.x) || !isNum(m.y) : true) return `a ${String(m.kind)} mark`;
  }
  for (const r of s.readouts || []) if (!isObj(r) || !isStr(r.label) || !ok(r.expr, pn)) return 'a readout';
  for (const p of s.presets || []) if (!isObj(p) || !isStr(p.label) || !isObj(p.set)) return 'a preset';
  return '';
}

// the strings of a value, for the control character test (G4)
function strings(v: unknown, path: string, out: [string, string][]) {
  if (typeof v === 'string') out.push([path, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}[${i}]`, out));
  else if (isObj(v)) for (const [k, x] of Object.entries(v)) strings(x, path ? `${path}.${k}` : k, out);
}

/**
 * The structure of a spec: fields, types, limits and expressions that
 * compile (G2, G3, G4, G6, G8). Returns every problem found; none means the
 * page can draw it.
 */
export function validateSpec(raw: unknown): SpecProblem[] {
  const out: SpecProblem[] = [];
  const bad = (rule: SpecProblem['rule'], msg: string) => out.push({ rule, msg });
  const unknown = (obj: Record<string, unknown>, keys: string[], where: string) => {
    for (const k of Object.keys(obj)) if (!keys.includes(k)) bad('G2', `unknown field "${k}" in ${where}`);
  };
  if (!isObj(raw)) return [{ rule: 'G1', msg: 'the graph block is not a JSON object' }];
  const spec = raw as unknown as GraphSpec;
  unknown(raw, TOP, 'the graph');

  const ctl: [string, string][] = [];
  strings(raw, '', ctl);
  for (const [where, s] of ctl) {
    // eslint-disable-next-line no-control-regex
    if (/[\u0000-\u001f]/.test(s)) bad('G4', `${where} holds a control character (a single backslash before a TeX command, such as "\\frac", is read by JSON as one: write two backslashes)`);
  }
  if (raw.why !== undefined && typeof raw.why !== 'string') bad('G3', 'why is a sentence');
  if (raw.from !== undefined && typeof raw.from !== 'string') bad('G3', 'from is "own" or a slide key');

  const x = isObj(raw.x) ? (raw.x as unknown as GraphAxis) : null;
  const y = isObj(raw.y) ? (raw.y as unknown as GraphAxis) : null;
  if (!x) bad('G3', 'x is missing');
  if (!y) bad('G3', 'y is missing');
  const cats = x && Array.isArray(x.categories) ? x.categories : null;
  if (x && x.categories !== undefined && !Array.isArray(x.categories)) bad('G3', 'x.categories is a list of names');
  const xVar = x && isStr(x.var) ? x.var : 'x';
  const ticksOk = (a: GraphAxis, name: string) => {
    if (a.ticks === undefined) return;
    const t = a.ticks;
    if (!Array.isArray(t) || !t.length || t.length > LIMITS.ticks || !t.every(isNum) || t.some((v, i) => i > 0 && v <= t[i - 1])) bad('G3', `${name}.ticks is a rising list of at most ${LIMITS.ticks} numbers`);
    else if (a.scale && a.scale !== 'linear' && t.some((v) => v <= 0)) bad('G3', `${name}.ticks on a log scale are above 0`);
  };
  const plain = (v: unknown, where: string) => {
    if (v !== undefined && typeof v !== 'string') bad('G3', `${where} is text`);
  };
  if (x) {
    unknown(x as unknown as Record<string, unknown>, X_KEYS, 'x');
    if (!isStr(x.label)) bad('G3', 'x.label is missing');
    plain(x.unit, 'x.unit');
    if (x.var !== undefined && (!RE_NAME.test(String(x.var)) || RESERVED.has(String(x.var)))) bad('G3', `x.var "${x.var}" is not a usable name`);
    if (cats) {
      if (cats.length < 2 || cats.length > LIMITS.categories || !cats.every(isStr)) bad('G3', `x.categories holds 2 to ${LIMITS.categories} names`);
      for (const k of ['min', 'max', 'scale', 'snap', 'ticks', 'var'] as const) if (x[k] !== undefined) bad('G3', `x.${k} does not go with x.categories`);
    } else {
      if (!isNum(x.min) || !isNum(x.max) || !(x.min < x.max)) bad('G3', 'x.min and x.max are numbers with min below max');
      if (x.scale !== undefined && !SCALES.includes(x.scale)) bad('G3', `x.scale is one of ${SCALES.join(', ')}`);
      if (x.scale && x.scale !== 'linear' && !(isNum(x.min) && x.min > 0)) bad('G3', 'a log scale needs x.min above 0');
      if (x.snap !== undefined && !(isNum(x.snap) && x.snap > 0)) bad('G3', 'x.snap is a step above 0');
      ticksOk(x, 'x');
    }
  }
  if (y) {
    unknown(y as unknown as Record<string, unknown>, Y_KEYS, 'y');
    if (!isStr(y.label)) bad('G3', 'y.label is missing');
    plain(y.unit, 'y.unit');
    if ((y.min === undefined) !== (y.max === undefined)) bad('G3', 'give both y.min and y.max, or neither');
    if (y.min !== undefined && (!isNum(y.min) || !isNum(y.max) || !(y.min < y.max))) bad('G3', 'y.min and y.max are numbers with min below max');
    if (y.scale !== undefined && !SCALES.includes(y.scale)) bad('G3', `y.scale is one of ${SCALES.join(', ')}`);
    if (y.scale && y.scale !== 'linear' && !(isNum(y.min) && y.min > 0)) bad('G3', 'a log scale needs y.min above 0 (and a fixed y range)');
    ticksOk(y, 'y');
  }

  if (raw.params !== undefined && !Array.isArray(raw.params)) bad('G3', 'params is a list');
  const params: GraphParam[] = Array.isArray(raw.params) ? (raw.params as GraphParam[]) : [];
  if (params.length > LIMITS.params) bad('G6', `${params.length} parameters: at most ${LIMITS.params} (more sliders than that is a simulator: a widget)`);
  const names = [xVar];
  for (const p of params) {
    if (!isObj(p)) {
      bad('G3', 'a parameter is an object');
      continue;
    }
    unknown(p as unknown as Record<string, unknown>, PARAM_KEYS, `parameter "${p.name}"`);
    if (!RE_NAME.test(String(p.name)) || RESERVED.has(String(p.name)) || names.includes(p.name)) bad('G3', `parameter name "${p.name}" is not usable (a letter, then letters, digits or _, at most 12; not a function or constant name; not used twice)`);
    else names.push(p.name);
    if (!isStr(p.label)) bad('G3', `parameter "${p.name}" has no label`);
    plain(p.unit, `parameter "${p.name}" unit`);
    if (!isNum(p.min) || !isNum(p.max) || !isNum(p.step) || !isNum(p.value) || !(p.min < p.max) || !(p.step > 0)) bad('G3', `parameter "${p.name}" needs min, max, step and value as numbers, min below max`);
    else {
      if (p.value < p.min || p.value > p.max) bad('G3', `parameter "${p.name}": value is outside min to max`);
      const n = (p.max - p.min) / p.step;
      if (Math.abs(n - Math.round(n)) > 1e-6 || n > LIMITS.steps) bad('G3', `parameter "${p.name}": step must divide the range into at most ${LIMITS.steps} steps`);
      const k = (p.value - p.min) / p.step;
      if (Math.abs(k - Math.round(k)) > 1e-6) bad('G3', `parameter "${p.name}": value is not on a step`);
    }
  }
  if (params.length && y && y.min === undefined) bad('G3', 'a graph with parameters fixes y.min and y.max, so the frame holds still while a slider moves');

  const ramp = raw.colors === 'ramp';
  if (raw.colors !== undefined && raw.colors !== 'hues' && raw.colors !== 'ramp') bad('G3', 'colors is "hues" or "ramp"');
  if (raw.series !== undefined && !Array.isArray(raw.series)) bad('G3', 'series is a list');
  const series: GraphSeries[] = Array.isArray(raw.series) ? (raw.series as GraphSeries[]) : [];
  if (!series.length) bad('G3', 'series is missing or empty');
  if (series.length > (ramp ? LIMITS.ramp : LIMITS.series)) bad('G6', `${series.length} series: at most ${LIMITS.series} in hues, or ${LIMITS.ramp} steps of one hue with "colors": "ramp"`);
  if (ramp && cats) bad('G3', 'a ramp is for lines over a numeric x, not for categories');
  if (ramp && series.length < 2) bad('G3', 'a ramp needs 2 to 6 series');
  const ids = new Set<string>();
  const used = new Set<string>();
  for (const s of series) {
    if (!isObj(s)) {
      bad('G3', 'a series is an object');
      continue;
    }
    unknown(s as unknown as Record<string, unknown>, SERIES_KEYS, `series "${s.id}"`);
    if (!RE_SERIES_ID.test(String(s.id)) || ids.has(s.id)) bad('G3', `series id "${s.id}" is not usable ([a-z][a-z0-9-]*, at most 24) or is used twice`);
    ids.add(s.id);
    if (!isStr(s.label)) bad('G3', `series "${s.id}" has no label`);
    const type = s.type === undefined ? (cats ? 'bars' : 'line') : s.type;
    if (!TYPES.includes(type)) bad('G3', `series "${s.id}": type is one of ${TYPES.join(', ')}`);
    else if (cats && type !== 'bars' && type !== 'points') bad('G3', `series "${s.id}": with x.categories the type is bars or points`);
    else if (!cats && type === 'bars') bad('G3', `series "${s.id}": bars need x.categories`);
    else if (ramp && type !== 'line' && type !== 'step' && type !== 'area') bad('G3', `series "${s.id}": a ramp draws lines, steps or areas`);
    if (s.color !== undefined && (ramp || !COLORS.includes(s.color))) bad('G3', ramp ? `series "${s.id}": a ramp sets the colours itself` : `series "${s.id}": color is one of ${COLORS.join(', ')}`);
    if (s.dash !== undefined && typeof s.dash !== 'boolean') bad('G3', `series "${s.id}": dash is true or false`);
    if ((s.fn === undefined) === (s.data === undefined)) bad('G3', `series "${s.id}": give exactly one of fn and data`);
    if (s.fn !== undefined) {
      if (cats) bad('G3', `series "${s.id}": fn needs a numeric x`);
      try {
        compile(s.fn, names).uses.forEach((n) => used.add(n));
      } catch (e) {
        const at = (e as { at?: number }).at ?? 0;
        bad('G4', `series "${s.id}": ${(e as Error).message} at character ${at + 1} of "${String(s.fn)}"`);
      }
    }
    if (s.data !== undefined) {
      const d = s.data as unknown[];
      const okList = Array.isArray(d) && d.length >= 1 && d.length <= LIMITS.points;
      const okItems =
        okList &&
        (cats
          ? d.length === cats.length && d.every((v) => v === null || isNum(v))
          : d.every((p) => Array.isArray(p) && p.length === 2 && isNum(p[0]) && isNum(p[1])));
      if (Array.isArray(d) && d.length > LIMITS.points) bad('G6', `series "${s.id}": ${d.length} points, at most ${LIMITS.points} (a graph in notes is read, not mined)`);
      else if (!okItems) bad('G3', cats ? `series "${s.id}": data is one number (or null) per category` : `series "${s.id}": data is a list of [x, y] pairs, at most ${LIMITS.points}`);
      else if (!cats && (d as [number, number][]).some((p, j) => j > 0 && p[0] <= (d as [number, number][])[j - 1][0])) bad('G3', `series "${s.id}": data is in rising x order`);
      else if (!cats && x && x.scale && x.scale !== 'linear' && (d as [number, number][]).some((p) => p[0] <= 0)) bad('G3', `series "${s.id}": x values on a log scale are above 0`);
    }
    if (s.domain !== undefined && !(Array.isArray(s.domain) && s.domain.length === 2 && s.domain.every(isNum) && s.domain[0] < s.domain[1])) bad('G3', `series "${s.id}": domain is [from, to]`);
  }

  const exprOrNum = (v: unknown, where: string) => {
    if (isNum(v)) return;
    try {
      compile(v, names.slice(1)).uses.forEach((n) => used.add(n)); // marks and readouts use parameters, never x
    } catch (e) {
      const at = (e as { at?: number }).at ?? 0;
      bad('G4', `${where}: ${(e as Error).message}${typeof v === 'string' ? ` at character ${at + 1} of "${v}"` : ''}`);
    }
  };
  if (raw.marks !== undefined && !Array.isArray(raw.marks)) bad('G3', 'marks is a list');
  const marks: GraphMark[] = Array.isArray(raw.marks) ? (raw.marks as GraphMark[]) : [];
  if (marks.length > LIMITS.marks) bad('G6', `${marks.length} marks: at most ${LIMITS.marks}`);
  for (const m of marks) {
    const keys = isObj(m) && typeof m.kind === 'string' && Object.prototype.hasOwnProperty.call(MARK_KEYS, m.kind) ? MARK_KEYS[m.kind] : null;
    if (!keys) {
      bad('G3', `a mark's kind is one of ${Object.keys(MARK_KEYS).join(', ')}`);
      continue;
    }
    unknown(m as unknown as Record<string, unknown>, keys, `the ${m.kind} mark`);
    if (m.kind !== 'point' && !isStr(m.label)) bad('G3', `the ${m.kind} mark has no label`);
    plain(m.label, `the ${m.kind} mark's label`);
    if (cats && m.kind !== 'hline' && m.kind !== 'text') bad('G3', `a ${m.kind} mark needs a numeric x`);
    if (m.kind === 'hline') exprOrNum(m.y, 'hline y');
    if (m.kind === 'vline') exprOrNum(m.x, 'vline x');
    if (m.kind === 'point') {
      if (!ids.has(String(m.series))) bad('G3', `a point mark names series "${m.series}", which does not exist`);
      exprOrNum(m.x, 'point x');
    }
    if (m.kind === 'band' && !(Array.isArray(m.x) && m.x.length === 2 && m.x.every(isNum) && m.x[0] < m.x[1])) bad('G3', 'band x is [from, to]');
    if (m.kind === 'text' && !(isNum(m.x) && isNum(m.y))) bad('G3', 'a text mark needs x and y as numbers');
    if (m.color !== undefined && !COLORS.includes(m.color)) bad('G3', `mark color is one of ${COLORS.join(', ')}`);
  }
  if (raw.readouts !== undefined && !Array.isArray(raw.readouts)) bad('G3', 'readouts is a list');
  const readouts: GraphReadout[] = Array.isArray(raw.readouts) ? (raw.readouts as GraphReadout[]) : [];
  if (readouts.length > LIMITS.readouts) bad('G6', `${readouts.length} readouts: at most ${LIMITS.readouts}`);
  for (const r of readouts) {
    if (!isObj(r) || !isStr(r.label)) {
      bad('G3', 'a readout needs a label');
      continue;
    }
    unknown(r as unknown as Record<string, unknown>, READOUT_KEYS, `readout "${r.label}"`);
    exprOrNum(r.expr, `readout "${r.label}"`);
    plain(r.unit, `readout "${r.label}" unit`);
    if (r.digits !== undefined && !(Number.isInteger(r.digits) && r.digits >= 0 && r.digits <= 6)) bad('G3', `readout "${r.label}": digits is a whole number from 0 to 6`);
  }
  for (const p of params) if (isObj(p) && RE_NAME.test(String(p.name)) && !RESERVED.has(String(p.name)) && !used.has(p.name)) bad('G8', `parameter "${p.name}" is used by no series, mark or readout`);
  if (raw.presets !== undefined && !Array.isArray(raw.presets)) bad('G3', 'presets is a list');
  const presets: GraphPreset[] = Array.isArray(raw.presets) ? (raw.presets as GraphPreset[]) : [];
  if (presets.length > LIMITS.presets) bad('G6', `${presets.length} presets: at most ${LIMITS.presets}`);
  if (presets.length && !params.length) bad('G3', 'presets set sliders, and this graph has none');
  for (const p of presets) {
    if (!isObj(p) || !isStr(p.label) || !isObj(p.set)) {
      bad('G3', 'a preset needs a label and a set');
      continue;
    }
    unknown(p as unknown as Record<string, unknown>, ['label', 'set'], `preset "${p.label}"`);
    for (const [k, v] of Object.entries(p.set)) {
      const q = params.find((a) => a.name === k);
      if (!q) bad('G3', `preset "${p.label}" sets "${k}", which is not a parameter`);
      else if (!isNum(v) || v < q.min || v > q.max) bad('G3', `preset "${p.label}": ${k} is outside its range`);
      else if (Math.abs((v - q.min) / q.step - Math.round((v - q.min) / q.step)) > 1e-6) bad('G3', `preset "${p.label}": ${k} = ${v} is not on a step`);
    }
  }
  if (raw.stack !== undefined && typeof raw.stack !== 'boolean') bad('G3', 'stack is true or false');
  if (raw.stack === true && !cats) bad('G3', 'stack is for bars over categories');
  if (raw.aspect !== undefined && !['wide', 'standard', 'square'].includes(String(raw.aspect))) bad('G3', 'aspect is wide, standard or square');
  if (raw.digits !== undefined && !(Number.isInteger(raw.digits) && (raw.digits as number) >= 0 && (raw.digits as number) <= 6)) bad('G3', 'digits is a whole number from 0 to 6');
  return out;
}

/** The spec in a graph fence's text: the parsed JSON object, or null (not JSON, or not an object). */
export function parseSpecSrc(src: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(src);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

/** The labels a graph is found by in search (axis, series and parameter labels), as plain text. */
export function specWords(spec: GraphSpec): string {
  const w: string[] = [];
  const add = (v: unknown) => {
    if (typeof v === 'string') w.push(v);
  };
  add(spec.x?.label);
  add(spec.y?.label);
  for (const s of spec.series || []) add(s?.label);
  for (const p of spec.params || []) add(p?.label);
  return w.join(' ');
}
