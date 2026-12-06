// amdahl (PROPOSAL.md 2.3): Amdahl's law in the two forms of L1-44. Forward:
// fraction (or two times) and improvement factor give the speedup. Backward:
// a wanted speedup gives the factor needed, or says it cannot be reached and
// shows the limit 1 / (1 - f).
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { Seg, Stat, TextField } from "@notes/widgets/ui";
import { fmt, improvedTime, limit, neededFactor, speedup } from "./logic";
import { AMDAHL_DEFAULT, AMDAHL_PRESETS, resolvePreset } from "./presets";
import { SlideExamples, matching, usePresetState } from "./shared";
import { AMD, COMMON } from "./strings";
import "./perf-isa.css";

type Input = "fraction" | "times";
type Solve = "speedup" | "factor";
interface St {
  input: Input;
  solve: Solve;
  f: string;
  total: string;
  part: string;
  p: string;
  goal: string;
}

function fromPreset(p: WidgetPreset): St {
  const r = resolvePreset(p, AMDAHL_PRESETS, AMDAHL_DEFAULT);
  const times = r.total !== undefined && r.part !== undefined;
  const f = r.f ?? (times && +r.total > 0 ? fmt(+r.part / +r.total) : "0.1");
  return {
    input: times ? "times" : "fraction",
    solve: r.goal !== undefined ? "factor" : "speedup",
    f,
    total: r.total ?? "100",
    part: r.part ?? "80",
    p: r.p ?? "2",
    goal: r.goal ?? "4",
  };
}

function toKeys(s: St): Record<string, string> {
  const out: Record<string, string> = {};
  if (s.input === "times") {
    out.total = s.total.trim();
    out.part = s.part.trim();
  } else out.f = s.f.trim();
  if (s.solve === "factor") out.goal = s.goal.trim();
  else out.p = s.p.trim();
  return out;
}

export function slotTitle(p: Record<string, string>): string | undefined {
  return resolvePreset(p, AMDAHL_PRESETS, AMDAHL_DEFAULT).goal !== undefined ? AMD.slotGoal : undefined;
}

const num = (t: string): number | null => (/^\s*\d+(\.\d+)?\s*$/.test(t) ? +t : null);

export default function Amdahl({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = usePresetState(preset, seq, fromPreset, domId);
  const set = (k: keyof St) => (v: string) => setS((prev) => ({ ...prev, [k]: v }));

  const fIn = num(s.f);
  const total = num(s.total);
  const part = num(s.part);
  const p = num(s.p);
  const goal = num(s.goal);
  const errs = {
    f: s.input === "fraction" && (fIn === null || fIn > 1) ? AMD.badF : undefined,
    total: s.input === "times" && (total === null || total <= 0) ? AMD.badPositive : undefined,
    part: s.input === "times" && (part === null || total === null || part > total) ? AMD.badPart : undefined,
    p: s.solve === "speedup" && (p === null || p <= 0) ? AMD.badPositive : undefined,
    goal: s.solve === "factor" && (goal === null || goal <= 0) ? AMD.badPositive : undefined,
  };
  const ok = !Object.values(errs).some(Boolean);

  let body = <p className="w-note w-note-warn">{COMMON.inputError}</p>;
  if (ok) {
    const times = s.input === "times";
    const f = times ? part! / total! : fIn!;
    const lines: string[] = [];
    if (times) lines.push(AMD.fromTimes(fmt(part!), fmt(total!), fmt(f)));
    const lim = limit(f);
    let stats: { label: string; value: string }[] = [];
    let warn: string | null = null;
    if (s.solve === "speedup") {
      const sp = speedup(f, p!);
      if (times) {
        const t = improvedTime(total!, part!, p!);
        lines.push(AMD.newTime(fmt(part!), fmt(p!), fmt(total! - part!), fmt(t)));
        lines.push(AMD.timeSpeedup(fmt(total!), fmt(t), fmt(total! / t)));
        stats.push({ label: AMD.statNewTime, value: COMMON.seconds(fmt(t)) });
      } else {
        lines.push(AMD.forward(fmt(f), fmt(p!), fmt(1 - f), fmt(f / p!), fmt(1 - f + f / p!), fmt(sp)));
      }
      stats = [{ label: AMD.statSpeedup, value: fmt(sp) }, ...stats];
    } else {
      const need = neededFactor(f, goal!);
      if (times) {
        const t = total! / goal!;
        const rest = total! - part!;
        lines.push(AMD.wantTime(fmt(total!), fmt(goal!), fmt(t)));
        lines.push(AMD.unaffected(fmt(total!), fmt(part!), fmt(rest)));
        if (need === null) warn = AMD.unreachableTimes(fmt(rest), fmt(t));
        else {
          lines.push(AMD.allowed(fmt(t), fmt(rest), fmt(t - rest)));
          lines.push(AMD.factorFromTimes(fmt(part!), fmt(t - rest), fmt(need)));
        }
      } else if (need === null) warn = AMD.unreachable(fmt(1 / goal!), fmt(1 - f));
      else lines.push(AMD.factorFormula(fmt(f), fmt(goal!), fmt(1 / goal! - (1 - f)), fmt(need)));
      stats.push({ label: AMD.statFactor, value: need === null ? AMD.none : fmt(need) });
    }
    stats.push({ label: AMD.statLimit, value: Number.isFinite(lim) ? fmt(lim) : AMD.infinite });
    body = (
      <>
        <ol className="w-work w-pi-steps">
          {lines.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
        {warn ? <p className="w-verdict w-verdict-warn">{warn}</p> : null}
        <p className="w-note">{Number.isFinite(lim) ? AMD.limit(fmt(1 - f), fmt(lim)) : AMD.noLimit}</p>
        <dl className="w-stats">
          {stats.map((st) => (
            <Stat key={st.label} label={st.label} value={st.value} />
          ))}
        </dl>
      </>
    );
  }

  return (
    <div className="w-root">
      <SlideExamples names={Object.keys(AMDAHL_PRESETS)} active={matching(AMDAHL_PRESETS, s, toKeys)} onPick={(name) => setS(fromPreset({ preset: name }))} />
      <div className="w-controls">
        <Seg<Input>
          label={AMD.input}
          value={s.input}
          options={[
            { value: "fraction", label: AMD.inputFraction },
            { value: "times", label: AMD.inputTimes },
          ]}
          onChange={(input) => setS((prev) => ({ ...prev, input }))}
        />
        <Seg<Solve>
          label={AMD.solve}
          value={s.solve}
          options={[
            { value: "speedup", label: AMD.solveSpeedup },
            { value: "factor", label: AMD.solveFactor },
          ]}
          onChange={(solve) => setS((prev) => ({ ...prev, solve }))}
        />
      </div>
      <div className="w-controls">
        {s.input === "fraction" ? (
          <TextField label={AMD.f} inputMode="text" value={s.f} onChange={set("f")} error={errs.f} />
        ) : (
          <>
            <TextField label={AMD.total} inputMode="text" value={s.total} onChange={set("total")} error={errs.total} />
            <TextField label={AMD.part} inputMode="text" value={s.part} onChange={set("part")} error={errs.part} />
          </>
        )}
        {s.solve === "speedup" ? (
          <TextField label={AMD.p} inputMode="text" value={s.p} onChange={set("p")} error={errs.p} />
        ) : (
          <TextField label={AMD.goal} inputMode="text" value={s.goal} onChange={set("goal")} error={errs.goal} />
        )}
      </div>
      {body}
    </div>
  );
}
