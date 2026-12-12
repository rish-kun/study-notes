// What the reader changed on each graph, for this visit only (ratings/graphs/
// SPEC.md 5.2 and 5.3): slider values and hidden series per graph id, shared
// by the inline copy, the pinned copy and the large view. Never stored: a
// reader who comes back sees the figure the text describes. The cursor and
// an open data table belong to each view (components/Graph.tsx).
//
// Also the "#fig:<id>?name=value" links (SPEC 3.6) and window.__graphProbe()
// for the browser checks. Imported only by components/Graph.tsx.

import { createStore, useStore } from './store';
import { DOC } from './content';
import type { FigureInfo } from './content';
import { authored, guardSpec, parseSpecSrc } from './graphSpec';
import type { GraphBlock } from './parser';
import type { GraphSpec } from './graphSpec';
import { onStep } from './graphDraw';
import type { GraphState } from './graphDraw';

interface Graphs {
  s: Record<string, GraphState>;
  flash: Record<string, number>; // graph id: time a link set its sliders (the slider row is marked for 1.2 s)
}

export const graphs = createStore<Graphs>({ s: {}, flash: {} });

// the authored state of each spec, one object per spec so a selector can return it
const initial = new WeakMap<object, GraphState>();
function initialOf(spec: GraphSpec): GraphState {
  let v = initial.get(spec);
  if (!v) initial.set(spec, (v = { params: authored(spec), hidden: {} }));
  return v;
}

const specCache = new WeakMap<object, Record<string, unknown> | null>();
/** The parsed spec of a graph block (the fence's JSON), cached per block; null when it is not a JSON object. */
export function specOf(g: GraphBlock | undefined): Record<string, unknown> | null {
  if (!g) return null;
  if (!specCache.has(g)) specCache.set(g, parseSpecSrc(g.src));
  return specCache.get(g)!;
}

const okCache = new WeakMap<object, boolean>();
/** A spec the page can draw (guardSpec, the page's short form of validateSpec, finds nothing), cached per spec. */
export function drawable(spec: unknown): spec is GraphSpec {
  if (!spec || typeof spec !== 'object') return false;
  let ok = okCache.get(spec);
  if (ok === undefined) okCache.set(spec, (ok = guardSpec(spec) === ''));
  return ok;
}

export function graphState(id: string, spec: GraphSpec): GraphState {
  return graphs.get().s[id] || initialOf(spec);
}

export function useGraphState(id: string, spec: GraphSpec): GraphState {
  return useStore(graphs, (g) => g.s[id] || initialOf(spec));
}

export function useFlash(id: string): number {
  return useStore(graphs, (g) => g.flash[id] || 0);
}

function put(id: string, spec: GraphSpec, patch: Partial<GraphState>) {
  const cur = graphState(id, spec);
  graphs.set((g) => ({ s: { ...g.s, [id]: { ...cur, ...patch } } }));
}

/** Sets slider values (each put on its step and inside its range). */
export function setParams(id: string, spec: GraphSpec, values: Record<string, number>): void {
  const cur = graphState(id, spec);
  const next = { ...cur.params };
  let changed = false;
  for (const p of spec.params || []) {
    if (!(p.name in values) || !Number.isFinite(values[p.name])) continue;
    const v = onStep(p, values[p.name]);
    if (next[p.name] !== v) {
      next[p.name] = v;
      changed = true;
    }
  }
  if (changed) put(id, spec, { params: next });
}

export function resetParams(id: string, spec: GraphSpec): void {
  put(id, spec, { params: authored(spec) });
}

/** Hides or shows a series; the last visible one stays. */
export function toggleSeries(id: string, spec: GraphSpec, sid: string): boolean {
  const cur = graphState(id, spec);
  const hidden = { ...cur.hidden };
  if (hidden[sid]) delete hidden[sid];
  else {
    const visible = spec.series.filter((s) => !cur.hidden[s.id]);
    if (visible.length <= 1) return false;
    hidden[sid] = true;
  }
  put(id, spec, { hidden });
  return true;
}

const FIG_BY_ID = new Map<string, FigureInfo>();
for (const f of DOC.figures) if (!FIG_BY_ID.has(f.id)) FIG_BY_ID.set(f.id, f);

/** The figure of a drawable graph, or null. */
export function graphFigure(id: string): (FigureInfo & { graph: NonNullable<FigureInfo['graph']> }) | null {
  const f = FIG_BY_ID.get(id);
  return f && f.graph && drawable(specOf(f.graph)) ? (f as FigureInfo & { graph: NonNullable<FigureInfo['graph']> }) : null;
}

function shownEnough(el: Element | null, share: number): boolean {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (r.height <= 0 || r.width <= 0) return false;
  const vis = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
  return vis >= share * Math.min(r.height, window.innerHeight);
}

/**
 * A "#fig:<id>?name=value" link was followed: sets the named sliders (values
 * off range or off a step are put on the nearest step; unknown names are
 * ignored, the checker's G5 stops them before a publish) and marks the
 * slider rows. True when the graph is mostly on screen (60 percent of its
 * card) or its pinned copy is showing, so the page need not move.
 */
export function graphLink(id: string, raw: Record<string, string>): boolean {
  const f = graphFigure(id);
  if (!f) return false;
  const spec = specOf(f.graph) as unknown as GraphSpec;
  const values: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) if ((spec.params || []).some((p) => p.name === k) && v.trim() !== '' && Number.isFinite(Number(v))) values[k] = Number(v);
  setParams(id, spec, values);
  graphs.set((g) => ({ flash: { ...g.flash, [id]: Date.now() } }));
  try {
    const sel = (view: string) => document.querySelector(`.gr[data-graph="${CSS.escape(id)}"][data-view="${view}"]`);
    const card = sel('inline')?.closest('.fig-group') || null;
    return shownEnough(card, 0.6) || shownEnough(sel('pin'), 0.3);
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------- the probe */

/** First draw times per graph view, for __graphProbe (the browser checks read them). */
export const drawTimes = new Map<string, number>();

try {
  (window as unknown as { __graphProbe?: () => unknown }).__graphProbe = () => ({
    renderer: 'notes-graphs-1',
    graphs: Array.from(document.querySelectorAll<HTMLElement>('.gr[data-graph]')).map((el) => ({
      id: el.dataset.graph,
      view: el.dataset.view,
      params: el.dataset.params || '',
      cursor: el.dataset.cursor || '',
      look: el.dataset.look,
      kind: el.dataset.kind,
      drawMs: Number(el.dataset.drawMs || 0),
    })),
    firstDraws: Object.fromEntries(drawTimes),
  });
} catch {
  /* no window */
}
