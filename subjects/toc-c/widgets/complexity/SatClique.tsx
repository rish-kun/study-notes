// sat-clique: the 3SAT to Clique reduction of CX2-12 and CX2-13
// (WRITING_BRIEF.md section 9). It draws the graph of a formula (one vertex
// per literal occurrence, grouped by clause), sets k = m, and for the current
// assignment shows the clique it gives or the clause it leaves false. Keys:
// preset (cx2-13), formula, assign.
import { useEffect, useMemo, useRef } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { Stat, TextField, useWidth } from "@notes/widgets/ui";
import {
  DEFAULT_PRESET,
  PRESETS,
  assignKey,
  drawSize,
  edges,
  evaluate,
  groupFrame,
  layout,
  litText,
  litValue,
  parseAssign,
  parseFormula,
  satisfying,
  vertices,
} from "./logic";
import type { Formula, Lit, ParseError } from "./logic";
import { S } from "./strings";
import "./complexity.css";

interface State {
  text: string;
  assign: string;
}

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));

function fromPreset(p: WidgetPreset): State {
  const base = PRESETS[p.preset && PRESETS[p.preset] ? p.preset : DEFAULT_PRESET];
  if (p.formula) return { text: p.formula, assign: p.assign ?? "" };
  return { text: base.formula, assign: p.assign ?? base.assign };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  return p.formula ? S.slotTitle : undefined;
}

function errorText(e: ParseError): string {
  switch (e.kind) {
    case "empty":
      return S.errors.empty;
    case "literal":
      return fill(S.errors.literal, { text: e.text });
    case "clauses":
      return fill(S.errors.clauses, { max: e.max });
    case "lits":
      return fill(S.errors.lits, { clause: e.clause, max: e.max });
    case "vars":
      return fill(S.errors.vars, { max: e.max });
  }
}

const clauseText = (c: Lit[]) => `(${c.map(litText).join(" ∨ ")})`;

export default function SatClique({ preset, seq, domId }: WidgetProps) {
  // restored from the last visit, saved while it differs from the example
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  const lastSeq = useRef(seq);
  useEffect(() => {
    if (lastSeq.current === seq) return;
    lastSeq.current = seq;
    setS(fromPreset(preset));
  }, [seq, preset]);

  // the last formula that parsed stays on screen while the box holds an error
  const parsed = useMemo(() => parseFormula(s.text), [s.text]);
  const lastGood = useRef<Formula>((parseFormula(PRESETS[DEFAULT_PRESET].formula) as { ok: true; f: Formula }).f);
  if (parsed.ok) lastGood.current = parsed.f;
  const f = parsed.ok ? parsed.f : lastGood.current;

  const a = parseAssign(s.assign, f.n);
  const vs = useMemo(() => vertices(f), [f]);
  const es = useMemo(() => edges(vs), [vs]);
  const ev = evaluate(f, vs, a);
  const sat = useMemo(() => satisfying(f), [f]);
  const m = f.clauses.length;

  const boxRef = useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef, 480);
  const { w, h, r } = drawSize(width - 2, m);
  const pts = layout(vs, m, w, h, r);

  const picked = new Set(ev.clique ?? []);
  const falseSet = new Set(ev.falseClauses);
  const flip = (i: number) => {
    const next = a.slice();
    next[i] = !next[i];
    setS((prev) => ({ ...prev, assign: assignKey(next) }));
  };

  const vertexClass = (id: number) => {
    const v = vs[id];
    if (picked.has(id)) return "w-sc-v w-sc-v-picked";
    if (falseSet.has(v.clause)) return "w-sc-v w-sc-v-false";
    if (litValue(v.lit, a)) return "w-sc-v w-sc-v-true";
    return "w-sc-v";
  };

  return (
    <div className="w-root w-sc">
      <div className="w-controls">
        <TextField
          wide
          inputMode="text"
          label={S.formulaLabel}
          value={s.text}
          onChange={(text) => setS((prev) => ({ ...prev, text }))}
          hint={S.formulaHint}
          error={parsed.ok ? undefined : errorText(parsed.err)}
          onReset={() => setS({ ...PRESETS[DEFAULT_PRESET] })}
          resetLabel={S.formulaReset}
        />
      </div>

      <p className="w-sc-formula w-mono">
        φ ={" "}
        {f.clauses.map((c, i) => (
          <span key={i}>
            {i > 0 ? " ∧ " : ""}
            <span className={falseSet.has(i) ? "w-sc-clause w-sc-clause-false" : "w-sc-clause"}>
              (
              {c.map((l, j) => (
                <span key={j}>
                  {j > 0 ? " ∨ " : ""}
                  <span className={litValue(l, a) ? "w-sc-lit w-sc-lit-true" : "w-sc-lit"}>{litText(l)}</span>
                </span>
              ))}
              )
            </span>
          </span>
        ))}
      </p>

      <fieldset className="w-field w-sc-assign">
        <legend className="w-label">{S.assignLabel}</legend>
        <div className="w-btns">
          {a.map((x, i) => (
            <button
              key={i}
              type="button"
              className={x ? "w-btn w-btn-on w-mono" : "w-btn w-mono"}
              aria-pressed={x}
              aria-label={fill(S.assignAria, { name: `x${i + 1}`, value: x ? 1 : 0 })}
              onClick={() => flip(i)}
            >
              {fill(S.assignButton, { name: `x${i + 1}`, value: x ? 1 : 0 })}
            </button>
          ))}
        </div>
      </fieldset>

      <dl className="w-stats">
        <Stat label={S.statVertices} value={vs.length} />
        <Stat label={S.statEdges} value={es.length} />
        <Stat label={S.statK} value={m} />
      </dl>

      <div className="w-chart-box w-sc-box" ref={boxRef}>
        <svg className="w-chart w-sc-svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-labelledby={`${domId}-sc-t ${domId}-sc-d`}>
          <title id={`${domId}-sc-t`}>{S.graphTitle}</title>
          <desc id={`${domId}-sc-d`}>{S.graphDesc}</desc>
          {f.clauses.map((c, i) => {
            const g = groupFrame(i, m, w, h, r);
            const len = (c.length - 1) * r * 2.6 + 2 * r + 10;
            const deg = (g.ang * 180) / Math.PI + 90;
            const lx = m === 1 ? g.x : g.x + Math.cos(g.ang) * (r * 2);
            const ly = m === 1 ? g.y - r * 1.9 : g.y + Math.sin(g.ang) * (r * 2);
            return (
              <g key={`g${i}`}>
                <rect
                  className={falseSet.has(i) ? "w-sc-group w-sc-group-false" : "w-sc-group"}
                  x={g.x - len / 2}
                  y={g.y - r - 5}
                  width={len}
                  height={2 * r + 10}
                  rx={r + 5}
                  transform={`rotate(${deg} ${g.x} ${g.y})`}
                />
                <text className="w-sc-clabel" x={lx} y={ly} textAnchor="middle" dominantBaseline="central">
                  {fill(S.clauseLabel, { i: i + 1 })}
                </text>
              </g>
            );
          })}
          {es.map(([p, q]) => {
            const on = picked.has(p) && picked.has(q);
            return on ? null : <line key={`e${p}-${q}`} className="w-sc-edge" x1={pts[p].x} y1={pts[p].y} x2={pts[q].x} y2={pts[q].y} />;
          })}
          {es.map(([p, q]) =>
            picked.has(p) && picked.has(q) ? (
              <line key={`c${p}-${q}`} className="w-sc-edge w-sc-edge-on" x1={pts[p].x} y1={pts[p].y} x2={pts[q].x} y2={pts[q].y} />
            ) : null,
          )}
          {vs.map((v) => (
            <g key={`v${v.id}`}>
              <title>{fill(S.vertexAria, { lit: litText(v.lit), i: v.clause + 1, value: litValue(v.lit, a) ? S.valueTrue : S.valueFalse })}</title>
              <circle className={vertexClass(v.id)} cx={pts[v.id].x} cy={pts[v.id].y} r={r} />
              <text
                className={picked.has(v.id) ? "w-sc-vlabel w-sc-vlabel-on" : "w-sc-vlabel"}
                x={pts[v.id].x}
                y={pts[v.id].y}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {litText(v.lit)}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className="w-legend">
        <span className="w-key w-sc-key-true" aria-hidden="true" />
        {S.legendTrue}
        <span className="w-key w-sc-key-picked" aria-hidden="true" />
        {S.legendPicked}
        <span className="w-key w-sc-key-false" aria-hidden="true" />
        {S.legendFalseClause}
      </p>

      <div className="w-work" aria-live="polite">
        {ev.clique ? (
          <>
            <p>
              {fill(S.cliqueFound, {
                lits: ev.clique.map((id) => litText(vs[id].lit)).join(", "),
                k: m,
              })}
            </p>
            <p>{S.cliqueWhy}</p>
          </>
        ) : (
          <>
            <p>
              {fill(S.clauseFalse, {
                i: ev.falseClause + 1,
                clause: clauseText(f.clauses[ev.falseClause]),
                k: m,
              })}
            </p>
            {ev.falseClauses.length > 1 ? <p>{fill(S.clausesFalse, { list: ev.falseClauses.map((i) => fill(S.clauseLabel, { i: i + 1 })).join(", ") })}</p> : null}
          </>
        )}
      </div>
      <p className="w-note">{sat.length ? fill(S.satCount, { total: 1 << f.n, sat: sat.length }) : fill(S.satNone, { k: m })}</p>
    </div>
  );
}
