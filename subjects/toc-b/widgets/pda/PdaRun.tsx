// pda-run: a pushdown automaton runner for the machines of L17, L18 and L21
// (WRITING_BRIEF.md section 9). It shows the input with the head, the stack
// drawn top up, the state, the configuration (q, w, γ), the moves that can
// fire, and the verdict. A nondeterministic machine is explored breadth
// first: each step shows every branch alive after that many moves, and the
// end shows the accepting branch, or says that no branch accepts or that the
// cap was reached. Keys: preset, input ("e" is the empty string), step (0, a
// number or end).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { motionOK } from "@notes/lib/motion";
import { Seg, TextField } from "@notes/widgets/ui";
import {
  CONFIG_CAP,
  DEFAULT_PRESET,
  EPS,
  PDAS,
  PRESET_IDS,
  STEP_CAP,
  clampStep,
  configString,
  deltaString,
  enabled,
  explore,
  isAccepting,
  isDeterministic,
  isPresetId,
  moveLabel,
  parseInput,
  parseStep,
  pathTo,
  show,
  stuckWhy,
} from "./logic";
import type { Move, Node, Pda, PresetId } from "./logic";
import { S } from "./strings";
import "./pda.css";

interface State {
  machine: PresetId;
  text: string;
  /** -1 is the last level */
  step: number;
}

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));

const decodeMarkers = (t: string) => t.replace(/%23/g, "#").replace(/%24/g, "$");

function fromPreset(p: WidgetPreset): State {
  const machine = isPresetId(p.preset) ? p.preset : DEFAULT_PRESET;
  return { machine, text: p.input !== undefined ? decodeMarkers(p.input) : PDAS[machine].defaultInput, step: parseStep(p.step) };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  if (!p.preset && !p.input) return undefined;
  const id = isPresetId(p.preset) ? p.preset : DEFAULT_PRESET;
  const input = p.input !== undefined ? decodeMarkers(p.input) : PDAS[id].defaultInput;
  return fill(S.slotTitle, { name: S.machines[id].name, input: input === "e" || input === "" ? EPS : input });
}

const RUN_MS = 260;
const MAX_BRANCHES = 8;
const HISTORY = 14;

export default function PdaRun({ preset, seq, domId }: WidgetProps) {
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

  const p = PDAS[s.machine];
  const det = isDeterministic(p);
  const parsed = parseInput(p, s.text);
  const wordKey = parsed.word.join("");
  const search = useMemo(() => (parsed.ok ? explore(p, parsed.word) : null), [p, parsed.ok, wordKey]);
  const last = search ? search.levels.length - 1 : 0;
  const cur = search ? clampStep(s.step, search) : 0;
  const atEnd = cur >= last;

  const go = useCallback((n: number) => setS((prev) => ({ ...prev, step: n })), []);

  // Run: one step every RUN_MS, or straight to the end when motion is reduced.
  useEffect(() => {
    if (!playing || !search) return;
    if (cur >= last) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => go(cur + 1), RUN_MS);
    return () => window.clearTimeout(id);
  }, [playing, cur, last, search, go]);

  const onRun = () => {
    if (!search) return;
    if (playing) return setPlaying(false);
    if (atEnd) return;
    if (!motionOK()) return go(last);
    setPlaying(true);
  };

  const names = S.machines[s.machine];
  const machineLine = fill(S.machineLine, {
    language: names.language,
    slides: names.slides,
    start: p.start,
    accept: p.accept === "stack" ? S.acceptStack : fill(S.acceptFinal, { finals: p.finals.join(", ") }),
    kind: det ? S.kindDet : S.kindNondet,
  });
  const marker = p.input.find((c) => c === "#" || c === "$");

  const level: Node[] = search ? search.levels[cur].map((id) => search.nodes[id]) : [];
  const shown = level.slice(0, MAX_BRANCHES);
  const firing = new Set<Move>();
  if (search && !(atEnd && search.outcome === "accept")) for (const n of level) for (const m of enabled(p, search.word, n)) firing.add(m);

  let outcome: { text: string; warn: boolean; ok: boolean } | null = null;
  if (search && atEnd) {
    if (search.outcome === "accept") {
      const n = search.nodes[search.acceptId];
      const config = configString(search.word, n);
      const base = fill(p.accept === "stack" ? S.outcomeAcceptStack : S.outcomeAcceptFinal, { config, state: n.state, n: n.depth });
      outcome = { text: !det ? `${base} ${S.outcomeAcceptBranch}` : base, warn: false, ok: true };
    } else if (search.outcome === "cap") {
      outcome = { text: fill(S.outcomeCap, { n: last, configs: search.nodes.length }), warn: true, ok: false };
    } else if (level.length === 1 && det) {
      const n = level[0];
      const why = stuckWhy(p, search.word, n);
      const t = why === "input-left" ? S.outcomeStuckInput : why === "not-final" ? S.outcomeStuckNotFinal : S.outcomeStuckStack;
      outcome = { text: fill(t, { config: configString(search.word, n), state: n.state }), warn: true, ok: false };
    } else {
      outcome = { text: fill(S.outcomeNoBranch, { n: last }), warn: true, ok: false };
    }
  }

  // configurations to list under the cards: the path of a single branch, or
  // the accepting branch at the end
  let history: Node[] = [];
  let historyTitle = S.historyTitle;
  if (search && atEnd && search.outcome === "accept") {
    history = pathTo(search, search.acceptId);
    historyTitle = det ? S.historyTitle : S.pathTitle;
  } else if (search && level.length === 1 && cur > 0) history = pathTo(search, level[0].id);
  const histFrom = Math.max(0, history.length - HISTORY);

  const statusText =
    search && search.outcome === "cap"
      ? fill(S.atStepCap, { n: cur, cap: STEP_CAP, configs: CONFIG_CAP })
      : fill(S.atStep, { n: cur, total: last });

  const btn = (label: string, onClick: () => void, off: boolean, primary = false, pressed?: boolean) => (
    <button
      type="button"
      className={primary ? "w-btn w-btn-primary" : "w-btn"}
      aria-disabled={off || undefined}
      aria-pressed={pressed}
      onClick={() => {
        if (!off) onClick();
      }}
    >
      {label}
    </button>
  );

  return (
    <div className="w-root w-pda">
      <div className="w-controls">
        <Seg
          label={S.machineLabel}
          value={s.machine}
          options={PRESET_IDS.map((id) => ({ value: id, label: S.machines[id].short }))}
          onChange={(id) => {
            setPlaying(false);
            setS({ machine: id, text: PDAS[id].defaultInput, step: 0 });
          }}
        />
      </div>
      <p className="w-note">{machineLine}</p>
      <div className="w-controls">
        <TextField
          inputMode="text"
          label={S.inputLabel}
          value={s.text}
          maxLength={24}
          onChange={(text) => {
            setPlaying(false);
            setS((prev) => ({ ...prev, text, step: 0 }));
          }}
          hint={fill(marker ? S.inputHintMarker : S.inputHint, { alphabet: p.input.join(", "), marker: marker ?? "" })}
          error={parsed.ok ? undefined : fill(S.inputBad, { bad: parsed.bad.join(", ") })}
          onReset={() => setS((prev) => ({ ...prev, text: PDAS[prev.machine].defaultInput, step: 0 }))}
          resetLabel={S.inputReset}
        />
      </div>

      {search ? (
        <>
          <div className="w-player">
            <div className="w-btns" role="group" aria-label={S.controls}>
              {btn(S.back, () => go(cur - 1), cur <= 0 || playing)}
              {btn(S.step, () => go(cur + 1), atEnd || playing, true)}
              {btn(playing ? S.pause : S.run, onRun, atEnd && !playing, false, playing)}
              {btn(
                S.reset,
                () => {
                  setPlaying(false);
                  go(0);
                },
                cur === 0 && !playing,
              )}
            </div>
            <span className="w-step-count" role="status">
              {statusText}
            </span>
          </div>

          {!det || level.length > 1 ? (
            <p className="w-pda-muted">
              {level.length === 1 ? fill(S.branchesOne, { n: cur }) : fill(S.branchesMany, { count: level.length, n: cur })}
              {level.length > MAX_BRANCHES ? ` ${fill(S.branchesShown, { shown: MAX_BRANCHES })}` : ""}
            </p>
          ) : null}

          <div className={level.length > 1 ? "w-pda-branches w-pda-branches-many" : "w-pda-branches"} aria-live="polite">
            {shown.map((n, k) => (
              <BranchCard
                key={n.id}
                p={p}
                word={search.word}
                n={n}
                label={level.length > 1 ? fill(S.branchLabel, { k: k + 1 }) : ""}
                accepting={atEnd && search.outcome === "accept" && isAccepting(p, search.word, n)}
                showMoves={!(atEnd && search.outcome === "accept")}
              />
            ))}
          </div>

          {outcome ? (
            <p className={outcome.warn ? "w-verdict w-verdict-warn" : "w-verdict w-pda-ok"} role="status">
              {outcome.text}
            </p>
          ) : (
            <p className="w-verdict w-pda-muted">{S.outcomeLater}</p>
          )}

          {history.length > 1 ? (
            <div>
              <p className="w-pda-subhead">{historyTitle}</p>
              {histFrom > 0 ? <p className="w-pda-muted">{fill(S.historyMore, { n: histFrom })}</p> : null}
              <ol className="w-pda-history" start={histFrom}>
                {history.slice(histFrom).map((n, i) => (
                  <li key={n.id} value={histFrom + i}>
                    <span className="w-mono">
                      {i + histFrom > 0 ? "⊢ " : ""}
                      {configString(search.word, n)}
                    </span>
                    {n.move ? <span className="w-pda-by w-mono">{moveLabel(n.move)}</span> : null}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          <div className="w-scroll">
            <table className="w-table w-pda-rules">
              <caption className="w-pda-subhead">{S.rulesTitle}</caption>
              <thead>
                <tr>
                  <th scope="col">{S.colFrom}</th>
                  <th scope="col">{S.colRead}</th>
                  <th scope="col">{S.colPop}</th>
                  <th scope="col">{S.colPush}</th>
                  <th scope="col">{S.colTo}</th>
                  <th scope="col">{S.colLabel}</th>
                </tr>
              </thead>
              <tbody>
                {p.moves.map((m, i) => {
                  const on = firing.has(m);
                  return (
                    <tr key={i} className={on ? "w-pda-row-on" : undefined} aria-current={on ? "step" : undefined}>
                      <th scope="row" className="w-mono">{m.from}</th>
                      <td className="w-mono">{m.read || EPS}</td>
                      <td className="w-mono">{m.pop || EPS}</td>
                      <td className="w-mono">{show(m.push)}</td>
                      <td className="w-mono">{m.to}</td>
                      <td className="w-mono">{moveLabel(m)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="w-pda-muted">{S.rulesNote}</p>
        </>
      ) : null}
    </div>
  );
}

function BranchCard(props: { p: Pda; word: string[]; n: Node; label: string; accepting: boolean; showMoves: boolean }) {
  const { p, word, n } = props;
  const moves = enabled(p, word, n);
  const cells = word.length ? word : [];
  const atEndOfInput = n.pos >= word.length;
  const tapeAria = atEndOfInput
    ? fill(S.tapeAriaEnd, { cells: show(word) })
    : fill(S.tapeAria, { cells: word.join(" "), pos: n.pos + 1, sym: word[n.pos] });
  return (
    <div className={props.accepting ? "w-pda-card w-pda-card-ok" : "w-pda-card"}>
      {props.label ? (
        <p className="w-pda-card-title">
          {props.label}
          {props.accepting ? <span className="w-pda-tag">{S.acceptingBranch}</span> : null}
        </p>
      ) : null}
      <div className="w-pda-machine">
        <div className="w-pda-tape-box">
          <div className="w-pda-caption">{S.inputCaption}</div>
          <div className="w-scroll">
            <ol className="w-pda-cells" aria-label={tapeAria}>
              {cells.map((c, i) => (
                <li
                  key={i}
                  aria-hidden="true"
                  className={["w-pda-cell", i < n.pos ? "w-pda-read" : "", i === n.pos ? "w-pda-head" : ""].join(" ")}
                >
                  {c}
                </li>
              ))}
              <li aria-hidden="true" className={["w-pda-cell w-pda-end", atEndOfInput ? "w-pda-head" : ""].join(" ")}>
                {S.tapeEnd}
              </li>
            </ol>
          </div>
          <p className="w-pda-lines">
            {S.stateLabel}: <strong className="w-mono w-pda-q">{n.state}</strong>
            {p.accept === "final" && p.finals.includes(n.state) ? ` ${S.finalMark}` : ""}
          </p>
          <p className="w-pda-lines">
            {S.configLabel}: <strong className="w-mono">{configString(word, n)}</strong>
          </p>
          {n.move ? (
            <p className="w-pda-lines w-pda-muted">
              {S.lastLabel}: <span className="w-mono">{deltaString(n.move)}</span>
            </p>
          ) : null}
        </div>
        <div className="w-pda-stack-box">
          <div className="w-pda-caption">{S.stackCaption}</div>
          <ol
            className="w-pda-stack"
            aria-label={n.stack.length ? fill(S.stackAria, { syms: n.stack.join(", ") }) : S.stackAriaEmpty}
          >
            {n.stack.length ? (
              n.stack.map((sym, i) => (
                <li key={i} aria-hidden="true" className={i === 0 ? "w-pda-slot w-pda-top" : "w-pda-slot"}>
                  <span className="w-mono">{sym}</span>
                  {i === 0 ? <span className="w-pda-toplabel">{S.stackTop}</span> : null}
                </li>
              ))
            ) : (
              <li aria-hidden="true" className="w-pda-slot w-pda-slot-empty">
                {S.stackEmpty}
              </li>
            )}
          </ol>
        </div>
      </div>
      {props.showMoves ? (
        <div className="w-pda-moves">
          <p className="w-pda-lines">{moves.length === 1 ? S.canFireOne : S.canFire}:</p>
          {moves.length ? (
            <ul className="w-pda-movelist">
              {moves.map((m, i) => (
                <li key={i}>
                  <strong className="w-mono">{moveLabel(m)}</strong> <span className="w-pda-muted">{fill(S.moveTo, { state: m.to })}</span>
                  <span className="w-mono w-pda-by">{deltaString(m)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="w-pda-lines w-pda-muted">{S.noMove}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
