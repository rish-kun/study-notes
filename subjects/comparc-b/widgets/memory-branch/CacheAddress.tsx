// cache-address (proposal 3.2): tag, index and offset widths from the address
// width, block size, number of blocks and associativity; the bits a cache
// stores (valid + tag + data per block, L30-28); and where one address lands
// (block address modulo sets, L30-11, L30-42). Field names follow the slide
// of the preset: tag, line (or set), word on L30-18, L30-19, L30-37, L30-40;
// tag, index, block offset, byte offset on L30-20 to L30-25 and L30-49.
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { Seg, Stat, TextField } from "@notes/widgets/ui";
import { CA_DEFAULT, CA_FALLBACK, CA_LINE_NAMES, CA_PRESETS, blocksFromKb, fill, geometry, isPow2, parseAddr, parseInt10, parseNum, place, resolvePreset } from "./logic";
import type { AddrUnit, Geometry } from "./logic";
import { Fields, SlideExamples, activePreset, usePresetState } from "./parts";
import { S } from "./strings";
import "./memory-branch.css";

const A = S.addr;

interface St {
  abits: string;
  unit: AddrUnit;
  bsize: string;
  sizeBy: "blocks" | "kb";
  blocks: string;
  kb: string;
  ways: string;
  addr: string;
  names: "line" | "mips";
}

function fromPreset(p: WidgetPreset): St {
  const r = resolvePreset(p, CA_PRESETS, CA_DEFAULT);
  const others = Object.keys(p || {}).some((k) => k !== "preset" && p[k] !== "");
  const name = p && p.preset && CA_PRESETS[p.preset] ? p.preset : others ? null : CA_DEFAULT;
  return {
    abits: r.abits ?? String(CA_FALLBACK.abits),
    unit: r.unit === "word" ? "word" : "byte",
    bsize: r.bsize ?? String(CA_FALLBACK.bsize),
    sizeBy: r.blocks === undefined && r.kb !== undefined ? "kb" : "blocks",
    blocks: r.blocks ?? String(CA_FALLBACK.blocks),
    kb: r.kb ?? "128",
    ways: r.ways ?? String(CA_FALLBACK.ways),
    addr: r.addr ?? "",
    names: name && CA_LINE_NAMES.includes(name) ? "line" : "mips",
  };
}

function sig(s: St): string {
  return JSON.stringify([s.abits.trim(), s.unit, s.bsize.trim(), s.sizeBy, s.sizeBy === "blocks" ? s.blocks.trim() : s.kb.trim(), s.ways.trim(), s.addr.trim()]);
}

const group = (n: number) => n.toLocaleString("en-US");

/** The names and widths of the fields, most significant first. */
function fieldsOf(g: Geometry, names: "line" | "mips") {
  const F = A.field;
  const indexName = names === "line" ? (g.ways === 1 ? F.line : F.set) : F.index;
  const split = names === "mips" && g.unit === "byte" && g.bsize > 4;
  const offsetName = names === "line" ? F.word : g.unit === "word" ? F.blockOffset : g.bsize === 4 ? F.byteOffset : split ? F.offset : F.byteOffset;
  const parts = [
    { key: "tag", name: F.tag, bits: g.tagBits },
    { key: "index", name: indexName, bits: g.indexBits },
  ];
  const offsets = split
    ? [
        { key: "block", name: F.blockOffset, bits: g.offsetBits - 2 },
        { key: "byte", name: F.byteOffset, bits: 2 },
      ]
    : [{ key: "offset", name: offsetName, bits: g.offsetBits }];
  return { indexName, offsetName, split, parts: [...parts, ...offsets] };
}

export default function CacheAddress({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = usePresetState(preset, seq, fromPreset, domId);
  const set = (patch: Partial<St>) => setS((prev) => ({ ...prev, ...patch }));
  const names = Object.keys(CA_PRESETS);
  const active = activePreset(names, s, fromPreset, sig);

  // field level checks
  const abits = parseInt10(s.abits);
  const bsize = parseInt10(s.bsize);
  const ways = parseInt10(s.ways);
  const blocksIn = parseInt10(s.blocks);
  const kb = parseNum(s.kb);
  const errs = {
    abits: abits === null || abits < 4 || abits > 64 ? A.errors.abits : undefined,
    bsize: bsize === null || !isPow2(bsize) ? A.pow2Error : undefined,
    ways: ways === null || !isPow2(ways) ? A.pow2Error : undefined,
    blocks: s.sizeBy === "blocks" && (blocksIn === null || !isPow2(blocksIn)) ? A.pow2Error : undefined,
    kb: s.sizeBy === "kb" && (kb === null || kb <= 0) ? S.common.numError : undefined,
  };
  let blocks: number | null = s.sizeBy === "blocks" ? blocksIn : null;
  let sizeErr: string | null = null;
  if (s.sizeBy === "kb" && !errs.kb && !errs.bsize && kb !== null && bsize !== null) {
    if (s.unit === "word") sizeErr = A.errors.kbWord;
    else {
      const b = blocksFromKb(kb, bsize);
      if (!isPow2(b)) sizeErr = fill(A.errors.kbBlocks, { kb, bsize });
      else blocks = b;
    }
  }
  const fieldsOk = !Object.values(errs).some(Boolean) && !sizeErr && blocks !== null;
  const g = fieldsOk ? geometry({ abits: abits as number, bsize: bsize as number, blocks: blocks as number, ways: ways as number, unit: s.unit }) : null;
  const geoErr = g && "error" in g ? fill(A.errors[g.error], { need: Math.log2(bsize as number) + Math.log2((blocks as number) / (ways as number)), abits: abits as number }) : null;
  const geo = g && !("error" in g) ? g : null;

  return (
    <div className="w-root w-mb">
      <SlideExamples names={names} active={active} onPick={(name) => setS(fromPreset({ preset: name }))} />
      <div className="w-controls">
        <TextField label={A.abits} value={s.abits} onChange={(v) => set({ abits: v })} error={errs.abits} />
        <Seg label={A.unit} value={s.unit} onChange={(unit) => set({ unit })} options={[{ value: "byte", label: A.unitByte }, { value: "word", label: A.unitWord }]} />
        <TextField label={fill(A.bsize, { unit: s.unit === "byte" ? A.bsizeBytes : A.bsizeWords })} value={s.bsize} onChange={(v) => set({ bsize: v })} error={errs.bsize} />
      </div>
      <div className="w-controls">
        <Seg label={A.sizeBy} value={s.sizeBy} onChange={(sizeBy) => set({ sizeBy })} options={[{ value: "blocks", label: A.sizeBlocks }, { value: "kb", label: A.sizeKb }]} />
        {s.sizeBy === "blocks" ? (
          <TextField label={A.blocks} value={s.blocks} onChange={(v) => set({ blocks: v })} error={errs.blocks} />
        ) : (
          <TextField label={A.kb} value={s.kb} onChange={(v) => set({ kb: v })} error={errs.kb} />
        )}
        <TextField label={A.ways} hint={A.waysHint} value={s.ways} onChange={(v) => set({ ways: v })} error={errs.ways} />
      </div>
      <div className="w-controls">
        <TextField label={A.addr} hint={A.addrHint} inputMode="text" value={s.addr} onChange={(v) => set({ addr: v })} error={addrError(s, geo)} />
        <Seg label={A.names} value={s.names} onChange={(n) => set({ names: n })} options={[{ value: "line", label: A.namesLine }, { value: "mips", label: A.namesMips }]} />
      </div>
      {sizeErr || geoErr ? <p className="w-note w-note-warn" role="status">{sizeErr ?? geoErr}</p> : null}
      {geo ? <Result s={s} g={geo} kb={s.sizeBy === "kb" ? kb : null} /> : <p className="w-note w-note-warn">{S.common.inputError}</p>}
    </div>
  );
}

function addrError(s: St, g: Geometry | null): string | undefined {
  if (s.addr.trim() === "") return undefined;
  const a = parseAddr(s.addr);
  if (a === null) return A.errors.addrBad;
  if (g && a >= 1n << BigInt(g.abits)) return fill(A.errors.addrRange, { abits: g.abits });
  return undefined;
}

function Result(props: { s: St; g: Geometry; kb: number | null }) {
  const { s, g } = props;
  const F = fieldsOf(g, s.names);
  const kind = g.ways === 1 ? A.kindDirect : g.ways === g.blocks ? A.kindFull : fill(A.kindSet, { ways: g.ways });
  const unitOne = g.unit === "byte" ? A.unitByteOne : A.unitWordOne;
  const lines: string[] = [];
  if (props.kb !== null) lines.push(fill(A.workBlocksKb, { kb: props.kb, bsize: g.bsize, blocks: group(g.blocks) }));
  lines.push(fill(A.workOffset, { name: F.split ? A.field.offset : F.offsetName, bsize: g.bsize, bits: g.offsetBits, unit: unitOne }));
  if (F.split) lines.push(fill(A.workSplit, { bo: g.offsetBits - 2 }));
  if (g.ways > 1) lines.push(fill(A.workSets, { blocks: group(g.blocks), ways: g.ways, sets: group(g.sets) }));
  lines.push(g.sets > 1 ? fill(A.workIndex, { name: F.indexName, sets: group(g.sets), bits: g.indexBits }) : fill(A.workNoIndex, { name: F.indexName.toLowerCase() }));
  lines.push(fill(A.workTag, { abits: g.abits, index: g.indexBits, offset: g.offsetBits, tag: g.tagBits }));

  const total: string[] = [];
  if (g.totalBits !== null && g.bitsPerBlock !== null) {
    total.push(fill(A.workPerBlock, { tag: g.tagBits, bsize: g.bsize, per: g.bitsPerBlock }));
    total.push(fill(A.workTotal, { blocks: group(g.blocks), per: g.bitsPerBlock, total: group(g.totalBits) }));
    if (g.totalBits % 8192 === 0) total.push(fill(A.workTotalK, { total: group(g.totalBits), kbits: group(g.totalBits / 1024), kbytes: group(g.totalBits / 8192) }));
    else if (g.totalBits % 1024 === 0) total.push(fill(A.workTotalKbits, { total: group(g.totalBits), kbits: group(g.totalBits / 1024) }));
  }

  const a = s.addr.trim() === "" ? null : parseAddr(s.addr);
  const placed = a === null ? null : place(g, a);
  const p = placed && !("error" in placed) ? placed : null;
  const addrShown = a === null ? "" : /^0[xX]/.test(s.addr.trim()) ? fill(A.addrHexDec, { hex: s.addr.trim(), dec: a.toString() }) : a.toString();
  const cut = (bits: string) => {
    let at = 0;
    return F.parts.map((f) => {
      const part = { name: f.name, bits: bits.slice(at, at + f.bits) };
      at += f.bits;
      return part;
    });
  };

  return (
    <>
      <div className="w-sub w-sub-first">
        <h4 className="w-sub-title">{fill(A.formatTitle, { kind })}</h4>
        <Fields
          parts={F.parts.map((f) => ({ name: f.name, bits: f.bits ? String(f.bits) : "" }))}
          label={fill(A.formatLabel, { list: F.parts.filter((f) => f.bits).map((f) => fill(A.fieldWidth, { name: f.name, bits: f.bits })).join(S.common.listSep) })}
        />
      </div>
      <ol className="w-work w-mb-steps">
        {lines.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ol>
      <div className="w-sub">
        <h4 className="w-sub-title">{A.totalTitle}</h4>
        {total.length ? (
          <>
            <ol className="w-work w-mb-steps">
              {total.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
            {A.dirtyNote ? <p className="w-hint">{A.dirtyNote}</p> : null}
          </>
        ) : (
          <p className="w-note">{A.wordNote}</p>
        )}
      </div>
      {p ? (
        <div className="w-sub">
          <h4 className="w-sub-title">{fill(A.placeTitle, { addr: addrShown })}</h4>
          <Fields parts={cut(p.bits)} label={fill(A.placeLabel, { addr: addrShown })} />
          <ol className="w-work w-mb-steps">
            <li>{fill(A.workBlockAddr, { addr: a!.toString(), bsize: g.bsize, block: p.blockText, off: g.offsetBits })}</li>
            <li>{g.sets > 1 ? fill(A.workMod, { name: F.indexName, block: p.blockText, sets: group(g.sets), idx: p.indexValue }) : fill(A.workAnyBlock, { blocks: group(g.blocks), tag: p.tagText })}</li>
            {p.tag ? <li>{fill(A.workTagValue, { bits: p.tag, tag: p.tagText })}</li> : null}
            {p.offset ? <li>{fill(A.workOffsetValue, { name: F.split ? A.field.offset : F.offsetName, bits: p.offset, v: p.offsetValue })}</li> : null}
          </ol>
        </div>
      ) : null}
      <dl className="w-stats">
        <Stat label={A.statSets} value={group(g.sets)} />
        <Stat label={fill(A.statFieldBits, { name: A.field.tag })} value={g.tagBits} />
        <Stat label={fill(A.statFieldBits, { name: F.indexName })} value={g.indexBits} />
        <Stat label={fill(A.statFieldBits, { name: F.split ? A.field.offset : F.offsetName })} value={g.offsetBits} />
        {g.totalBits !== null ? <Stat label={A.statTotal} value={group(g.totalBits)} /> : null}
      </dl>
    </>
  );
}
