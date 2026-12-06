// ieee754 (PROPOSAL.md 2.5): encode a decimal number in single and double
// precision (L7-23), decode a 32-bit pattern with its class from the table of
// L7-25, or multiply two patterns through the steps of L7-34 (example
// L7-35 to L7-40). mul wins over hex, which wins over value.
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { Seg, Stat, TextField } from "@notes/widgets/ui";
import { decodeSingle, doubleGroups, encodeDouble, encodeSingle, fmtSig, fractionTrim, multiplySteps, normalForm, parseWord, singleGroups, toBinary, toHex } from "./logic";
import { IEEE_DEFAULT, IEEE_PRESETS, resolvePreset } from "./presets";
import { Bits, SlideExamples, matching, usePresetState } from "./shared";
import { COMMON, IEEE } from "./strings";
import "./perf-isa.css";

type Mode = "encode" | "decode" | "multiply";
interface St {
  mode: Mode;
  value: string;
  hex: string;
  mulA: string;
  mulB: string;
}

function fromPreset(p: WidgetPreset): St {
  const r = resolvePreset(p, IEEE_PRESETS, IEEE_DEFAULT);
  const [ma, mb] = (r.mul ?? "0x83C00000,0x70400000").split(",");
  return {
    mode: r.mul ? "multiply" : r.hex ? "decode" : "encode",
    value: r.value ?? "-0.75",
    hex: r.hex ?? "0xBF400000",
    mulA: ma ?? "",
    mulB: mb ?? "",
  };
}

function toKeys(s: St): Record<string, string> {
  if (s.mode === "multiply") return { mul: `${s.mulA.trim()},${s.mulB.trim()}` };
  if (s.mode === "decode") return { hex: s.hex.trim() };
  return { value: s.value.trim() };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  const r = resolvePreset(p, IEEE_PRESETS, IEEE_DEFAULT);
  return r.mul ? IEEE.slotMul : r.hex ? IEEE.slotDecode : undefined;
}

const hexWord = (t: string): number | null => (/^\s*0x[0-9a-f]{1,8}\s*$/i.test(t) ? parseWord(t.trim()) : null);
const VALUE_RE = /^\s*[-+]?\d+(\.\d+)?(e[-+]?\d+)?\s*$/i;

function SingleBits({ word, what }: { word: number; what: string }) {
  const g = singleGroups(word);
  return <Bits groups={g} names={[IEEE.groupSign, IEEE.groupExp, IEEE.groupFrac]} label={IEEE.bitsAria(what, g[0], g[1], g[2])} />;
}

function Encode({ s, set }: { s: St; set: (v: string) => void }) {
  const ok = VALUE_RE.test(s.value);
  const x = ok ? Number(s.value.trim()) : NaN;
  let body = <p className="w-note w-note-warn">{COMMON.inputError}</p>;
  if (ok && Number.isFinite(x)) {
    const e = encodeSingle(x);
    const d = decodeSingle(e.word);
    const nf = normalForm(x);
    const dbl = encodeDouble(x);
    const lines: string[] = [];
    const notes: string[] = [];
    if (d.kind === "normal") {
      lines.push(IEEE.binaryForm(s.value.trim(), nf.negative, nf.significandBits, String(nf.exponent)));
      lines.push(IEEE.sign(String(e.sign)));
      lines.push(IEEE.exponentSingle(String(nf.exponent), String(e.exponent), toBinary(e.exponent, 8)));
      lines.push(IEEE.fraction(toBinary(e.fraction, 23)));
    } else {
      lines.push(IEEE.sign(String(e.sign)));
      if (d.kind === "infinity") notes.push(IEEE.overflow);
      else if (d.kind === "denormal") notes.push(IEEE.tinyDenormal);
      else if (x !== 0) notes.push(IEEE.tinyZero);
    }
    if (d.kind !== "infinity") notes.push(e.stored === x ? IEEE.exact : IEEE.inexact(String(e.stored)));
    const dg = doubleGroups(dbl.hi, dbl.lo);
    body = (
      <>
        <ol className="w-work w-pi-steps">
          {lines.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
        <div className="w-sub w-sub-first">
          <p className="w-sub-title">{IEEE.single}</p>
          <p className="w-work">
            <SingleBits word={e.word} what={IEEE.single} />
          </p>
        </div>
        {notes.map((n, i) => (
          <p key={i} className="w-note">
            {n}
          </p>
        ))}
        <div className="w-sub">
          <p className="w-sub-title">{IEEE.double}</p>
          {x !== 0 && dbl.exponent > 0 && dbl.exponent < 2047 ? <p className="w-work">{IEEE.exponentDouble(String(dbl.exponent - 1023),String(dbl.exponent), toBinary(dbl.exponent, 11))}</p> : null}
          <p className="w-work">
            <Bits groups={dg} names={[IEEE.groupSign, IEEE.groupExp, IEEE.groupFrac]} label={IEEE.bitsAria(IEEE.double, dg[0], dg[1], dg[2])} />
          </p>
        </div>
        <dl className="w-stats">
          <Stat label={IEEE.statHex} value={<span className="w-mono">{toHex(e.word)}</span>} />
          <Stat label={IEEE.statHexDouble} value={<span className="w-mono">{dbl.hex}</span>} />
        </dl>
      </>
    );
  }
  return (
    <>
      <div className="w-controls">
        <TextField label={IEEE.value} hint={IEEE.valueHint} inputMode="text" value={s.value} onChange={set} error={ok ? undefined : IEEE.badValue} onReset={() => set("-0.75")} resetLabel={COMMON.reset} />
      </div>
      {body}
    </>
  );
}

function Decode({ s, set }: { s: St; set: (v: string) => void }) {
  const w = hexWord(s.hex);
  let body = <p className="w-note w-note-warn">{COMMON.inputError}</p>;
  if (w !== null) {
    const d = decodeSingle(w);
    const neg = d.sign === 1;
    const fb = toBinary(d.fraction, 23);
    const valueLine =
      d.kind === "normal"
        ? IEEE.normalValue(String(d.sign), `1.${fractionTrim(d.fraction)}`, String(d.exponent), fmtSig(d.value))
        : d.kind === "denormal"
          ? IEEE.denormValue(String(d.sign), `0.${fractionTrim(d.fraction)}`, fmtSig(d.value))
          : d.kind === "zero"
            ? IEEE.zeroValue(neg)
            : d.kind === "infinity"
              ? IEEE.infValue(neg)
              : IEEE.nanValue;
    body = (
      <>
        <p className="w-work">
          <SingleBits word={w} what={IEEE.single} />
        </p>
        <ol className="w-work w-pi-steps">
          <li>{IEEE.sign(String(d.sign))}</li>
          <li>{IEEE.kindLine(`${toBinary(d.exponent, 8)} = ${d.exponent}`, d.fraction === 0 ? IEEE.fracZero : IEEE.fracNonzero, IEEE.kinds[d.kind])}</li>
          <li>{IEEE.fraction(fb)}</li>
          <li>{valueLine}</li>
          {d.kind === "normal" || d.kind === "denormal" ? <li>{IEEE.exactValue(String(d.value))}</li> : null}
        </ol>
        <dl className="w-stats">
          <Stat label={IEEE.statValue} value={<span className="w-mono">{d.kind === "nan" ? IEEE.nanShort : fmtSig(d.value)}</span>} />
          <Stat label={IEEE.statClass} value={IEEE.kinds[d.kind]} />
        </dl>
      </>
    );
  }
  return (
    <>
      <div className="w-controls">
        <TextField label={IEEE.hex} hint={IEEE.hexHint} inputMode="text" value={s.hex} maxLength={10} onChange={set} error={w === null ? IEEE.badHex : undefined} onReset={() => set("0xBF400000")} resetLabel={COMMON.reset} />
      </div>
      {body}
    </>
  );
}

function Multiply({ s, setA, setB }: { s: St; setA: (v: string) => void; setB: (v: string) => void }) {
  const a = hexWord(s.mulA);
  const b = hexWord(s.mulB);
  let body = <p className="w-note w-note-warn">{COMMON.inputError}</p>;
  if (a !== null && b !== null) {
    const m = multiplySteps(a, b);
    if ("error" in m) body = <p className="w-verdict w-verdict-warn">{IEEE.badOperand(m.detail === "a" ? IEEE.first : IEEE.second)}</p>;
    else {
      const sig = `1.${fractionTrim(m.fraction)}`;
      const lines = [
        IEEE.operand(IEEE.operandA, m.signA === 1, m.sigA, String(m.expA)),
        IEEE.operand(IEEE.operandB, m.signB === 1, m.sigB, String(m.expB)),
        IEEE.stepExpAdd(String(m.expA), String(m.expB), String(m.expSum)),
        IEEE.stepBias(String(m.expSum), String(m.expBiased)),
        IEEE.stepSig(m.sigA, m.sigB, m.product),
        m.shifted ? IEEE.stepShift(m.product, sig, String(m.exponent), m.word === null ? "" : toBinary(m.exponent, 8)) : IEEE.stepNoShift(m.product, String(m.exponent), m.word === null ? "" : toBinary(m.exponent, 8)),
        IEEE.stepSign(String(m.signA), String(m.signB), String(m.sign)),
      ];
      body = (
        <>
          <ol className="w-work w-pi-steps">
            {lines.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
            {m.word !== null ? <li>{IEEE.stepResult(m.sign === 1, sig, String(m.exponent), fmtSig(decodeSingle(m.word).value))}</li> : null}
          </ol>
          {m.overflow ? <p className="w-verdict w-verdict-warn">{IEEE.mulOverflow(String(m.exponent))}</p> : null}
          {m.underflow ? <p className="w-verdict w-verdict-warn">{IEEE.mulUnderflow(String(m.exponent))}</p> : null}
          {m.inexact ? <p className="w-note">{IEEE.cut}</p> : null}
          {m.word !== null ? (
            <>
              <p className="w-work">
                <SingleBits word={m.word} what={IEEE.result} />
              </p>
              <dl className="w-stats">
                <Stat label={IEEE.statHex} value={<span className="w-mono">{toHex(m.word)}</span>} />
                <Stat label={IEEE.statValue} value={<span className="w-mono">{fmtSig(decodeSingle(m.word).value)}</span>} />
              </dl>
            </>
          ) : null}
        </>
      );
    }
  }
  return (
    <>
      <div className="w-controls">
        <TextField label={IEEE.mulA} inputMode="text" value={s.mulA} maxLength={10} onChange={setA} error={a === null ? IEEE.badHex : undefined} />
        <TextField label={IEEE.mulB} inputMode="text" value={s.mulB} maxLength={10} onChange={setB} error={b === null ? IEEE.badHex : undefined} />
      </div>
      {body}
    </>
  );
}

export default function Ieee754({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = usePresetState(preset, seq, fromPreset, domId);
  const set = (k: keyof St) => (v: string) => setS((prev) => ({ ...prev, [k]: v }));
  return (
    <div className="w-root">
      <SlideExamples names={Object.keys(IEEE_PRESETS)} active={matching(IEEE_PRESETS, s, toKeys)} onPick={(name) => setS(fromPreset({ preset: name }))} />
      <Seg<Mode>
        label={IEEE.mode}
        value={s.mode}
        options={[
          { value: "encode", label: IEEE.modeEncode },
          { value: "decode", label: IEEE.modeDecode },
          { value: "multiply", label: IEEE.modeMul },
        ]}
        onChange={(mode) => setS((prev) => ({ ...prev, mode }))}
      />
      {s.mode === "encode" ? <Encode s={s} set={set("value")} /> : s.mode === "decode" ? <Decode s={s} set={set("hex")} /> : <Multiply s={s} setA={set("mulA")} setB={set("mulB")} />}
    </div>
  );
}
