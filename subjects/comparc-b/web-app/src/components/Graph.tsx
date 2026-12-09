// The graph renderer (ratings/graphs/SPEC.md 4 to 7): a :::graph figure drawn
// by the page as one SVG from its spec, with the cursor and readout line,
// sliders with the rule and readouts, legend toggles, the data table and the
// sentence a screen reader hears. Reached only through the virtual module
// "virtual:notes-graphs" (vite.config.js), which re-exports this file when a
// part file of the project has a :::graph and GraphStub.tsx otherwise, so a
// page without graphs carries none of this code, its look store or its CSS.
//
// Views (data-view on the .gr root): inline (the figure in the notes), doc
// (the figure shown in a link peek), revise (the figure in the Revise view,
// drawn like inline), pin (the pin board: readout, plot and
// compact slider rows), peek (the large view) and card (the static thumbnail
// of a hover card). Slider values and hidden series are shared by every view
// of one graph (lib/graphState.ts); the cursor and an open table are each
// view's own. The look (Graph colours, lib/graphLook.ts) is on every root as
// data-look and data-kind; styles/graphs.css turns it into colours.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import '../styles/graphs.css';
import { HAS_GRAPHS, warnOnce } from '../lib/content';
import { parseInline } from '../lib/parser';
import type { GraphBlock } from '../lib/parser';
import { cursorLayer, cursorStops, dataTable, draw, legendItems, paramLine, paramQuery, plainLabel, readoutGhost, summary } from '../lib/graphDraw';
import type { CursorLayer, Drawing, Prim } from '../lib/graphDraw';
import { decimalsFor, fmt, snapX } from '../lib/graphScale';
import { authored, guardSpec, specWords } from '../lib/graphSpec';
import type { GraphSpec } from '../lib/graphSpec';
import { drawTimes, drawable, graphLink, resetParams, setParams, specOf, toggleSeries, useFlash, useGraphState } from '../lib/graphState';
import { setGraphLook, useGraphLook } from '../lib/graphLook';
import { GRAPH_CHOICES, GRAPH_LOOK_NAME, GRAPH_LOOK_TIP, lookKind, resolveGraphLook } from '../lib/graphLookCore';
import type { GraphChoice, GraphLook } from '../lib/graphLookCore';
import { Blocks, Inl } from './Render';
import { SwatchPicker } from './SwatchPicker';
import type { SwatchItem } from './SwatchPicker';

export { graphLink };

/** The build has the renderer (GraphStub.tsx says false). publish.ts looks for the marker string. */
export const GRAPHS_ON = true;
export const GRAPH_RENDERER = 'notes-graphs-1';

export type GraphViewKind = 'inline' | 'doc' | 'pin' | 'peek' | 'revise';
export interface GraphFig {
  id: string;
  n?: number;
  graph?: GraphBlock;
}

const HINT = 'Move over the graph, or focus it and press the arrow keys, to read values';
const lab = (s: string) => <Inl nodes={parseInline(s)} />;

/** The values of one reading: the x, each shown series, the stacked total. */
function ReadVals({ cur }: { cur: CursorLayer }) {
  return (
    <>
      <span className="gr-x">
        {cur.x}
        {cur.items.length > 0 && <span className="gr-sep">. </span>}
      </span>
      {cur.items.map((it, i) => (
        <span className="gr-val" key={it.id}>
          <span className={`gr-key gr-key-line g-c-${it.color}`} />
          {it.label} <b>{it.value}</b>
          {(i < cur.items.length - 1 || !!cur.total) && <span className="gr-sep">. </span>}
        </span>
      ))}
      {cur.total && (
        <span className="gr-val gr-total">
          Total <b>{cur.total}</b>
        </span>
      )}
    </>
  );
}

/** The plot box's width, kept up to date (redrawn only when the rounded width changes). */
function useBoxWidth(): [(el: HTMLDivElement | null) => void, number] {
  const [w, setW] = useState(0);
  const ro = useRef<ResizeObserver | null>(null);
  const ref = useCallback((el: HTMLDivElement | null) => {
    ro.current?.disconnect();
    ro.current = null;
    if (!el) return;
    const measure = () => {
      const v = Math.round(el.clientWidth);
      if (v > 0) setW((o) => (o === v ? o : v));
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      // measured on the next frame: a redraw inside the observer's callback would loop
      ro.current = new ResizeObserver(() => requestAnimationFrame(measure));
      ro.current.observe(el);
    }
  }, []);
  useEffect(() => () => ro.current?.disconnect(), []);
  return [ref, w];
}

function Prims({ list }: { list: Prim[] }) {
  return (
    <>
      {list.map((p, i) => {
        switch (p.k) {
          case 'line':
            return <line key={i} className={p.c} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} />;
          case 'text':
            return (
              <text key={i} className={p.c} x={p.x} y={p.y} textAnchor={p.a}>
                {p.t}
              </text>
            );
          case 'path':
            return <path key={i} className={p.c} d={p.d} data-s={p.s} data-k={p.i} />;
          case 'rect':
            return <rect key={i} className={p.c} x={p.x} y={p.y} width={p.w} height={p.h} />;
          default:
            return <circle key={i} className={p.c} cx={p.cx} cy={p.cy} r={p.r} />;
        }
      })}
    </>
  );
}

/** The fallback of a graph the page cannot draw (a broken spec); the checker stops it before a publish. */
function Broken({ id, view, why }: { id: string; view: string; why: string }) {
  useEffect(() => warnOnce(`graph ${id} could not be drawn: ${why}`), [id, why]);
  return (
    <div className="gr gr-broken" data-graph={id} data-view={view}>
      <p className="fig-missing">This graph could not be drawn ({id})</p>
    </div>
  );
}

function whyBroken(g: GraphBlock | undefined): string {
  if (!g || !g.src.trim()) return 'no graph fence';
  try {
    JSON.parse(g.src);
  } catch (e) {
    return (e as Error).message;
  }
  const why = guardSpec(specOf(g));
  return why ? `${why}; node web-app/scripts/graph-checks.ts names the rule` : '';
}

/** The plot's largest height in a view that has a box to fit (the pin board's stage, the large view): what the box leaves after the head and the controls. */
function fitMaxH(spec: GraphSpec, view: GraphViewKind, fitH?: number): number {
  if (!fitH || fitH <= 0) return 420;
  const np = (spec.params || []).length;
  if (view === 'pin') return Math.max(140, Math.min(420, Math.round(fitH - 92 - 38 * np)));
  return Math.max(240, Math.min(700, Math.round(fitH - 120 - 38 * np - (spec.readouts?.length ? 30 : 0))));
}

/** A graph's axis, series and slider labels as plain text, for search (ratings/graphs/SPEC.md 3.8). */
export function graphWords(g: GraphBlock | undefined): string {
  const spec = specOf(g);
  return spec ? plainLabel(specWords(spec as unknown as GraphSpec)) : '';
}

export function GraphView({ fig, view, fitH }: { fig: GraphFig; view: GraphViewKind; fitH?: number }) {
  const spec = specOf(fig.graph);
  if (!drawable(spec)) return <Broken id={fig.id} view={view} why={whyBroken(fig.graph)} />;
  return <Live id={fig.id} n={fig.n} spec={spec} rule={fig.graph!.rule} view={view} maxH={fitMaxH(spec, view, fitH)} />;
}

function Live({ id, n, spec, rule, view, maxH }: { id: string; n?: number; spec: GraphSpec; rule: string | null; view: GraphViewKind; maxH?: number }) {
  const st = useGraphState(id, spec);
  const { look, kind } = useGraphLook();
  const flash = useFlash(id);
  const [boxRef, measured] = useBoxWidth();
  const W = measured || (view === 'pin' ? 320 : 600);
  const [cursor, setCursor] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const [mark, setMark] = useState(false);
  const plotRef = useRef<HTMLDivElement | null>(null);
  const firstMs = useRef<number | null>(null);
  const pending = useRef<number | null>(null);
  const raf = useRef(0);
  const plotBox = useCallback(
    (el: HTMLDivElement | null) => {
      plotRef.current = el;
      boxRef(el);
    },
    [boxRef],
  );
  const label = n ? `Figure ${n}` : 'the figure';
  const pin = view === 'pin';
  const params = spec.params || [];

  const d: Drawing = useMemo(() => {
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    const out = draw(spec, st, W, { maxH: maxH ?? 420, minH: pin ? 140 : 200 });
    if (firstMs.current === null && measured) {
      firstMs.current = Math.round(((typeof performance !== 'undefined' ? performance.now() : 0) - t0) * 1000) / 1000;
      drawTimes.set(`${id}:${view}`, firstMs.current);
    }
    return out;
  }, [spec, st, W, maxH, pin, measured, id, view]);
  const picture = useMemo(() => <Prims list={[...d.base, ...d.data]} />, [d]);
  const stops = useMemo(() => cursorStops(d.m), [d]);
  const cur = cursor === null ? null : cursorLayer(d, st, cursor);
  const ghost = useMemo(() => readoutGhost(d, st), [d, st]);
  const hint = pin ? 'Move over the graph to read values' : HINT;
  const legend = legendItems(d.m);
  const changed = params.some((p) => st.params[p.name] !== p.value);
  const xLog = !d.m.cats && !!spec.x.scale && spec.x.scale !== 'linear';

  // a link set the sliders: the rows are marked for 1.2 s
  useEffect(() => {
    if (!flash || Date.now() - flash > 1500) return;
    setMark(true);
    const t = window.setTimeout(() => setMark(false), 1200);
    return () => window.clearTimeout(t);
  }, [flash]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /* ------------------------------------------------------------ the cursor */
  const toCursor = (clientX: number): number | null => {
    const el = plotRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const f = d.frame;
    const px = Math.min(f.x1, Math.max(f.x0, ((clientX - r.left) / Math.max(1, r.width)) * f.W));
    if (d.m.cats) return f.sx.from(px);
    if (stops) {
      let best = stops[0];
      let bd = Infinity;
      for (const s of stops) {
        const dd = Math.abs(f.sx.to(s) - px);
        if (dd < bd) {
          bd = dd;
          best = s;
        }
      }
      return best;
    }
    return snapX({ min: spec.x.min!, max: spec.x.max!, snap: spec.x.snap }, f.sx.from(px));
  };
  // pointer moves are coalesced to one update per frame
  const pointTo = (clientX: number) => {
    pending.current = clientX;
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      if (pending.current === null) return;
      const c = toCursor(pending.current);
      pending.current = null;
      if (c !== null) setCursor((o) => (o === c ? o : c));
    });
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => pointTo(e.clientX);
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const c = toCursor(e.clientX);
    if (c !== null) setCursor(c);
  };
  const onPointerLeave = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || document.activeElement === plotRef.current) return;
    pending.current = null;
    setCursor(null);
  };
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const big = e.shiftKey || e.key === 'PageUp' || e.key === 'PageDown';
    const dir = ({ ArrowRight: 1, PageUp: 1, ArrowLeft: -1, PageDown: -1 } as Record<string, number>)[e.key];
    let next: number | null;
    if (e.key === 'Escape') {
      if (cursor === null) return;
      next = null;
    } else if (stops) {
      const i = cursor === null ? (dir && dir < 0 ? stops.length : -1) : stops.indexOf(cursor);
      if (e.key === 'Home') next = stops[0];
      else if (e.key === 'End') next = stops[stops.length - 1];
      else if (dir) next = stops[Math.min(stops.length - 1, Math.max(0, i + dir * (big ? 10 : 1)))];
      else return;
    } else {
      const x = spec.x;
      const ax = { min: x.min!, max: x.max!, snap: x.snap };
      if (e.key === 'Home') next = x.min!;
      else if (e.key === 'End') next = x.max!;
      else if (dir) {
        const from = cursor === null ? (dir > 0 ? x.min! - (x.snap || 0) : x.max! + (x.snap || 0)) : cursor;
        const f = d.frame;
        next = x.snap ? snapX(ax, from + dir * (big ? 10 : 1) * x.snap) : snapX(ax, f.sx.from(f.sx.to(Math.min(x.max!, Math.max(x.min!, from))) + (dir * (big ? 10 : 1) * (f.x1 - f.x0)) / 100));
      } else return;
    }
    // handled here: the large view's Left and Right (next figure) and the page see a used key
    e.preventDefault();
    e.stopPropagation();
    setCursor(next);
  };

  /* ------------------------------------------------------------ the parts */
  const yTitle = (
    <span className="gr-ytitle">
      {lab(spec.y.label)}
      {spec.y.unit ? ` (${spec.y.unit})` : ''}
    </span>
  );
  const sumId = `gr-sum-${id}-${view}`;
  const aria = stops
    ? { min: 0, max: stops.length - 1, now: cursor === null ? 0 : Math.max(0, stops.indexOf(cursor)) }
    : { min: spec.x.min!, max: spec.x.max!, now: cursor === null ? spec.x.min! : cursor };

  const sliders = params.map((p) => {
    const v = st.params[p.name] ?? p.value;
    const dd = decimalsFor(p.step);
    const iid = `gr-${id}-${view}-${p.name}`;
    const plainName = p.label.replace(/\$/g, '');
    return (
      <div className="gr-param" key={p.name}>
        <label htmlFor={iid}>{lab(p.label)}</label>
        <input
          type="range"
          id={iid}
          data-p={p.name}
          min={p.min}
          max={p.max}
          step={p.step}
          value={v}
          aria-valuetext={`${plainName} ${fmt(v, dd)}${p.unit ? ` ${p.unit}` : ''}`}
          onChange={(e) => setParams(id, spec, { [p.name]: Number(e.currentTarget.value) })}
        />
        <output htmlFor={iid}>
          {fmt(v, dd)}
          {p.unit ? ` ${p.unit}` : ''}
        </output>
      </div>
    );
  });

  const tbl = table ? dataTable(d.m) : null;

  return (
    <div
      className="gr"
      data-graph={id}
      data-view={view}
      data-look={look}
      data-kind={kind}
      data-params={paramQuery(spec, st.params)}
      data-cursor={cursor === null ? '' : String(cursor)}
      data-draw-ms={firstMs.current ?? undefined}
      data-xgrid={xLog ? '' : undefined}
    >
      <div className="gr-body">
        <div className="gr-head">
          {yTitle}
          {legend.length > 0 && (
            <div className="gr-legend" role="group" aria-label={`Series of ${label}`}>
              {legend.map((it) => {
                const on = !st.hidden[it.id];
                return (
                  <button
                    key={it.id}
                    type="button"
                    className="gr-leg"
                    data-s={it.id}
                    aria-pressed={on}
                    title={`${on ? 'Hide' : 'Show'} ${it.label.replace(/\$/g, '')}`}
                    onClick={() => toggleSeries(id, spec, it.id)}
                  >
                    <span className={`gr-key gr-key-${it.box ? 'box' : 'line'} g-c-${it.color}${it.dash ? ' g-dash' : ''}`} aria-hidden="true" />
                    {lab(it.label)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {/* the live line over two invisible ones (the hint and the widest reading) in one grid cell: the line is as tall idle as reading (QA2) */}
        <div className="gr-readline" aria-hidden="true">
          <div className="gr-readout">{cur ? <ReadVals cur={cur} /> : <span className="gr-hint">{hint}</span>}</div>
          <div className="gr-ghost">
            <span className="gr-hint">{hint}</span>
          </div>
          {ghost && (
            <div className="gr-ghost">
              <ReadVals cur={ghost} />
            </div>
          )}
        </div>
        <div
          ref={plotBox}
          className="gr-plot"
          tabIndex={0}
          role="slider"
          aria-label={`Read values on ${label}`}
          aria-valuemin={aria.min}
          aria-valuemax={aria.max}
          aria-valuenow={aria.now}
          aria-valuetext={cur ? cur.text : 'No position chosen'}
          aria-describedby={sumId}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerDown}
          onPointerLeave={onPointerLeave}
          onKeyDown={onKeyDown}
          onBlur={() => setCursor(null)}
          style={{ height: `${d.frame.H}px` }}
        >
          <svg className="g-svg" viewBox={`0 0 ${d.frame.W} ${d.frame.H}`} width={d.frame.W} height={d.frame.H} aria-hidden="true" focusable="false">
            {picture}
            {cur && <Prims list={cur.prims} />}
          </svg>
        </div>
        <div className="gr-xtitle">
          {lab(spec.x.label)}
          {spec.x.unit ? ` (${spec.x.unit})` : ''}
        </div>
        {(params.length > 0 || (!pin && (rule || d.m.readouts.length > 0))) && (
          <div className="gr-controls" data-flash={mark ? '' : undefined}>
            {!pin && rule && (
              <div className="gr-rule">
                <Blocks blocks={[{ t: 'math', v: rule }]} nested />
              </div>
            )}
            {!pin && d.m.readouts.length > 0 && (
              <div className="gr-outs">
                {d.m.readouts.map((o) => (
                  <span key={o.label}>
                    {lab(o.label)} = <b>{fmt(o.value, o.digits)}</b>
                    {o.unit ? ` ${o.unit}` : ''}
                  </span>
                ))}
              </div>
            )}
            {sliders}
            {!pin && params.length > 0 && (
              <div className="gr-row">
                {(spec.presets || []).map((p, i) => (
                  <button key={i} type="button" className="gr-btn" data-preset={i} onClick={() => setParams(id, spec, p.set)}>
                    {p.label}
                  </button>
                ))}
                {changed && (
                  <button
                    type="button"
                    className="gr-btn gr-reset"
                    onClick={(e) => {
                      const box = e.currentTarget.closest('.gr-controls');
                      resetParams(id, spec);
                      box?.querySelector<HTMLInputElement>('input[type="range"]')?.focus();
                    }}
                  >
                    Reset to {paramLine(spec, authored(spec))}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        <p className="sr-only" id={sumId}>
          {summary(d.m)}
        </p>
        {params.length > 0 && <p className="gr-print">{paramLine(spec, st.params)}</p>}
        {!pin && (
          <div className="gr-foot">
            <button type="button" className="gr-btn gr-tbl" aria-expanded={table} onClick={() => setTable((t) => !t)}>
              Data table
            </button>
          </div>
        )}
        {tbl && (
          <div className="gr-tablewrap">
            <table className="gr-table">
              <caption>{tbl.caption}</caption>
              <thead>
                <tr>
                  <th scope="col">{lab(tbl.xHead)}</th>
                  {tbl.heads.map((h, i) => (
                    <th scope="col" key={i}>
                      {lab(h)}
                      {tbl.unit ? ` (${tbl.unit})` : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tbl.rows.map((r) => (
                  <tr key={r.name}>
                    <th scope="row">{r.name}</th>
                    {r.cells.map((c, i) => (
                      <td key={i}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/** The hover card's thumbnail: the plot at 280px in the current look, axes, grid and series, no controls. */
export function GraphThumb({ fig }: { fig: GraphFig }) {
  const spec = specOf(fig.graph);
  const { look, kind } = useGraphLook();
  if (!drawable(spec)) return null;
  return <Thumb id={fig.id} spec={spec} look={look} kind={kind} />;
}

function Thumb({ id, spec, look, kind }: { id: string; spec: GraphSpec; look: GraphLook; kind: string }) {
  const st = useGraphState(id, spec);
  const d = useMemo(() => draw(spec, st, 280, { thumb: true, maxH: 190, minH: 120 }), [spec, st]);
  return (
    <div className="gr gr-thumb" data-graph={id} data-view="card" data-look={look} data-kind={kind}>
      <svg className="g-svg" viewBox={`0 0 ${d.frame.W} ${d.frame.H}`} width={d.frame.W} height={d.frame.H} aria-hidden="true" focusable="false">
        <Prims list={[...d.base, ...d.data]} />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------ Graph colours */

/** A swatch: a tiny plot in a look (its paper, an axis, a blue and an amber curve of its kind), coloured by styles/graphs.css. */
function TinyPlot({ look }: { look: GraphLook }) {
  return (
    <span className="gr gr-tiny" data-look={look} data-kind={lookKind(look)}>
      <svg viewBox="0 0 60 34" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path className="gt-axis" d="M8 5V27H54" />
        <path className="gt-a" d="M9 25C20 12 34 9 53 8" />
        <path className="gt-b" d="M9 26C24 24 38 20 53 15" />
      </svg>
    </span>
  );
}

/** "Graph colours" in the Aa panel, after Slide colours: Match theme and the seven looks, the grid of the Theme block. */
export function GraphColoursRow() {
  const { choice, look, theme } = useGraphLook();
  if (!HAS_GRAPHS) return null;
  const items: SwatchItem<GraphChoice>[] = GRAPH_CHOICES.map((c) => ({
    v: c,
    label: c === 'match' ? 'Match' : GRAPH_LOOK_NAME[c],
    name: c === 'match' ? GRAPH_LOOK_NAME.match : undefined,
    tip: GRAPH_LOOK_TIP[c],
    swatch:
      c === 'match' ? (
        <span className="pick-swatch match-swatch gr-swatch" aria-hidden="true">
          <span className="match-notes">Aa</span>
          <TinyPlot look={resolveGraphLook('match', theme)} />
        </span>
      ) : (
        <span className="pick-swatch gr-swatch" aria-hidden="true">
          <TinyPlot look={c} />
        </span>
      ),
  }));
  return (
    <div className="opt-themes">
      <div className="opt-head">
        <span className="opt-label" id="opt-graphcol">
          Graph colours
        </span>
        <span className="opt-value" aria-hidden="true">
          {choice === 'match' ? `${GRAPH_LOOK_NAME.match} (${GRAPH_LOOK_NAME[look]})` : GRAPH_LOOK_NAME[choice]}
        </span>
      </div>
      <SwatchPicker labelId="opt-graphcol" value={choice} items={items} onPick={setGraphLook} />
    </div>
  );
}

/** The Help sheet's "Graphs" table: the keys of a graph's plot while it has focus. */
export const GRAPH_HELP_ROWS: [string[], string[], string][] = [
  [['Left', 'Right'], [], 'On a graph: move the reading cursor one position'],
  [['Shift Left', 'Shift Right'], ['Page Up', 'Page Down'], 'On a graph: move it ten positions'],
  [['Home', 'End'], [], 'On a graph: the first or last position'],
  [['Esc'], [], 'On a graph: clear the reading cursor'],
];
