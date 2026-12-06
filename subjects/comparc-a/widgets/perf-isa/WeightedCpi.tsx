// weighted-cpi (PROPOSAL.md 2.2, shared with page B): average CPI = total
// cycles / instruction count (L1-30) for one or two instruction sequences,
// with each class's cycles shown, and the time per instruction when a cycle
// time is given. Counts and percents are treated alike (divided by their sum).
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { Stat, TextField } from "@notes/widgets/ui";
import { defaultNames, fmt, parseList, parseNames, timePerInstr, weighted } from "./logic";
import { CPI_PRESETS, resolvePreset } from "./presets";
import { CPI_PAGE_DEFAULT } from "./defaults";
import { SlideExamples, matching, usePresetState } from "./shared";
import { COMMON, CPI } from "./strings";
import "./perf-isa.css";

interface St {
  names: string;
  cpi: string;
  mix: string;
  mix2: string;
  cycle: string;
}
const FIELDS: (keyof St)[] = ["cpi", "mix", "mix2", "names", "cycle"];

function fromPreset(p: WidgetPreset): St {
  const r = resolvePreset(p, CPI_PRESETS, CPI_PAGE_DEFAULT);
  return { names: r.names ?? "", cpi: r.cpi ?? "", mix: r.mix ?? "", mix2: r.mix2 ?? "", cycle: r.cycle ?? "" };
}

function toKeys(s: St): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of FIELDS) {
    const v = s[k].replace(/\s+/g, "");
    if (v) out[k] = v;
  }
  return out;
}

export function slotTitle(p: Record<string, string>): string | undefined {
  return resolvePreset(p, CPI_PRESETS, CPI_PAGE_DEFAULT).mix2 ? CPI.slotTwo : undefined;
}

/** True when a number has more than 2 decimals, so a slide would print it rounded. */
const moreThan2 = (n: number) => Math.abs(n * 100 - Math.round(n * 100)) > 1e-9;

export default function WeightedCpi({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = usePresetState(preset, seq, fromPreset, domId);
  const set = (k: keyof St) => (v: string) => setS((p) => ({ ...p, [k]: v }));
  const resetTo = () => setS(fromPreset({ preset: CPI_PAGE_DEFAULT }));

  const cpi = parseList(s.cpi);
  const n = cpi ? cpi.length : 0;
  const mix = parseList(s.mix);
  const hasMix2 = s.mix2.trim() !== "";
  const mix2 = hasMix2 ? parseList(s.mix2) : null;
  const names = s.names.trim() !== "" ? parseNames(s.names) : null;
  const cycleText = s.cycle.trim();
  const cycle = cycleText === "" ? null : /^\d+(\.\d+)?$/.test(cycleText) && +cycleText > 0 ? +cycleText : NaN;

  const lenErr = (l: unknown[] | null) => (cpi && l && l.length !== n ? CPI.badLength(String(l.length), String(n)) : undefined);
  const errs = {
    cpi: cpi ? undefined : CPI.badList,
    mix: mix ? lenErr(mix) : CPI.badList,
    mix2: !hasMix2 ? undefined : mix2 ? lenErr(mix2) : CPI.badList,
    names: s.names.trim() === "" ? undefined : names ? lenErr(names) : CPI.badNames,
    cycle: Number.isNaN(cycle) ? CPI.badCycle : undefined,
  };
  const ok = !Object.values(errs).some(Boolean) && cpi && mix;

  let body = <p className="w-note w-note-warn">{COMMON.inputError}</p>;
  if (ok && cpi && mix) {
    const labels = names ?? defaultNames(n);
    const r1 = weighted(cpi, mix);
    const r2 = mix2 ? weighted(cpi, mix2) : null;
    const two = !!r2;
    const k1 = two ? "1" : "";
    const lines: string[] = [];
    const notes: string[] = [];
    const seqs: [string, ReturnType<typeof weighted>][] = [[two ? CPI.seqName("1") : CPI.oneSeq, r1]];
    if (r2) seqs.push([CPI.seqName("2"), r2]);
    for (const [who, r] of seqs) {
      if (r.avg === null) {
        lines.push(CPI.noCount(who));
        continue;
      }
      lines.push(CPI.avgLine(who, fmt(r.cycles), fmt(r.count), fmt(r.avg)));
      if (cycle !== null && !Number.isNaN(cycle)) lines.push(CPI.timeLine(who, fmt(r.avg), fmt(cycle), fmt(timePerInstr(r.avg, cycle))));
      if (moreThan2(r.avg)) {
        const ra = +r.avg.toFixed(2);
        notes.push(cycle !== null && !Number.isNaN(cycle) ? CPI.rounded(fmt(ra, 2), fmt(cycle), fmt(timePerInstr(ra, cycle), 2)) : CPI.roundedNoTime(fmt(ra, 2)));
      }
      notes.push(Math.abs(r.count - 100) < 1e-9 ? `${CPI.sumNote(who, fmt(r.count))} ${CPI.percentNote}` : CPI.sumNote(who, fmt(r.count)));
    }
    let verdict: string[] = [];
    if (r2) {
      if (Math.abs(r1.cycles - r2.cycles) < 1e-9) verdict = [CPI.sameCycles];
      else {
        const firstWins = r1.cycles < r2.cycles;
        const [fw, fc, sc, fn, sn] = firstWins ? [CPI.seqName("1"), r1.cycles, r2.cycles, r1.count, r2.count] : [CPI.seqName("2"), r2.cycles, r1.cycles, r2.count, r1.count];
        verdict = [CPI.fewer(fw, firstWins ? CPI.seqName("2") : CPI.seqName("1"), fmt(fc), fmt(sc))];
        if (fn > sn) verdict.push(CPI.moreInstr(fw));
      }
    }
    body = (
      <>
        <div className="w-scroll">
          <table className="w-table w-pi-table">
            <caption className="w-sr">{CPI.tableCaption}</caption>
            <thead>
              <tr>
                <th scope="col">{CPI.colClass}</th>
                <th scope="col">{CPI.colCpi}</th>
                <th scope="col">{CPI.colCount(k1)}</th>
                <th scope="col">{CPI.colCycles(k1)}</th>
                {r2 ? (
                  <>
                    <th scope="col">{CPI.colCount("2")}</th>
                    <th scope="col">{CPI.colCycles("2")}</th>
                  </>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {cpi.map((c, i) => (
                <tr key={i}>
                  <th scope="row">{labels[i]}</th>
                  <td className="w-mono">{fmt(c)}</td>
                  <td className="w-mono">{fmt(mix[i])}</td>
                  <td className="w-mono">{COMMON.product(fmt(c), fmt(mix[i]), fmt(r1.products[i]))}</td>
                  {r2 && mix2 ? (
                    <>
                      <td className="w-mono">{fmt(mix2[i])}</td>
                      <td className="w-mono">{COMMON.product(fmt(c), fmt(mix2[i]), fmt(r2.products[i]))}</td>
                    </>
                  ) : null}
                </tr>
              ))}
              <tr className="w-pi-total">
                <th scope="row">{CPI.total}</th>
                <td />
                <td className="w-mono">{fmt(r1.count)}</td>
                <td className="w-mono">{fmt(r1.cycles)}</td>
                {r2 ? (
                  <>
                    <td className="w-mono">{fmt(r2.count)}</td>
                    <td className="w-mono">{fmt(r2.cycles)}</td>
                  </>
                ) : null}
              </tr>
            </tbody>
          </table>
        </div>
        <ol className="w-work w-pi-steps">
          {lines.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
        {notes.map((l, i) => (
          <p key={i} className="w-note">
            {l}
          </p>
        ))}
        {verdict.map((v, i) => (
          <p key={i} className="w-verdict">
            {v}
          </p>
        ))}
        <dl className="w-stats">
          <Stat label={CPI.statAvg(k1)} value={r1.avg === null ? CPI.none :fmt(r1.avg)} />
          {r2 ? <Stat label={CPI.statAvg("2")} value={r2.avg === null ? CPI.none :fmt(r2.avg)} /> : null}
          {!r2 && cycle !== null && !Number.isNaN(cycle) && r1.avg !== null ? <Stat label={CPI.statTime} value={COMMON.ns(fmt(timePerInstr(r1.avg, cycle)))} /> : null}
          {r2 ? (
            <>
              <Stat label={CPI.statCycles("1")} value={fmt(r1.cycles)} />
              <Stat label={CPI.statCycles("2")} value={fmt(r2.cycles)} />
            </>
          ) : null}
        </dl>
      </>
    );
  }

  return (
    <div className="w-root">
      <SlideExamples names={Object.keys(CPI_PRESETS)} active={matching(CPI_PRESETS, s, toKeys)} onPick={(name) => setS(fromPreset({ preset: name }))} />
      <div className="w-controls">
        <TextField label={CPI.names} hint={CPI.namesHint} inputMode="text" value={s.names} onChange={set("names")} error={errs.names} />
        <TextField label={CPI.cpi} hint={CPI.cpiHint} inputMode="text" value={s.cpi} onChange={set("cpi")} error={errs.cpi} onReset={resetTo} resetLabel={COMMON.reset} />
        <TextField label={CPI.mix} hint={CPI.mixHint} inputMode="text" value={s.mix} onChange={set("mix")} error={errs.mix} onReset={resetTo} resetLabel={COMMON.reset} />
        <TextField label={CPI.mix2} inputMode="text" value={s.mix2} onChange={set("mix2")} error={errs.mix2} />
        <TextField label={CPI.cycle} inputMode="text" value={s.cycle} onChange={set("cycle")} error={errs.cycle} />
      </div>
      {body}
    </div>
  );
}
