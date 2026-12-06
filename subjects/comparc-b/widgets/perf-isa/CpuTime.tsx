// cpu-time (PROPOSAL.md 2.1): the performance equations of L1-23 and L1-28 in
// three views. Two machines (IC, CPI, clock), two times (L1-21), and the
// clock rate a target time needs (L1-24). The view follows the keys: target
// wins, then times, else two machines.
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { Seg, Stat, TextField } from "@notes/widgets/ui";
import { clockTarget, compare, fmt, machineTime, parseMachine, parseRate } from "./logic";
import type { Machine, MachineTime } from "./logic";
import { CPU_DEFAULT, CPU_PRESETS, resolvePreset } from "./presets";
import { SlideExamples, matching, usePresetState } from "./shared";
import { COMMON, CPU } from "./strings";
import "./perf-isa.css";

type View = "machines" | "times" | "target";
interface M {
  ic: string;
  cpi: string;
  clock: string;
}
interface St {
  view: View;
  a: M;
  b: M;
  tx: string;
  ty: string;
  rate: string;
  ta: string;
  tb: string;
  factor: string;
}

const splitMachine = (t: string): M => {
  const parts = t.split(":");
  return parts.length >= 3 ? { ic: parts[0], cpi: parts[1], clock: parts.slice(2).join(":") } : { ic: "", cpi: parts[0] ?? "", clock: parts[1] ?? "" };
};
const machineText = (m: M) => [m.ic.trim(), m.cpi.trim(), m.clock.replace(/\s+/g, "")].filter((x, i) => i > 0 || x !== "").join(":");

function fromPreset(p: WidgetPreset): St {
  const r = resolvePreset(p, CPU_PRESETS, CPU_DEFAULT);
  const d = CPU_PRESETS[CPU_DEFAULT];
  const times = (r.times ?? "10,15").split(",");
  const target = (r.target ?? "2GHz:10:6:1.2").split(":");
  return {
    view: r.target ? "target" : r.times ? "times" : "machines",
    a: splitMachine(r.a ?? d.a),
    b: splitMachine(r.b ?? d.b),
    tx: times[0] ?? "",
    ty: times[1] ?? "",
    rate: target[0] ?? "",
    ta: target[1] ?? "",
    tb: target[2] ?? "",
    factor: target[3] ?? "",
  };
}

function toKeys(s: St): Record<string, string> {
  if (s.view === "times") return { times: `${s.tx.trim()},${s.ty.trim()}` };
  if (s.view === "target") return { target: [s.rate, s.ta, s.tb, s.factor].map((x) => x.replace(/\s+/g, "")).join(":") };
  return { a: machineText(s.a), b: machineText(s.b) };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  const r = resolvePreset(p, CPU_PRESETS, CPU_DEFAULT);
  return r.target ? CPU.slotTarget : r.times ? CPU.slotTimes : CPU.slotMachines;
}

const posNum = (t: string): number | null => (/^\s*\d+(\.\d+)?\s*$/.test(t) && +t > 0 ? +t : null);

function fmtHz(hz: number): string {
  if (hz >= 1e9) return COMMON.hz(fmt(hz / 1e9), "GHz");
  if (hz >= 1e6) return COMMON.hz(fmt(hz / 1e6), "MHz");
  return COMMON.hz(fmt(hz), "Hz");
}

function MachineFields(props: { name: string; m: M; ok: boolean; onChange: (m: M) => void; reset: M }) {
  const { m } = props;
  return (
    <fieldset className="w-field w-pi-machine">
      <legend className="w-label">{CPU.machine(props.name)}</legend>
      <div className="w-controls">
        <TextField label={CPU.ic} hint={CPU.icHint} inputMode="text" value={m.ic} onChange={(ic) => props.onChange({ ...m, ic })} />
        <TextField label={CPU.cpi} inputMode="text" value={m.cpi} onChange={(cpi) => props.onChange({ ...m, cpi })} />
        <TextField
          label={CPU.clock}
          hint={CPU.clockHint}
          inputMode="text"
          value={m.clock}
          onChange={(clock) => props.onChange({ ...m, clock })}
          error={props.ok ? undefined : CPU.badMachine}
          onReset={() => props.onChange(props.reset)}
          resetLabel={COMMON.reset}
        />
      </div>
    </fieldset>
  );
}

function machineLines(name: string, raw: M, m: Machine, t: MachineTime): string[] {
  const out: string[] = [];
  const rate = /^(\d+(?:\.\d+)?)(MHz|GHz)$/.exec(raw.clock.replace(/\s+/g, ""));
  if (rate) out.push(CPU.rateToCycle(name, COMMON.hz(rate[1], rate[2] as "GHz" | "MHz"), fmt(m.cycleNs)));
  out.push(CPU.perInstr(name, fmt(m.cpi), fmt(m.cycleNs), fmt(t.nsPerInstr)));
  if (m.ic !== null && t.cycles !== null && t.seconds !== null) {
    out.push(CPU.cycles(name, fmt(m.ic), fmt(m.cpi), fmt(t.cycles)));
    out.push(CPU.seconds(name, fmt(t.cycles), fmt(m.cycleNs), fmt(t.seconds)));
  }
  out.push(CPU.mips(name, fmt(t.nsPerInstr), fmt(t.mips, 2)));
  return out;
}

function Machines({ s, set }: { s: St; set: (f: (s: St) => St) => void }) {
  const d = CPU_PRESETS[CPU_DEFAULT];
  const ma = parseMachine(machineText(s.a));
  const mb = parseMachine(machineText(s.b));
  const ta = ma ? machineTime(ma) : null;
  const tb = mb ? machineTime(mb) : null;
  let body = <p className="w-note w-note-warn">{COMMON.inputError}</p>;
  if (ma && mb && ta && tb) {
    const bySeconds = ta.seconds !== null && tb.seconds !== null;
    const va = bySeconds ? ta.seconds! : ta.nsPerInstr;
    const vb = bySeconds ? tb.seconds! : tb.nsPerInstr;
    const c = compare(va, vb);
    const withUnit = bySeconds ? COMMON.seconds : COMMON.ns;
    const verdict =
      c.faster === "same"
        ? CPU.same
        : c.faster === "a"
          ? CPU.faster(CPU.machine("A"), CPU.machine("B"), fmt(c.ratio), fmt(vb), fmt(va))
          : CPU.faster(CPU.machine("B"), CPU.machine("A"), fmt(c.ratio), fmt(va), fmt(vb));
    const hiMips = ta.mips > tb.mips ? "a" : tb.mips > ta.mips ? "b" : null;
    const trap = c.faster !== "same" && hiMips !== null && hiMips !== c.faster;
    body = (
      <>
        <ol className="w-work w-pi-steps">
          {[...machineLines("A", s.a, ma, ta), ...machineLines("B", s.b, mb, tb)].map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
        {!bySeconds ? <p className="w-note">{ta.seconds === null && tb.seconds === null ? CPU.noIc : CPU.mixedIc}</p> : null}
        <p className="w-verdict">{verdict}</p>
        {trap ? <p className="w-verdict w-verdict-warn">{CPU.mipsTrap(CPU.machine(hiMips === "a" ? "A" : "B"), CPU.machine(c.faster === "a" ? "A" : "B"))}</p> : null}
        <dl className="w-stats">
          <Stat label={bySeconds ? CPU.statTimeA : CPU.statPerInstrA} value={withUnit(fmt(va))} />
          <Stat label={bySeconds ? CPU.statTimeB : CPU.statPerInstrB} value={withUnit(fmt(vb))} />
          <Stat label={CPU.statRatio} value={fmt(c.ratio)} />
        </dl>
      </>
    );
  }
  return (
    <>
      <div className="w-pi-two">
        <MachineFields name="A" m={s.a} ok={!!ma} reset={splitMachine(d.a)} onChange={(a) => set((p) => ({ ...p, a }))} />
        <MachineFields name="B" m={s.b} ok={!!mb} reset={splitMachine(d.b)} onChange={(b) => set((p) => ({ ...p, b }))} />
      </div>
      {body}
    </>
  );
}

function Times({ s, set }: { s: St; set: (f: (s: St) => St) => void }) {
  const x = posNum(s.tx);
  const y = posNum(s.ty);
  let body = <p className="w-note w-note-warn">{COMMON.inputError}</p>;
  if (x !== null && y !== null) {
    const c = compare(x, y);
    const big = c.faster === "a" ? y : x;
    const small = c.faster === "a" ? x : y;
    body = (
      <>
        <p className="w-work">{CPU.timesLine(fmt(y), fmt(x), fmt(y / x))}</p>
        <p className="w-verdict">{c.faster === "same" ? CPU.same : c.faster === "a" ? CPU.timesVerdict("X", "Y", fmt(big / small)) : CPU.timesVerdict("Y", "X", fmt(big / small))}</p>
        <dl className="w-stats">
          <Stat label={CPU.statRatio} value={fmt(c.ratio)} />
        </dl>
      </>
    );
  }
  return (
    <>
      <div className="w-controls">
        <TextField label={CPU.timeX} inputMode="text" value={s.tx} onChange={(tx) => set((p) => ({ ...p, tx }))} error={x === null ? CPU.badTime : undefined} />
        <TextField label={CPU.timeY} inputMode="text" value={s.ty} onChange={(ty) => set((p) => ({ ...p, ty }))} error={y === null ? CPU.badTime : undefined} />
      </div>
      {body}
    </>
  );
}

function Target({ s, set }: { s: St; set: (f: (s: St) => St) => void }) {
  const rate = parseRate(s.rate);
  const ta = posNum(s.ta);
  const tb = posNum(s.tb);
  const f = posNum(s.factor);
  let body = <p className="w-note w-note-warn">{COMMON.inputError}</p>;
  if (rate !== null && ta !== null && tb !== null && f !== null) {
    const r = clockTarget(rate, ta, tb, f);
    body = (
      <>
        <ol className="w-work w-pi-steps">
          <li>{CPU.cyclesA(fmt(ta), fmtHz(rate), fmt(r.cyclesA))}</li>
          <li>{CPU.cyclesB(fmt(f), fmt(r.cyclesA), fmt(r.cyclesB))}</li>
          <li>{CPU.rateB(fmt(r.cyclesB), fmt(tb), fmtHz(r.rateB))}</li>
        </ol>
        <dl className="w-stats">
          <Stat label={CPU.statCyclesA} value={fmt(r.cyclesA)} />
          <Stat label={CPU.statCyclesB} value={fmt(r.cyclesB)} />
          <Stat label={CPU.statRateB} value={fmtHz(r.rateB)} />
        </dl>
      </>
    );
  }
  return (
    <>
      <div className="w-controls">
        <TextField label={CPU.rateA} hint={CPU.rateHint} inputMode="text" value={s.rate} onChange={(v) => set((p) => ({ ...p, rate: v }))} error={rate === null ? CPU.badRate : undefined} />
        <TextField label={CPU.timeA} inputMode="text" value={s.ta} onChange={(v) => set((p) => ({ ...p, ta: v }))} error={ta === null ? CPU.badNumber : undefined} />
        <TextField label={CPU.timeB} inputMode="text" value={s.tb} onChange={(v) => set((p) => ({ ...p, tb: v }))} error={tb === null ? CPU.badNumber : undefined} />
        <TextField label={CPU.factor} inputMode="text" value={s.factor} onChange={(v) => set((p) => ({ ...p, factor: v }))} error={f === null ? CPU.badNumber : undefined} />
      </div>
      {body}
    </>
  );
}

export default function CpuTime({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = usePresetState(preset, seq, fromPreset, domId);
  const active = matching(CPU_PRESETS, s, toKeys);
  return (
    <div className="w-root">
      <SlideExamples names={Object.keys(CPU_PRESETS)} active={active} onPick={(name) => setS(fromPreset({ preset: name }))} />
      <Seg<View>
        label={CPU.view}
        value={s.view}
        options={[
          { value: "machines", label: CPU.viewMachines },
          { value: "times", label: CPU.viewTimes },
          { value: "target", label: CPU.viewTarget },
        ]}
        onChange={(view) => setS((p) => ({ ...p, view }))}
      />
      {s.view === "machines" ? <Machines s={s} set={setS} /> : s.view === "times" ? <Times s={s} set={setS} /> : <Target s={s} set={setS} />}
    </div>
  );
}
