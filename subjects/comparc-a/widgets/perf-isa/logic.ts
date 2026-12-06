// Pure logic of the perf-isa pack (no React), so logic.check.ts can test it
// with plain node. Widgets: cpu-time, weighted-cpi, amdahl, mips-encoder,
// ieee754. Spec: PROPOSAL.md sections 2.1 to 2.5. Error results carry a short
// code; the components turn codes into words from strings.ts.

/* numbers */

/** Up to 4 decimals, trailing zeros trimmed; large values as mantissa e exponent (exponent a multiple of 3), as the slides write 20e9. */
export function fmt(n: number, places = 4): string {
  if (!Number.isFinite(n)) return n > 0 ? "infinity" : n < 0 ? "minus infinity" : "none";
  const a = Math.abs(n);
  if (a >= 1e6) {
    let k = Math.floor(Math.log10(a) / 3) * 3;
    let m = +(n / 10 ** k).toFixed(places);
    if (Math.abs(m) >= 1000) {
      k += 3;
      m = +(n / 10 ** k).toFixed(places);
    }
    return `${m}e${k}`;
  }
  const s = (+n.toFixed(places)).toString();
  return s === "-0" ? "0" : s;
}

/** n significant digits with "e" notation for very large or small values (1.1754944e-38). */
export function fmtSig(n: number, digits = 8): string {
  if (!Number.isFinite(n)) return n > 0 ? "infinity" : n < 0 ? "minus infinity" : "NaN";
  if (n === 0) return Object.is(n, -0) ? "-0" : "0";
  const a = Math.abs(n);
  if (a >= 1e-4 && a < 1e7) return (+n.toPrecision(digits)).toString();
  const [m, e] = n.toExponential(digits - 1).split("e");
  const mt = m.includes(".") ? m.replace(/0+$/, "").replace(/\.$/, "") : m;
  return `${mt}e${e.replace("+", "")}`;
}

/* cpu-time (2.1) */

export interface Machine {
  ic: number | null;
  cpi: number;
  cycleNs: number;
}

const NUM = "\\d+(?:\\.\\d+)?";
const MACHINE_RE = new RegExp(`^(?:(${NUM}(?:e\\d+)?):)?(${NUM}):(${NUM})(ps|ns|MHz|GHz)$`);

/** A clock with its unit to a cycle time in ns; null when malformed or zero. */
export function clockToNs(value: number, unit: string): number | null {
  if (!(value > 0)) return null;
  if (unit === "ns") return value;
  if (unit === "ps") return value / 1000;
  if (unit === "GHz") return 1 / value;
  if (unit === "MHz") return 1000 / value;
  return null;
}

/** "IC:CPI:CLOCK" or "CPI:CLOCK" to a machine; null when malformed (a clock needs a unit). */
export function parseMachine(text: string): Machine | null {
  const m = MACHINE_RE.exec(String(text).replace(/\s+/g, ""));
  if (!m) return null;
  const cycleNs = clockToNs(+m[3], m[4]);
  if (cycleNs === null) return null;
  return { ic: m[1] === undefined ? null : Number(m[1]), cpi: +m[2], cycleNs };
}

export interface MachineTime {
  cycles: number | null;
  seconds: number | null;
  nsPerInstr: number;
  mips: number;
}

export function machineTime(m: Machine): MachineTime {
  const nsPerInstr = m.cpi * m.cycleNs;
  return {
    cycles: m.ic === null ? null : m.ic * m.cpi,
    seconds: m.ic === null ? null : m.ic * nsPerInstr * 1e-9,
    nsPerInstr,
    mips: 1000 / nsPerInstr,
  };
}

/** Which of two times is faster, and by what factor (slower / faster). */
export function compare(ta: number, tb: number): { faster: "a" | "b" | "same"; ratio: number } {
  if (Math.abs(ta - tb) <= 1e-12 * Math.max(Math.abs(ta), Math.abs(tb))) return { faster: "same", ratio: 1 };
  return ta < tb ? { faster: "a", ratio: tb / ta } : { faster: "b", ratio: ta / tb };
}

export function clockTarget(rateHz: number, timeA: number, timeB: number, factor: number): { cyclesA: number; cyclesB: number; rateB: number } {
  const cyclesA = rateHz * timeA;
  const cyclesB = factor * cyclesA;
  return { cyclesA, cyclesB, rateB: cyclesB / timeB };
}

/** "10,15" to two times; null when malformed. */
export function parseTimes(text: string): [number, number] | null {
  const m = new RegExp(`^(${NUM}),(${NUM})$`).exec(String(text).replace(/\s+/g, ""));
  return m ? [+m[1], +m[2]] : null;
}

/** "4GHz" or "500MHz" to Hz; null when malformed. */
export function parseRate(text: string): number | null {
  const m = new RegExp(`^(${NUM})(MHz|GHz)$`).exec(String(text).replace(/\s+/g, ""));
  if (!m || !(+m[1] > 0)) return null;
  return +m[1] * (m[2] === "GHz" ? 1e9 : 1e6);
}

/** "2GHz:10:6:1.2" to its four parts; null when malformed. */
export function parseTarget(text: string): { rateHz: number; timeA: number; timeB: number; factor: number } | null {
  const parts = String(text).replace(/\s+/g, "").split(":");
  if (parts.length !== 4) return null;
  const rateHz = parseRate(parts[0]);
  const nums = parts.slice(1).map((p) => (new RegExp(`^${NUM}$`).test(p) ? +p : NaN));
  if (rateHz === null || nums.some((x) => !(x > 0))) return null;
  return { rateHz, timeA: nums[0], timeB: nums[1], factor: nums[2] };
}

/* weighted-cpi (2.2) */

/** "1,2,3" to numbers (non negative decimals); null when malformed or empty. */
export function parseList(text: string): number[] | null {
  const parts = String(text).split(",").map((s) => s.trim());
  if (parts.length === 0 || parts.some((p) => !new RegExp(`^${NUM}$`).test(p))) return null;
  return parts.map(Number);
}

/** "load,store" to names (lower case letters); null when malformed. */
export function parseNames(text: string): string[] | null {
  const parts = String(text).split(",").map((s) => s.trim());
  return parts.every((p) => /^[a-z]+$/.test(p)) ? parts : null;
}

export function weighted(cpi: number[], mix: number[]): { products: number[]; cycles: number; count: number; avg: number | null } {
  const products = cpi.map((c, i) => c * mix[i]);
  const cycles = products.reduce((a, b) => a + b, 0);
  const count = mix.reduce((a, b) => a + b, 0);
  return { products, cycles, count, avg: count > 0 ? cycles / count : null };
}

export function timePerInstr(avg: number, cycleNs: number): number {
  return avg * cycleNs;
}

/** Class names A, B, C ... for n classes. */
export function defaultNames(n: number): string[] {
  return Array.from({ length: n }, (_, i) => String.fromCharCode(65 + (i % 26)) + (i >= 26 ? String(Math.floor(i / 26)) : ""));
}

/* amdahl (2.3) */

export function speedup(f: number, p: number): number {
  return 1 / (1 - f + f / p);
}

/** Improvement factor that gives the wanted overall speedup; null when it cannot be reached. */
export function neededFactor(f: number, goal: number): number | null {
  const room = 1 / goal - (1 - f);
  if (room <= 1e-9) return null;
  return f / room;
}

export function limit(f: number): number {
  return f >= 1 ? Infinity : 1 / (1 - f);
}

export function improvedTime(total: number, part: number, p: number): number {
  return part / p + (total - part);
}

/* mips-encoder (2.4) */

export const REG_NAMES = [
  "zero", "at", "v0", "v1", "a0", "a1", "a2", "a3",
  "t0", "t1", "t2", "t3", "t4", "t5", "t6", "t7",
  "s0", "s1", "s2", "s3", "s4", "s5", "s6", "s7",
  "t8", "t9", "k0", "k1", "gp", "sp", "fp", "ra",
];

/** A register as a name (t0) or a number (0 to 31), with or without "$"; null otherwise. */
export function regNumber(token: string): number | null {
  const t = String(token).trim().toLowerCase().replace(/^\$/, "");
  if (/^\d+$/.test(t)) {
    const n = +t;
    return n <= 31 ? n : null;
  }
  const i = REG_NAMES.indexOf(t);
  return i >= 0 ? i : null;
}

type Format = "R" | "I" | "J";
type Kind = "r3" | "shift" | "jr" | "jalr" | "mem" | "imm" | "lui" | "branch" | "jump";

interface OpInfo {
  op: number;
  funct?: number;
  kind: Kind;
  signed?: boolean;
}

export const OPS: Record<string, OpInfo> = {
  add: { op: 0, funct: 0x20, kind: "r3" },
  sub: { op: 0, funct: 0x22, kind: "r3" },
  and: { op: 0, funct: 0x24, kind: "r3" },
  or: { op: 0, funct: 0x25, kind: "r3" },
  nor: { op: 0, funct: 0x27, kind: "r3" },
  slt: { op: 0, funct: 0x2a, kind: "r3" },
  sll: { op: 0, funct: 0x00, kind: "shift" },
  srl: { op: 0, funct: 0x02, kind: "shift" },
  jr: { op: 0, funct: 0x08, kind: "jr" },
  jalr: { op: 0, funct: 0x09, kind: "jalr" },
  j: { op: 2, kind: "jump" },
  jal: { op: 3, kind: "jump" },
  beq: { op: 4, kind: "branch", signed: true },
  bne: { op: 5, kind: "branch", signed: true },
  addi: { op: 8, kind: "imm", signed: true },
  slti: { op: 0xa, kind: "imm", signed: true },
  andi: { op: 0xc, kind: "imm", signed: false },
  ori: { op: 0xd, kind: "imm", signed: false },
  lui: { op: 0xf, kind: "lui", signed: false },
  lb: { op: 0x20, kind: "mem", signed: true },
  lw: { op: 0x23, kind: "mem", signed: true },
  sb: { op: 0x28, kind: "mem", signed: true },
  sw: { op: 0x2b, kind: "mem", signed: true },
};

export interface Field {
  name: "op" | "rs" | "rt" | "rd" | "shamt" | "funct" | "imm" | "addr";
  width: number;
  /** The value as written (a signed immediate stays negative). */
  value: number;
  /** The field's bits, two's complement for a negative immediate. */
  bits: string;
}

export interface Encoded {
  format: Format;
  mnemonic: string;
  kind: Kind;
  fields: Field[];
  word: number;
  /** Key form with register numbers: "add,4,3,2". */
  asm: string;
  /** Assembly text: "add $4, $3, $2", "lw $5, 3000($2)". */
  text: string;
}

export type EncodeError = { error: "empty" | "mnemonic" | "operands" | "register" | "number" | "range"; detail?: string };

const bin = (v: number, width: number) => (v >>> 0).toString(2).padStart(width, "0").slice(-width);

function field(name: Field["name"], width: number, value: number): Field {
  const mask = width === 32 ? 0xffffffff : 2 ** width - 1;
  return { name, width, value, bits: bin(value & mask, width) };
}

function assemble(fields: Field[]): number {
  let w = 0;
  for (const f of fields) w = w * 2 ** f.width + parseInt(f.bits, 2);
  return w >>> 0;
}

function parseInteger(token: string): number | null {
  const t = token.trim().toLowerCase();
  if (/^-?\d+$/.test(t)) return +t;
  if (/^-?0x[0-9a-f]+$/.test(t)) return t.startsWith("-") ? -parseInt(t.slice(1), 16) : parseInt(t, 16);
  return null;
}

function regText(n: number): string {
  return `$${n}`;
}

function buildText(mn: string, kind: Kind, v: Record<string, number>): { asm: string; text: string } {
  switch (kind) {
    case "r3":
      return { asm: `${mn},${v.rd},${v.rs},${v.rt}`, text: `${mn} ${regText(v.rd)}, ${regText(v.rs)}, ${regText(v.rt)}` };
    case "shift":
      return { asm: `${mn},${v.rd},${v.rt},${v.shamt}`, text: `${mn} ${regText(v.rd)}, ${regText(v.rt)}, ${v.shamt}` };
    case "jr":
      return { asm: `${mn},${v.rs}`, text: `${mn} ${regText(v.rs)}` };
    case "jalr":
      return v.rd === 31
        ? { asm: `${mn},${v.rs}`, text: `${mn} ${regText(v.rs)}` }
        : { asm: `${mn},${v.rd},${v.rs}`, text: `${mn} ${regText(v.rd)}, ${regText(v.rs)}` };
    case "mem":
      return { asm: `${mn},${v.rt},${v.imm},${v.rs}`, text: `${mn} ${regText(v.rt)}, ${v.imm}(${regText(v.rs)})` };
    case "imm":
      return { asm: `${mn},${v.rt},${v.rs},${v.imm}`, text: `${mn} ${regText(v.rt)}, ${regText(v.rs)}, ${v.imm}` };
    case "lui":
      return { asm: `${mn},${v.rt},${v.imm}`, text: `${mn} ${regText(v.rt)}, ${v.imm}` };
    case "branch":
      return { asm: `${mn},${v.rs},${v.rt},${v.imm}`, text: `${mn} ${regText(v.rs)}, ${regText(v.rt)}, ${v.imm}` };
    case "jump":
      return { asm: `${mn},${v.addr}`, text: `${mn} ${v.addr}` };
  }
}

function formatOf(kind: Kind): Format {
  if (kind === "jump") return "J";
  if (kind === "r3" || kind === "shift" || kind === "jr" || kind === "jalr") return "R";
  return "I";
}

function fieldsOf(info: OpInfo, v: Record<string, number>): Field[] {
  const f = formatOf(info.kind);
  if (f === "R")
    return [field("op", 6, 0), field("rs", 5, v.rs), field("rt", 5, v.rt), field("rd", 5, v.rd), field("shamt", 5, v.shamt), field("funct", 6, info.funct!)];
  if (f === "I") return [field("op", 6, info.op), field("rs", 5, v.rs), field("rt", 5, v.rt), field("imm", 16, v.imm)];
  return [field("op", 6, info.op), field("addr", 26, v.addr)];
}

/** Operand count each kind takes (jalr takes 1 or 2). */
const ARITY: Record<Kind, number[]> = { r3: [3], shift: [3], jr: [1], jalr: [1, 2], mem: [3], imm: [3], lui: [2], branch: [3], jump: [1] };

/** "add,4,3,2" (key form, operands in written order) to its fields and word. */
export function encode(asm: string): Encoded | EncodeError {
  const toks = String(asm).split(",").map((s) => s.trim());
  if (toks[0] === "") return { error: "empty" };
  const mn = toks[0].toLowerCase();
  const info = OPS[mn];
  if (!info) return { error: "mnemonic", detail: mn };
  const ops = toks.slice(1);
  if (!ARITY[info.kind].includes(ops.length) || ops.some((o) => o === "")) return { error: "operands", detail: mn };

  const reg = (t: string): number | EncodeError => {
    const r = regNumber(t);
    return r === null ? { error: "register", detail: t } : r;
  };
  const int = (t: string, lo: number, hi: number): number | EncodeError => {
    const n = parseInteger(t);
    if (n === null) return { error: "number", detail: t };
    if (n < lo || n > hi) return { error: "range", detail: `${t}|${lo}|${hi}` };
    return n;
  };
  const imm16 = (t: string) => (info.signed ? int(t, -32768, 32767) : int(t, 0, 65535));

  // operand order in the text, and the field each goes to
  const plan: Record<Kind, [string, "reg" | "imm" | "shamt" | "addr"][]> = {
    r3: [["rd", "reg"], ["rs", "reg"], ["rt", "reg"]],
    shift: [["rd", "reg"], ["rt", "reg"], ["shamt", "shamt"]],
    jr: [["rs", "reg"]],
    jalr: ops.length === 1 ? [["rs", "reg"]] : [["rd", "reg"], ["rs", "reg"]],
    mem: [["rt", "reg"], ["imm", "imm"], ["rs", "reg"]],
    imm: [["rt", "reg"], ["rs", "reg"], ["imm", "imm"]],
    lui: [["rt", "reg"], ["imm", "imm"]],
    branch: [["rs", "reg"], ["rt", "reg"], ["imm", "imm"]],
    jump: [["addr", "addr"]],
  };
  const v: Record<string, number> = { rs: 0, rt: 0, rd: info.kind === "jalr" ? 31 : 0, shamt: 0, imm: 0, addr: 0 };
  for (let i = 0; i < ops.length; i++) {
    const [name, how] = plan[info.kind][i];
    const r = how === "reg" ? reg(ops[i]) : how === "imm" ? imm16(ops[i]) : how === "shamt" ? int(ops[i], 0, 31) : int(ops[i], 0, 2 ** 26 - 1);
    if (typeof r !== "number") return r;
    v[name] = r;
  }
  const fields = fieldsOf(info, v);
  return { format: formatOf(info.kind), mnemonic: mn, kind: info.kind, fields, word: assemble(fields), ...buildText(mn, info.kind, v) };
}

export type DecodeError = { error: "opcode" | "funct" | "zero"; detail?: string };

/** A 32-bit word to its instruction; an unknown opcode or funct, or a field that must be 0 and is not, is an error. */
export function decode(word: number): Encoded | DecodeError {
  const w = word >>> 0;
  const op = w >>> 26;
  const rs = (w >>> 21) & 31;
  const rt = (w >>> 16) & 31;
  const rd = (w >>> 11) & 31;
  const shamt = (w >>> 6) & 31;
  const funct = w & 63;
  const u16 = w & 0xffff;
  const addr = w & 0x3ffffff;
  let mn: string | undefined;
  if (op === 0) {
    mn = Object.keys(OPS).find((k) => OPS[k].op === 0 && OPS[k].funct === funct);
    if (!mn) return { error: "funct", detail: String(funct) };
  } else {
    mn = Object.keys(OPS).find((k) => OPS[k].op === op && OPS[k].funct === undefined);
    if (!mn) return { error: "opcode", detail: String(op) };
  }
  const info = OPS[mn];
  const v: Record<string, number> = { rs, rt, rd, shamt, imm: info.signed ? (u16 << 16) >> 16 : u16, addr };
  const zeroOk: Record<Kind, boolean> = {
    r3: shamt === 0,
    shift: rs === 0,
    jr: rt === 0 && rd === 0 && shamt === 0,
    jalr: rt === 0 && shamt === 0,
    mem: true,
    imm: true,
    lui: rs === 0,
    branch: true,
    jump: true,
  };
  if (!zeroOk[info.kind]) return { error: "zero", detail: mn };
  const fields = fieldsOf(info, v);
  return { format: formatOf(info.kind), mnemonic: mn, kind: info.kind, fields, word: w, ...buildText(mn, info.kind, v) };
}

export function toHex(word: number): string {
  return "0x" + (word >>> 0).toString(16).toUpperCase().padStart(8, "0");
}

const WIDTHS: Record<Format, number[]> = { R: [6, 5, 5, 5, 5, 6], I: [6, 5, 5, 16], J: [6, 26] };

/** The 32 bits cut at the field borders of the format. */
export function groupBits(word: number, format: Format): string[] {
  const s = bin(word, 32);
  const out: string[] = [];
  let at = 0;
  for (const w of WIDTHS[format]) {
    out.push(s.slice(at, at + w));
    at += w;
  }
  return out;
}

/** (PC + 4) + 4 x signed offset. */
export function branchTarget(pc: number, offset: number): number {
  return (pc + 4 + 4 * offset) >>> 0;
}

/** Upper 4 bits of PC + 4 joined to field x 4. */
export function jumpTarget(pc: number, field: number): number {
  return (((pc + 4) & 0xf0000000) | ((field * 4) & 0x0fffffff)) >>> 0;
}

/** "0x1F" or "40" to a number; null when malformed or wider than 32 bits. */
export function parseWord(text: string): number | null {
  const t = String(text).trim();
  let n: number;
  if (/^0x[0-9a-f]{1,8}$/i.test(t)) n = parseInt(t.slice(2), 16);
  else if (/^\d+$/.test(t)) n = +t;
  else return null;
  return n <= 0xffffffff ? n : null;
}

/* ieee754 (2.5) */

const f32 = new Float32Array(1);
const u32 = new Uint32Array(f32.buffer);
const f64 = new Float64Array(1);
const u64 = new Uint32Array(f64.buffer);
const LITTLE = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;

export function singleBits(x: number): number {
  f32[0] = x;
  return u32[0] >>> 0;
}

export function encodeSingle(x: number): { sign: number; exponent: number; fraction: number; word: number; stored: number } {
  const word = singleBits(x);
  return { sign: word >>> 31, exponent: (word >>> 23) & 0xff, fraction: word & 0x7fffff, word, stored: Math.fround(x) };
}

export function encodeDouble(x: number): { sign: number; exponent: number; fractionHi: number; fractionLo: number; hi: number; lo: number; hex: string } {
  f64[0] = x;
  const hi = u64[LITTLE ? 1 : 0] >>> 0;
  const lo = u64[LITTLE ? 0 : 1] >>> 0;
  const h = (n: number) => n.toString(16).toUpperCase().padStart(8, "0");
  return { sign: hi >>> 31, exponent: (hi >>> 20) & 0x7ff, fractionHi: hi & 0xfffff, fractionLo: lo, hi, lo, hex: `0x${h(hi)}${h(lo)}` };
}

export type FpKind = "zero" | "denormal" | "normal" | "infinity" | "nan";

export function decodeSingle(word: number): { sign: number; exponent: number; fraction: number; kind: FpKind; value: number } {
  const w = word >>> 0;
  const sign = w >>> 31;
  const exponent = (w >>> 23) & 0xff;
  const fraction = w & 0x7fffff;
  const s = sign ? -1 : 1;
  let kind: FpKind;
  let value: number;
  if (exponent === 0 && fraction === 0) {
    kind = "zero";
    value = s * 0;
  } else if (exponent === 0) {
    kind = "denormal";
    value = s * fraction * 2 ** -149;
  } else if (exponent === 255) {
    kind = fraction === 0 ? "infinity" : "nan";
    value = fraction === 0 ? s * Infinity : NaN;
  } else {
    kind = "normal";
    value = s * (2 ** 23 + fraction) * 2 ** (exponent - 150);
  }
  return { sign, exponent, fraction, kind, value };
}

/** The 23 fraction bits with trailing zeros trimmed ("1" for 100...0); "0" when all zero. */
export function fractionTrim(fraction: number): string {
  const s = bin(fraction, 23).replace(/0+$/, "");
  return s === "" ? "0" : s;
}

/** The "1.xxx x 2^e" line of the stored single precision value. */
export function normalForm(x: number): { negative: boolean; significandBits: string; exponent: number } {
  const d = decodeSingle(singleBits(x));
  const negative = d.sign === 1;
  if (d.kind === "normal") return { negative, significandBits: `1.${fractionTrim(d.fraction)}`, exponent: d.exponent - 127 };
  if (d.kind === "denormal") return { negative, significandBits: `0.${fractionTrim(d.fraction)}`, exponent: -126 };
  return { negative, significandBits: "0.0", exponent: 0 };
}

export interface MulSteps {
  signA: number;
  signB: number;
  expA: number;
  expB: number;
  sigA: string;
  sigB: string;
  expSum: number;
  expBiased: number;
  /** Significand product in binary with its point: "10.01". */
  product: string;
  shifted: boolean;
  exponent: number;
  fraction: number;
  sign: number;
  /** Low bits of the product that did not fit the 23 fraction bits (the result is then not rounded, only cut). */
  inexact: boolean;
  overflow: boolean;
  underflow: boolean;
  word: number | null;
}

/** The multiply steps of L7-34 on two normalized single precision words, in integer arithmetic. */
export function multiplySteps(a: number, b: number): MulSteps | { error: "operand"; detail: "a" | "b" } {
  const da = decodeSingle(a);
  const db = decodeSingle(b);
  if (da.kind !== "normal") return { error: "operand", detail: "a" };
  if (db.kind !== "normal") return { error: "operand", detail: "b" };
  const ma = BigInt(2 ** 23 + da.fraction);
  const mb = BigInt(2 ** 23 + db.fraction);
  const p = ma * mb; // binary point after bit 46
  const shifted = p >= 1n << 47n;
  const intBits = shifted ? 2 : 1;
  const all = p.toString(2).padStart(48, "0").slice(48 - (46 + intBits));
  const fracPart = all.slice(intBits).replace(/0+$/, "");
  const product = `${all.slice(0, intBits)}.${fracPart === "" ? "0" : fracPart}`;
  const drop = shifted ? 24n : 23n;
  const sig = p >> drop;
  const inexact = (p & ((1n << drop) - 1n)) !== 0n;
  const fraction = Number(sig & 0x7fffffn);
  const expSum = da.exponent + db.exponent;
  const expBiased = expSum - 127;
  const exponent = expBiased + (shifted ? 1 : 0);
  const sign = da.sign ^ db.sign;
  const overflow = exponent > 254;
  const underflow = exponent < 1;
  const word = overflow || underflow ? null : ((sign << 31) | (exponent << 23) | fraction) >>> 0;
  return {
    signA: da.sign,
    signB: db.sign,
    expA: da.exponent,
    expB: db.exponent,
    sigA: `1.${fractionTrim(da.fraction)}`,
    sigB: `1.${fractionTrim(db.fraction)}`,
    expSum,
    expBiased,
    product,
    shifted,
    exponent,
    fraction,
    sign,
    inexact,
    overflow,
    underflow,
    word,
  };
}

/** Bits of a single word cut as 1, 8, 23. */
export function singleGroups(word: number): [string, string, string] {
  const s = bin(word, 32);
  return [s.slice(0, 1), s.slice(1, 9), s.slice(9)];
}

/** Bits of a double cut as 1, 11, 52. */
export function doubleGroups(hi: number, lo: number): [string, string, string] {
  const s = bin(hi, 32) + bin(lo, 32);
  return [s.slice(0, 1), s.slice(1, 12), s.slice(12)];
}

export { bin as toBinary };
