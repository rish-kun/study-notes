// cache-trace (proposal 3.3): a list of word addresses through a cache of
// `blocks` blocks with `ways` blocks per set (direct mapped, set associative
// and fully associative are one model), LRU (L30-45) or FIFO inside a set.
// Steps one reference at a time from the empty cache (L30-12): the reference
// table of L30-13 and L30-46 to L30-48, and the cache contents after the
// current reference. A way keeps its column until it is replaced (L30-47).
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { Seg, Stat, TextField } from "@notes/widgets/ui";
import { CACHE_MAX_BLOCKS, CT_DEFAULT, CT_PRESETS, REFS_MAX, addrWidth, fill, isPow2, parseInt10, parseRefs, parseStep, resolvePreset, simulateCache } from "./logic";
import type { Policy } from "./logic";
import { Player, SlideExamples, activePreset, usePresetState } from "./parts";
import { S } from "./strings";
import "./memory-branch.css";

const T = S.trace;

interface St {
  blocks: string;
  ways: string;
  bsize: string;
  refs: string;
  policy: Policy;
  step: number;
}

function fromPreset(p: WidgetPreset): St {
  const r = resolvePreset(p, CT_PRESETS, CT_DEFAULT);
  return {
    blocks: r.blocks ?? CT_PRESETS[CT_DEFAULT].blocks,
    ways: r.ways ?? "1",
    bsize: r.bsize ?? "1",
    refs: r.refs ?? CT_PRESETS[CT_DEFAULT].refs,
    policy: r.policy === "fifo" ? "fifo" : "lru",
    step: parseStep(p ? p.step : undefined),
  };
}

function sig(s: St): string {
  return JSON.stringify([s.blocks.trim(), s.ways.trim(), s.bsize.trim(), s.refs.replace(/\s+/g, ""), s.policy]);
}

export default function CacheTrace({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = usePresetState(preset, seq, fromPreset, domId);
  const set = (patch: Partial<St>) => setS((prev) => ({ ...prev, ...patch }));
  const names = Object.keys(CT_PRESETS);
  const active = activePreset(names, s, fromPreset, sig);

  const blocks = parseInt10(s.blocks);
  const ways = parseInt10(s.ways);
  const bsize = parseInt10(s.bsize);
  const refs = parseRefs(s.refs);
  const errs = {
    blocks: blocks === null || !isPow2(blocks) || blocks > CACHE_MAX_BLOCKS ? fill(T.errors.blocks, { max: CACHE_MAX_BLOCKS }) : undefined,
    ways: ways === null || !isPow2(ways) ? T.pow2Error : ways > (blocks ?? Infinity) ? T.errors.waysOver : undefined,
    bsize: bsize === null || !isPow2(bsize) ? T.pow2Error : undefined,
    refs: refs === null ? T.errors.refs : refs.length > REFS_MAX ? fill(T.errors.refsLong, { max: REFS_MAX }) : undefined,
  };
  const ok = !Object.values(errs).some(Boolean);
  const sim = ok ? simulateCache({ blocks: blocks as number, ways: ways as number, bsize: bsize as number, refs: refs as number[], policy: s.policy }) : null;
  const res = sim && !("error" in sim) ? sim : null;

  return (
    <div className="w-root w-mb">
      <SlideExamples names={names} active={active} onPick={(name) => setS(fromPreset({ preset: name }))} />
      <div className="w-controls">
        <TextField label={T.blocks} value={s.blocks} onChange={(v) => set({ blocks: v })} error={errs.blocks} />
        <TextField label={T.ways} hint={T.waysHint} value={s.ways} onChange={(v) => set({ ways: v })} error={errs.ways} />
        <TextField label={T.bsize} value={s.bsize} onChange={(v) => set({ bsize: v })} error={errs.bsize} />
        <Seg label={T.policy} value={s.policy} onChange={(policy) => set({ policy })} options={[{ value: "lru", label: T.lru }, { value: "fifo", label: T.fifo }]} />
      </div>
      <div className="w-controls">
        <TextField
          label={T.refs}
          hint={T.refsHint}
          wide
          inputMode="text"
          value={s.refs}
          onChange={(v) => set({ refs: v })}
          error={errs.refs}
          onReset={() => set({ refs: CT_PRESETS[CT_DEFAULT].refs })}
          resetLabel={S.common.reset}
        />
      </div>
      {res ? <Trace s={s} res={res} bsize={bsize as number} ways={ways as number} refs={refs as number[]} onStep={(step) => set({ step })} /> : <p className="w-note w-note-warn">{S.common.inputError}</p>}
    </div>
  );
}

function Trace(props: { s: St; res: Exclude<ReturnType<typeof simulateCache>, { error: unknown }>; bsize: number; ways: number; refs: number[]; onStep: (n: number) => void }) {
  const { res, bsize, ways, refs } = props;
  const total = res.rows.length;
  const step = Math.min(props.s.step, total);
  const width = addrWidth(refs, res.indexBits, res.offsetBits);
  const tagBits = width - res.indexBits - res.offsetBits;
  const direct = ways === 1;
  const full = res.sets === 1;
  const bin = (v: number, w: number) => (w > 0 ? v.toString(2).padStart(w, "0") : "");
  const data = (block: number) =>
    bsize === 1 ? fill(T.dataOne, { bin: bin(block, width), dec: block }) : fill(T.dataMany, { lo: block * bsize, hi: block * bsize + bsize - 1 });
  const split = (addr: number) => {
    const b = bin(addr, width);
    return [b.slice(0, tagBits), b.slice(tagBits, tagBits + res.indexBits), b.slice(tagBits + res.indexBits)].filter(Boolean).join(" ");
  };
  const setText = (v: number) => (res.indexBits > 1 ? fill(T.setValue, { dec: v, bin: bin(v, res.indexBits) }) : String(v));
  const kind = direct ? fill(T.kindDirect, { sets: res.sets }) : full ? fill(T.kindFull, { ways }) : fill(T.kindSet, { ways, sets: res.sets });
  const rule = full ? T.mapRuleFull : bsize > 1 ? fill(T.mapRuleBlock, { bsize, sets: res.sets }) : fill(T.mapRule, { sets: res.sets });
  const cur = step > 0 ? res.rows[step - 1] : null;
  const contents = cur ? cur.sets : Array.from({ length: res.sets }, () => Array.from({ length: ways }, () => null as number | null));
  const done = res.rows.slice(0, step);
  const misses = done.filter((r) => !r.hit).length;
  const status = step === 0 ? T.atStart : fill(T.atRef, { n: step, total });

  return (
    <>
      <p className="w-hint">{fill(T.kindLine, { kind, rule })}</p>
      <Player step={step} max={total} onStep={props.onStep} status={status} />
      <div className="w-scroll">
        <table className="w-table w-mb-table">
          <caption className="w-sr">{T.refsCaption}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-mb-num">{T.colNo}</th>
              <th scope="col" className="w-mb-num">{T.colAddr}</th>
              {bsize > 1 ? <th scope="col" className="w-mb-num">{T.colBlock}</th> : null}
              <th scope="col">{T.colBinary}</th>
              {!full ? <th scope="col">{direct ? T.colIndex : T.colSet}</th> : null}
              <th scope="col">{T.colResult}</th>
              <th scope="col">{T.colReplaced}</th>
            </tr>
          </thead>
          <tbody>
            {res.rows.map((r, i) => {
              const shown = i < step;
              const on = i === step - 1;
              return (
                <tr key={i} className={on ? "w-mb-row-on" : undefined} aria-current={on ? "step" : undefined}>
                  <th scope="row" className="w-mb-num">{i + 1}</th>
                  <td className="w-mono w-mb-num">{r.addr}</td>
                  {bsize > 1 ? <td className="w-mono w-mb-num">{shown ? r.blockAddress : ""}</td> : null}
                  <td className="w-mono">{shown ? split(r.addr) : ""}</td>
                  {!full ? <td className="w-mono">{shown ? setText(r.set) : ""}</td> : null}
                  <td className={shown ? (r.hit ? "w-mb-ok" : "w-mb-bad") : undefined}>{shown ? (r.hit ? T.hit : T.miss) : ""}</td>
                  <td className="w-mono">{shown && r.evicted !== null ? fill(T.replacedValue, { v: data(r.evicted) }) : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="w-sub">
        <h4 className="w-sub-title">{cur ? fill(T.stateTitle, { n: step }) : T.stateTitleStart}</h4>
        <div className="w-scroll w-mb-tall">
          <table className="w-table w-mb-table">
            <caption className="w-sr">{T.stateCaption}</caption>
            <thead>
              <tr>
                {!full ? <th scope="col">{direct ? T.colIndex : T.colSet}</th> : null}
                {!direct ? <th scope="col">{T.colWay}</th> : null}
                <th scope="col">{T.colValid}</th>
                <th scope="col">{T.colTag}</th>
                <th scope="col">{T.colData}</th>
              </tr>
            </thead>
            <tbody>
              {contents.flatMap((wayList, si) =>
                wayList.map((block, wi) => {
                  const isNew = !!cur && !cur.hit && cur.set === si && cur.way === wi;
                  const used = !!cur && cur.hit && cur.set === si && cur.way === wi;
                  return (
                    <tr key={`${si}-${wi}`} className={isNew ? "w-mb-row-new" : used ? "w-mb-row-on" : undefined}>
                      {!full ? <th scope="row" className="w-mono">{wi === 0 ? (direct ? bin(si, res.indexBits) : setText(si)) : ""}</th> : null}
                      {!direct ? <td className="w-mono">{wi}</td> : null}
                      <td className="w-mono">{block === null ? T.validNo : T.validYes}</td>
                      <td className="w-mono">{block === null ? "" : bin(Math.floor(block / res.sets), tagBits)}</td>
                      <td className="w-mono">
                        {block === null ? "" : data(block)}
                        {isNew ? <span className="w-mb-tag">{T.newMark}</span> : null}
                      </td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
        {!direct ? <p className="w-hint">{props.s.policy === "fifo" ? T.fifoNote : T.lruNote}</p> : null}
      </div>

      <dl className="w-stats">
        <Stat label={T.statMisses} value={fill(S.common.ofTotal, { n: misses, total: step })} />
        <Stat label={T.statHits} value={fill(S.common.ofTotal, { n: step - misses, total: step })} />
      </dl>
    </>
  );
}
