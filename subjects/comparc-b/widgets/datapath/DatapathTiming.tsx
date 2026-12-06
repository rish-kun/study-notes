// datapath-timing (proposal 2.8): unit delays to path times per instruction
// class, then the single cycle clock, the ideal variable clock average and the
// ratio, the multicycle CPI and time, and the pipeline clock. For L13-28 it
// shows the correct 8.1 ns and 2.47, not the slide's 7.0 ns and 2.9.
import { useCallback } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { Check, NumField, Stat, TextField } from "@notes/widgets/ui";
import { TIMING_PRESETS, classTimes, fill, fixedClock, fmt, multicycle, parseNum, parseNumList, pipelineClock, variableAverage } from "./logic";
import type { Delays } from "./logic";
import { DEFAULT_PRESET } from "./page";
import { usePresetSeq } from "./parts";
import { S } from "./strings";
import "./datapath.css";

const T = S.timing;
const VALUE_KEYS = ["mem", "alu", "reg", "fpadd", "fpmul", "mix"];

interface State {
  mem: number;
  alu: number;
  reg: number;
  fpaddOn: boolean;
  fpadd: number;
  fpmulOn: boolean;
  fpmul: number;
  mix: string;
}

function fromPreset(p: WidgetPreset): State {
  let base: Record<string, string>;
  if (p.preset && TIMING_PRESETS[p.preset]) base = TIMING_PRESETS[p.preset];
  else if (!VALUE_KEYS.some((k) => p[k] !== undefined)) base = TIMING_PRESETS[DEFAULT_PRESET["datapath-timing"]];
  else base = { mem: "2", alu: "2", reg: "1" };
  const v = { ...base };
  for (const k of VALUE_KEYS) if (p[k] !== undefined) v[k] = p[k];
  const num = (k: string, d: number) => parseNum(v[k]) ?? d;
  return {
    mem: num("mem", 2),
    alu: num("alu", 2),
    reg: num("reg", 1),
    fpaddOn: parseNum(v.fpadd) !== null,
    fpadd: num("fpadd", 8),
    fpmulOn: parseNum(v.fpmul) !== null,
    fpmul: num("fpmul", 16),
    mix: v.mix ?? "",
  };
}

/** The inputs equal those of L13-28, the slide with the misprinted sum. */
function isL1328(s: State): boolean {
  return s.mem === 2 && s.alu === 2 && s.reg === 1 && s.fpaddOn && s.fpadd === 8 && s.fpmulOn && s.fpmul === 16 && s.mix.replace(/\s/g, "") === "31,21,27,5,2,7,7";
}

export default function DatapathTiming({ preset, seq, domId }: WidgetProps) {
  // restored from the last visit, saved while it differs from the example (UX round 3)
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  usePresetSeq(seq, preset, useCallback((p: WidgetPreset) => setS(fromPreset(p)), []));
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));

  const d: Delays = { mem: s.mem, alu: s.alu, reg: s.reg, fpadd: s.fpaddOn ? s.fpadd : null, fpmul: s.fpmulOn ? s.fpmul : null };
  const classes = classTimes(d);
  const times = classes.map((c) => c.time);
  const fixed = fixedClock(times);
  const longest = classes.findIndex((c) => c.time === fixed);
  const hasFp = s.fpaddOn || s.fpmulOn;

  const mixText = s.mix.trim();
  const mixList = mixText === "" ? null : parseNumList(mixText);
  const mixOk = mixList !== null && mixList.length === classes.length;
  const mixError = mixText !== "" && !mixOk ? fill(T.mixError, { n: classes.length }) : undefined;
  const mix = mixOk ? mixList : null;
  const mixSum = mix ? mix.reduce((a, m) => a + m, 0) : 0;
  const avg = mix ? variableAverage(times, mix) : null;
  const ratio = avg ? fixed / avg : null;
  const multi = multicycle(d, mix);
  const pipe = pipelineClock(d);
  const share = (i: number) => (mix && mixSum > 0 ? mix[i] / mixSum : 0);

  const order = classes.map((c) => T.classes[c.name]).join(", ");
  const unitList = { mem: fmt(s.mem), alu: fmt(s.alu), reg: fmt(s.reg) };

  return (
    <div className="w-root w-dp">
      <div className="w-controls">
        <NumField label={T.mem} unit={T.unitNs} value={s.mem} min={0} max={1000} step={0.1} onChange={(mem) => set({ mem })} />
        <NumField label={T.alu} unit={T.unitNs} value={s.alu} min={0} max={1000} step={0.1} onChange={(alu) => set({ alu })} />
        <NumField label={T.reg} unit={T.unitNs} value={s.reg} min={0} max={1000} step={0.1} onChange={(reg) => set({ reg })} />
      </div>
      <div className="w-controls w-controls-tight">
        <div className="w-dp-fp">
          <Check label={T.useFpadd} checked={s.fpaddOn} onChange={(fpaddOn) => set({ fpaddOn })} />
          {s.fpaddOn ? <NumField label={T.fpadd} unit={T.unitNs} value={s.fpadd} min={0} max={1000} step={0.1} onChange={(fpadd) => set({ fpadd })} /> : null}
        </div>
        <div className="w-dp-fp">
          <Check label={T.useFpmul} checked={s.fpmulOn} onChange={(fpmulOn) => set({ fpmulOn })} />
          {s.fpmulOn ? <NumField label={T.fpmul} unit={T.unitNs} value={s.fpmul} min={0} max={1000} step={0.1} onChange={(fpmul) => set({ fpmul })} /> : null}
        </div>
      </div>
      <div className="w-controls">
        <TextField
          wide
          label={T.mixLabel}
          value={s.mix}
          onChange={(m) => set({ mix: m })}
          hint={fill(T.mixHint, { order })}
          error={mixError}
          onReset={mixError ? () => set({ mix: fromPreset(preset).mix }) : undefined}
          resetLabel={S.common.reset}
        />
      </div>

      <div className="w-scroll">
        <table className="w-table w-dp-table">
          <caption className="w-sr">{T.tableCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{T.colClass}</th>
              <th scope="col">{T.colUnits}</th>
              <th scope="col" className="w-dp-num">{T.colTime}</th>
              {mix ? <th scope="col" className="w-dp-num">{T.colShare}</th> : null}
              {mix ? <th scope="col" className="w-dp-num">{T.colWeighted}</th> : null}
            </tr>
          </thead>
          <tbody>
            {classes.map((c, i) => (
              <tr key={c.name} className={i === longest ? "w-dp-row-on" : undefined}>
                <th scope="row">
                  {T.classes[c.name]}
                  {i === longest ? <span className="w-dp-tag">{T.longest}</span> : null}
                </th>
                <td className="w-mono">{c.units.map((u) => `${T.units[u]} ${fmt(d[u] ?? 0)}`).join(" + ")}</td>
                <td className="w-mono w-dp-num">{fmt(c.time)}</td>
                {mix ? <td className="w-mono w-dp-num">{fmt(share(i))}</td> : null}
                {mix ? <td className="w-mono w-dp-num">{fmt(c.time * share(i))}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="w-work w-dp-lines">
        <p>{fill(T.workFixed, { cls: T.classes[classes[longest].name], t: fmt(fixed) })}</p>
        {mix && avg !== null ? (
          <>
            {mixSum !== 100 ? <p>{fill(T.mixSum, { sum: fmt(mixSum) })}</p> : null}
            <p>{fill(T.workVariable, { sum: classes.map((c, i) => `${fmt(c.time)} x ${fmt(share(i))}`).join(" + "), avg: fmt(avg) })}</p>
            {ratio !== null ? <p>{fill(T.workRatio, { fixed: fmt(fixed), avg: fmt(avg), ratio: fmt(ratio) })}</p> : null}
          </>
        ) : (
          <p>{T.mixNote}</p>
        )}
        {multi ? (
          <>
            <p>{fill(T.workMultiClock, { ...unitList, clock: fmt(multi.clock) })}</p>
            <p>
              {fill(T.workMultiCpi, {
                sum: [5, 4, 4, 3, 3].map((st, i) => `${st} x ${fmt(share(i))}`).join(" + "),
                cpi: fmt(multi.cpi),
                clock: fmt(multi.clock),
                avg: fmt(multi.avg),
              })}
            </p>
          </>
        ) : null}
        {!hasFp ? <p>{fill(T.workPipe, { ...unitList, clock: fmt(pipe) })}</p> : <p>{T.fpNote}</p>}
      </div>
      {isL1328(s) && T.slideNote ? <p className="w-note w-note-warn">{T.slideNote}</p> : null}

      <dl className="w-stats">
        <Stat label={T.statFixed} value={fill(T.nsValue, { v: fmt(fixed) })} />
        {avg !== null ? <Stat label={T.statVariable} value={fill(T.nsValue, { v: fmt(avg) })} /> : null}
        {ratio !== null ? <Stat label={T.statRatio} value={fmt(ratio)} sub={fill(T.about, { v: ratio.toFixed(2) })} /> : null}
        {multi ? (
          <Stat label={T.statMulti} value={fill(T.nsValue, { v: fmt(multi.avg) })} sub={fill(T.statMultiSub, { cpi: fmt(multi.cpi), clock: fmt(multi.clock) })} />
        ) : null}
        {!hasFp ? <Stat label={T.statPipe} value={fill(T.nsValue, { v: fmt(pipe) })} /> : null}
      </dl>
    </div>
  );
}
