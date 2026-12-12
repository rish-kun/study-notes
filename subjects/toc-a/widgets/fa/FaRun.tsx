// fa-run: a DFA and NFA runner for the machines of L1, L4 and L5
// (WRITING_BRIEF.md section 9). For an NFA it lights every live state after
// each symbol (the ε-closure included) and lists the sets step by step; for
// a DFA it lights the one current state. Keys: preset, input ("e" is the
// empty string), step (0, the number of symbols read, or end).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { motionOK } from "@notes/lib/motion";
import { TextField } from "@notes/widgets/ui";
import { EPS, FAS, RUN_DEFAULT, RUN_IDS, clampStep, faGraph, fill, hasEps, isId, parseInput, parseStep, runFA, setText, targets } from "./logic";
import type { GraphEdge } from "./logic";
import { Btn, DeltaTable, Diagram, PresetSelect } from "./Parts";
import { S } from "./strings";
import "./fa.css";

const T = S.run_;

interface State {
  preset: string;
  text: string;
  /** -1 is the last step */
  step: number;
}

function fromPreset(p: WidgetPreset): State {
  const preset = isId(RUN_IDS, p.preset) ? p.preset : RUN_DEFAULT;
  return { preset, text: p.input ?? FAS[preset].defaultInput, step: parseStep(p.step) };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  if (!p.preset && !p.input) return undefined;
  const id = isId(RUN_IDS, p.preset) ? p.preset : RUN_DEFAULT;
  const input = p.input ?? FAS[id].defaultInput;
  return fill(T.slotTitle, { name: T.machines[id].name, input: input === "e" || input === "" ? EPS : input });
}

const RUN_MS = 450;

export default function FaRun({ preset, seq, domId }: WidgetProps) {
  // restored from the last visit, saved while it differs from the example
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
  const parsed = parseInput(m, s.text);
  const steps = useMemo(() => (parsed.ok ? runFA(m, parsed.word) : null), [m, parsed.ok, parsed.word.join("")]);
  const graph = useMemo(() => faGraph(m), [m]);
  const last = steps ? steps.length - 1 : 0;
  const cur = steps ? clampStep(s.step, last) : 0;
  const atEnd = cur >= last;
  const nfa = m.kind === "nfa";
  const eps = hasEps(m);

  const go = useCallback((n: number) => setS((prev) => ({ ...prev, step: n })), []);

  useEffect(() => {
    if (!playing || !steps) return;
    if (cur >= last) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => go(cur + 1), RUN_MS);
    return () => window.clearTimeout(id);
  }, [playing, cur, last, steps, go]);

  const onRun = () => {
    if (!steps) return;
    if (playing) return setPlaying(false);
    if (atEnd) return;
    if (!motionOK()) return go(last);
    setPlaying(true);
  };

  const kind = nfa ? (eps ? S.kindNfaEps : S.kindNfa) : S.kindDfa;
  const st = steps ? steps[cur] : null;
  const prev = steps && cur > 0 ? steps[cur - 1] : null;
  const live = st ? st.live : [];
  const liveSet = new Set(live);
  const stateText = (set: string[]) => (nfa ? setText(set) : set.length ? set[0] : "∅");

  const edgeOn = (e: GraphEdge) => {
    if (!st) return false;
    const syms = e.label.split(",");
    if (prev && st.sym && syms.includes(st.sym) && prev.live.includes(e.from) && st.moved.includes(e.to) && targets(m, e.from, st.sym).includes(e.to)) return true;
    return syms.includes(EPS) && live.includes(e.from) && st.added.includes(e.to) && targets(m, e.from, EPS).includes(e.to);
  };

  // working of the step shown
  const work: string[] = [];
  if (st) {
    if (cur === 0) {
      if (!nfa) work.push(fill(T.startDfa, { state: m.start }));
      else if (eps && st.added.length) work.push(fill(T.startNfa, { start: setText([m.start]), live: setText(live) }));
      else work.push(fill(T.startNfaPlain, { live: setText(live) }));
    } else if (prev && st.sym) {
      if (!nfa) work.push(fill(T.workDfa, { sym: st.sym, from: prev.live[0] ?? "∅", to: stateText(live) }));
      else if (!st.moved.length) work.push(fill(T.workDead, { sym: st.sym }));
      else {
        work.push(fill(T.workMove, { sym: st.sym, from: setText(prev.live), moved: setText(st.moved) }));
        if (eps) work.push(st.added.length ? fill(T.workClosure, { added: setText(st.added), live: setText(live) }) : fill(T.workNoClosure, { live: setText(live) }));
      }
    }
  }

  let outcome: { text: string; ok: boolean } | null = null;
  if (st && atEnd) {
    const hit = live.filter((q) => m.accept.includes(q));
    if (!nfa) {
      outcome = hit.length
        ? { text: fill(T.outcomeAcceptDfa, { state: live[0] }), ok: true }
        : { text: fill(T.outcomeRejectDfa, { state: live[0] ?? "∅" }), ok: false };
    } else if (!live.length) outcome = { text: T.outcomeRejectDead, ok: false };
    else if (hit.length) outcome = { text: fill(T.outcomeAcceptNfa, { live: setText(live), hit: hit.join(", ") }), ok: true };
    else outcome = { text: fill(T.outcomeRejectNfa, { live: setText(live) }), ok: false };
  }

  const word = parsed.ok ? parsed.word : [];

  return (
    <div className="w-root w-fa">
      <div className="w-controls">
        <PresetSelect
          value={s.preset}
          options={RUN_IDS.map((id) => ({ value: id, label: T.machines[id].short }))}
          onChange={(id) => {
            setPlaying(false);
            setS({ preset: id, text: FAS[id].defaultInput, step: 0 });
          }}
        />
        <TextField
          inputMode="text"
          label={T.inputLabel}
          value={s.text}
          maxLength={24}
          onChange={(text) => {
            setPlaying(false);
            setS((p) => ({ ...p, text, step: 0 }));
          }}
          hint={fill(T.inputHint, { alphabet: m.alphabet.join(", ") })}
          error={parsed.ok ? undefined : fill(T.inputBad, { bad: parsed.bad.join(", ") })}
          onReset={() => setS((p) => ({ ...p, text: FAS[p.preset].defaultInput, step: 0 }))}
          resetLabel={T.inputReset}
        />
      </div>
      <p className="w-note">{fill(T.machineLine, { kind, slides: names.slides, language: names.language })}</p>
      {names.note ? <p className="w-note w-note-warn">{names.note}</p> : null}

      {steps && st ? (
        <>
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
              {fill(T.atStep, { n: cur, total: last })}
            </span>
          </div>

          <div className="w-fa-tape-row">
            <span className="w-fa-sublabel">{T.tapeLabel}</span>
            {word.length ? (
              <ol className="w-fa-tape" aria-label={fill(T.tapeAria, { word: word.join(""), n: cur, total: last })}>
                {word.map((a, i) => (
                  <li
                    key={i}
                    aria-hidden="true"
                    className={["w-fa-sym", i < cur - 1 ? "w-fa-sym-read" : "", i === cur - 1 ? "w-fa-sym-now" : "", i === cur ? "w-fa-sym-next" : ""].join(" ")}
                  >
                    {a}
                  </li>
                ))}
              </ol>
            ) : (
              <span className="w-mono">{T.tapeEmpty}</span>
            )}
          </div>

          <Diagram
            graph={graph}
            title={fill(T.graphTitle, { name: names.name })}
            desc={fill(T.graphDesc, { live: stateText(live) })}
            nodeClass={(id) => (liveSet.has(id) ? "w-fa-on" : undefined)}
            edgeOn={edgeOn}
          />
          <p className="w-legend">
            <span className="w-key w-fa-key-on" aria-hidden="true" />
            {T.legendLive}
            <span className="w-key w-fa-key-edge" aria-hidden="true" />
            {T.legendEdge}
          </p>

          <div className="w-work w-fa-lines" aria-live="polite">
            <p>
              {nfa ? T.liveLabel : T.stateLabel}: <strong className="w-mono">{stateText(live)}</strong>
            </p>
            {work.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
          {outcome ? (
            <p className={outcome.ok ? "w-verdict w-fa-ok" : "w-verdict w-verdict-warn"} role="status">
              {outcome.text}
            </p>
          ) : (
            <p className="w-verdict w-fa-later">{T.outcomeLater}</p>
          )}

          <div className="w-scroll">
            <table className="w-table w-fa-hist">
              <caption className="w-fa-caption">{nfa ? T.historyTitleNfa : T.historyTitleDfa}</caption>
              <thead>
                <tr>
                  <th scope="col">{T.colStep}</th>
                  <th scope="col">{T.colRead}</th>
                  {nfa && eps ? <th scope="col">{T.colMoved}</th> : null}
                  {nfa && eps ? <th scope="col">{T.colAdded}</th> : null}
                  <th scope="col">{nfa ? T.colLive : T.colState}</th>
                </tr>
              </thead>
              <tbody>
                {steps.slice(0, cur + 1).map((x, i) => (
                  <tr key={i} className={i === cur ? "w-fa-row-on" : undefined} aria-current={i === cur ? "step" : undefined}>
                    <th scope="row">{i}</th>
                    <td className="w-mono">{x.sym ?? T.startRow}</td>
                    {nfa && eps ? <td className="w-mono">{setText(x.moved)}</td> : null}
                    {nfa && eps ? <td className="w-mono">{x.added.length ? setText(x.added) : ""}</td> : null}
                    <td className="w-mono">
                      <strong>{stateText(x.live)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <DeltaTable
            m={m}
            caption={S.deltaTitle}
            rowOn={(q) => liveSet.has(q)}
            cellOn={(q, a) => !atEnd && word[cur] === a && liveSet.has(q)}
          />
          <p className="w-fa-small">{S.deltaNote}</p>
        </>
      ) : null}
    </div>
  );
}
