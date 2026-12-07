// tomasulo (proposal 3.6): steps Tomasulo's algorithm one clock cycle at a
// time on a short FP listing and shows the four tables of L37-37 after each
// cycle (instruction status, load buffers, reservation stations, register
// result status), store buffers when the listing has a store, and with the
// reorder buffer on (L42-7, L42-9) a Commit column and the reorder buffer.
// It starts at cycle 0, so a placed widget never gives the answers away.
import { useCallback } from "react";
import type { ReactNode } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { NumField, Seg, Stat } from "@notes/widgets/ui";
import { T_DEFAULTS, T_DEFAULT_PRESET, T_MAX, T_PRESETS, fill, needsRob, parseIntIn, parseProgram, parseStep, registersOf, run } from "./logic";
import type { TInstr, TOpts, TResult, TSnapshot, TStationRow } from "./logic";
import { ListingArea, Player, usePresetSeq } from "./parts";
import { S } from "./strings";
import "./ilp.css";

const T = S.tomasulo;
const C = S.common;
type NumKey = "load" | "add" | "mul" | "div" | "addrs" | "mulrs";

interface State {
  base: string;
  listing: string;
  opts: TOpts;
  step: number; // Infinity means the last cycle
}

function fromPreset(p: WidgetPreset): State {
  const base = p.preset && T_PRESETS[p.preset] ? p.preset : T_DEFAULT_PRESET;
  const pre = T_PRESETS[base];
  const opts: TOpts = { ...T_DEFAULTS, rob: pre.rob };
  for (const k of ["load", "add", "mul", "div"] as NumKey[]) {
    const v = parseIntIn(p[k], 1, 99);
    if (v !== null) opts[k] = v;
  }
  for (const k of ["addrs", "mulrs"] as NumKey[]) {
    const v = parseIntIn(p[k], 1, 6);
    if (v !== null) opts[k] = v;
  }
  if (p.rob === "0" || p.rob === "1") opts.rob = p.rob === "1";
  return { base, listing: pre.listing, opts, step: parseStep(p.step) };
}

const dash = (v: string | number | null | undefined): ReactNode => (v === null || v === undefined || v === "" ? "" : v);

function events(snap: TSnapshot, instrs: TInstr[], res: TResult, rob: boolean, nextWaiting: number | null): string[] {
  const out: string[] = [];
  const e = snap.events;
  const name = (i: number) => instrs[i].text;
  for (const i of e.written) {
    const k = instrs[i].kind;
    out.push(fill(k === "store" || k === "branch" ? T.evWriteNoBus : T.evWrite, { instr: name(i) }));
  }
  if (e.committed !== null) out.push(fill(T.evCommit, { instr: name(e.committed) }));
  if (e.issued !== null) {
    const t = res.timing[e.issued];
    const tpl = rob ? (t.station ? T.evIssuedRob : T.evIssuedRobOnly) : T.evIssued;
    out.push(fill(tpl, { instr: name(e.issued), station: t.station ?? "", rob: `ROB${t.rob ?? ""}` }));
  } else if (nextWaiting !== null) {
    out.push(fill(T.evWait, { instr: name(nextWaiting), kind: T.kinds[instrs[nextWaiting].kind] }));
  }
  for (const i of e.completed) out.push(fill(T.evComp, { instr: name(i) }));
  if (out.length === 0) out.push(T.evNone);
  return out;
}

function StationTable(props: { caption: string; rows: TStationRow[]; cols: ("time" | "op" | "vj" | "vk" | "qj" | "qk" | "addr" | "dest")[]; on: Set<number> }) {
  const head: Record<string, string> = {
    time: T.colTime,
    op: T.colOp,
    vj: T.colVj,
    vk: T.colVk,
    qj: T.colQj,
    qk: T.colQk,
    addr: T.colAddr,
    dest: T.colDest,
  };
  return (
    <div className="w-scroll">
      <table className="w-table w-ilp-table">
        <caption className="w-ilp-caption">{props.caption}</caption>
        <thead>
          <tr>
            {props.cols.includes("time") ? <th scope="col" className="w-ilp-num">{head.time}</th> : null}
            <th scope="col">{T.colName}</th>
            <th scope="col">{T.colBusy}</th>
            {props.cols
              .filter((c) => c !== "time")
              .map((c) => (
                <th key={c} scope="col">
                  {head[c]}
                </th>
              ))}
          </tr>
        </thead>
        <tbody>
          {props.rows.map((r) => (
            <tr key={r.name} className={r.instr !== null && props.on.has(r.instr) ? "w-ilp-row-on" : r.busy ? undefined : "w-ilp-idle"}>
              {props.cols.includes("time") ? <td className="w-mono w-ilp-num">{dash(r.time)}</td> : null}
              <th scope="row" className="w-mono">{r.name}</th>
              <td>{r.busy ? C.yes : C.no}</td>
              {props.cols
                .filter((c) => c !== "time")
                .map((c) => (
                  <td key={c} className="w-mono">
                    {dash(r[c])}
                  </td>
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Tomasulo({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  usePresetSeq(seq, preset, useCallback((p: WidgetPreset) => setS(fromPreset(p)), []));
  const setOpt = (k: keyof TOpts, v: number | boolean) => setS((prev) => ({ ...prev, opts: { ...prev.opts, [k]: v } }));

  const parsed = parseProgram(s.listing);
  const instrs = "instrs" in parsed ? parsed.instrs : null;
  const robBlocked = instrs !== null && !s.opts.rob && needsRob(instrs);
  const res = instrs && !robBlocked ? run(instrs, s.opts) : null;
  const errText =
    "error" in parsed
      ? parsed.error === "empty" || parsed.error === "long"
        ? fill(T.errors[parsed.error], { max: T_MAX })
        : fill(C.errLine, { line: parsed.line, msg: T.errors[parsed.error] })
      : robBlocked
        ? T.branchNeedsRob
        : null;

  const last = res ? res.last : 0;
  const step = Math.min(s.step, last);
  const snap = res ? res.cycles[step] : null;
  const rob = s.opts.rob;
  const status = step === 0 ? T.atStart : step === last ? fill(T.atEnd, { c: step }) : fill(T.atCycle, { c: step });

  const numField = (k: NumKey, label: string, max: number, min = 1) => (
    <NumField key={k} label={label} value={s.opts[k]} min={min} max={max} onChange={(v) => setOpt(k, v)} />
  );

  let body: ReactNode = null;
  if (res && snap && instrs) {
    const on = new Set<number>([...(snap.events.issued !== null ? [snap.events.issued] : []), ...snap.events.written, ...(snap.events.committed !== null ? [snap.events.committed] : [])]);
    const issuedCount = res.timing.filter((t) => t.issue <= step).length;
    const nextWaiting = step > 0 && issuedCount < instrs.length && snap.events.issued === null ? issuedCount : null;
    const shown = (v: number | null) => (v !== null && v <= step ? v : "");
    const regs = registersOf(instrs);
    const hasStore = instrs.some((i) => i.kind === "store");
    body = (
      <>
        <Player step={step} max={last} onStep={(n) => setS((prev) => ({ ...prev, step: n }))} status={status} />
        {step > 0 ? (
          <div className="w-work w-ilp-lines" aria-live="polite">
            <p>
              <strong>{fill(T.eventsTitle, { c: step })}</strong>
            </p>
            <ul className="w-ilp-events">
              {events(snap, instrs, res, rob, nextWaiting).map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="w-scroll">
          <table className="w-table w-ilp-table">
            <caption className="w-ilp-caption">{T.statusCaption}</caption>
            <thead>
              <tr>
                <th scope="col">{T.colInstr}</th>
                <th scope="col">{T.colStation}</th>
                {rob ? <th scope="col">{T.colRob}</th> : null}
                <th scope="col" className="w-ilp-num">{T.colIssue}</th>
                {/* the slide's own abbreviations stay in the tooltip (finesse 4.5) */}
                <th scope="col" className="w-ilp-num" title="Exec Comp">{T.colComp}</th>
                <th scope="col" className="w-ilp-num" title="Write Result">{T.colWrite}</th>
                {rob ? <th scope="col" className="w-ilp-num">{T.colCommit}</th> : null}
              </tr>
            </thead>
            <tbody>
              {instrs.map((ins, i) => {
                const t = res.timing[i];
                const issued = t.issue <= step;
                return (
                  <tr key={i} className={on.has(i) ? "w-ilp-row-on" : undefined}>
                    <th scope="row" className="w-mono">{ins.text}</th>
                    <td className="w-mono">{issued ? dash(t.station) : ""}</td>
                    {rob ? <td className="w-mono">{issued ? `ROB${t.rob}` : ""}</td> : null}
                    <td className="w-mono w-ilp-num">{shown(t.issue)}</td>
                    <td className="w-mono w-ilp-num">{shown(t.comp)}</td>
                    <td className="w-mono w-ilp-num">{shown(t.write)}</td>
                    {rob ? <td className="w-mono w-ilp-num">{shown(t.commit)}</td> : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="w-ilp-pair">
          <StationTable caption={T.loadsCaption} rows={snap.loads} cols={rob ? ["addr", "dest"] : ["addr"]} on={on} />
          {hasStore ? <StationTable caption={T.storesCaption} rows={snap.stores} cols={rob ? ["addr", "vk", "qk", "dest"] : ["addr", "vk", "qk"]} on={on} /> : null}
        </div>
        <StationTable caption={T.rsCaption} rows={snap.stations} cols={rob ? ["time", "op", "vj", "vk", "qj", "qk", "dest"] : ["time", "op", "vj", "vk", "qj", "qk"]} on={on} />

        <div className="w-scroll">
          <table className="w-table w-ilp-table w-ilp-regs">
            <caption className="w-ilp-caption">{T.regCaption}</caption>
            <thead>
              <tr>
                <td />
                {regs.map((r) => (
                  <th key={r} scope="col" className="w-mono">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{T.regTag}</th>
                {regs.map((r) => (
                  <td key={r} className="w-mono w-ilp-tag">
                    {dash(snap.status[r])}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">{T.regValue}</th>
                {regs.map((r) => (
                  <td key={r} className="w-mono">
                    {dash(snap.values[r])}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {rob && snap.rob ? (
          snap.rob.length ? (
            <div className="w-scroll">
              <table className="w-table w-ilp-table">
                <caption className="w-ilp-caption">{T.robCaption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{T.colEntry}</th>
                    <th scope="col">{T.colInstr}</th>
                    <th scope="col">{T.colDest}</th>
                    <th scope="col">{T.colValue}</th>
                    <th scope="col">{T.colReady}</th>
                    <th scope="col">{T.colState}</th>
                  </tr>
                </thead>
                <tbody>
                  {snap.rob.map((e) => (
                    <tr key={e.entry} className={on.has(e.instr) ? "w-ilp-row-on" : e.committed ? "w-ilp-done" : undefined}>
                      <th scope="row" className="w-mono">{`ROB${e.entry}`}</th>
                      <td className="w-mono">{e.text}</td>
                      <td className="w-mono">{e.dest ?? C.none}</td>
                      <td className="w-mono">{dash(e.value)}</td>
                      <td>{e.ready ? C.yes : C.no}</td>
                      <td>{e.committed ? T.stateCommitted : e.ready ? T.stateReady : T.stateWaiting}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="w-hint">{T.robEmpty}</p>
          )
        ) : null}

        {step === last && step > 0 ? (
          <>
            <dl className="w-stats">
              <Stat label={T.statTotal} value={last} />
              <Stat label={T.statLastWrite} value={Math.max(...res.timing.map((t) => t.write))} />
            </dl>
            {res.busWaits.length ? <p className="w-note">{fill(T.busWait, { list: res.busWaits.map((i) => instrs[i].text).join(", ") })}</p> : null}
          </>
        ) : null}
        <p className="w-legend">{T.legend}</p>
      </>
    );
  }

  return (
    <div className="w-root w-ilp">
      <div className="w-controls">
        <ListingArea
          value={s.listing}
          onChange={(listing) => setS((prev) => ({ ...prev, listing, step: 0 }))}
          hint={T.listingHint}
          error={errText}
          original={T_PRESETS[s.base].listing}
          maxRows={T_MAX + 2}
        />
      </div>
      <div className="w-sub w-sub-first">
        <h4 className="w-sub-title">{T.latTitle}</h4>
        <div className="w-controls w-ilp-nums">
          {numField("load", T.load, 99)}
          {numField("add", T.add, 99)}
          {numField("mul", T.mul, 99)}
          {numField("div", T.div, 99)}
          {numField("addrs", T.addrs, 6)}
          {numField("mulrs", T.mulrs, 6)}
          <Seg label={T.rob} value={rob ? "1" : "0"} onChange={(v) => setOpt("rob", v === "1")} options={[{ value: "0", label: T.robOff }, { value: "1", label: T.robOn }]} />
        </div>
        <p className="w-hint">{T.fixedNote}</p>
      </div>
      {body}
    </div>
  );
}
