// branch-predictor (proposal 3.1): an (m,n) predictor over a trace of branch
// outcomes (m = 0 is the plain n-bit predictor of L25-6 and L25-7), one row
// per branch execution, and a size panel for L25-21. The 2-bit machine is the
// figure of L25-7 or a saturating counter (L25-10). No tournament predictor:
// the slide example on L25-26 to L25-36 follows no update rule (proposal 3.1).
import { Fragment } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { Seg, Stat, TextField } from "@notes/widgets/ui";
import { BP_DEFAULT, BP_PRESETS, TRACE_MAX, entriesFor, expandTrace, fill, fmt, initOk, isPow2, log2i, parseInt10, resolvePreset, simulatePredictor, tableBits } from "./logic";
import type { Fsm } from "./logic";
import { SlideExamples, activePreset, usePresetState } from "./parts";
import { S } from "./strings";
import "./memory-branch.css";

const B = S.bp;

interface St {
  view: "trace" | "size";
  m: number;
  n: number;
  fsm: Fsm;
  init: string;
  initFixed: boolean;
  trace: string;
  given: "entries" | "budget";
  entries: string;
  budget: string;
}

function fromPreset(p: WidgetPreset): St {
  const r = resolvePreset(p, BP_PRESETS, BP_DEFAULT);
  const m = Math.min(3, parseInt10(r.m) ?? 0);
  const n = r.n === "2" ? 2 : 1;
  const initGiven = r.init !== undefined;
  const init = initGiven && initOk(r.init, n) ? r.init : "0".repeat(n);
  const sizeKeys = r.entries !== undefined || r.budget !== undefined;
  return {
    view: sizeKeys && r.trace === undefined ? "size" : "trace",
    m,
    n,
    fsm: r.fsm === "counter" ? "counter" : "slide",
    init,
    initFixed: initGiven && init !== r.init,
    trace: r.trace ?? BP_PRESETS[BP_DEFAULT].trace,
    given: r.budget !== undefined ? "budget" : "entries",
    entries: r.entries ?? "4096",
    budget: r.budget ?? "8192",
  };
}

/** What a slide example fixes, so the pressed button follows the state. */
function sig(s: St): string {
  if (s.view === "size") return JSON.stringify(["size", s.m, s.n, s.given, s.given === "entries" ? s.entries.trim() : s.budget.trim()]);
  return JSON.stringify(["trace", s.m, s.n, s.n === 2 ? s.fsm : "", s.init, s.trace.replace(/\s+/g, "")]);
}

export function slotTitle(p: Record<string, string>): string | undefined {
  return fromPreset(p).view === "size" ? B.slotSize : undefined;
}

/** A state as the slides write it: T or NT for a 1-bit entry, the bits for a 2-bit one. */
const stateText = (state: string, n: number) => (n === 1 ? (state === "1" ? B.taken : B.notTaken) : state);

export default function BranchPredictor({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = usePresetState(preset, seq, fromPreset, domId);
  const set = (patch: Partial<St>) => setS((prev) => ({ ...prev, ...patch }));
  const setN = (n: number) =>
    setS((prev) => {
      if (n === prev.n) return prev;
      const init = n === 2 ? prev.init + prev.init : prev.init.slice(0, 1);
      return { ...prev, n, init, initFixed: false };
    });
  const names = Object.keys(BP_PRESETS);
  const active = activePreset(names, s, fromPreset, sig);

  const mOpts = [0, 1, 2, 3].map((v) => ({ value: v, label: String(v) }));
  const nOpts = [1, 2].map((v) => ({ value: v, label: String(v) }));
  const initOpts = (s.n === 1 ? ["0", "1"] : ["00", "01", "10", "11"]).map((v) => ({ value: v, label: v }));

  return (
    <div className="w-root w-mb">
      <SlideExamples names={names} active={active} onPick={(name) => setS(fromPreset({ preset: name }))} />
      <div className="w-controls">
        <Seg label={B.view} value={s.view} onChange={(view) => set({ view })} options={[{ value: "trace", label: B.viewTrace }, { value: "size", label: B.viewSize }]} />
        <Seg label={B.m} value={s.m} onChange={(m) => set({ m })} options={mOpts} />
        <Seg label={B.n} value={s.n} onChange={setN} options={nOpts} />
      </div>
      {s.view === "trace" ? <TraceView s={s} set={set} initOpts={initOpts} /> : <SizeView s={s} set={set} />}
    </div>
  );
}

function TraceView(props: { s: St; set: (p: Partial<St>) => void; initOpts: { value: string; label: string }[] }) {
  const { s, set } = props;
  const outs = expandTrace(s.trace);
  const traceErr = outs === null ? B.traceError : outs.length > TRACE_MAX ? fill(B.traceLong, { max: TRACE_MAX }) : undefined;
  const res = outs && !traceErr ? simulatePredictor({ m: s.m, n: s.n, fsm: s.fsm, init: s.init, trace: outs }) : null;
  const many = res ? res.branches.length > 1 : false;
  const hist = s.m > 0;
  const missAt = res ? res.rows.flatMap((r, i) => (r.hit ? [] : [i + 1])) : [];
  const entryText = (e: number) => (s.m === 1 ? (e ? B.entryY : B.entryX) : String(e));
  const rowText = (row: string[], used: number) =>
    row.map((st, i) => (
      <Fragment key={i}>
        {i > 0 ? B.rowSep : ""}
        {i === used && row.length > 1 ? <strong className="w-mb-used">{stateText(st, s.n)}</strong> : stateText(st, s.n)}
      </Fragment>
    ));

  return (
    <>
      <div className="w-controls">
        {s.n === 2 ? (
          <Seg label={B.fsm} value={s.fsm} onChange={(fsm) => set({ fsm })} options={[{ value: "slide", label: B.fsmSlide }, { value: "counter", label: B.fsmCounter }]} />
        ) : null}
        <Seg label={B.init} value={s.init} onChange={(init) => set({ init, initFixed: false })} options={props.initOpts} />
        <TextField
          label={B.trace}
          hint={B.traceHint}
          inputMode="text"
          wide
          value={s.trace}
          onChange={(trace) => set({ trace })}
          error={traceErr}
          onReset={() => set({ trace: BP_PRESETS[BP_DEFAULT].trace })}
          resetLabel={S.common.reset}
        />
      </div>
      {s.initFixed ? <p className="w-note w-note-warn">{fill(B.initFixed, { n: s.n, init: s.init })}</p> : null}
      <div className="w-work w-mb-lines">
        <p>{s.n === 1 ? B.stateNote1 : B.stateNote2}</p>
        {s.n === 2 ? <p>{s.fsm === "slide" ? B.slideFsmNote : B.counterNote}</p> : null}
        {hist ? <p>{fill(B.historyNote, { m: s.m })}</p> : null}
        {s.m === 1 ? <p>{B.xyNote}</p> : hist ? <p>{B.rowsNote}</p> : null}
      </div>

      {res ? (
        <>
          <div className="w-scroll w-mb-tall">
            <table className="w-table w-mb-table">
              <caption className="w-sr">{B.tableCaption}</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-mb-num">{B.colNo}</th>
                  {many ? <th scope="col">{B.colBranch}</th> : null}
                  {hist ? <th scope="col">{B.colHistory}</th> : null}
                  {hist ? <th scope="col">{B.colEntry}</th> : null}
                  <th scope="col">{s.n === 1 ? B.colPredict : B.colBefore}</th>
                  {s.n === 2 ? <th scope="col">{B.colPredict}</th> : null}
                  <th scope="col">{B.colActual}</th>
                  <th scope="col">{B.colResult}</th>
                  <th scope="col">{s.n === 1 ? B.colNewPredict : B.colAfter}</th>
                  {hist ? <th scope="col">{B.colRow}</th> : null}
                </tr>
              </thead>
              <tbody>
                {res.rows.map((r, i) => (
                  <tr key={i} className={r.hit ? undefined : "w-mb-row-miss"}>
                    <th scope="row" className="w-mb-num">{i + 1}</th>
                    {many ? <td className="w-mono">{fill(B.branchName, { b: r.branch })}</td> : null}
                    {hist ? <td className="w-mono">{r.history}</td> : null}
                    {hist ? <td className="w-mono">{entryText(r.entry)}</td> : null}
                    <td className="w-mono">{stateText(r.before, s.n)}</td>
                    {s.n === 2 ? <td className="w-mono">{r.predicted ? B.taken : B.notTaken}</td> : null}
                    <td className="w-mono">{r.taken ? B.taken : B.notTaken}</td>
                    <td className={r.hit ? "w-mb-ok" : "w-mb-bad"}>{r.hit ? B.hit : B.miss}</td>
                    <td className="w-mono">{stateText(r.after, s.n)}</td>
                    {hist ? <td className="w-mono">{rowText(r.tableAfter, r.entry)}</td> : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="w-verdict">{missAt.length ? fill(B.missList, { list: missAt.join(S.common.listSep) }) : B.missNone}</p>
          {hist || many ? (
            <div className="w-sub">
              <h4 className="w-sub-title">{B.rowsTitle}</h4>
              <ul className="w-mb-plain">
                {res.branches.map((b) => (
                  <li key={b} className="w-mono">
                    {fill(B.rowLine, { b: fill(B.branchName, { b }), row: res.final[b].map((st) => stateText(st, s.n)).join(B.rowSep) })}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <dl className="w-stats">
            <Stat label={B.statMiss} value={fill(S.common.ofTotal, { n: res.misses, total: res.total })} />
            <Stat label={B.statAcc} value={fill(S.common.percent, { v: fmt(res.accuracy) })} />
          </dl>
        </>
      ) : (
        <p className="w-note w-note-warn">{S.common.inputError}</p>
      )}
    </>
  );
}

function SizeView(props: { s: St; set: (p: Partial<St>) => void }) {
  const { s, set } = props;
  const per = 2 ** s.m;
  const lines: string[] = [];
  let stats: { bits: number; entries: number; address: number } | null = null;
  let err: string | undefined;
  if (s.given === "entries") {
    const e = parseInt10(s.entries);
    if (e === null || !isPow2(e)) err = B.entriesError;
    else {
      const total = tableBits(s.m, s.n, e);
      lines.push(fill(B.workBits, { m: s.m, n: s.n, entries: e, total }));
      if (total % 1024 === 0) lines.push(fill(B.workK, { total, k: total / 1024 }));
      lines.push(fill(B.workAll, { all: per * e, n: s.n, m: s.m, per, entries: e }));
      lines.push(fill(B.workAddress, { entries: e, bits: log2i(e) }));
      stats = { bits: total, entries: e, address: log2i(e) };
    }
  } else {
    const b = parseInt10(s.budget);
    if (b === null || b <= 0) err = B.budgetError;
    else {
      const r = entriesFor(s.m, s.n, b);
      if (!r) lines.push(fill(B.budgetBad, { budget: b, m: s.m, n: s.n, q: fmt(b / (per * s.n)) }));
      else {
        lines.push(fill(B.workBudget, { budget: b, m: s.m, n: s.n, entries: r.entries }));
        lines.push(fill(B.workAddress, { entries: r.entries, bits: r.addressBits }));
        stats = { bits: b, entries: r.entries, address: r.addressBits };
      }
    }
  }
  return (
    <>
      <div className="w-controls">
        <Seg label={B.sizeGiven} value={s.given} onChange={(given) => set({ given })} options={[{ value: "entries", label: B.sizeGivenEntries }, { value: "budget", label: B.sizeGivenBudget }]} />
        {s.given === "entries" ? (
          <TextField label={B.entries} value={s.entries} onChange={(entries) => set({ entries })} error={err} />
        ) : (
          <TextField label={B.budget} value={s.budget} onChange={(budget) => set({ budget })} error={err} />
        )}
      </div>
      {err ? (
        <p className="w-note w-note-warn">{S.common.inputError}</p>
      ) : (
        <>
          <ol className="w-work w-mb-steps">
            {lines.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ol>
          {stats ? (
            <dl className="w-stats">
              <Stat label={B.statBits} value={stats.bits} />
              <Stat label={B.statEntries} value={stats.entries} />
              <Stat label={B.statAddress} value={stats.address} />
            </dl>
          ) : null}
        </>
      )}
    </>
  );
}
