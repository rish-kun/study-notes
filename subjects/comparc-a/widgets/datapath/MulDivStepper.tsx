// mul-div-stepper (proposal 2.7): the refined shift-add multiplier of L7-12
// (n repetitions on a 2n-bit Product register) and the first version
// restoring divider of L7-16 (n + 1 repetitions, 2n-bit Remainder and
// Divisor). Every row is drawn from the start; rows after the current step
// stay blank, so stepping never shifts the layout.
import { useCallback } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { NumField, Seg, Stat } from "@notes/widgets/ui";
import { MULDIV_PRESETS, divideSteps, fill, multiplySteps, parseStep } from "./logic";
import { Player, nibbles, usePresetSeq } from "./parts";
import { S } from "./strings";
import "./datapath.css";

const D = S.muldiv;

interface State {
  op: "mul" | "div";
  a: number;
  b: number;
  bits: number;
  step: number;
}

function fromPreset(p: WidgetPreset): State {
  const op = p.op === "div" || p.op === "mul" ? p.op : p.preset && MULDIV_PRESETS[p.preset] ? MULDIV_PRESETS[p.preset].op : "mul";
  const base = p.preset && MULDIV_PRESETS[p.preset] ? MULDIV_PRESETS[p.preset] : op === "div" ? MULDIV_PRESETS["l7-14"] : MULDIV_PRESETS["l7-11"];
  const int = (k: string, d: number) => {
    const v = p[k] ?? base[k];
    return v !== undefined && /^\d+$/.test(v) ? Number(v) : d;
  };
  return { op: op === "div" ? "div" : "mul", a: int("a", 8), b: int("b", 9), bits: Math.min(8, Math.max(2, int("bits", 4))), step: parseStep(p.step) };
}

export default function MulDivStepper({ preset, seq, domId }: WidgetProps) {
  // restored from the last visit, saved while it differs from the example (UX round 3)
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  usePresetSeq(seq, preset, useCallback((p: WidgetPreset) => setS(fromPreset(p)), []));
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch, step: 0 }));

  const n = s.bits;
  const mul = s.op === "mul" ? multiplySteps(s.a, s.b, n) : null;
  const div = s.op === "div" ? divideSteps(s.a, s.b, n) : null;
  const res = mul ?? div;
  const err =
    res && "error" in res
      ? fill(D.errors[res.error], { n, n2: 2 * n, max: 2 ** n - 1, pow: 2 ** n })
      : undefined;
  const reps = s.op === "mul" ? n : n + 1;
  const step = Math.min(s.step, reps);
  const status = step === 0 ? D.atStart : fill(D.atRep, { n: step, total: reps });
  const toStep = (k: number) => setS((prev) => ({ ...prev, step: k }));

  return (
    <div className="w-root w-dp">
      <div className="w-controls">
        <Seg label={D.op} value={s.op} onChange={(op) => set({ op })} options={[{ value: "mul", label: D.opMul }, { value: "div", label: D.opDiv }]} />
        <NumField label={s.op === "mul" ? D.aMul : D.aDiv} value={s.a} min={0} max={65535} onChange={(a) => set({ a })} />
        <NumField label={s.op === "mul" ? D.bMul : D.bDiv} value={s.b} min={0} max={255} onChange={(b) => set({ b })} />
        <NumField label={D.bits} unit={D.bitsUnit} value={s.bits} min={2} max={8} onChange={(bits) => set({ bits })} />
      </div>
      {err ? <p className="w-note w-note-warn" role="status">{err}</p> : null}

      {mul && !("error" in mul) ? (
        <>
          <Player step={step} max={reps} onStep={toStep} status={status} />
          <div className="w-scroll">
            <table className="w-table w-dp-table">
              <caption className="w-sr">{D.mulCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{D.colRep}</th>
                  <th scope="col">{D.colAction}</th>
                  <th scope="col">{D.colMcand}</th>
                  <th scope="col">{D.colProduct}</th>
                </tr>
              </thead>
              <tbody>
                {mul.rows.map((r) => {
                  const shown = r.rep <= step;
                  return (
                    <tr key={r.rep} className={r.rep === step ? "w-dp-row-on" : undefined} aria-current={r.rep === step ? "step" : undefined}>
                      <th scope="row">{r.rep === 0 ? D.startRow : r.rep}</th>
                      <td>{shown ? (r.rep === 0 ? D.mulStart : r.added ? D.mulAdd : D.mulShift) : ""}</td>
                      <td className="w-mono">{nibbles(s.a.toString(2).padStart(n, "0"))}</td>
                      <td className="w-mono w-dp-reg">{shown ? splitHalves(r.product) : ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {step === reps ? (
            <dl className="w-stats">
              <Stat label={D.statResult} value={<span className="w-mono">{fill(D.resultMul, { bits: mul.rows[reps].product, v: mul.result })}</span>} />
            </dl>
          ) : null}
        </>
      ) : null}

      {div && !("error" in div) ? (
        <>
          <Player step={step} max={reps} onStep={toStep} status={status} />
          <div className="w-scroll">
            <table className="w-table w-dp-table">
              <caption className="w-sr">{D.divCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{D.colRep}</th>
                  <th scope="col">{D.colAction}</th>
                  <th scope="col">{D.colQuotient}</th>
                  <th scope="col">{D.colDivisor}</th>
                  <th scope="col">{D.colRemainder}</th>
                </tr>
              </thead>
              <tbody>
                <tr className={step === 0 ? "w-dp-row-on" : undefined} aria-current={step === 0 ? "step" : undefined}>
                  <th scope="row">{D.startRow}</th>
                  <td>{D.divStart}</td>
                  <td className="w-mono">{nibbles(div.start.quotient)}</td>
                  <td className="w-mono w-dp-reg">{splitHalves(div.start.divisor)}</td>
                  <td className="w-mono w-dp-reg">{splitHalves(div.start.remainder)}</td>
                </tr>
                {div.rows.map((r) => {
                  const shown = r.rep <= step;
                  return (
                    <tr key={r.rep} className={r.rep === step ? "w-dp-row-on" : undefined} aria-current={r.rep === step ? "step" : undefined}>
                      <th scope="row">{r.rep}</th>
                      <td>{shown ? fill(r.restored ? D.divRestore : D.divKeep, { d: r.diff }) : ""}</td>
                      <td className="w-mono">{shown ? nibbles(r.quotient) : ""}</td>
                      <td className="w-mono w-dp-reg">{shown ? splitHalves(r.divisor) : ""}</td>
                      <td className="w-mono w-dp-reg">{shown ? splitHalves(r.remainder) : ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {step === reps ? (
            <dl className="w-stats">
              <Stat
                label={D.statResult}
                value={
                  <span className="w-mono">
                    {fill(D.resultDiv, { q: div.rows[reps - 1].quotient, qv: div.quotient, r: div.rows[reps - 1].remainder.slice(n), rv: div.remainder })}
                  </span>
                }
              />
            </dl>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

/** A 2n-bit register as its left and right halves. */
function splitHalves(bits: string): string {
  const h = bits.length / 2;
  return `${bits.slice(0, h)} ${bits.slice(h)}`;
}
