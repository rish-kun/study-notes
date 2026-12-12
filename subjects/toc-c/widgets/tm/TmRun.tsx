// tm-run: a Turing machine runner for the machines of TM1, TM2 and TM3
// (WRITING_BRIEF.md section 9). It shows the tape or tapes with the head, the
// state, the configuration uqv, the transition about to fire, and the
// outcome once the machine halts or the step cap is reached. Keys: preset,
// input ("e" is the empty string), step (0, a number or end).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { motionOK } from "@notes/lib/motion";
import { Seg, TextField } from "@notes/widgets/ui";
import {
  BLANK,
  DEFAULT_PRESET,
  MACHINES,
  PRESET_IDS,
  STEP_CAP,
  clampStep,
  configString,
  deltaString,
  isHalting,
  isPresetId,
  missingRule,
  parseInput,
  parseStep,
  readCell,
  rejectState,
  ruleFor,
  run,
  span,
} from "./logic";
import type { PresetId, Rule, TapeModel } from "./logic";
import { S } from "./strings";
import "./tm.css";

interface State {
  machine: PresetId;
  text: string;
  /** -1 is the last configuration */
  step: number;
  model: TapeModel;
}

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));

/** "1 step", "7 steps" */
const stepsText = (n: number) => fill(n === 1 ? S.stepsOne : S.stepsMany, { n });

function fromPreset(p: WidgetPreset): State {
  const machine = isPresetId(p.preset) ? p.preset : DEFAULT_PRESET;
  const m = MACHINES[machine];
  return { machine, text: p.input ?? m.defaultInput, step: parseStep(p.step), model: m.model };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  if (!p.preset && !p.input) return undefined;
  const id = isPresetId(p.preset) ? p.preset : DEFAULT_PRESET;
  const input = p.input ?? MACHINES[id].defaultInput;
  return fill(S.slotTitle, { name: S.machines[id].name, input: input === "e" || input === "" ? "ε" : input });
}

const RUN_MS = 220;

export default function TmRun({ preset, seq, domId }: WidgetProps) {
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

  const m = MACHINES[s.machine];
  const parsed = parseInput(m, s.text);
  const trace = useMemo(() => (parsed.ok ? run(m, parsed.word, s.model) : null), [m, parsed.ok, parsed.word, s.model]);
  const last = trace ? trace.configs.length - 1 : 0;
  const cur = trace ? clampStep(s.step, trace) : 0;
  const atEnd = cur >= last;

  const go = useCallback((n: number) => setS((prev) => ({ ...prev, step: n })), []);

  // Run: one step every RUN_MS, or straight to the end when motion is reduced.
  useEffect(() => {
    if (!playing || !trace) return;
    if (cur >= last) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => go(cur + 1), RUN_MS);
    return () => window.clearTimeout(id);
  }, [playing, cur, last, trace, go]);

  const onRun = () => {
    if (!trace) return;
    if (playing) return setPlaying(false);
    if (atEnd) return;
    if (!motionOK()) return go(last);
    setPlaying(true);
  };

  const names = S.machines[s.machine];
  const reject = rejectState(m);
  const machineLine = fill(m.reject ? S.machineLineReject : S.machineLineImplicit, {
    language: names.language,
    slides: names.slides,
    start: m.start,
    accept: m.accept,
    reject,
  });

  const cfg = trace ? trace.configs[cur] : null;
  // a missing transition is one more step: the move into q_R (missing: true)
  const next: Rule | null = cfg && !isHalting(m, cfg.state) ? ruleFor(m, cfg) ?? missingRule(m, cfg) : null;
  const prevRule: Rule | null = trace && cur > 0 ? trace.rules[cur - 1] : null;
  const symName = (syms: string[]) => syms.map((sym) => (sym === BLANK ? fill(S.blankRead, { sym }) : sym)).join(", ");
  const missingText = (r: Rule) => fill(S.missingMove, { state: r.from, read: symName(r.read), reject: r.to });

  let outcome: { text: string; warn: boolean } | null = null;
  if (trace && cfg && atEnd) {
    const steps = stepsText(cur);
    const lastRule = trace.rules[trace.rules.length - 1];
    if (trace.outcome === "accept") outcome = { text: fill(S.outcomeAccept, { state: cfg.state, steps }), warn: false };
    else if (trace.outcome === "reject-state") outcome = { text: fill(S.outcomeRejectState, { state: cfg.state, steps }), warn: true };
    else if (trace.outcome === "reject-none")
      outcome = { text: fill(S.outcomeRejectNone, { state: lastRule.from, read: symName(lastRule.read), reject: cfg.state, steps }), warn: true };
    else outcome = { text: fill(S.outcomeRunning, { steps }), warn: true };
  }

  // one column per tape position, shared by every tape so the cells line up
  let lo = 0;
  let hi = 0;
  if (cfg) {
    lo = Infinity;
    hi = -Infinity;
    for (const t of cfg.tapes) {
      const sp = span(t, s.model);
      lo = Math.min(lo, sp.lo);
      hi = Math.max(hi, sp.hi);
    }
    if (s.model === "two-way") lo -= 1;
    hi = Math.max(hi + 1, lo + 5);
  }
  const positions: number[] = [];
  for (let p = lo; p <= hi; p++) positions.push(p);

  const statusText = trace && trace.outcome === "running" ? fill(S.atStepRunning, { n: cur, cap: STEP_CAP }) : fill(S.atStep, { n: cur, total: last });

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

  const HISTORY = 12;
  const histFrom = Math.max(0, cur - HISTORY + 1);

  return (
    <div className="w-root w-tm">
      <div className="w-controls">
        <Seg
          label={S.machineLabel}
          value={s.machine}
          options={PRESET_IDS.map((id) => ({ value: id, label: S.machines[id].short }))}
          onChange={(id) => {
            setPlaying(false);
            setS({ machine: id, text: MACHINES[id].defaultInput, step: 0, model: MACHINES[id].model });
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
          hint={fill(S.inputHint, { alphabet: m.input.join(", ") })}
          error={parsed.ok ? undefined : fill(S.inputBad, { bad: parsed.bad.join(", ") })}
          onReset={() => setS((prev) => ({ ...prev, text: MACHINES[prev.machine].defaultInput, step: 0 }))}
          resetLabel={S.inputReset}
        />
        <Seg
          label={S.tapeModelLabel}
          value={s.model}
          options={[
            { value: "left-end" as TapeModel, label: S.tapeLeftEnd },
            { value: "two-way" as TapeModel, label: S.tapeTwoWay },
          ]}
          onChange={(model) => {
            setPlaying(false);
            setS((prev) => ({ ...prev, model, step: 0 }));
          }}
        />
      </div>
      <p className="w-tm-model">
        {s.model === "left-end" ? S.tapeLeftEndNote : S.tapeTwoWayNote}
        {s.model !== m.model ? ` ${S.tapeOtherNote}` : ""}
      </p>

      {trace && cfg ? (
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

          <div className="w-scroll w-tm-tapes">
            {cfg.tapes.map((t, k) => {
              const cells = positions.map((p) => readCell(t, p));
              const headSym = readCell(t, t.head);
              return (
                <div className="w-tm-tape" key={k}>
                  {m.tapes > 1 ? <div className="w-tm-tape-name">{fill(S.tapeCaption, { k: k + 1 })}</div> : null}
                  <ol
                    className={s.model === "left-end" ? "w-tm-cells w-tm-cells-end" : "w-tm-cells"}
                    aria-label={fill(S.tapeAria, { k: k + 1, cells: cells.join(" "), pos: t.head, sym: headSym })}
                  >
                    {positions.map((p, i) => (
                      <li
                        key={p}
                        className={[
                          "w-tm-cell",
                          p === t.head ? "w-tm-head" : "",
                          cells[i] === BLANK ? "w-tm-blank" : "",
                        ].join(" ")}
                        aria-hidden="true"
                      >
                        <span className="w-tm-sym">{cells[i]}</span>
                        {p === t.head ? <span className="w-tm-caret">{cfg.state}</span> : null}
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>

          <div className="w-work w-tm-lines" aria-live="polite">
            <p>
              {S.stateLabel}: <strong className="w-mono">{cfg.state}</strong>
            </p>
            {m.tapes === 1 ? (
              <p>
                {S.configLabel}: <Uqv {...configString(cfg, s.model)} />
                <span className="w-tm-model w-tm-inline-note">{S.configNote}</span>
              </p>
            ) : (
              <div>
                <p>{S.configMulti}:</p>
                <ul className="w-tm-multi">
                  {cfg.tapes.map((_, k) => (
                    <li key={k}>
                      {fill(S.tapeCaption, { k: k + 1 })}: <Uqv {...configString(cfg, s.model, k)} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {prevRule ? (
              <p>
                {S.lastLabel}: <span className="w-mono">{deltaString(prevRule)}</span>
                {prevRule.missing ? <span className="w-tm-model w-tm-inline-note">{missingText(prevRule)}</span> : null}
              </p>
            ) : null}
            {!isHalting(m, cfg.state) ? (
              <p>
                {S.nextLabel}:{" "}
                {next ? <strong className="w-mono">{deltaString(next)}</strong> : null}
                {next && next.missing ? <span className="w-tm-model w-tm-inline-note">{missingText(next)}</span> : null}
              </p>
            ) : null}
          </div>
          {outcome ? (
            <p className={outcome.warn ? "w-verdict w-verdict-warn" : "w-verdict w-tm-ok"} role="status">
              {outcome.text}
            </p>
          ) : (
            <p className="w-verdict w-tm-later">{S.outcomeLater}</p>
          )}

          {m.tapes === 1 && cur > 0 ? (
            <div>
              <p className="w-tm-subhead">{S.historyTitle}</p>
              {histFrom > 0 ? <p className="w-tm-model">{fill(S.historyMore, { n: histFrom })}</p> : null}
              <ol className="w-tm-history" start={histFrom}>
                {trace.configs.slice(histFrom, cur + 1).map((c, i) => (
                  <li key={histFrom + i} value={histFrom + i}>
                    <Uqv {...configString(c, s.model)} />
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          <div className="w-scroll">
            <table className="w-table w-tm-rules">
              <caption className="w-tm-caption">{S.rulesTitle}</caption>
              <thead>
                <tr>
                  <th scope="col">{S.colFrom}</th>
                  <th scope="col">{S.colRead}</th>
                  <th scope="col">{S.colTo}</th>
                  <th scope="col">{S.colWrite}</th>
                  <th scope="col">{S.colMove}</th>
                </tr>
              </thead>
              <tbody>
                {m.rules.map((r, i) => {
                  const on = r === next;
                  return (
                    <tr key={i} className={on ? "w-tm-row-on" : undefined} aria-current={on ? "step" : undefined}>
                      <th scope="row" className="w-mono">{r.from}</th>
                      <td className="w-mono">{r.read.join(", ")}</td>
                      <td className="w-mono">{r.to}</td>
                      <td className="w-mono">{r.write.join(", ")}</td>
                      <td className="w-mono">{r.move.join(", ")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="w-tm-model">{fill(m.tapes > 1 ? S.rulesNoteMulti : S.rulesNote, { reject })}</p>
        </>
      ) : null}
    </div>
  );
}

function Uqv(props: { u: string; q: string; v: string }) {
  return (
    <span className="w-mono w-tm-uqv">
      {props.u}
      <strong className="w-tm-q">{props.q}</strong>
      {props.v}
    </span>
  );
}
