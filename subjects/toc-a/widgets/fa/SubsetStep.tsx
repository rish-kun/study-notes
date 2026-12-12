// subset-step: the subset construction of L5 move by move
// (WRITING_BRIEF.md section 9). Step 0 shows the start state E({start});
// each step computes one move δ′(A, a) = E(∪ δ(r, a) over r in A) with its
// working as on L5-5, adds a row when the set is new, and grows the DFA beside
// the NFA. Keys: preset, step (0, the number of moves computed, or end).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { motionOK } from "@notes/lib/motion";
import {
  EPS,
  FAS,
  SUBSET_DEFAULT,
  SUBSET_IDS,
  clampStep,
  faGraph,
  fill,
  hasEps,
  isAccepting,
  isId,
  parseStep,
  rowsAfter,
  setName,
  setText,
  subsetConstruction,
  subsetDFA,
  targets,
  unreachableSubsets,
} from "./logic";
import type { GraphEdge, SubsetMove } from "./logic";
import { Btn, DeltaTable, Diagram, PresetSelect } from "./Parts";
import { S } from "./strings";
import "./fa.css";

const T = S.sub;

interface State {
  preset: string;
  /** -1 is the end */
  step: number;
}

function fromPreset(p: WidgetPreset): State {
  return { preset: isId(SUBSET_IDS, p.preset) ? p.preset : SUBSET_DEFAULT, step: parseStep(p.step) };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  if (!p.preset) return undefined;
  const id = isId(SUBSET_IDS, p.preset) ? p.preset : SUBSET_DEFAULT;
  return fill(T.slotTitle, { name: T.machines[id].name });
}

/** δ′(A, a) = E(δ(1, a) ∪ δ(3, a)) = E(∅ ∪ {1}) = E({1}) = {1, 3}, as on L5-5. */
function chain(mv: SubsetMove): string {
  const a = mv.sym;
  const p1 = mv.from.map((r) => `δ(${r}, ${a})`).join(" ∪ ");
  const p2 = mv.parts.map((p) => setText(p.to)).join(" ∪ ");
  const tail = `E(${setText(mv.union)}) = ${setText(mv.to)}`;
  return mv.from.length > 1 ? `E(${p1}) = E(${p2}) = ${tail}` : `E(${p1}) = ${tail}`;
}

const RUN_MS = 650;

export default function SubsetStep({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  const [playing, setPlaying] = useState(false);
  const lastSeq = useRef(seq);
  useEffect(() => {
    if (lastSeq.current === seq) return;
    lastSeq.current = seq;
    setPlaying(false);
    setS(fromPreset(preset));
  }, [seq, preset]);

  const m = FAS[s.preset];
  const names = T.machines[s.preset];
  const sub = useMemo(() => subsetConstruction(m), [m]);
  const dfa = useMemo(() => subsetDFA(m, sub), [m, sub]);
  const nfaGraph = useMemo(() => faGraph(m), [m]);
  const total = sub.moves.length;
  const cur = clampStep(s.step, total);
  const atEnd = cur >= total;
  const rows = rowsAfter(sub, cur);
  const done = sub.moves.slice(0, cur);
  const mv = cur > 0 ? sub.moves[cur - 1] : null;
  const eps = hasEps(m);

  const go = useCallback((n: number) => setS((prev) => ({ ...prev, step: n })), []);
  useEffect(() => {
    if (!playing) return;
    if (cur >= total) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => go(cur + 1), RUN_MS);
    return () => window.clearTimeout(id);
  }, [playing, cur, total, go]);
  const onRun = () => {
    if (playing) return setPlaying(false);
    if (atEnd) return;
    if (!motionOK()) return go(total);
    setPlaying(true);
  };

  // the NFA: light the set the move leaves (the start set at step 0)
  const litSet = new Set(mv ? mv.from : sub.start);
  const nfaEdgeOn = (e: GraphEdge) => {
    const syms = e.label.split(",");
    if (!mv) return syms.includes(EPS) && sub.start.includes(e.from) && sub.start.includes(e.to) && targets(m, e.from, EPS).includes(e.to);
    if (syms.includes(mv.sym) && mv.from.includes(e.from) && targets(m, e.from, mv.sym).includes(e.to)) return true;
    return syms.includes(EPS) && mv.to.includes(e.from) && mv.to.includes(e.to) && targets(m, e.from, EPS).includes(e.to);
  };

  // the DFA so far
  const rowNames = rows.map(setName);
  const dfaGraph = faGraph(dfa, { states: rowNames, moves: done.map((x) => ({ from: setName(x.from), sym: x.sym, to: setName(x.to) })) });
  const dfaEdgeOn = (e: GraphEdge) => !!mv && e.from === setName(mv.from) && e.to === setName(mv.to);
  const dfaNode = (id: string) => {
    if (mv && mv.isNew && id === setName(mv.to)) return "w-fa-new";
    if (mv && id === setName(mv.from)) return "w-fa-on";
    return undefined;
  };

  // working
  const work: string[] = [];
  const hitOf = (set: string[]) => set.filter((q) => m.accept.includes(q)).join(", ");
  if (!mv) {
    const st = setText(sub.start);
    work.push(eps && sub.start.length > 1 ? fill(T.startWork, { start: setText([m.start]), set: st }) : fill(T.startPlain, { start: m.start, set: st }));
    work.push(isAccepting(m, sub.start) ? fill(T.isAccept, { set: st, hit: hitOf(sub.start) }) : fill(T.notAccept, { set: st }));
  } else {
    const to = setText(mv.to);
    if (!mv.from.length) work.push(fill(T.moveEmptyFrom, { sym: mv.sym }));
    else work.push(fill(T.moveFormula, { from: setText(mv.from), sym: mv.sym, chain: chain(mv) }));
    work.push(fill(mv.isNew ? T.moveNew : T.moveOld, { to }));
    if (mv.isNew) work.push(isAccepting(m, mv.to) ? fill(T.isAccept, { set: to, hit: hitOf(mv.to) }) : fill(T.notAccept, { set: to }));
  }
  if (!atEnd) {
    const nx = sub.moves[cur];
    work.push(fill(T.moveNext, { from: setText(nx.from), sym: nx.sym }));
  }

  const unreachable = useMemo(() => unreachableSubsets(m, sub), [m, sub]);
  const k = m.states.length;
  const computed = new Map(done.map((x) => [`${setName(x.from)}|${x.sym}`, x]));
  const newRow = mv && mv.isNew ? setName(mv.to) : null;

  return (
    <div className="w-root w-fa">
      <div className="w-controls">
        <PresetSelect
          value={s.preset}
          options={SUBSET_IDS.map((id) => ({ value: id, label: T.machines[id].short }))}
          onChange={(id) => {
            setPlaying(false);
            setS({ preset: id, step: 0 });
          }}
        />
      </div>
      <p className="w-note">{fill(T.machineLine, { kind: eps ? S.kindNfaEps : S.kindNfa, slides: names.slides, alphabet: `{${m.alphabet.join(", ")}}` })}</p>

      <div className="w-player">
        <div className="w-btns" role="group" aria-label={S.controls}>
          <Btn label={S.back} onClick={() => go(cur - 1)} off={cur <= 0 || playing} />
          <Btn label={S.step} onClick={() => go(cur + 1)} off={atEnd || playing} primary />
          <Btn label={playing ? S.pause : S.run} onClick={onRun} off={atEnd && !playing} pressed={playing} />
          <Btn
            label={S.reset}
            onClick={() => {
              setPlaying(false);
              go(0);
            }}
            off={cur === 0 && !playing}
          />
        </div>
        <span className="w-step-count" role="status">
          {fill(T.atStep, { n: cur, total })}
        </span>
      </div>

      <div className="w-fa-pair">
        <div>
          <p className="w-fa-subhead">{T.nfaTitle}</p>
          <Diagram
            graph={nfaGraph}
            fallback={300}
            title={fill(T.nfaGraphTitle, { name: names.name })}
            desc={fill(T.nfaGraphDesc, { set: setText(mv ? mv.from : sub.start) })}
            nodeClass={(id) => (litSet.has(id) ? "w-fa-on" : undefined)}
            edgeOn={nfaEdgeOn}
          />
        </div>
        <div>
          <p className="w-fa-subhead">{T.dfaTitle}</p>
          <Diagram
            graph={dfaGraph}
            fallback={300}
            title={T.dfaGraphTitle}
            desc={fill(T.dfaGraphDesc, { n: rows.length })}
            nodeClass={dfaNode}
            edgeOn={dfaEdgeOn}
          />
        </div>
      </div>
      <p className="w-legend">
        <span className="w-key w-fa-key-on" aria-hidden="true" />
        {T.legendFrom}
        <span className="w-key w-fa-key-edge" aria-hidden="true" />
        {T.legendEdge}
      </p>

      <div className="w-work w-fa-lines" aria-live="polite">
        {work.map((t, i) => (
          <p key={i} className={i === 0 && mv && mv.from.length ? "w-mono" : undefined}>
            {t}
          </p>
        ))}
      </div>

      <div className="w-scroll">
        <table className="w-table w-fa-delta">
          <caption className="w-fa-caption">{T.tableTitle}</caption>
          <thead>
            <tr>
              <th scope="col">{T.colSet}</th>
              {m.alphabet.map((a) => (
                <th scope="col" key={a} className="w-mono">
                  {a}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const name = setName(r);
              const isFrom = !!mv && setName(mv.from) === name;
              return (
                <tr key={name} className={isFrom ? "w-fa-row-on" : undefined}>
                  <th scope="row" className="w-mono">
                    {name === setName(sub.start) ? `${S.startMark} ` : ""}
                    {isAccepting(m, r) ? `${S.acceptMark} ` : ""}
                    {setText(r)}
                    {name === newRow ? <span className="w-fa-tag">{T.newMark}</span> : null}
                  </th>
                  {m.alphabet.map((a) => {
                    const x = computed.get(`${name}|${a}`);
                    const on = !!mv && isFrom && mv.sym === a;
                    return (
                      <td key={a} className={on ? "w-mono w-fa-cell-on" : "w-mono"}>
                        {x ? setText(x.to) : <span className="w-fa-pending" aria-label={T.pendingAria}>{T.pending}</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="w-fa-small">{S.deltaNote}</p>

      {atEnd ? (
        <div className="w-work w-fa-lines">
          <p>{fill(T.done, { n: sub.rows.length, k, total: 1 << k })}</p>
          <p>{unreachable.length ? fill(T.unreachable, { list: unreachable.map(setText).join(", ") }) : T.noneUnreachable}</p>
          <p>{fill(T.acceptList, { list: sub.rows.filter((r) => isAccepting(m, r)).map(setText).join(", ") })}</p>
        </div>
      ) : null}

      <DeltaTable m={m} caption={T.nfaDeltaTitle} rowOn={(q) => litSet.has(q)} cellOn={(q, a) => !!mv && mv.sym === a && litSet.has(q)} />
    </div>
  );
}
