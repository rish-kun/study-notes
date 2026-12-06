// cache-performance (proposal 3.4): memory stall cycles and CPI with stalls
// (L30-30 to L30-34), or the average memory access time (L30-56), with one
// or two cache levels (L30-54 to L30-56). With the clock cycle given, the two
// penalties are times in ns and are converted to cycles first (L30-55).
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { Check, Seg, Stat, TextField } from "@notes/widgets/ui";
import { CP_DEFAULT, CP_PRESETS, evaluate, fill, fmt, parseNum, resolvePreset } from "./logic";
import type { PerfMode } from "./logic";
import { SlideExamples, activePreset, usePresetState } from "./parts";
import { S } from "./strings";
import "./memory-branch.css";

const P = S.perf;

interface St {
  mode: PerfMode;
  base: string;
  miss: string;
  dmiss: string;
  mem: string;
  penalty: string;
  useNs: boolean;
  cycle: string;
  useL2: boolean;
  l2hit: string;
  l2kind: "local" | "global";
  l2rate: string;
  /** Both l2miss and gmiss came with the keys: shown as an error until the rate is edited. */
  both: boolean;
}

function fromPreset(p: WidgetPreset): St {
  const r = resolvePreset(p, CP_PRESETS, CP_DEFAULT);
  const d = CP_PRESETS[CP_DEFAULT];
  const l2 = r.l2hit !== undefined || r.l2miss !== undefined || r.gmiss !== undefined;
  return {
    mode: r.mode === "amat" ? "amat" : "cpi",
    base: r.base ?? d.base,
    miss: r.miss ?? d.miss,
    dmiss: r.dmiss ?? "0",
    mem: r.mem ?? "0",
    penalty: r.penalty ?? d.penalty,
    useNs: r.cycle !== undefined,
    cycle: r.cycle ?? "2",
    useL2: l2,
    l2hit: r.l2hit ?? "",
    l2kind: r.gmiss !== undefined && r.l2miss === undefined ? "global" : "local",
    l2rate: r.l2miss ?? r.gmiss ?? "",
    both: r.l2miss !== undefined && r.gmiss !== undefined,
  };
}

function sig(s: St): string {
  return JSON.stringify([
    s.mode,
    s.base.trim(),
    s.miss.trim(),
    s.mode === "cpi" ? [s.dmiss.trim(), s.mem.trim()] : "",
    s.penalty.trim(),
    s.useNs ? s.cycle.trim() : "",
    s.useL2 ? [s.l2hit.trim(), s.l2kind, s.l2rate.trim()] : "",
  ]);
}

export function slotTitle(p: Record<string, string>): string | undefined {
  return fromPreset(p).mode === "amat" ? P.slotAmat : undefined;
}

/** The slide's two decimal figure beside an unrounded value, when they differ (proposal section 1, rule 5). */
const roundedSub = (v: number) => (Math.abs(v * 100 - Math.round(v * 100)) > 1e-9 ? fill(S.common.about, { v: v.toFixed(2) }) : undefined);
const pct = (fraction: number) => fmt(fraction * 100);

export default function CachePerformance({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = usePresetState(preset, seq, fromPreset, domId);
  const set = (patch: Partial<St>) => setS((prev) => ({ ...prev, ...patch }));
  const names = Object.keys(CP_PRESETS);
  const active = activePreset(names, s, fromPreset, sig);
  const cpi = s.mode === "cpi";

  const num = (text: string, needed: boolean) => (needed ? parseNum(text) : 0);
  const v = {
    base: num(s.base, true),
    miss: num(s.miss, true),
    dmiss: num(s.dmiss, cpi),
    mem: num(s.mem, cpi),
    penalty: num(s.penalty, true),
    cycle: num(s.cycle, s.useNs),
    l2hit: num(s.l2hit, s.useL2),
    l2rate: num(s.l2rate, s.useL2),
  };
  const err = (k: keyof typeof v) => (v[k] === null ? S.common.numError : undefined);
  const fieldsOk = Object.values(v).every((x) => x !== null);
  const out = fieldsOk
    ? evaluate({
        mode: s.mode,
        base: v.base as number,
        miss: v.miss as number,
        dmiss: v.dmiss as number,
        mem: v.mem as number,
        penalty: v.penalty as number,
        cycle: s.useNs ? v.cycle : null,
        l2hit: s.useL2 ? v.l2hit : null,
        l2miss: s.useL2 && (s.l2kind === "local" || s.both) ? v.l2rate : null,
        gmiss: s.useL2 && (s.l2kind === "global" || s.both) ? v.l2rate : null,
      })
    : null;
  const evalErr = out && "error" in out ? P.errors[out.error] : null;
  const r = out && !("error" in out) ? out : null;

  return (
    <div className="w-root w-mb">
      <SlideExamples names={names} active={active} onPick={(name) => setS(fromPreset({ preset: name }))} />
      <div className="w-controls">
        <Seg label={P.mode} value={s.mode} onChange={(mode) => set({ mode })} options={[{ value: "cpi", label: P.modeCpi }, { value: "amat", label: P.modeAmat }]} />
      </div>
      <div className="w-controls">
        <TextField label={cpi ? P.baseCpi : P.baseAmat} value={s.base} onChange={(x) => set({ base: x })} error={err("base")} />
        <TextField label={cpi ? P.missCpi : P.missAmat} value={s.miss} onChange={(x) => set({ miss: x })} error={err("miss")} />
        {cpi ? <TextField label={P.dmiss} value={s.dmiss} onChange={(x) => set({ dmiss: x })} error={err("dmiss")} /> : null}
        {cpi ? <TextField label={P.mem} value={s.mem} onChange={(x) => set({ mem: x })} error={err("mem")} /> : null}
        <TextField label={s.useNs ? P.penaltyNs : P.penaltyCycles} value={s.penalty} onChange={(x) => set({ penalty: x })} error={err("penalty")} />
      </div>
      <div className="w-controls">
        <div className="w-field">
          <Check label={P.useNs} checked={s.useNs} onChange={(useNs) => set({ useNs })} />
        </div>
        {s.useNs ? <TextField label={P.cycle} value={s.cycle} onChange={(x) => set({ cycle: x })} error={err("cycle")} /> : null}
      </div>
      <div className="w-controls">
        <div className="w-field">
          <Check label={P.useL2} checked={s.useL2} onChange={(useL2) => set({ useL2 })} />
        </div>
        {s.useL2 ? (
          <>
            <TextField label={s.useNs ? P.l2hitNs : P.l2hitCycles} value={s.l2hit} onChange={(x) => set({ l2hit: x })} error={err("l2hit")} />
            <Seg label={P.l2Kind} value={s.l2kind} onChange={(l2kind) => set({ l2kind, both: false })} options={[{ value: "local", label: P.local }, { value: "global", label: P.global }]} />
            <TextField label={s.l2kind === "local" ? P.l2miss : P.gmiss} value={s.l2rate} onChange={(x) => set({ l2rate: x, both: false })} error={err("l2rate")} />
          </>
        ) : null}
      </div>
      {evalErr ? <p className="w-note w-note-warn" role="status">{evalErr}</p> : null}
      {r ? <Work s={s} r={r} v={v as Record<keyof typeof v, number>} /> : <p className="w-note w-note-warn">{S.common.inputError}</p>}
    </div>
  );
}

function Work(props: { s: St; r: Exclude<ReturnType<typeof evaluate>, { error: unknown }>; v: Record<"base" | "miss" | "dmiss" | "mem" | "penalty" | "cycle" | "l2hit" | "l2rate", number> }) {
  const { s, r, v } = props;
  const two = r.l2Cycles !== null;
  const pen = fmt(r.penaltyCycles);
  const conv: string[] = [];
  if (s.useNs) {
    conv.push(fill(P.convPenalty, { ns: fmt(v.penalty), cycle: fmt(v.cycle), c: pen }));
    if (two) conv.push(fill(P.convL2, { ns: fmt(v.l2hit), cycle: fmt(v.cycle), c: fmt(r.l2Cycles as number) }));
  }
  const rateLine = two
    ? s.l2kind === "global"
      ? fill(P.localFromGlobal, { g: pct(r.globalL2 as number), l1: fmt(v.miss), local: pct(r.localL2 as number) })
      : fill(P.globalFromLocal, { l1: fmt(v.miss), local: pct(r.localL2 as number), g: pct(r.globalL2 as number) })
    : null;

  if (r.mode === "amat") {
    const lines = [...conv];
    if (rateLine) lines.push(rateLine);
    lines.push(
      two
        ? fill(P.amatTwo, { hit: fmt(v.base), miss: fmt(v.miss), l2: fmt(r.l2Cycles as number), local: pct(r.localL2 as number), pen, v: fmt(r.result) })
        : fill(P.amatOne, { hit: fmt(v.base), miss: fmt(v.miss), pen, v: fmt(r.result) }),
    );
    return (
      <>
        <ol className="w-work w-mb-steps">
          {lines.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
        <dl className="w-stats">
          <Stat label={P.statAmat} value={fill(S.common.cycles, { v: fmt(r.result) })} />
          {two ? <Stat label={P.statLocal} value={fill(S.common.percent, { v: pct(r.localL2 as number) })} /> : null}
          {two ? <Stat label={P.statGlobal} value={fill(S.common.percent, { v: pct(r.globalL2 as number) })} /> : null}
        </dl>
      </>
    );
  }

  // CPI: the one level work of L30-32, then the second level of L30-55
  const l1 = v.miss / 100;
  const dataRate = (v.mem / 100) * (v.dmiss / 100);
  const instr = l1 * r.penaltyCycles;
  const data = dataRate * r.penaltyCycles;
  const one: string[] = [fill(P.instrLine, { miss: fmt(v.miss), pen, v: fmt(instr) })];
  if (data > 0) {
    one.push(fill(P.dataLine, { mem: fmt(v.mem), dmiss: fmt(v.dmiss), pen, v: fmt(data) }));
    one.push(fill(P.stallSum, { a: fmt(instr), b: fmt(data), v: fmt(r.oneLevel.stall) }));
  }
  one.push(fill(P.cpiLine, { base: fmt(v.base), stall: fmt(r.oneLevel.stall), cpi: fmt(r.oneLevel.result) }));
  if (!two && r.ratio !== null) one.push(fill(P.ratioLine, { cpi: fmt(r.result), base: fmt(v.base), ratio: fmt(r.ratio) }));
  const second: string[] = [];
  let speed: number | null = null;
  if (two) {
    if (rateLine) second.push(rateLine);
    const l2 = fmt(r.l2Cycles as number);
    second.push(fill(P.twoCpiSlide, { base: fmt(v.base), rate: pct(r.rate), l2, g: pct(r.rate * (r.localL2 as number)), pen, cpi: fmt(r.result) }));
    second.push(fill(P.twoCpiLocal, { base: fmt(v.base), rate: pct(r.rate), l2, local: pct(r.localL2 as number), pen, cpi: fmt(r.result) }));
    if (r.result > 0) {
      speed = r.oneLevel.result / r.result;
      const sub = roundedSub(speed);
      second.push(fill(sub ? P.speedLineRounded : P.speedLine, { one: fmt(r.oneLevel.result), two: fmt(r.result), s: fmt(speed), r: speed.toFixed(2) }));
    }
  }

  return (
    <>
      {conv.length ? (
        <ol className="w-work w-mb-steps">
          {conv.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
      ) : null}
      <div className={conv.length ? "w-sub" : "w-sub w-sub-first"}>
        {two ? <h4 className="w-sub-title">{P.oneTitle}</h4> : null}
        <ol className="w-work w-mb-steps">
          {one.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
      </div>
      {two ? (
        <div className="w-sub">
          <h4 className="w-sub-title">{P.twoTitle}</h4>
          <ol className="w-work w-mb-steps">
            {second.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ol>
        </div>
      ) : null}
      <dl className="w-stats">
        <Stat label={P.statCpi} value={fmt(r.result)} />
        <Stat label={P.statStall} value={fmt(r.stall)} />
        {!two && r.ratio !== null ? <Stat label={P.statRatio} value={fmt(r.ratio)} sub={roundedSub(r.ratio)} /> : null}
        {two ? <Stat label={P.statOne} value={fmt(r.oneLevel.result)} /> : null}
        {speed !== null ? <Stat label={P.statSpeed} value={fmt(speed)} sub={roundedSub(speed)} /> : null}
      </dl>
    </>
  );
}
