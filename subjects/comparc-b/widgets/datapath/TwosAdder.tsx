// twos-adder (proposal 2.6): the ripple carry ALU of L10-7 and L10-8 on two
// bit patterns. Subtraction shows b inverted and a carry of 1 into bit 0.
// Overflow is the carry into the msb XOR the carry out (L10-11); the slt set
// bit is the msb of the result XOR overflow (L10-9).
import { useCallback } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { Seg, Stat, TextField } from "@notes/widgets/ui";
import { ADDER_PRESETS, addBits, fill } from "./logic";
import { usePresetSeq } from "./parts";
import { S } from "./strings";
import "./datapath.css";

const A = S.adder;
const DEFAULT = "l7-9b";

interface State {
  a: string;
  b: string;
  op: "add" | "sub";
}

function fromPreset(p: WidgetPreset): State {
  const given = ["a", "b", "op"].some((k) => p[k] !== undefined);
  const base = p.preset && ADDER_PRESETS[p.preset] ? ADDER_PRESETS[p.preset] : given ? { op: "add" } : ADDER_PRESETS[DEFAULT];
  const fallback = ADDER_PRESETS[DEFAULT];
  const v = { ...fallback, ...base, ...p };
  return { a: v.a, b: v.b, op: v.op === "sub" ? "sub" : "add" };
}

export default function TwosAdder({ preset, seq, domId }: WidgetProps) {
  // restored from the last visit, saved while it differs from the example (UX round 3)
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  usePresetSeq(seq, preset, useCallback((p: WidgetPreset) => setS(fromPreset(p)), []));
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));

  const r = addBits(s.a.trim(), s.b.trim(), s.op);
  const err = "error" in r ? A.errors[r.error] : undefined;
  const ok = "error" in r ? null : r;
  const n = ok ? ok.result.length : 0;
  const cols = Array.from({ length: n }, (_, k) => n - 1 - k);

  return (
    <div className="w-root w-dp">
      <div className="w-controls">
        <TextField label={A.aLabel} value={s.a} onChange={(a) => set({ a })} maxLength={16} error={err && /[^01]/.test(s.a) ? err : undefined} />
        <TextField label={A.bLabel} value={s.b} onChange={(b) => set({ b })} maxLength={16} error={err && !/[^01]/.test(s.a) ? err : undefined} />
        <Seg label={A.op} value={s.op} onChange={(op) => set({ op })} options={[{ value: "add", label: A.opAdd }, { value: "sub", label: A.opSub }]} />
      </div>
      {ok ? (
        <>
          {s.op === "sub" ? <p className="w-note">{A.subNote}</p> : null}
          <div className="w-scroll">
            <table className="w-grid w-dp-bits">
              <caption className="w-sr">{A.gridCaption}</caption>
              <thead>
                <tr>
                  <td className="w-grid-head" />
                  <th scope="col" className="w-dp-carry-col">{A.colOut}</th>
                  {cols.map((i) => (
                    <th key={i} scope="col">
                      {i}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="w-grid-head">
                    {A.rowCarry}
                  </th>
                  <td className="w-dp-carry-col w-dp-dim">{ok.carryOut}</td>
                  {cols.map((i) => (
                    <td key={i} className={i === n - 1 ? "w-dp-msb" : undefined}>
                      {ok.carries[i]}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="w-grid-head">
                    {A.rowA}
                  </th>
                  <td className="w-dp-carry-col" />
                  {cols.map((i) => (
                    <td key={i}>{s.a.trim()[n - 1 - i]}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="w-grid-head">
                    {s.op === "sub" ? A.rowBInv : A.rowB}
                  </th>
                  <td className="w-dp-carry-col" />
                  {cols.map((i) => (
                    <td key={i}>{ok.bUsed[n - 1 - i]}</td>
                  ))}
                </tr>
                <tr className="w-dp-sum">
                  <th scope="row" className="w-grid-head">
                    {A.rowSum}
                  </th>
                  <td className="w-dp-carry-col" />
                  {cols.map((i) => (
                    <td key={i}>{ok.result[n - 1 - i]}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="w-work w-dp-lines">
            <p>{fill(A.workOverflow, { cin: ok.carryIntoMsb, cout: ok.carryOut, ov: ok.overflow })}</p>
            {s.op === "sub" ? <p>{fill(A.workSet, { msb: ok.result[0], ov: ok.overflow, set: ok.setBit })}</p> : null}
          </div>
          <dl className="w-stats">
            <Stat label={A.statResult} value={<span className="w-mono">{ok.result}</span>} />
            <Stat label={A.statCarryOut} value={ok.carryOut} />
            <Stat label={A.statOverflow} value={ok.overflow ? S.common.yes : S.common.no} />
            <Stat label={A.statZero} value={ok.zero} />
            {s.op === "sub" ? <Stat label={A.statSet} value={ok.setBit} /> : null}
          </dl>
          <div className="w-scroll">
            <table className="w-table w-dp-table">
              <caption className="w-sr">{A.readCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{A.colValue}</th>
                  <th scope="col">{A.colBits}</th>
                  <th scope="col" className="w-dp-num">{A.colUnsigned}</th>
                  <th scope="col" className="w-dp-num">{A.colSigned}</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [A.valA, s.a.trim()],
                  [A.valB, s.b.trim()],
                  [A.valResult, ok.result],
                ].map(([name, bits], k) => (
                  <tr key={k}>
                    <th scope="row">{name}</th>
                    <td className="w-mono">{bits}</td>
                    <td className="w-mono w-dp-num">{ok.unsigned[k]}</td>
                    <td className="w-mono w-dp-num">{ok.signed[k]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}
