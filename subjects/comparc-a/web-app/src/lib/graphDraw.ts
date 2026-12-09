// Drawing of graphs (ratings/graphs/SPEC.md 4 and 5): a pure function from
// (spec, slider values, hidden series, width) to a list of primitives, which
// components/Graph.tsx maps to SVG elements, plus the cursor layer, the
// legend items, the data table, and the sentence a screen reader hears. No
// DOM and no React, so graphDraw.check.ts runs it with plain node.
//
// Geometry: one SVG unit per CSS pixel of the plot's box, so tick text is
// always 12px (11px on a hover card thumbnail) and lines 2px.

import { compile } from './graphExpr.ts';
import { parseInline, plainInline } from './parser.ts';
import type { Fn } from './graphExpr.ts';
import { HUES, seriesType, xVarOf } from './graphSpec.ts';
import type { GraphMark, GraphReadout, GraphSeries, GraphSpec, SeriesType } from './graphSpec.ts';
import { autoRange, decimalsFor, fitLabels, fmt, labelW, logTicks, makeScale, niceTicks, pathOf, sampleFn, sampleXs, snapX, thinTicks, tickLabels } from './graphScale.ts';
import type { Scale } from './graphScale.ts';

export type Prim =
  | { k: 'line'; c: string; x1: number; y1: number; x2: number; y2: number }
  | { k: 'text'; c: string; x: number; y: number; a?: 'start' | 'middle' | 'end'; t: string }
  | { k: 'path'; c: string; d: string; s?: string; i?: number }
  | { k: 'rect'; c: string; x: number; y: number; w: number; h: number }
  | { k: 'circle'; c: string; cx: number; cy: number; r: number };

/** What the reader changes: slider values and hidden series (shared by every view of a graph). */
export interface GraphState {
  params: Record<string, number>;
  hidden: Record<string, boolean>;
}

export interface DrawSeries extends GraphSeries {
  type: SeriesType;
  pts: number[][]; // [x, y] (bars stacked: [category, value, base]); y NaN where there is none
  color: string; // a hue name or a ramp step r0 to r5
  k: number; // index in the spec, for the marker shape and the print pattern
  at: Fn | null; // the function of a fn series
}
export interface DrawMark extends GraphMark {
  xv?: number;
  yv?: number;
}
export interface Model {
  spec: GraphSpec;
  cats: string[] | null;
  xVar: string;
  params: Record<string, number>;
  series: DrawSeries[];
  marks: DrawMark[];
  readouts: (GraphReadout & { value: number })[];
  yr: [number, number];
  stack: boolean;
  ramp: boolean;
}

export const ASPECT: Record<string, number> = { wide: 16 / 9, standard: 3 / 2, square: 1 };
/** The widest a plot is drawn in the page, in every layout (SPEC 4.2); the rule itself is in styles/graphs.css, which graphDraw.check.ts holds to this. */
export const PAGE_MAX_W = 720;
const MARKERS = ['circle', 'square', 'diamond', 'triangle', 'circle', 'square'];
/** The ramp steps used for n series, faintest first (five take r0 r1 r3 r4 r5). */
export function rampSteps(n: number): string[] {
  if (n <= 1) return ['r5'];
  return Array.from({ length: n }, (_, k) => `r${Math.round((k * 5) / (n - 1))}`);
}

/** A label as plain text, as search and the readout read it ("$P$" reads "P", "$\\frac{a}{b}$" reads "a / b"). */
export function plainLabel(s: string): string {
  return plainInline(parseInline(String(s ?? '')))
    .replace(/\s+/g, ' ')
    .trim();
}

// compiled functions per spec object (a spec never changes after parsing)
const fnCache = new WeakMap<object, Map<string, Fn | null>>();
function compiled(spec: GraphSpec, src: unknown, names: string[]): Fn | null {
  let m = fnCache.get(spec);
  if (!m) fnCache.set(spec, (m = new Map()));
  const key = `${names.join(',')}\u0000${String(src)}`;
  if (!m.has(key)) {
    try {
      m.set(key, compile(src, names).fn);
    } catch {
      m.set(key, null);
    }
  }
  return m.get(key)!;
}

/** A number of a mark or readout: a number, or an expression of the parameters. */
function paramValue(spec: GraphSpec, v: unknown, params: Record<string, number>): number {
  if (typeof v === 'number') return v;
  const f = compiled(spec, v, (spec.params || []).map((p) => p.name));
  if (!f) return NaN;
  const r = f({ ...params });
  return Number.isFinite(r) ? r : NaN;
}

/** Everything the drawing needs at these slider values. */
export function model(spec: GraphSpec, params: Record<string, number>): Model {
  const x = spec.x;
  const cats = Array.isArray(x.categories) ? x.categories : null;
  const xVar = xVarOf(spec);
  const names = [xVar, ...(spec.params || []).map((p) => p.name)];
  const ramp = spec.colors === 'ramp';
  const steps = rampSteps(spec.series.length);
  const xs = cats ? [] : sampleXs({ min: x.min!, max: x.max!, scale: x.scale, snap: x.snap });
  let hue = 0;
  const series: DrawSeries[] = spec.series.map((s, k) => {
    const type = seriesType(s, !!cats);
    const at = s.fn !== undefined ? compiled(spec, s.fn, names) : null;
    let pts: number[][];
    if (s.fn !== undefined) pts = at ? sampleFn(at, xVar, xs, params, s.domain) : xs.map((v) => [v, NaN]);
    else if (cats) pts = (s.data as (number | null)[]).map((v, i) => [i, v === null || !Number.isFinite(v) ? NaN : v]);
    else pts = (s.data as [number, number][]).map((p) => [p[0], p[1]]);
    // the colour follows the series, never its place among the visible ones
    const color = ramp ? steps[k] : s.color || HUES[hue++ % HUES.length];
    return { ...s, type, pts, color, k, at };
  });
  const marks: DrawMark[] = (spec.marks || []).map((mk) => ({
    ...mk,
    xv: mk.x !== undefined && !Array.isArray(mk.x) ? paramValue(spec, mk.x, params) : undefined,
    yv: mk.y !== undefined ? paramValue(spec, mk.y, params) : undefined,
  }));
  const readouts = (spec.readouts || []).map((r) => ({ ...r, value: paramValue(spec, r.expr, params) }));
  const stack = !!spec.stack && !!cats;
  if (stack) {
    const base = cats!.map(() => 0);
    for (const s of series) {
      if (s.type !== 'bars') continue;
      s.pts = s.pts.map(([i, v]) => {
        const lo = base[i];
        base[i] += Number.isNaN(v) ? 0 : v;
        return [i, v, lo];
      });
    }
  }
  let yr: [number, number];
  if (spec.y.min !== undefined && spec.y.max !== undefined) yr = [spec.y.min, spec.y.max];
  else {
    const all: number[] = [];
    for (const s of series) for (const p of s.pts) all.push(stack && s.type === 'bars' ? p[1] + p[2] : p[1]);
    for (const mk of marks) if (mk.kind === 'hline' && mk.yv !== undefined) all.push(mk.yv);
    yr = autoRange(all, series.some((s) => s.type === 'bars' || s.type === 'area'));
  }
  return { spec, cats, xVar, params, series, marks, readouts, yr, stack, ramp };
}

/** The value of a series at x (a category index on a category axis). */
export function valueAt(s: DrawSeries, xv: number, params: Record<string, number>, xVar: string): number {
  if (s.at) {
    if (s.domain && (xv < s.domain[0] - 1e-12 || xv > s.domain[1] + 1e-12)) return NaN;
    let r: number;
    try {
      r = s.at({ ...params, [xVar]: xv });
    } catch {
      r = NaN;
    }
    return Number.isFinite(r) ? r : NaN;
  }
  const p = s.pts.find((q) => q[0] === xv);
  return p ? p[1] : NaN;
}

/** The positions the cursor rests on: categories, or the data x values; null for a function (its snap grid, or any x). */
export function cursorStops(m: Model): number[] | null {
  if (m.cats) return m.cats.map((_, i) => i);
  if (m.series.every((s) => !s.at)) return [...new Set(m.series.flatMap((s) => s.pts.map((p) => p[0])))].sort((a, b) => a - b);
  return null;
}

export interface Frame {
  W: number;
  H: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  band: number; // width of one category
  sx: Scale;
  sy: Scale;
  narrow: boolean;
  thumb: boolean;
}

export interface Drawing {
  frame: Frame;
  m: Model;
  base: Prim[]; // grid, axes, ticks, bands and reference lines
  data: Prim[]; // series, markers, end labels, point marks
  endLabels: boolean;
}

export interface DrawOpts {
  maxH?: number; // largest plot height (420 inline)
  minH?: number; // smallest (200)
  thumb?: boolean; // the hover card: ticks at the ends, no text but ticks, 11px
}

const r1 = (v: number) => Math.round(v * 10) / 10;
const textW = (s: string, px = 12) => s.length * px * 0.58;

/** The picture at this width: the frame, then the layers. */
export function draw(spec: GraphSpec, st: GraphState, width: number, opts: DrawOpts = {}): Drawing {
  const m = model(spec, st.params);
  const { cats } = m;
  const x = spec.x;
  const thumb = !!opts.thumb;
  const W = Math.max(thumb ? 160 : 240, Math.round(width));
  const narrow = W < 420;
  const want = W / (ASPECT[spec.aspect || 'standard'] || 1.5);
  const H = Math.round(Math.min(opts.maxH ?? 420, Math.max(opts.minH ?? (thumb ? 120 : 200), want)));
  const fs = thumb ? 11 : 12;
  const shown = m.series.filter((s) => !st.hidden[s.id]);

  // ticks first: they decide the margins
  const yLog = spec.y.scale && spec.y.scale !== 'linear' ? spec.y.scale : null;
  let yTicks = spec.y.ticks ? spec.y.ticks.filter((t) => t >= m.yr[0] - 1e-9 && t <= m.yr[1] + 1e-9) : yLog ? logTicks(m.yr[0], m.yr[1], yLog, narrow ? 4 : 7) : niceTicks(m.yr[0], m.yr[1], narrow ? 4 : 5);
  const xLog = !cats && x.scale && x.scale !== 'linear' ? x.scale : null;
  let xTicks: number[] = cats ? [] : x.ticks ? x.ticks.filter((t) => t >= x.min! - 1e-9 && t <= x.max! + 1e-9) : xLog ? logTicks(x.min!, x.max!, xLog, narrow ? 4 : 8) : niceTicks(x.min!, x.max!, narrow ? 4 : 7);
  if (narrow) {
    yTicks = thinTicks(yTicks, 5);
    xTicks = thinTicks(xTicks, 5);
  }
  if (thumb) {
    yTicks = yTicks.length > 1 ? [yTicks[0], yTicks[yTicks.length - 1]] : yTicks;
    xTicks = xTicks.length > 1 ? [xTicks[0], xTicks[xTicks.length - 1]] : xTicks;
  }
  // labels: 10ⁿ on a crowded log10 axis; their widths keep neighbours apart (below)
  const yLabels = tickLabels(yTicks, yLog);
  const xLabels = tickLabels(xTicks, xLog);
  const xW = xLabels.map((s) => labelW(s, fs));

  const n = m.series.length;
  const endLabels = !cats && !narrow && !thumb && n >= 2 && n <= (m.ramp ? 6 : 4) && m.series.every((s) => s.type !== 'points');
  // the first x label is not cut at the left edge, the last not at the right
  let L = Math.max(thumb ? 24 : 34, Math.ceil(10 + Math.max(0, ...yLabels.map((s) => labelW(s, fs)))), xW.length ? Math.ceil(xW[0] / 2 + 2) : 0);
  const lastX = xW.length ? xW[xW.length - 1] / 2 + 4 : 8;
  let R = Math.max(lastX, endLabels ? Math.min(130, 14 + Math.max(...m.series.map((s) => textW(plainLabel(s.label))))) : thumb ? 8 : 14);
  if (cats && !thumb) {
    // the first and the last category name sit inside the box: half a band plus the margin holds half the name
    const half = [labelW(cats[0], fs) / 2 + 2, labelW(cats[cats.length - 1], fs) / 2 + 2];
    for (let k = 0; k < 3; k++) {
      const b = (W - L - R) / cats.length / 2;
      L = Math.max(L, Math.ceil(half[0] - b));
      R = Math.max(R, Math.ceil(half[1] - b));
    }
  }
  const T = thumb ? 6 : 10;
  const B = thumb ? 22 : 28;
  const x0 = L;
  const x1 = W - R;
  const y0 = H - B;
  const y1 = T;
  const band = cats ? (x1 - x0) / cats.length : 0;
  const sx: Scale = cats
    ? { to: (i) => x0 + band * (i + 0.5), from: (p) => Math.min(cats.length - 1, Math.max(0, Math.floor((p - x0) / band))) }
    : makeScale(x.scale, x.min!, x.max!, x0, x1);
  const sy = makeScale(spec.y.scale, m.yr[0], m.yr[1], y0, y1);
  const frame: Frame = { W, H, x0, x1, y0, y1, band, sx, sy, narrow, thumb };
  const clipY = (v: number) => Math.min(y0, Math.max(y1, sy.to(v)));
  const base: Prim[] = [];
  const data: Prim[] = [];

  // grid and axes: solid hairlines one step off the surface; every tick keeps
  // its grid line, and a label is left out when it would touch a neighbour
  const yKeep = new Set(fitLabels(yTicks.map((t) => sy.to(t)), yTicks.map(() => fs), 4));
  const xKeep = new Set(fitLabels(xTicks.map((t) => sx.to(t)), xW, 8));
  yTicks.forEach((t, i) => {
    const y = r1(sy.to(t));
    base.push({ k: 'line', c: 'g-grid', x1: x0, x2: x1, y1: y, y2: y });
    if (yKeep.has(i)) base.push({ k: 'text', c: 'g-tick', x: x0 - 8, y: r1(y + 4), a: 'end', t: yLabels[i] });
  });
  xTicks.forEach((t, i) => {
    const xp = r1(sx.to(t));
    if (xLog) base.push({ k: 'line', c: 'g-grid g-grid-x', x1: xp, x2: xp, y1: y0, y2: y1 });
    if (xKeep.has(i)) base.push({ k: 'text', c: 'g-tick', x: xp, y: y0 + (thumb ? 15 : 18), a: 'middle', t: xLabels[i] });
  });
  if (cats && !thumb) {
    // category names, thinned the same way
    const keep = new Set(fitLabels(cats.map((_, i) => sx.to(i)), cats.map((c) => labelW(c, fs)), 6));
    cats.forEach((c, i) => {
      if (keep.has(i)) base.push({ k: 'text', c: 'g-tick', x: r1(sx.to(i)), y: y0 + 18, a: 'middle', t: c });
    });
  }
  base.push({ k: 'line', c: 'g-axis', x1: x0, x2: x1, y1: y0, y2: y0 });

  // marks under the data: bands and reference lines
  for (const mk of m.marks) {
    const col = `g-c-${mk.color || 'grey'}`;
    if (mk.kind === 'band' && Array.isArray(mk.x)) {
      const a = Math.max(x0, sx.to(mk.x[0]));
      const b = Math.min(x1, sx.to(mk.x[1]));
      if (b > a) {
        base.push({ k: 'rect', c: 'g-band', x: r1(a), y: y1, w: r1(b - a), h: y0 - y1 });
        if (!thumb) base.push({ k: 'text', c: 'g-note', x: r1(a + 6), y: y1 + 14, t: mk.label || '' });
      }
    }
    if (mk.kind === 'hline' && mk.yv !== undefined) {
      if (Number.isFinite(mk.yv) && mk.yv >= m.yr[0] && mk.yv <= m.yr[1]) {
        const y = r1(sy.to(mk.yv));
        base.push({ k: 'line', c: `g-ref ${col}`, x1: x0, x2: x1, y1: y, y2: y });
        if (!thumb) base.push({ k: 'text', c: 'g-note', x: x1 - 4, y: r1(y - 6 < y1 + 10 ? y + 15 : y - 6), a: 'end', t: `${mk.label || ''} ${fmt(mk.yv, spec.digits)}`.trim() });
      } else if (!thumb) {
        const above = !(mk.yv < m.yr[0]);
        base.push({ k: 'text', c: 'g-note g-off', x: x1 - 4, y: above ? y1 + 12 : y0 - 6, a: 'end', t: `${mk.label || ''} ${fmt(mk.yv, spec.digits)}, off this scale`.trim() });
      }
    }
    if (mk.kind === 'vline' && mk.xv !== undefined && Number.isFinite(mk.xv) && mk.xv >= x.min! && mk.xv <= x.max!) {
      const xp = r1(sx.to(mk.xv));
      base.push({ k: 'line', c: `g-ref ${col}`, x1: xp, x2: xp, y1: y0, y2: y1 });
      if (!thumb) base.push({ k: 'text', c: 'g-note', x: xp > x1 - 90 ? xp - 6 : xp + 6, y: y1 + 14, a: xp > x1 - 90 ? 'end' : 'start', t: mk.label || '' });
    }
    if (mk.kind === 'text' && !thumb && typeof mk.x === 'number' && typeof mk.y === 'number') {
      base.push({ k: 'text', c: 'g-note', x: r1(sx.to(mk.x)), y: r1(clipY(mk.y)), t: mk.label || '' });
    }
  }

  // the data
  const allBars = m.series.filter((s) => s.type === 'bars');
  const barW = cats ? Math.max(2, Math.min(24, m.stack ? band * 0.5 : (band * 0.7) / Math.max(1, allBars.length) - 2)) : 0;
  const ends: { s: DrawSeries; y: number }[] = [];
  const span = m.yr[1] - m.yr[0];
  for (const s of shown) {
    const col = `g-c-${s.color}`;
    if (s.type === 'bars') {
      const j = allBars.indexOf(s);
      for (const p of s.pts) {
        if (Number.isNaN(p[1])) continue;
        const cx = m.stack ? sx.to(p[0]) : sx.to(p[0]) + (j - (allBars.length - 1) / 2) * (barW + 2);
        const top = clipY(m.stack ? p[2] + p[1] : p[1]);
        const bot = m.stack ? clipY(p[2]) - (p[2] > m.yr[0] ? 2 : 0) : clipY(Math.max(m.yr[0], Math.min(m.yr[1], 0)));
        const h = Math.max(0, bot - top);
        const rr = Math.min(4, barW / 2, h);
        // rounded at the data end, square at the baseline
        data.push({
          k: 'path',
          c: `g-bar ${col}`,
          s: s.id,
          i: p[0],
          d: `M${r1(cx - barW / 2)} ${r1(bot)}V${r1(top + rr)}q0 ${r1(-rr)} ${r1(rr)} ${r1(-rr)}h${r1(barW - 2 * rr)}q${r1(rr)} 0 ${r1(rr)} ${r1(rr)}V${r1(bot)}z`,
        });
      }
      continue;
    }
    // far outside the frame is held two frames away, so the line keeps its slope at the edge
    const pts = s.pts.map(([a, b]) => [a, Number.isNaN(b) ? NaN : Math.min(m.yr[1] + span, Math.max(m.yr[0] - span, b))] as [number, number]);
    const toX = (v: number) => (cats ? sx.to(v) : sx.to(v));
    if (s.type === 'area') {
      const line = pathOf(pts, toX, clipY);
      const firstPt = pts.find((p) => !Number.isNaN(p[1]));
      const lastPt = [...pts].reverse().find((p) => !Number.isNaN(p[1]));
      if (line && firstPt && lastPt && !line.slice(1).includes('M')) data.push({ k: 'path', c: `g-area ${col}`, d: `${line}V${y0}H${r1(sx.to(firstPt[0]))}z` });
    }
    if (s.type !== 'points') data.push({ k: 'path', c: `g-s g-line ${col}${s.dash ? ' g-dash' : ''}`, d: pathOf(pts, toX, clipY, s.type === 'step'), s: s.id, i: s.k });
    if (s.type === 'points' || !s.at) {
      for (const [a, b] of pts) if (!Number.isNaN(b) && b >= m.yr[0] && b <= m.yr[1]) data.push(marker(MARKERS[s.k % MARKERS.length], sx.to(a), clipY(b), `g-dot ${col}`));
    }
    const last = [...pts].reverse().find((p) => !Number.isNaN(p[1]));
    if (last) ends.push({ s, y: clipY(last[1]) });
  }
  // direct labels at the line ends, nudged apart up to 14px; else the legend alone
  if (endLabels && ends.length) {
    ends.sort((a, b) => a.y - b.y);
    const pos = ends.map((e) => e.y);
    for (let i = 1; i < pos.length; i++) pos[i] = Math.max(pos[i], pos[i - 1] + 14);
    const lowest = y0 + 6;
    if (pos[pos.length - 1] > lowest) {
      pos[pos.length - 1] = lowest;
      for (let i = pos.length - 2; i >= 0; i--) pos[i] = Math.min(pos[i], pos[i + 1] - 14);
    }
    if (pos.every((p, i) => Math.abs(p - ends[i].y) <= 14 && p >= y1 - 2)) {
      ends.forEach((e, i) => data.push({ k: 'text', c: 'g-end', x: x1 + 8, y: r1(pos[i] + 4), t: plainLabel(e.s.label) }));
    }
  }
  // marks over the data: highlighted points with their computed value
  for (const mk of m.marks) {
    if (mk.kind !== 'point' || mk.xv === undefined) continue;
    const s = shown.find((q) => q.id === mk.series);
    if (!s) continue;
    const yv = valueAt(s, mk.xv, st.params, m.xVar);
    if (!Number.isFinite(yv) || yv < m.yr[0] || yv > m.yr[1]) continue;
    const cx = sx.to(mk.xv);
    const cy = clipY(yv);
    data.push({ k: 'circle', c: `g-mark g-c-${s.color}`, cx: r1(cx), cy: r1(cy), r: 5 });
    if (!thumb) {
      const t = `${mk.label || `${plainLabel(x.label)} ${fmt(mk.xv)}`}: ${fmt(yv, spec.digits)}`;
      const right = cx + 9 + textW(t) > W - 2;
      data.push({ k: 'text', c: 'g-note g-note-pt', x: r1(right ? cx - 9 : cx + 9), y: r1(cy + 16 > y0 - 2 ? cy - 10 : cy + 16), a: right ? 'end' : 'start', t });
    }
  }
  return { frame, m, base, data, endLabels };
}

function marker(shape: string, cx: number, cy: number, c: string): Prim {
  if (shape === 'square') return { k: 'rect', c, x: r1(cx - 3.6), y: r1(cy - 3.6), w: 7.2, h: 7.2 };
  if (shape === 'diamond') return { k: 'path', c, d: `M${r1(cx)} ${r1(cy - 5)}l5 5l-5 5l-5 -5z` };
  if (shape === 'triangle') return { k: 'path', c, d: `M${r1(cx)} ${r1(cy - 5)}l5 8.6h-10z` };
  return { k: 'circle', c, cx: r1(cx), cy: r1(cy), r: 4 };
}

/* ------------------------------------------------------------------ cursor */

export interface ReadItem {
  id: string;
  label: string; // plain text
  color: string;
  value: string;
}
export interface CursorLayer {
  prims: Prim[];
  x: string; // "Block size 64 bytes", or the category
  items: ReadItem[];
  total: string; // stacked bars: the sum of the shown parts, else ''
  text: string; // the readout as one line, also the plot's aria-valuetext
}

/** The hairline (a faint column on bars), the dots and the readout at the cursor. */
export function cursorLayer(d: Drawing, st: GraphState, cursor: number): CursorLayer {
  const { frame: f, m } = d;
  const spec = m.spec;
  const prims: Prim[] = [];
  const cx = r1(f.sx.to(cursor));
  if (m.cats) prims.push({ k: 'rect', c: 'g-hover', x: r1(cx - f.band / 2 + 2), y: f.y1, w: r1(Math.max(0, f.band - 4)), h: f.y0 - f.y1 });
  else prims.push({ k: 'line', c: 'g-cross', x1: cx, x2: cx, y1: f.y0, y2: f.y1 });
  const items: ReadItem[] = [];
  const yUnit = spec.y.unit ? ` ${spec.y.unit}` : '';
  for (const s of m.series) {
    if (st.hidden[s.id]) continue;
    const v = valueAt(s, cursor, st.params, m.xVar);
    if (!m.cats && Number.isFinite(v) && v >= m.yr[0] && v <= m.yr[1]) prims.push({ k: 'circle', c: `g-cur g-c-${s.color}`, cx, cy: r1(f.sy.to(v)), r: 4.5 });
    items.push({ id: s.id, label: plainLabel(s.label), color: s.color, value: Number.isFinite(v) ? `${fmt(v, spec.digits)}${yUnit}` : 'no value' });
  }
  const x = m.cats ? m.cats[cursor] ?? '' : `${plainLabel(spec.x.label)} ${fmt(cursor)}${spec.x.unit ? ` ${spec.x.unit}` : ''}`;
  // stacked bars: the top of the bar too (the total the parts add up to)
  let total = '';
  if (m.stack) {
    const parts = m.series.filter((s) => !st.hidden[s.id] && s.type === 'bars').map((s) => valueAt(s, cursor, st.params, m.xVar));
    const fin = parts.filter(Number.isFinite);
    if (fin.length) total = `${fmt(fin.reduce((a, b) => a + b, 0), spec.digits)}${yUnit}`;
  }
  const text = [x, ...items.map((it) => `${it.label} ${it.value}`), ...(total ? [`Total ${total}`] : [])].join('. ');
  return { prims, x, items, total, text };
}

/**
 * The positions the readout line can show: the stops; for a function every
 * snap value (up to 2000 of them), else every 2px of the plot (snapped as the
 * pointer snaps); both ends always.
 */
export function readoutStops(d: Drawing): number[] {
  const stops = cursorStops(d.m);
  if (stops) return stops;
  const { frame: f, m } = d;
  const ax = { min: m.spec.x.min!, max: m.spec.x.max!, snap: m.spec.x.snap };
  const out = new Set<number>([ax.min, ax.max]);
  const n = ax.snap ? Math.floor((ax.max - ax.min) / ax.snap + 1e-9) : Infinity;
  if (n <= 2000) {
    for (let i = 0; i <= n; i++) out.add(snapX(ax, ax.min + i * ax.snap!));
    return [...out];
  }
  for (let px = f.x0; px <= f.x1; px += 2) {
    const v = snapX(ax, f.sx.from(px));
    if (Number.isFinite(v)) out.add(v);
  }
  return [...out];
}

/**
 * The widest readout over every position (by the wide-side estimate), drawn
 * invisibly under the live one so the line is as tall in every state and a
 * reading never moves the card (QA2: at 390px the hint took two lines and a
 * reading one). Null when nothing can be read.
 */
export function readoutGhost(d: Drawing, st: GraphState): CursorLayer | null {
  let best: CursorLayer | null = null;
  let bw = -1;
  for (const c of readoutStops(d)) {
    const l = cursorLayer(d, st, c);
    const w = labelW(l.text) + 20 * l.items.length;
    if (w > bw) {
      bw = w;
      best = l;
    }
  }
  return best;
}

/* ------------------------------------------------------------------ legend */

export interface LegendItem {
  id: string;
  label: string; // inline Markdown
  color: string;
  box: boolean; // bars and areas: a square key; lines: a short stroke
  dash: boolean;
}

/** One entry per series when there are two or more (a single series is named by the caption). */
export function legendItems(m: Model): LegendItem[] {
  if (m.series.length < 2) return [];
  return m.series.map((s) => ({ id: s.id, label: s.label, color: s.color, box: s.type === 'bars' || s.type === 'area', dash: !!s.dash }));
}

/* ------------------------------------------------------------------- table */

export interface Table {
  caption: string; // plain text: the y label and the slider values
  xHead: string; // inline Markdown
  heads: string[]; // inline Markdown, one per series
  unit: string; // the y unit, shown in each head
  rows: { name: string; x: number; cells: string[] }[];
}

/** The data table: the positions the cursor can rest on (for a function, the ticks and the point marks, at most 40), every series, at the current values. */
export function dataTable(m: Model): Table {
  const spec = m.spec;
  let at: { name: string; x: number }[];
  if (m.cats) at = m.cats.map((c, i) => ({ name: c, x: i }));
  else {
    const stops = cursorStops(m);
    const x = spec.x;
    const list =
      stops ||
      [...new Set([...(x.ticks || (x.scale && x.scale !== 'linear' ? logTicks(x.min!, x.max!, x.scale, 12) : niceTicks(x.min!, x.max!, 8))), ...m.marks.filter((k) => k.kind === 'point' && k.xv !== undefined && Number.isFinite(k.xv)).map((k) => k.xv!)])].sort((a, b) => a - b);
    at = list.slice(0, 40).map((v) => ({ name: fmt(v), x: v }));
  }
  const ps = (spec.params || []).map((p) => `${plainLabel(p.label)} = ${fmt(m.params[p.name])}`);
  return {
    caption: `${plainLabel(spec.y.label)}${spec.y.unit ? ` (${spec.y.unit})` : ''}${ps.length ? `, at ${ps.join(', ')}` : ''}`,
    xHead: spec.x.label + (spec.x.unit ? ` (${spec.x.unit})` : ''),
    heads: m.series.map((s) => s.label),
    unit: spec.y.unit || '',
    rows: at.map((r) => ({ name: r.name, x: r.x, cells: m.series.map((s) => fmt(valueAt(s, r.x, m.params, m.xVar), spec.digits)) })),
  };
}

/* ----------------------------------------------------------------- summary */

/** The sentence a screen reader hears for the picture. */
export function summary(m: Model): string {
  const spec = m.spec;
  const kinds = [...new Set(m.series.map((s) => s.type))];
  const names: Record<string, string> = { line: 'Line graph', points: 'Scatter plot', bars: spec.stack ? 'Stacked bar chart' : 'Bar chart', area: 'Area graph', step: 'Step graph' };
  const what = kinds.length === 1 ? names[kinds[0]] : 'Graph';
  const sc = (s?: string) => (s && s !== 'linear' ? ', logarithmic' : '');
  const xs = m.cats ? `${plainLabel(spec.x.label)}: ${m.cats.join(', ')}` : `${plainLabel(spec.x.label)}${spec.x.unit ? ` in ${spec.x.unit}` : ''}, ${fmt(spec.x.min!)} to ${fmt(spec.x.max!)}${sc(spec.x.scale)}`;
  const ps = (spec.params || []).map((p) => `${plainLabel(p.label)}, now ${fmt(m.params[p.name])}`);
  const n = m.series.length;
  return `${what}. Horizontal axis: ${xs}. Vertical axis: ${plainLabel(spec.y.label)}${spec.y.unit ? ` in ${spec.y.unit}` : ''}, ${fmt(m.yr[0])} to ${fmt(m.yr[1])}${sc(spec.y.scale)}. ${n === 1 ? 'One series' : `${n} series`}: ${m.series.map((s) => plainLabel(s.label)).join(', ')}.${ps.length ? ` Adjustable: ${ps.join('; ')}.` : ''}`;
}

/** "f = 0.8, a = 2": the slider values, for Reset and the print line. */
export function paramLine(spec: GraphSpec, params: Record<string, number>): string {
  return (spec.params || []).map((p) => `${p.name} = ${fmt(params[p.name] ?? p.value)}`).join(', ');
}

/** "f=0.8&a=2": the slider values as the data-params attribute and a #fig: link write them. */
export function paramQuery(spec: GraphSpec, params: Record<string, number>): string {
  return (spec.params || []).map((p) => `${p.name}=${String(params[p.name] ?? p.value)}`).join('&');
}

/** A slider value on its grid: inside min to max, on a step, without float noise. */
export function onStep(p: { min: number; max: number; step: number }, v: number): number {
  const k = Math.round((Math.min(p.max, Math.max(p.min, v)) - p.min) / p.step);
  return +(p.min + k * p.step).toFixed(Math.min(12, decimalsFor(p.step) + 2));
}
