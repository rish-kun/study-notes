// loop-stalls (proposal 3.5): the clock cycle in which each instruction of a
// short FP loop starts under the latency table of L37-16 and L37-18, with the
// stall cycles numbered as on L37-18 to L37-22, the producer each stalled
// instruction waits for, the total and the cycles per original iteration.
// Keys choose the preset, the latencies and the iteration count; the listing
// is edited here.
import { useCallback } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { NumField, Stat } from "@notes/widgets/ui";
import { LOOP_DEFAULT_PRESET, LOOP_DEFAULT_TABLE, LOOP_MAX, LOOP_PRESETS, fill, fmt, parseIntIn, parseLoop, scheduleLoop } from "./logic";
import type { LoopTable } from "./logic";
import { ListingArea, usePresetSeq } from "./parts";
import { S } from "./strings";
import "./ilp.css";

const L = S.loop;
const ROWS: (keyof LoopTable)[] = ["fpfp", "fpstore", "loadfp", "loadstore", "intbr"];

interface State {
  base: string;
  listing: string;
  table: LoopTable;
  copies: number;
}

function fromPreset(p: WidgetPreset): State {
  const base = p.preset && LOOP_PRESETS[p.preset] ? p.preset : LOOP_DEFAULT_PRESET;
  const pre = LOOP_PRESETS[base];
  const table = { ...LOOP_DEFAULT_TABLE };
  for (const k of ROWS) {
    const v = parseIntIn(p[k], 0, 9);
    if (v !== null) table[k] = v;
  }
  return { base, listing: pre.listing, table, copies: parseIntIn(p.copies, 1, 16) ?? pre.copies };
}

export default function LoopStalls({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  usePresetSeq(seq, preset, useCallback((p: WidgetPreset) => setS(fromPreset(p)), []));
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));

  const parsed = parseLoop(s.listing);
  const res = "instrs" in parsed ? scheduleLoop(parsed.instrs, s.table) : null;
  const errText =
    "error" in parsed
      ? parsed.error === "empty" || parsed.error === "long"
        ? fill(L.errors[parsed.error], { max: LOOP_MAX })
        : fill(S.common.errLine, { line: parsed.line, msg: L.errors[parsed.error] })
      : null;

  // One row per clock cycle: the instruction that starts there, or a stall.
  const rows: { cycle: number; instr: number | null }[] = [];
  if (res) {
    let c = 1;
    res.cycles.forEach((cy, i) => {
      for (; c < cy; c++) rows.push({ cycle: c, instr: null });
      rows.push({ cycle: cy, instr: i });
      c = cy + 1;
    });
  }

  return (
    <div className="w-root w-ilp">
      <div className="w-controls">
        <ListingArea
          value={s.listing}
          onChange={(listing) => set({ listing })}
          hint={L.listingHint}
          error={errText}
          original={LOOP_PRESETS[s.base].listing}
          maxRows={16}
        />
      </div>
      <div className="w-sub w-sub-first">
        <h4 className="w-sub-title">{L.tableTitle}</h4>
        <div className="w-controls w-ilp-nums">
          {ROWS.map((k) => (
            <NumField key={k} label={L.rows[k]} value={s.table[k]} min={0} max={9} onChange={(v) => set({ table: { ...s.table, [k]: v } })} />
          ))}
          <NumField label={L.copies} value={s.copies} min={1} max={16} onChange={(copies) => set({ copies })} />
        </div>
        <p className="w-hint">{L.otherPairs}</p>
      </div>

      {res && "instrs" in parsed ? (
        <>
          <div className="w-scroll">
            <table className="w-table w-ilp-table">
              <caption className="w-sr">{L.scheduleCaption}</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-ilp-num">{L.colCycle}</th>
                  <th scope="col">{L.colInstr}</th>
                  <th scope="col">{L.colWhy}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  if (r.instr === null) {
                    return (
                      <tr key={r.cycle} className="w-ilp-stall">
                        <th scope="row" className="w-ilp-num">{r.cycle}</th>
                        <td className="w-mono">{L.stall}</td>
                        <td />
                      </tr>
                    );
                  }
                  const ins = parsed.instrs[r.instr];
                  const w = res.waits.find((x) => x.index === r.instr);
                  const why = w
                    ? fill(w.row ? L.waitText : L.waitTextZero, {
                        producer: parsed.instrs[w.on].text,
                        reg: w.reg,
                        row: w.row ? L.rows[w.row] : "",
                        lat: w.latency,
                      })
                    : "";
                  return (
                    <tr key={r.cycle}>
                      <th scope="row" className="w-ilp-num">{r.cycle}</th>
                      <td className="w-mono">{ins.text}</td>
                      <td>{why}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <dl className="w-stats">
            <Stat label={L.statTotal} value={res.total} />
            <Stat label={L.statStalls} value={res.stalls} />
            <Stat label={L.statPerIter} value={fmt(res.total / s.copies)} sub={s.copies > 1 ? `${res.total} / ${s.copies}` : undefined} />
          </dl>
          <p className="w-legend">{L.legend}</p>
        </>
      ) : null}
    </div>
  );
}
