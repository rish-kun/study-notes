// mips-encoder (PROPOSAL.md 2.4): both directions between a MIPS instruction
// and its 32-bit word, field by field (L4-15), with the branch target
// (PC + 4) + 4 x offset (L4-21) and the jump target (L4-24) when pc is given.
// Branch and jump operands are the field value in words.
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { Seg, Stat, TextField } from "@notes/widgets/ui";
import { REG_NAMES, branchTarget, decode, encode, groupBits, jumpTarget, parseWord, toHex } from "./logic";
import type { DecodeError, EncodeError, Encoded } from "./logic";
import { MIPS_DEFAULT, MIPS_PRESETS, resolvePreset } from "./presets";
import { Bits, SlideExamples, matching, usePresetState } from "./shared";
import { COMMON, MIPS } from "./strings";
import "./perf-isa.css";

type Mode = "encode" | "decode";
interface St {
  mode: Mode;
  asm: string;
  hex: string;
  pc: string;
}

function fromPreset(p: WidgetPreset): St {
  const r = resolvePreset(p, MIPS_PRESETS, MIPS_DEFAULT);
  const asm = r.asm ?? MIPS_PRESETS[MIPS_DEFAULT].asm;
  const e = encode(asm);
  return { mode: r.hex ? "decode" : "encode", asm, hex: r.hex ?? ("error" in e ? "" : toHex(e.word)), pc: r.pc ?? "" };
}

function toKeys(s: St): Record<string, string> {
  const out: Record<string, string> = s.mode === "encode" ? { asm: s.asm.replace(/\s+/g, "") } : { hex: s.hex.trim() };
  if (s.pc.trim()) out.pc = s.pc.trim();
  return out;
}

export function slotTitle(p: Record<string, string>): string | undefined {
  return resolvePreset(p, MIPS_PRESETS, MIPS_DEFAULT).hex ? MIPS.slotDecode : undefined;
}

function errorText(e: EncodeError | DecodeError): string {
  const d = e.detail ?? "";
  switch (e.error) {
    case "empty":
      return MIPS.errors.empty;
    case "mnemonic":
      return MIPS.errors.mnemonic(d);
    case "operands":
      return MIPS.errors.operands(d);
    case "register":
      return MIPS.errors.register(d);
    case "number":
      return MIPS.errors.number(d);
    case "range": {
      const [v, lo, hi] = d.split("|");
      return MIPS.errors.range(v, lo, hi);
    }
    case "opcode":
      return MIPS.errors.opcode(d);
    case "funct":
      return MIPS.errors.funct(d);
    case "zero":
      return MIPS.errors.zero(d);
  }
}

const isReg = (name: string) => name === "rs" || name === "rt" || name === "rd";

function Result({ r, pc }: { r: Encoded; pc: number | null }) {
  const groups = groupBits(r.word, r.format);
  const names = r.fields.map((f) => MIPS.fieldNames[f.name] ?? f.name);
  const extra: string[] = [];
  const imm = r.fields.find((f) => f.name === "imm");
  if (r.kind === "branch" && imm) {
    extra.push(MIPS.branchDist(String(imm.value), String(imm.value * 4)));
    if (pc !== null) {
      const t = branchTarget(pc, imm.value);
      extra.push(MIPS.branchTarget(String(pc + 4), String(imm.value), String(t), toHex(t)));
    }
  } else if (r.kind === "jump") {
    const a = r.fields[1].value;
    extra.push(MIPS.jumpAddr(String(a), String(a * 4)));
    if (pc !== null) {
      const t = jumpTarget(pc, a);
      extra.push(MIPS.jumpTarget(toHex(((pc + 4) & 0xf0000000) >>> 0), String(a * 4), String(t), toHex(t)));
    }
  } else if (r.kind === "jalr" && r.fields[3].value === 31) {
    extra.push(MIPS.jalrNote);
  }
  if (imm && r.kind !== "branch") extra.push(r.kind === "imm" && (r.mnemonic === "andi" || r.mnemonic === "ori") || r.kind === "lui" ? MIPS.unsignedImm : MIPS.signedImm);
  if (r.kind === "branch") extra.push(MIPS.signedImm);

  return (
    <>
      <div className="w-scroll">
        <table className="w-table w-pi-fields">
          <caption className="w-sr">{MIPS.tableCaption}</caption>
          <tbody>
            <tr>
              <th scope="row">{MIPS.rowField}</th>
              {names.map((n, i) => (
                <td key={i} className="w-pi-fname">
                  {n}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{MIPS.rowWidth}</th>
              {r.fields.map((f, i) => (
                <td key={i} className="w-mono">
                  {f.width}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{MIPS.rowValue}</th>
              {r.fields.map((f, i) => (
                <td key={i} className="w-mono">
                  {f.value}
                  {isReg(f.name) ? <span className="w-pi-reg"> {MIPS.regName(REG_NAMES[f.value])}</span> : null}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{MIPS.rowBinary}</th>
              {r.fields.map((f, i) => (
                <td key={i} className="w-mono w-pi-bincell">
                  {f.bits}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="w-work">
        <span className="w-pi-k">{MIPS.word}: </span>
        <Bits groups={groups} names={names} label={`${MIPS.word}: ${groups.join(" ")}`} />
      </p>
      {extra.length ? (
        <ul className="w-work w-pi-steps">
          {extra.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
      ) : null}
      <dl className="w-stats">
        <Stat label={MIPS.assembly} value={<span className="w-mono">{r.text}</span>} sub={MIPS.format(r.format)} />
        <Stat label={MIPS.hexWord} value={<span className="w-mono">{toHex(r.word)}</span>} />
      </dl>
    </>
  );
}

export default function MipsEncoder({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = usePresetState(preset, seq, fromPreset, domId);
  const enc = encode(s.asm.replace(/\s+/g, ""));
  const word = parseWord(s.hex);
  const hexOk = word !== null && /^\s*0x/i.test(s.hex);
  const dec = hexOk ? decode(word!) : null;
  const pcText = s.pc.trim();
  const pc = pcText === "" ? null : parseWord(pcText);
  const pcBad = pcText !== "" && pc === null;
  const r: Encoded | EncodeError | DecodeError | null = s.mode === "encode" ? enc : dec;

  const switchMode = (mode: Mode) =>
    setS((prev) => {
      if (mode === prev.mode) return prev;
      if (mode === "decode" && !("error" in enc)) return { ...prev, mode, hex: toHex(enc.word) };
      if (mode === "encode" && dec && !("error" in dec)) return { ...prev, mode, asm: dec.asm };
      return { ...prev, mode };
    });

  return (
    <div className="w-root">
      <SlideExamples names={Object.keys(MIPS_PRESETS)} active={matching(MIPS_PRESETS, s, toKeys)} onPick={(name) => setS(fromPreset({ preset: name }))} />
      <Seg<Mode>
        label={MIPS.mode}
        value={s.mode}
        options={[
          { value: "encode", label: MIPS.modeEncode },
          { value: "decode", label: MIPS.modeDecode },
        ]}
        onChange={switchMode}
      />
      <div className="w-controls">
        {s.mode === "encode" ? (
          <TextField
            label={MIPS.asm}
            hint={MIPS.asmHint}
            inputMode="text"
            wide
            value={s.asm}
            onChange={(asm) => setS((prev) => ({ ...prev, asm }))}
            error={"error" in enc ? errorText(enc) : undefined}
            onReset={() => setS(fromPreset({}))}
            resetLabel={COMMON.reset}
          />
        ) : (
          <TextField
            label={MIPS.hex}
            hint={MIPS.hexHint}
            inputMode="text"
            value={s.hex}
            onChange={(hex) => setS((prev) => ({ ...prev, hex }))}
            error={!hexOk ? MIPS.badHex : dec && "error" in dec ? errorText(dec) : undefined}
            onReset={() => setS((prev) => ({ ...prev, hex: toHex(0x00622020) }))}
            resetLabel={COMMON.reset}
            maxLength={10}
          />
        )}
        <TextField label={MIPS.pc} hint={MIPS.pcHint} inputMode="text" value={s.pc} onChange={(v) => setS((prev) => ({ ...prev, pc: v }))} error={pcBad ? MIPS.badPc : undefined} />
      </div>
      {r && !("error" in r) ? <Result r={r} pc={pcBad ? null : pc} /> : <p className="w-note w-note-warn">{COMMON.inputError}</p>}
    </div>
  );
}
