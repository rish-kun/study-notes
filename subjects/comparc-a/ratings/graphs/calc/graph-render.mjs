// Prototype of the drawing half of the graph module (SPEC.md sections 5 and
// 6): a pure function from (spec, state, width) to markup strings. No DOM, so
// graph-render.check.mjs can run it with node; ../mockup.html wires the
// pointer, the keys and the sliders around it. In the app this is
// components/Graph.tsx (the same geometry, written as React elements).
import { compile, makeScale, niceTicks, logTicks, fmt, decimalsFor, sampleXs, sampleFn, snapX, autoRange, pathOf, HUES } from './graph-core.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** A label: escaped text, with $...$ set in italics (the app renders these through KaTeX). */
export const label = (s) => esc(s).replace(/\$([^$]+)\$/g, '<i>$1</i>');
const plain = (s) => String(s).replace(/\$/g, '');

const ASPECT = { wide: 16 / 9, standard: 3 / 2, square: 1 };
const MARKERS = ['circle', 'square', 'diamond', 'triangle', 'circle', 'square'];
const DASH = ['', '7 4', '2 3', '9 3 2 3', '5 2', '1 3']; // print and forced colours only (graphs.css)

/** The state a graph starts in: the authored parameter values, nothing hidden, no cursor. */
export function initialState(spec) {
  const params = {};
  for (const p of spec.params || []) params[p.name] = p.value;
  return { params, hidden: {}, cursor: null, table: false };
}

/** Everything the drawing needs, computed once per (spec, parameters). */
export function model(spec, state) {
  const x = spec.x;
  const cats = x.categories || null;
  const xVar = x.var || 'x';
  const names = [xVar, ...(spec.params || []).map((p) => p.name)];
  const ramp = spec.colors === 'ramp';
  const xs = cats ? cats.map((_, i) => i) : sampleXs(x);
  let hue = 0;
  const series = spec.series.map((s, k) => {
    const type = s.type || (cats ? 'bars' : 'line');
    const pts = s.fn !== undefined ? sampleFn(compile(s.fn, names).fn, xVar, xs, state.params, s.domain) : cats ? s.data.map((v, i) => [i, v === null ? NaN : v]) : s.data.map((p) => [p[0], p[1]]);
    // colour follows the series, never its place among the visible ones
    const color = ramp ? `r${Math.round((k * 5) / Math.max(1, spec.series.length - 1))}` : s.color || HUES[hue++ % HUES.length];
    return { ...s, type, pts, color, k, at: s.fn !== undefined ? compile(s.fn, names).fn : null };
  });
  const val = (v) => (typeof v === 'number' ? v : compile(v, names.slice(1)).fn(state.params));
  const marks = (spec.marks || []).map((m) => ({ ...m, xv: m.x !== undefined && !Array.isArray(m.x) ? val(m.x) : undefined, yv: m.y !== undefined ? val(m.y) : undefined }));
  const readouts = (spec.readouts || []).map((r) => ({ ...r, value: val(r.expr) }));
  // stacked bars: running totals per category
  const stack = !!spec.stack && !!cats;
  if (stack) {
    const base = cats.map(() => 0);
    for (const s of series) if (s.type === 'bars') s.pts = s.pts.map(([i, v]) => { const lo = base[i]; base[i] += Number.isNaN(v) ? 0 : v; return [i, v, lo]; });
  }
  let yr;
  if (spec.y.min !== undefined) yr = [spec.y.min, spec.y.max];
  else {
    const all = [];
    for (const s of series) for (const p of s.pts) all.push(stack && s.type === 'bars' ? p[1] + p[2] : p[1]);
    for (const m of marks) if (m.yv !== undefined) all.push(m.yv);
    yr = autoRange(all, series.some((s) => s.type === 'bars' || s.type === 'area'));
  }
  return { x, cats, xVar, xs, series, marks, readouts, yr, stack, ramp };
}

/** The value of a series at x: the function itself, or the data point at that x. */
export function valueAt(s, xv, params, xVar) {
  if (s.at) return s.at({ ...params, [xVar]: xv });
  const p = s.pts.find((q) => q[0] === xv);
  return p ? p[1] : NaN;
}

/** Positions the cursor can rest on, for the pointer and the arrow keys. */
export function cursorStops(m) {
  if (m.cats) return m.cats.map((_, i) => i);
  if (m.series.every((s) => !s.at)) return [...new Set(m.series.flatMap((s) => s.pts.map((p) => p[0])))].sort((a, b) => a - b);
  return null; // a function: the snap grid, or any x
}

export function render(spec, state, width = 640, opts = {}) {
  const m = model(spec, state);
  const { x, cats } = m;
  const W = Math.max(260, Math.round(width));
  const narrow = W < 420;
  const H = Math.round(Math.min(opts.maxHeight || 420, Math.max(200, W / ASPECT[spec.aspect || 'standard'])));
  const shown = m.series.filter((s) => !state.hidden[s.id]);
  const endLabels = !cats && !narrow && m.series.length >= 2 && m.series.length <= 4 && m.series.every((s) => s.type !== 'points');
  const L = 46;
  const R = endLabels ? Math.min(120, 16 + 7 * Math.max(...m.series.map((s) => plain(s.label).length))) : 16;
  const T = 10;
  const B = 28;
  const x0 = L;
  const x1 = W - R;
  const y0 = H - B;
  const y1 = T;
  const band = cats ? (x1 - x0) / cats.length : 0;
  const sx = cats ? { to: (i) => x0 + band * (i + 0.5), from: (p) => Math.min(cats.length - 1, Math.max(0, Math.floor((p - x0) / band))) } : makeScale(x.scale || 'linear', x.min, x.max, x0, x1);
  const sy = makeScale(spec.y.scale || 'linear', m.yr[0], m.yr[1], y0, y1);
  const yTicks = spec.y.ticks || (spec.y.scale && spec.y.scale !== 'linear' ? logTicks(m.yr[0], m.yr[1], spec.y.scale, narrow ? 4 : 7) : niceTicks(m.yr[0], m.yr[1], narrow ? 4 : 5));
  const xTicks = cats ? [] : x.ticks || (x.scale && x.scale !== 'linear' ? logTicks(x.min, x.max, x.scale, narrow ? 4 : 8) : niceTicks(x.min, x.max, narrow ? 4 : 7));
  const yd = yTicks.length > 1 ? decimalsFor(Math.abs(yTicks[1] - yTicks[0])) : 0;
  const tick = (v, d) => fmt(v, Number.isInteger(v) ? 0 : d);
  const clipY = (v) => Math.min(y0, Math.max(y1, sy.to(v)));
  const g = [];

  // grid and axes: solid hairlines, one step off the surface
  for (const t of yTicks) g.push(`<line class="g-grid" x1="${x0}" x2="${x1}" y1="${sy.to(t).toFixed(1)}" y2="${sy.to(t).toFixed(1)}"/><text class="g-tick" x="${x0 - 8}" y="${(sy.to(t) + 4).toFixed(1)}" text-anchor="end">${tick(t, yd)}</text>`);
  for (const t of xTicks) g.push(`<line class="g-grid g-grid-x" x1="${sx.to(t).toFixed(1)}" x2="${sx.to(t).toFixed(1)}" y1="${y0}" y2="${y1}"/><text class="g-tick" x="${sx.to(t).toFixed(1)}" y="${y0 + 18}" text-anchor="middle">${tick(t, 2)}</text>`);
  if (cats) cats.forEach((c, i) => g.push(`<text class="g-tick" x="${sx.to(i).toFixed(1)}" y="${y0 + 18}" text-anchor="middle">${esc(c)}</text>`));
  g.push(`<line class="g-axis" x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}"/>`);

  // marks under the data: bands and reference lines
  for (const k of m.marks) {
    if (k.kind === 'band') g.push(`<rect class="g-band" x="${sx.to(k.x[0]).toFixed(1)}" y="${y1}" width="${(sx.to(k.x[1]) - sx.to(k.x[0])).toFixed(1)}" height="${y0 - y1}"/><text class="g-note" x="${(sx.to(k.x[0]) + 6).toFixed(1)}" y="${y1 + 14}">${esc(k.label)}</text>`);
    if (k.kind === 'hline' && k.yv >= m.yr[0] && k.yv <= m.yr[1]) g.push(`<line class="g-ref g-c-${k.color || 'grey'}" x1="${x0}" x2="${x1}" y1="${sy.to(k.yv).toFixed(1)}" y2="${sy.to(k.yv).toFixed(1)}"/><text class="g-note" x="${x1 - 4}" y="${(sy.to(k.yv) - 6).toFixed(1)}" text-anchor="end">${esc(k.label)} ${fmt(k.yv)}</text>`);
    if (k.kind === 'hline' && (k.yv < m.yr[0] || k.yv > m.yr[1])) g.push(`<text class="g-note" x="${x1 - 4}" y="${y1 + 12}" text-anchor="end">${esc(k.label)} ${fmt(k.yv)}, off this scale</text>`);
    if (k.kind === 'vline') g.push(`<line class="g-ref g-c-${k.color || 'grey'}" x1="${sx.to(k.xv).toFixed(1)}" x2="${sx.to(k.xv).toFixed(1)}" y1="${y0}" y2="${y1}"/><text class="g-note" x="${(sx.to(k.xv) + 6).toFixed(1)}" y="${y1 + 14}">${esc(k.label)}</text>`);
    if (k.kind === 'text') g.push(`<text class="g-note" x="${sx.to(k.x).toFixed(1)}" y="${sy.to(k.y).toFixed(1)}">${esc(k.label)}</text>`);
  }

  // the data
  const bars = shown.filter((s) => s.type === 'bars');
  const barW = cats ? Math.min(24, m.stack ? band * 0.5 : (band * 0.7) / Math.max(1, bars.length) - 2) : 0;
  const ends = [];
  for (const s of shown) {
    const cls = `g-s g-c-${s.color}${s.dash ? ' g-dash' : ''}`;
    if (s.type === 'bars') {
      const j = bars.indexOf(s);
      for (const p of s.pts) {
        if (Number.isNaN(p[1])) continue;
        const cx = m.stack ? sx.to(p[0]) : sx.to(p[0]) + (j - (bars.length - 1) / 2) * (barW + 2);
        const top = sy.to(m.stack ? p[2] + p[1] : p[1]);
        const bot = m.stack ? sy.to(p[2]) - (p[2] > 0 ? 2 : 0) : y0; // 2px surface gap between stacked parts
        const r = Math.min(4, barW / 2, Math.max(0, bot - top));
        // rounded at the data end, square at the baseline
        g.push(`<path class="g-bar g-c-${s.color}" data-s="${s.id}" data-i="${p[0]}" d="M${(cx - barW / 2).toFixed(1)} ${bot.toFixed(1)}V${(top + r).toFixed(1)}q0 ${-r} ${r} ${-r}h${(barW - 2 * r).toFixed(1)}q${r} 0 ${r} ${r}V${bot.toFixed(1)}z"/>`);
      }
      continue;
    }
    const pts = s.pts.map(([a, b]) => [a, Number.isNaN(b) ? NaN : Math.min(m.yr[1] + (m.yr[1] - m.yr[0]), Math.max(m.yr[0] - (m.yr[1] - m.yr[0]), b))]);
    const toX = (v) => sx.to(v);
    if (s.type === 'area') g.push(`<path class="g-area g-c-${s.color}" d="${pathOf(pts, toX, clipY)}V${y0}H${sx.to(pts[0][0]).toFixed(1)}z"/>`);
    if (s.type !== 'points') g.push(`<path class="${cls} g-line" data-s="${s.id}" data-k="${s.k}" d="${pathOf(pts, toX, clipY, s.type === 'step')}"/>`);
    if (s.type === 'points' || !s.at) for (const [a, b] of pts) if (!Number.isNaN(b)) g.push(marker(MARKERS[s.k], sx.to(a), clipY(b), `g-dot g-c-${s.color}`));
    const last = [...pts].reverse().find((p) => !Number.isNaN(p[1]));
    if (last) ends.push({ s, y: clipY(last[1]) });
  }
  // direct labels at the line ends, kept only when they do not collide
  if (endLabels) {
    ends.sort((a, b) => a.y - b.y);
    if (ends.every((e, i) => i === 0 || e.y - ends[i - 1].y >= 14)) for (const e of ends) g.push(`<text class="g-end" x="${x1 + 8}" y="${(e.y + 4).toFixed(1)}">${esc(plain(e.s.label))}</text>`);
  }
  // marks over the data: highlighted points
  for (const k of m.marks) {
    if (k.kind !== 'point') continue;
    const s = shown.find((q) => q.id === k.series);
    if (!s) continue;
    const yv = valueAt(s, k.xv, state.params, m.xVar);
    if (!Number.isFinite(yv)) continue;
    g.push(`<circle class="g-mark g-c-${s.color}" cx="${sx.to(k.xv).toFixed(1)}" cy="${clipY(yv).toFixed(1)}" r="5"/><text class="g-note g-note-pt" x="${(sx.to(k.xv) + 9).toFixed(1)}" y="${(clipY(yv) + 16).toFixed(1)}">${esc(k.label || `${plain(spec.x.label)} ${fmt(k.xv)}`)}: ${fmt(yv, spec.digits)}</text>`);
  }
  // the cursor
  let readout = '';
  if (state.cursor !== null) {
    const cx = sx.to(state.cursor);
    if (!cats) g.push(`<line class="g-cross" x1="${cx.toFixed(1)}" x2="${cx.toFixed(1)}" y1="${y0}" y2="${y1}"/>`);
    else g.push(`<rect class="g-hover" x="${(cx - band / 2 + 2).toFixed(1)}" y="${y1}" width="${(band - 4).toFixed(1)}" height="${y0 - y1}"/>`);
    const rows = [];
    for (const s of shown) {
      const v = valueAt(s, state.cursor, state.params, m.xVar);
      if (!cats && Number.isFinite(v) && s.type !== 'bars') g.push(`<circle class="g-cur g-c-${s.color}" cx="${cx.toFixed(1)}" cy="${clipY(v).toFixed(1)}" r="4.5"/>`);
      rows.push(`<span class="gr-val"><span class="gr-key g-c-${s.color}"></span>${label(s.label)} <b>${fmt(v, spec.digits)}</b>${spec.y.unit ? ' ' + esc(spec.y.unit) : ''}</span>`);
    }
    const xText = cats ? esc(cats[state.cursor]) : `${label(spec.x.label)} <b>${fmt(state.cursor)}</b>${x.unit ? ' ' + esc(x.unit) : ''}`;
    readout = `<span class="gr-x">${xText}</span>${rows.join('')}`;
  }
  const svg = `<svg class="g-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" focusable="false">${g.join('')}<rect class="g-hit" x="${x0}" y="${y1}" width="${x1 - x0}" height="${y0 - y1}"/></svg>`;
  return { svg, readout, W, H, plot: { x0, x1, y0, y1 }, sx, m };
}

function marker(shape, cx, cy, cls) {
  const x = cx.toFixed(1);
  const y = cy.toFixed(1);
  if (shape === 'square') return `<rect class="${cls}" x="${(cx - 3.6).toFixed(1)}" y="${(cy - 3.6).toFixed(1)}" width="7.2" height="7.2"/>`;
  if (shape === 'diamond') return `<path class="${cls}" d="M${x} ${(cy - 5).toFixed(1)}l5 5l-5 5l-5 -5z"/>`;
  if (shape === 'triangle') return `<path class="${cls}" d="M${x} ${(cy - 5).toFixed(1)}l5 8.6h-10z"/>`;
  return `<circle class="${cls}" cx="${x}" cy="${y}" r="4"/>`;
}

/** The legend: one button per series when there are two or more (a single series is named by the caption). */
export function legend(spec, state, m) {
  if (m.series.length < 2) return '';
  return m.series.map((s) => `<button type="button" class="gr-leg" data-s="${s.id}" aria-pressed="${state.hidden[s.id] ? 'false' : 'true'}" title="${state.hidden[s.id] ? 'Show' : 'Hide'} ${esc(plain(s.label))}"><span class="gr-key gr-key-${s.type === 'bars' || s.type === 'area' ? 'box' : 'line'} g-c-${s.color}${s.dash ? ' g-dash' : ''}"></span>${label(s.label)}</button>`).join('');
}

/** The sentence a screen reader hears for the picture. */
export function summary(spec, state, m) {
  const kinds = [...new Set(m.series.map((s) => s.type))];
  const what = kinds.length === 1 ? { line: 'Line graph', points: 'Scatter plot', bars: spec.stack ? 'Stacked bar chart' : 'Bar chart', area: 'Area graph', step: 'Step graph' }[kinds[0]] : 'Graph';
  const sc = (a) => (a.scale && a.scale !== 'linear' ? ', logarithmic' : '');
  const xs = m.cats ? `${plain(spec.x.label)}: ${m.cats.join(', ')}` : `${plain(spec.x.label)}, ${fmt(spec.x.min)} to ${fmt(spec.x.max)}${sc(spec.x)}`;
  const ps = (spec.params || []).map((p) => `${plain(p.label)}, now ${fmt(state.params[p.name])}`);
  return `${what}. Horizontal axis: ${xs}. Vertical axis: ${plain(spec.y.label)}, ${fmt(m.yr[0])} to ${fmt(m.yr[1])}${sc(spec.y)}. ${m.series.length === 1 ? 'One series' : `${m.series.length} series`}: ${m.series.map((s) => plain(s.label)).join(', ')}.${ps.length ? ` Adjustable: ${ps.join('; ')}.` : ''}`;
}

/** The data table: the rows a reader can also reach with the cursor, at the current parameter values. */
export function table(spec, state, m) {
  let rows;
  if (m.cats) rows = m.cats.map((c, i) => [esc(c), i]);
  else {
    const stops = cursorStops(m);
    const at = stops || [...new Set([...(spec.x.ticks || (spec.x.scale && spec.x.scale !== 'linear' ? logTicks(spec.x.min, spec.x.max, spec.x.scale, 12) : niceTicks(spec.x.min, spec.x.max, 8))), ...m.marks.filter((k) => k.kind === 'point').map((k) => k.xv)])].sort((a, b) => a - b);
    rows = at.slice(0, 40).map((v) => [fmt(v), v]);
  }
  const ps = (spec.params || []).map((p) => `${plain(p.label)} = ${fmt(state.params[p.name])}`);
  const head = `<tr><th scope="col">${label(spec.x.label)}${spec.x.unit ? ` (${esc(spec.x.unit)})` : ''}</th>${m.series.map((s) => `<th scope="col">${label(s.label)}${spec.y.unit ? ` (${esc(spec.y.unit)})` : ''}</th>`).join('')}</tr>`;
  const body = rows.map(([name, v]) => `<tr><th scope="row">${name}</th>${m.series.map((s) => `<td>${fmt(valueAt(s, v, state.params, m.xVar), spec.digits)}</td>`).join('')}</tr>`).join('');
  return `<table class="gr-table"><caption>${label(spec.y.label)}${ps.length ? `, at ${esc(ps.join(', '))}` : ''}</caption><thead>${head}</thead><tbody>${body}</tbody></table>`;
}

export { snapX, DASH };
