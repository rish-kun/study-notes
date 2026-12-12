// Shared pieces of the fa pack's widgets: the state diagram (SVG drawn 1:1
// from logic.place), the automaton menu, the transition table and the step
// buttons. Every string comes from the caller or strings.ts.
import { useId, useRef } from "react";
import type { ReactNode } from "react";
import { useWidth } from "@notes/widgets/ui";
import { EPS, hasEps, place, setText, targets } from "./logic";
import type { FA, Graph, GraphEdge } from "./logic";
import { S } from "./strings";

export function Diagram(props: {
  graph: Graph;
  title: string;
  desc: string;
  nodeClass?: (id: string) => string | undefined;
  badge?: (id: string) => { text: string; cls: string; aria: string } | undefined;
  edgeOn?: (e: GraphEdge) => boolean;
  fallback?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const width = useWidth(ref, props.fallback ?? 520);
  const p = place(props.graph, width - 2);
  const id = useId();
  const on = (e: GraphEdge) => !!props.edgeOn && props.edgeOn(e);
  return (
    <div className="w-chart-box w-fa-box" ref={ref}>
      <svg
        className="w-chart w-fa-svg"
        width={p.w}
        height={p.h}
        viewBox={`0 0 ${p.w} ${p.h}`}
        role="img"
        aria-labelledby={`${id}-t ${id}-d`}
      >
        <title id={`${id}-t`}>{props.title}</title>
        <desc id={`${id}-d`}>{props.desc}</desc>
        {p.start ? (
          <g className="w-fa-start">
            <path d={p.start.d} />
            <polygon points={p.start.head} />
          </g>
        ) : null}
        {[false, true].map((layer) =>
          p.edges
            .filter((e) => on(e) === layer)
            .map((e) => (
              <g key={`${e.from}>${e.to}`} className={layer ? "w-fa-edge w-fa-edge-on" : "w-fa-edge"}>
                <path d={e.d} />
                <polygon points={e.head} />
              </g>
            )),
        )}
        {p.edges.map((e) => (
          <text
            key={`l${e.from}>${e.to}`}
            className={on(e) ? "w-fa-elabel w-fa-elabel-on" : "w-fa-elabel"}
            x={e.lx}
            y={e.ly}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {e.label}
          </text>
        ))}
        {p.nodes.map((n) => {
          const extra = props.nodeClass?.(n.id);
          const b = props.badge?.(n.id);
          return (
            <g key={n.id} className={extra ? `w-fa-node ${extra}` : "w-fa-node"}>
              <ellipse cx={n.x} cy={n.y} rx={n.rx} ry={n.ry} />
              {n.accept ? <ellipse className="w-fa-ring" cx={n.x} cy={n.y} rx={n.rx - 4} ry={n.ry - 4} /> : null}
              <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="central">
                {n.label}
              </text>
              {b ? (
                <g className={`w-fa-badge ${b.cls}`} aria-label={b.aria}>
                  <circle cx={n.x + n.rx * 0.8} cy={n.y - n.ry * 0.85} r={8} />
                  <text x={n.x + n.rx * 0.8} y={n.y - n.ry * 0.85} textAnchor="middle" dominantBaseline="central">
                    {b.text}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function PresetSelect(props: { value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="w-field">
      <label className="w-label" htmlFor={id}>
        {S.presetLabel}
      </label>
      <select id={id} className="w-input w-fa-select" value={props.value} onChange={(e) => props.onChange(e.target.value)}>
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** The transition table of an automaton; rows marked on, one cell marked on. */
export function DeltaTable(props: {
  m: FA;
  caption: string;
  rowOn?: (q: string) => boolean;
  cellOn?: (q: string, sym: string) => boolean;
  rowClass?: (q: string) => string | undefined;
}) {
  const { m } = props;
  const syms = hasEps(m) ? [...m.alphabet, EPS] : m.alphabet;
  const cell = (q: string, a: string) => {
    const t = targets(m, q, a);
    return m.kind === "dfa" && a !== EPS ? (t.length ? t[0] : "∅") : setText(t);
  };
  return (
    <div className="w-scroll">
      <table className="w-table w-fa-delta">
        <caption className="w-fa-caption">{props.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{S.colState}</th>
            {syms.map((a) => (
              <th scope="col" key={a} className="w-mono">
                {a}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {m.states.map((q) => {
            const on = props.rowOn?.(q);
            const cls = [on ? "w-fa-row-on" : "", props.rowClass?.(q) ?? ""].join(" ").trim();
            return (
              <tr key={q} className={cls || undefined}>
                <th scope="row" className="w-mono">
                  {q === m.start ? `${S.startMark} ` : ""}
                  {m.accept.includes(q) ? `${S.acceptMark} ` : ""}
                  {q}
                </th>
                {syms.map((a) => (
                  <td key={a} className={props.cellOn?.(q, a) ? "w-mono w-fa-cell-on" : "w-mono"}>
                    {cell(q, a)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function Btn(props: { label: ReactNode; onClick: () => void; off: boolean; primary?: boolean; pressed?: boolean }) {
  return (
    <button
      type="button"
      className={props.primary ? "w-btn w-btn-primary" : "w-btn"}
      aria-disabled={props.off || undefined}
      aria-pressed={props.pressed}
      onClick={() => {
        if (!props.off) props.onClick();
      }}
    >
      {props.label}
    </button>
  );
}
