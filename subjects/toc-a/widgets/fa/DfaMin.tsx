// dfa-min: DFA minimization by k-equivalence, as on L10 (WRITING_BRIEF.md
// section 9). Level k shows Ek with the states coloured (and numbered) by
// class, and for every state the classes its moves enter, so the reader sees
// which classes split to give E(k+1). At the stable level (Ek = E(k-1)) it
// shows the minimal DFA. Keys: preset, k (0, a level number, or end).
import { Fragment, useEffect, useMemo, useRef } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import {
  FAS,
  MIN_DEFAULT,
  MIN_IDS,
  clampStep,
  classOf,
  className,
  colourSlots,
  faGraph,
  fill,
  isId,
  parseStep,
  partitions,
  quotient,
  reachable,
  samePartition,
  setText,
  signature,
  targets,
} from "./logic";
import { Btn, DeltaTable, Diagram, PresetSelect } from "./Parts";
import { S } from "./strings";
import "./fa.css";

const T = S.min;
const SLOTS = 6;

interface State {
  preset: string;
  /** -1 is the stable level */
  k: number;
}

function fromPreset(p: WidgetPreset): State {
  return { preset: isId(MIN_IDS, p.preset) ? p.preset : MIN_DEFAULT, k: parseStep(p.k) };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  if (!p.preset) return undefined;
  const id = isId(MIN_IDS, p.preset) ? p.preset : MIN_DEFAULT;
  return fill(T.slotTitle, { name: T.machines[id].name });
}

const classesText = (P: string[][]) => P.map((c) => setText(c)).join(", ");

export default function DfaMin({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  const lastSeq = useRef(seq);
  useEffect(() => {
    if (lastSeq.current === seq) return;
    lastSeq.current = seq;
    setS(fromPreset(preset));
  }, [seq, preset]);

  const m = FAS[s.preset];
  const names = T.machines[s.preset];
  const Ps = useMemo(() => partitions(m), [m]);
  const slots = useMemo(() => colourSlots(Ps), [Ps]);
  const graph = useMemo(() => faGraph(m), [m]);
  const last = Ps.length - 1;
  const cur = clampStep(s.k, last);
  const stable = cur === last;
  const P = Ps[cur];
  const go = (k: number) => setS((prev) => ({ ...prev, k }));

  const colour = (i: number) => `w-fa-c${slots[cur][i] % SLOTS}`;
  const nodeClass = (q: string) => `w-fa-cls ${colour(classOf(P, q))}`;
  const badge = (q: string) => {
    const i = classOf(P, q);
    return { text: String(i + 1), cls: colour(i), aria: fill(T.classAria, { i: i + 1, k: cur }) };
  };

  // the split table and the lines under it (levels before the stable one)
  const lines: string[] = [];
  const splitOff = new Set<string>();
  if (!stable) {
    const next = Ps[cur + 1];
    P.forEach((c, i) => {
      if (c.length === 1) return lines.push(fill(T.keepOne, { i: i + 1 }));
      const parts = next.filter((d) => c.includes(d[0]));
      if (parts.length === 1) return lines.push(fill(T.keep, { i: i + 1, k: cur }));
      for (const d of parts.slice(1)) for (const q of d) splitOff.add(q);
      lines.push(fill(T.split, { i: i + 1, k: cur, parts: parts.map((d) => setText(d)).join(" and ") }));
    });
    lines.push(samePartition(next, P) ? fill(T.stableIs, { k: cur, k1: cur + 1 }) : fill(T.nextIs, { k1: cur + 1, classes: classesText(next) }));
  }

  const minimal = useMemo(() => quotient(m, Ps[last]), [m, Ps, last]);
  const minGraph = useMemo(() => faGraph(minimal), [minimal]);
  const minClass = (name: string) => `w-fa-cls w-fa-c${slots[last][Ps[last].findIndex((c) => className(c) === name)] % SLOTS}`;
  const reach = useMemo(() => reachable(m), [m]);
  const unreachNotes: string[] = [];
  for (const u of m.states.filter((q) => !reach.includes(q))) {
    const c = Ps[last][classOf(Ps[last], u)];
    const mates = c.filter((q) => reach.includes(q));
    unreachNotes.push(
      mates.length
        ? fill(T.unreachableKept, { u, start: m.start, cls: className(c), mates: mates.join(", ") })
        : fill(T.unreachableGone, { cls: className(c), start: m.start }),
    );
  }

  return (
    <div className="w-root w-fa">
      <div className="w-controls">
        <PresetSelect value={s.preset} options={MIN_IDS.map((id) => ({ value: id, label: T.machines[id].short }))} onChange={(id) => setS({ preset: id, k: 0 })} />
      </div>
      <p className="w-note">
        {fill(T.machineLine, { slides: names.slides, alphabet: `{${m.alphabet.join(", ")}}`, start: m.start, accept: m.accept.join(", ") })}
      </p>

      <div className="w-player">
        <div className="w-btns" role="group" aria-label={S.controls}>
          <Btn label={S.back} onClick={() => go(cur - 1)} off={cur <= 0} />
          <Btn label={T.next} onClick={() => go(cur + 1)} off={stable} primary />
          <Btn label={S.reset} onClick={() => go(0)} off={cur === 0} />
        </div>
        <span className="w-step-count" role="status">
          {fill(T.atLevel, { k: cur, last })}
        </span>
      </div>

      <p className="w-fa-partition w-mono" aria-live="polite">
        {fill(T.partition, { k: cur, classes: "" })}
        {P.map((c, i) => (
          <span key={c.join(",")} className={`w-fa-chip ${colour(i)}`}>
            <span className="w-fa-chip-n">{i + 1}</span>
            {setText(c)}
          </span>
        ))}
      </p>
      {cur === 0 ? <p className="w-fa-small">{P.length > 1 ? T.e0Why : T.e0One}</p> : null}

      <Diagram
        graph={graph}
        title={fill(T.graphTitle, { name: names.name, k: cur })}
        desc={fill(T.graphDesc, { k: cur, classes: classesText(P) })}
        nodeClass={nodeClass}
        badge={badge}
      />

      {!stable ? (
        <>
          <div className="w-scroll">
            <table className="w-table w-fa-split">
              <caption className="w-fa-caption">{fill(T.tableTitle, { k: cur })}</caption>
              <thead>
                <tr>
                  <th scope="col">{T.colClass}</th>
                  <th scope="col">{S.colState}</th>
                  {m.alphabet.map((a) => (
                    <th scope="col" key={a} colSpan={2}>
                      {fill(T.colOn, { sym: a })}
                    </th>
                  ))}
                  <th scope="col">
                    <span className="w-sr">{T.splitMark}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {P.map((c, i) =>
                  c.map((q, j) => {
                    const sig = signature(m, P, q);
                    return (
                      <tr key={q} className={j === 0 ? "w-fa-class-first" : undefined}>
                        {j === 0 ? (
                          <th scope="rowgroup" rowSpan={c.length} className="w-fa-classcell">
                            <span className={`w-fa-chip ${colour(i)}`}>
                              <span className="w-fa-chip-n">{i + 1}</span>
                            </span>
                          </th>
                        ) : null}
                        <th scope="row" className="w-mono">
                          {q}
                        </th>
                        {m.alphabet.map((a, x) => (
                          <Fragment key={a}>
                            <td className="w-mono">
                              {targets(m, q, a)[0]}
                            </td>
                            <td>
                              <span className={`w-fa-chip ${colour(sig[x])}`} aria-label={fill(T.classLabel, { i: sig[x] + 1 })}>
                                <span className="w-fa-chip-n">{sig[x] + 1}</span>
                              </span>
                            </td>
                          </Fragment>
                        ))}
                        <td className="w-fa-splitcell">{splitOff.has(q) ? T.splitMark : ""}</td>
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </table>
          </div>
          <div className="w-work w-fa-lines" aria-live="polite">
            {lines.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="w-work w-fa-lines" aria-live="polite">
            <p>{cur > 0 ? fill(T.stableHere, { k: cur, prev: cur - 1, n: P.length }) : null}</p>
            <p>{fill(T.minCount, { n: minimal.states.length, m: m.states.length })}</p>
            {unreachNotes.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
          <p className="w-fa-subhead">{T.minTitle}</p>
          <Diagram
            graph={minGraph}
            fallback={420}
            title={T.minGraphTitle}
            desc={fill(T.minGraphDesc, { states: minimal.states.join(", ") })}
            nodeClass={minClass}
          />
          <DeltaTable m={minimal} caption={T.minTableTitle} />
        </>
      )}
      <p className="w-fa-small">{S.diagramNote}</p>
    </div>
  );
}
