// pipeline-diagram (proposal 2.10): the multiple clock cycle diagram of a
// short MIPS listing (L18-42), with forwarding on or off, the branch decided
// in ID or MEM, taken or not taken branches, the hazard conditions of L21-8,
// the ForwardA and ForwardB values of L21-11 and the stage contents of one
// clock cycle. Keys choose the preset and options; the listing is edited here.
import { useCallback, useId } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { Seg, Stat } from "@notes/widgets/ui";
import { PIPE_MAX, PIPE_PRESETS, STAGES, fill, parseListing, pipelineSchedule, stageAt, stageOf } from "./logic";
import type { PipeOpts, PipeRow } from "./logic";
import { DEFAULT_PRESET } from "./page";
import { usePresetSeq } from "./parts";
import { S } from "./strings";
import "./datapath.css";

const P = S.pipeline;

interface State {
  base: string; // the preset whose listing "Back to the slide listing" restores
  listing: string;
  forward: "1" | "0";
  branch: "id" | "mem";
  taken: "1" | "0";
  cc: number | null;
}

function fromPreset(p: WidgetPreset): State {
  const base = p.preset && PIPE_PRESETS[p.preset] ? p.preset : DEFAULT_PRESET["pipeline-diagram"];
  const pre = PIPE_PRESETS[base];
  const k: Record<string, string> = { forward: "1", branch: "id", taken: "0", ...(pre.keys || {}) };
  for (const key of ["forward", "branch", "taken"]) if (p[key] !== undefined) k[key] = p[key];
  return {
    base,
    listing: pre.listing,
    forward: k.forward === "0" ? "0" : "1",
    branch: k.branch === "mem" ? "mem" : "id",
    taken: k.taken === "1" ? "1" : "0",
    cc: p.cc !== undefined && /^\d+$/.test(p.cc) ? Number(p.cc) : null,
  };
}

function cellClass(r: PipeRow, c: number, st: string, on: boolean): string {
  const cls = ["w-dp-cell"];
  if (on) cls.push("w-dp-col-on");
  if (r.flushed) cls.push("w-dp-flush");
  else if ((st === "ID" && c > (r.idFirst as number)) || (st === "IF" && c > r.ifFirst)) cls.push("w-dp-stall");
  return cls.join(" ");
}

export default function PipelineDiagram({ preset, seq, domId }: WidgetProps) {
  // restored from the last visit, saved while it differs from the example (UX round 3)
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  usePresetSeq(seq, preset, useCallback((p: WidgetPreset) => setS(fromPreset(p)), []));
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));
  const areaId = useId();

  const parsed = parseListing(s.listing);
  const opts: PipeOpts = { forward: s.forward === "1", branch: s.branch, taken: s.taken === "1" };
  const res = "instrs" in parsed ? pipelineSchedule(parsed.instrs, opts) : null;
  const errText =
    "error" in parsed
      ? parsed.error === "empty" || parsed.error === "long"
        ? fill(P.errors[parsed.error], { max: PIPE_MAX })
        : fill(P.errLine, { line: parsed.line, msg: P.errors[parsed.error] })
      : null;
  const cycles = res ? Array.from({ length: res.totalCycles }, (_, i) => i + 1) : [];
  const ccOk = res && s.cc !== null && s.cc >= 1 && s.cc <= res.totalCycles;
  const ccStages = res && ccOk ? stageAt(res.rows, s.cc as number) : null;

  return (
    <div className="w-root w-dp">
      <div className="w-controls">
        <div className="w-field w-field-wide">
          <label className="w-label" htmlFor={areaId}>
            {P.listingLabel}
          </label>
          <textarea
            id={areaId}
            className="w-input w-mono w-dp-area"
            rows={Math.min(PIPE_MAX, Math.max(3, s.listing.split("\n").length))}
            spellCheck={false}
            autoComplete="off"
            value={s.listing}
            onChange={(e) => set({ listing: e.target.value })}
            aria-invalid={errText ? true : undefined}
            aria-describedby={`${areaId}-hint${errText ? ` ${areaId}-err` : ""}`}
          />
          <div className="w-field-foot">
            {errText ? (
              <p className="w-hint w-hint-warn" id={`${areaId}-err`} role="status">
                {errText}
              </p>
            ) : null}
            <p className="w-hint" id={`${areaId}-hint`}>
              {P.listingHint}
            </p>
            {s.listing !== PIPE_PRESETS[s.base].listing ? (
              <button type="button" className="w-btn w-btn-small" onClick={() => set({ listing: PIPE_PRESETS[s.base].listing })}>
                {P.resetListing}
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <div className="w-controls">
        <Seg label={P.forward} value={s.forward} onChange={(forward) => set({ forward })} options={[{ value: "1", label: P.forwardOn }, { value: "0", label: P.forwardOff }]} />
        <Seg label={P.branch} value={s.branch} onChange={(branch) => set({ branch })} options={[{ value: "id", label: P.branchId }, { value: "mem", label: P.branchMem }]} />
        <Seg label={P.taken} value={s.taken} onChange={(taken) => set({ taken })} options={[{ value: "0", label: P.takenNo }, { value: "1", label: P.takenYes }]} />
      </div>

      {res ? (
        <>
          <div className="w-scroll">
            <table className="w-grid w-dp-pipe">
              <caption className="w-sr">{P.diagramCaption}</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-grid-head">
                    {P.colInstr}
                  </th>
                  {cycles.map((c) => (
                    <th key={c} scope="col" className={s.cc === c ? "w-dp-col-on" : undefined}>
                      <button
                        type="button"
                        className="w-link-btn w-mono"
                        aria-pressed={s.cc === c}
                        aria-label={fill(P.cycleButton, { c })}
                        onClick={() => set({ cc: s.cc === c ? null : c })}
                      >
                        {c}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {res.rows.map((r, ri) => (
                  <tr key={ri}>
                    <th scope="row" className="w-grid-head w-mono">
                      {r.text}
                      {r.flushed ? <span className="w-dp-tag">{P.flushedTag}</span> : null}
                    </th>
                    {cycles.map((c) => {
                      const st = stageOf(r, c);
                      if (!st) return <td key={c} className={s.cc === c ? "w-dp-cell w-dp-col-on" : "w-dp-cell"} />;
                      const cls = cellClass(r, c, st, s.cc === c);
                      const label = r.flushed ? P.flushCell : cls.includes("w-dp-stall") ? fill(P.stallCell, { stage: st }) : undefined;
                      return (
                        <td key={c} className={cls}>
                          <span aria-hidden={label ? true : undefined}>{st}</span>
                          {label ? <span className="w-sr">{label}</span> : null}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="w-legend">{P.legend}</p>
          {res.targetOutside ? <p className="w-note">{P.targetOutside}</p> : null}

          {ccStages ? (
            <div className="w-work w-dp-lines" aria-live="polite">
              <p>
                <strong>{fill(P.ccTitle, { c: s.cc as number })}</strong>
                <button type="button" className="w-btn w-btn-small w-dp-inline-btn" onClick={() => set({ cc: null })}>
                  {P.clearCc}
                </button>
              </p>
              <ul className="w-dp-cc">
                {STAGES.map((st) => {
                  const v = ccStages[st];
                  return (
                    <li key={st}>
                      <span className="w-dp-cc-stage">{st}</span>{" "}
                      <span className="w-mono">{v === null ? P.empty : v === "bubble" ? P.bubble : res.rows[v].text}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : s.cc !== null ? (
            <p className="w-note">{fill(P.ccOut, { total: res.totalCycles })}</p>
          ) : null}

          <dl className="w-stats">
            <Stat label={P.statTotal} value={res.totalCycles} />
            <Stat label={P.statStalls} value={res.stallCycles} />
            <Stat label={P.statFlushed} value={res.flushedCount} />
          </dl>

          <div className="w-sub">
            <h4 className="w-sub-title">{P.depsTitle}</h4>
            <div className="w-scroll">
              <table className="w-table w-dp-table">
                <thead>
                  <tr>
                    <th scope="col">{P.colInstr}</th>
                    <th scope="col">{P.colReads}</th>
                    <th scope="col">{P.colFrom}</th>
                    <th scope="col">{P.colHazard}</th>
                    <th scope="col">{P.colFwdA}</th>
                    <th scope="col">{P.colFwdB}</th>
                    <th scope="col" className="w-dp-num">{P.colStalls}</th>
                  </tr>
                </thead>
                <tbody>
                  {res.rows.map((r, ri) => {
                    if (r.flushed) return null;
                    const ds = res.deps.filter((d) => d.row === ri);
                    const from = [...new Set(ds.map((d) => res.rows[d.from].text))];
                    return (
                      <tr key={ri}>
                        <th scope="row" className="w-mono">{r.text}</th>
                        <td className="w-mono">{ds.length ? [...new Set(ds.map((d) => d.name))].join(", ") : P.fwdNone}</td>
                        <td className="w-mono">{from.join("; ")}</td>
                        <td className="w-mono">{r.hazards.join(", ")}</td>
                        <td className="w-mono">{r.forwardA ?? P.fwdNone}</td>
                        <td className="w-mono">{r.forwardB ?? P.fwdNone}</td>
                        <td className="w-mono w-dp-num">{r.stalls}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {res.deps.length === 0 ? <p className="w-hint">{P.depsNone}</p> : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
