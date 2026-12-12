// Scales, ticks, number formats, sampling, snapping and paths of graphs
// (ratings/graphs/SPEC.md 3.4 and 4.3). Pure functions, no imports, so
// graphScale.check.ts runs them with plain node.

import type { Fn } from './graphExpr.ts';

export type ScaleKind = 'linear' | 'log2' | 'log10';

export interface Scale {
  to: (v: number) => number;
  from: (p: number) => number;
}

const LOG: Record<string, (v: number) => number> = { log2: Math.log2, log10: Math.log10 };

/** A scale from data (d0 to d1) to pixels (p0 to p1) and back. */
export function makeScale(kind: ScaleKind | undefined, d0: number, d1: number, p0: number, p1: number): Scale {
  const f = (kind && LOG[kind]) || ((v: number) => v);
  const inv = kind === 'log2' ? (v: number) => 2 ** v : kind === 'log10' ? (v: number) => 10 ** v : (v: number) => v;
  const a = f(d0);
  const b = f(d1);
  return {
    to: (v) => p0 + ((f(v) - a) / (b - a)) * (p1 - p0),
    from: (p) => inv(a + ((p - p0) / (p1 - p0)) * (b - a)),
  };
}

/** Round tick values on a linear axis: about `want` of them, steps of 1, 2 or 5 times a power of ten. */
export function niceTicks(min: number, max: number, want = 5): number[] {
  const span = max - min;
  if (!(span > 0)) return [min];
  const raw = span / Math.max(1, want);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm >= 7.5 ? 10 : norm >= 3.5 ? 5 : norm >= 1.5 ? 2 : 1) * mag;
  const out: number[] = [];
  for (let k = Math.ceil(min / step - 1e-9); k * step <= max + step * 1e-9; k++) out.push(+(k * step).toPrecision(12));
  return out;
}

/** Ticks on a log axis: the powers of the base inside the range, thinned to at most `most`. */
export function logTicks(min: number, max: number, kind: ScaleKind, most = 8): number[] {
  const base = kind === 'log2' ? 2 : 10;
  const f = LOG[kind] || Math.log10;
  const out: number[] = [];
  for (let k = Math.ceil(f(min) - 1e-9); k <= Math.floor(f(max) + 1e-9); k++) out.push(base ** k);
  const every = Math.ceil(out.length / Math.max(1, most));
  return every > 1 ? out.filter((_, i) => i % every === 0) : out;
}

/** At most `most` of the given ticks, always keeping the first and the last. */
export function thinTicks(ticks: number[], most: number): number[] {
  if (ticks.length <= most || most < 2) return ticks;
  const every = Math.ceil((ticks.length - 1) / (most - 1));
  const out = ticks.filter((_, i) => i % every === 0);
  if (out[out.length - 1] !== ticks[ticks.length - 1]) {
    if (out.length >= most) out.pop();
    out.push(ticks[ticks.length - 1]);
  }
  return out;
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** A power of ten written short: 100 000 000 reads "10⁸", 0.01 reads "10⁻²"; null for any other number. */
export function powerLabel(v: number): string | null {
  if (!(v > 0) || !Number.isFinite(v)) return null;
  const n = Math.round(Math.log10(v));
  if (Math.abs(v / 10 ** n - 1) > 1e-9) return null;
  return `10${n < 0 ? '⁻' : ''}${[...String(Math.abs(n))].map((c) => SUP[+c]).join('')}`;
}

/**
 * The labels of an axis's ticks: whole numbers without decimals, else the
 * decimals of the step between the first two (a log axis: three significant
 * figures). On a log10 axis whose ticks are all powers of ten, every label is
 * written 10ⁿ as soon as one would take more than six characters (from
 * 100 000 up, or from 0.00001 down), so an axis never mixes the two styles.
 */
export function tickLabels(ticks: number[], kind?: ScaleKind | null): string[] {
  const log = kind && kind !== 'linear' ? kind : null;
  const d = log || ticks.length < 2 ? -1 : decimalsFor(Math.abs(ticks[1] - ticks[0]));
  const plain = ticks.map((v) => (Number.isInteger(v) ? fmt(v, 0) : d >= 0 ? fmt(v, d) : fmt(v)));
  if (log === 'log10' && plain.some((s) => s.length > 6)) {
    const p = ticks.map(powerLabel);
    if (p.every((s) => s !== null)) return p as string[];
  }
  return plain;
}

/**
 * The width of a tick label at this font size (the UI font, tabular figures),
 * estimated on the wide side so labels kept apart by it never touch: a digit
 * 0.64 em, a space or a point 0.3 em, a superscript 0.45 em, a capital, m, w or %
 * 0.8 em, other letters 0.6 em. Measured in the browser QA of 2026-12-09:
 * "1 000 000 000 000" and "100 000 000 000 000" took 238.5px together at 12px;
 * this gives 243.8.
 */
export function labelW(s: string, px = 12): number {
  let em = 0;
  for (const ch of String(s)) {
    if (/[\s.,:;'!|]/.test(ch)) em += 0.3;
    else if (SUP.includes(ch) || ch === '⁻') em += 0.45;
    else if (/[0-9]/.test(ch)) em += 0.64;
    else if (/[A-Z%mwMW@]/.test(ch)) em += 0.8;
    else em += 0.6;
  }
  return em * px;
}

/**
 * Which tick labels an axis can show with no two touching: indices into the
 * ticks, given each label's centre along the axis (`pos`, px, rising or
 * falling), its extent along the axis (`size`, px) and the air wanted between
 * neighbours (`gap`). Every k-th label from the first, k as small as fits, and
 * the last one too (it takes the place of the one before it when those two
 * would touch); at most `most`. When not even the first and the last fit, the
 * first alone.
 */
export function fitLabels(pos: number[], size: number[], gap = 8, most = Infinity): number[] {
  const n = pos.length;
  if (n <= 1) return n ? [0] : [];
  const clear = (a: number, b: number) => Math.abs(pos[b] - pos[a]) >= (size[a] + size[b]) / 2 + gap;
  for (let k = 1; k < n; k++) {
    const keep: number[] = [];
    for (let i = 0; i < n; i += k) keep.push(i);
    if (keep[keep.length - 1] !== n - 1) {
      if (keep.length > 1 && !clear(keep[keep.length - 1], n - 1)) keep.pop();
      keep.push(n - 1);
    }
    if (keep.length <= most && keep.every((v, j) => j === 0 || clear(keep[j - 1], v))) return keep;
  }
  return [0];
}

/** Decimal places that show a step of this size (0.05 gives 2, 4 gives 0). */
export function decimalsFor(step: number): number {
  if (!(step > 0)) return 0;
  const s = Number(step.toPrecision(6)).toString();
  if (/e-/.test(s)) return Math.min(6, -Math.floor(Math.log10(step)));
  const m = /\.(\d+)$/.exec(s);
  return m ? Math.min(6, m[1].length) : 0;
}

/**
 * A number for a readout, a tick or a table cell. With `digits`, that many
 * decimals; without, three significant figures (whole numbers from 100 up),
 * plain notation, thousands grouped by a space from 10 000; no negative zero.
 * Not finite: "no value".
 */
export function fmt(v: number, digits?: number): string {
  if (!Number.isFinite(v)) return 'no value';
  let s: string;
  if (digits !== undefined) s = v.toFixed(digits);
  else {
    const a = Math.abs(v);
    if (a !== 0 && (a >= 1e9 || a < 1e-4)) return v.toExponential(2).replace('e+', 'e');
    s = a >= 100 ? String(Math.round(v)) : String(+v.toPrecision(3));
  }
  if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
  const [int, frac] = s.split('.');
  const grouped = Math.abs(Number(int)) >= 10000 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : int;
  return frac !== undefined ? `${grouped}.${frac}` : grouped;
}

export interface NumAxis {
  min: number;
  max: number;
  scale?: ScaleKind;
  snap?: number;
}

/** The x positions a function series is drawn at: the snap grid when it has at most `n` steps, else n + 1 positions even in scale space. */
export function sampleXs(x: NumAxis, n = 160): number[] {
  const out: number[] = [];
  if (x.snap && (x.max - x.min) / x.snap <= n) {
    for (let k = 0; x.min + k * x.snap <= x.max + x.snap * 1e-9; k++) out.push(+(x.min + k * x.snap).toPrecision(12));
    return out;
  }
  const s = makeScale(x.scale, x.min, x.max, 0, n);
  for (let k = 0; k <= n; k++) out.push(k === 0 ? x.min : k === n ? x.max : s.from(k));
  return out;
}

/** Points of a function series: [x, y] with y NaN where it has no finite value or lies outside the domain (the line breaks there). */
export function sampleFn(fn: Fn, xVar: string, xs: number[], params: Record<string, number>, domain?: [number, number]): [number, number][] {
  const env: Record<string, number> = { ...params };
  return xs.map((v) => {
    if (domain && (v < domain[0] - 1e-12 || v > domain[1] + 1e-12)) return [v, NaN];
    env[xVar] = v;
    let y: number;
    try {
      y = fn(env);
    } catch {
      y = NaN;
    }
    return [v, Number.isFinite(y) ? y : NaN];
  });
}

/** The x a pointer or a key lands on: the nearest snap position, or the nearest of `stops`, or the value itself, inside the axis. */
export function snapX(x: NumAxis, v: number, stops?: number[] | null): number {
  const c = Math.min(x.max, Math.max(x.min, v));
  if (stops && stops.length) return stops.reduce((best, p) => (Math.abs(p - c) < Math.abs(best - c) ? p : best), stops[0]);
  if (x.snap) return Math.min(x.max, +(x.min + Math.round((c - x.min) / x.snap) * x.snap).toPrecision(12));
  return c;
}

/** The y range of everything drawn, padded to round ticks, for a graph that fixes none. */
export function autoRange(values: number[], includeZero = false): [number, number] {
  const fin = values.filter(Number.isFinite);
  if (!fin.length) return [0, 1];
  let lo = Math.min(...fin);
  let hi = Math.max(...fin);
  if (includeZero) lo = Math.min(0, lo);
  if (lo === hi) hi = lo + 1;
  const t = niceTicks(lo, hi, 5);
  const step = t.length > 1 ? t[1] - t[0] : hi - lo;
  return [+(Math.floor(lo / step + 1e-9) * step).toPrecision(12), +(Math.ceil(hi / step - 1e-9) * step).toPrecision(12)];
}

/** An SVG path through the points, broken where y is NaN; `step` draws a staircase. */
export function pathOf(points: [number, number][], sx: (v: number) => number, sy: (v: number) => number, step = false): string {
  let d = '';
  let pen = false;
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
  }
  return d;
}
