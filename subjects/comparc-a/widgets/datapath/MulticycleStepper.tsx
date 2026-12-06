// multicycle-stepper (proposal 2.9): every clock cycle of a sequence on the
// multicycle datapath, with step, FSM state (L16-10), register transfers
// (L14-12) and asserted signals. It starts at cycle 0 and shows the total only
// at the last cycle, so a placed widget never gives the L16-11 answers away.
import { useCallback } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { Stat, TextField } from "@notes/widgets/ui";
import { MC_LABELS, MC_PRESETS, fill, fmt, multicycleSchedule, parseSeq, parseStep, stateRtl, stateSignals } from "./logic";
import { Player, usePresetSeq } from "./parts";
import { S } from "./strings";
import "./datapath.css";

const M = S.multicycle;
const DEFAULT_SEQ = "lw";

interface State {
  text: string;
  step: number; // Infinity means the last cycle
}

function fromPreset(p: WidgetPreset): State {
  const base = p.preset && MC_PRESETS[p.preset] ? MC_PRESETS[p.preset] : { seq: DEFAULT_SEQ };
  const text = (p.seq ?? base.seq).split(",").join(", ");
  return { text, step: parseStep(p.step) };
}

export default function MulticycleStepper({ preset, seq, domId }: WidgetProps) {
  // restored from the last visit, saved while it differs from the example (UX round 3)
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  usePresetSeq(seq, preset, useCallback((p: WidgetPreset) => setS(fromPreset(p)), []));

  const parsed = parseSeq(s.text);
  const rows = multicycleSchedule(parsed.seq);
  const total = rows.length;
  const step = Math.min(s.step, total);
  const cur = step > 0 ? rows[step - 1] : null;
  const error = parsed.bad.length ? fill(M.seqError, { bad: parsed.bad.join(", ") }) : total === 0 ? M.seqEmpty : undefined;
  const status = step === 0 ? M.atStart : step === total ? fill(M.atEnd, { n: step }) : fill(M.atCycle, { n: step });

  return (
    <div className="w-root w-dp">
      <div className="w-controls">
        <TextField
          wide
          inputMode="text"
          label={M.seqLabel}
          value={s.text}
          onChange={(text) => setS({ text, step: 0 })}
          hint={M.seqHint}
          error={error}
          onReset={() => setS(fromPreset(preset))}
          resetLabel={S.common.reset}
        />
      </div>
      {total > 0 ? (
        <>
          <Player step={step} max={total} onStep={(n) => setS((prev) => ({ ...prev, step: n }))} status={status} />
          {cur ? (
            <div className="w-work w-dp-lines" aria-live="polite">
              <p>
                <strong>
                  {fill(M.nowLine, {
                    cycle: cur.cycle,
                    index: cur.index,
                    mn: cur.mnemonic,
                    step: `${cur.step}`,
                    stepName: M.steps[cur.step],
                    state: cur.state,
                    stateName: M.stateNames[cur.state],
                  })}
                </strong>
              </p>
              <p>
                {M.rtlLabel}: <span className="w-mono">{stateRtl(cur.state).join("; ")}</span>
              </p>
              <p>
                {M.signalsLabel}: <span className="w-mono">{stateSignals(cur.state).join(", ")}</span>
              </p>
              {MC_LABELS[cur.state] ? (
                <p>
                  {M.microLabel}: <span className="w-mono">{MC_LABELS[cur.state]}</span>
                </p>
              ) : null}
            </div>
          ) : null}
          {step > 0 ? (
            <div className="w-scroll">
              <table className="w-table w-dp-table">
                <caption className="w-sr">{M.tableCaption}</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-dp-num">{M.colCycle}</th>
                    <th scope="col">{M.colInstr}</th>
                    <th scope="col">{M.colStep}</th>
                    <th scope="col" className="w-dp-num">{M.colState}</th>
                    <th scope="col">{M.colRtl}</th>
                    <th scope="col">{M.colSignals}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, step).map((r) => (
                    <tr key={r.cycle} className={r.cycle === step ? "w-dp-row-on" : undefined} aria-current={r.cycle === step ? "step" : undefined}>
                      <th scope="row" className="w-dp-num">{r.cycle}</th>
                      <td className="w-mono">
                        {r.index}. {r.mnemonic}
                      </td>
                      <td className="w-mono">
                        {r.step} {M.steps[r.step]}
                      </td>
                      <td className="w-mono w-dp-num">{r.state}</td>
                      <td className="w-mono">{stateRtl(r.state).join("; ")}</td>
                      <td className="w-mono">{stateSignals(r.state).join(", ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {step === total ? (
            <dl className="w-stats">
              <Stat label={M.statCycles} value={total} />
              <Stat label={M.statInstrs} value={parsed.seq.length} />
              <Stat label={M.statCpi} value={fmt(total / parsed.seq.length)} />
            </dl>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
