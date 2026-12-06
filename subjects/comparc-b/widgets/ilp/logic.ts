// Pure logic of the ilp pack (no React, no wording), so logic.check.ts can
// test it with plain node. Sections: helpers, loop-stalls (proposal 3.5),
// tomasulo with the optional reorder buffer (proposal 3.6).
// Slide notation (MIPS listings, station names, value symbols such as M(A1))
// is data here; every sentence a student reads is in strings.ts.

/* ==== helpers ==== */

/** Rounded to 4 decimals, trailing zeros trimmed (proposal section 1, rule 5). */
export function fmt(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  const r = Math.round(n * 1e4) / 1e4;
  return String(Object.is(r, -0) ? 0 : r);
}

/** "{a} x {b}" style templates: each {name} is replaced by vars[name]. */
export function fill(t: string, vars: Record<string, string | number>): string {
  return t.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** The "step" key: 0, a number, or end (Infinity). Absent or malformed gives 0. */
export function parseStep(v: string | undefined): number {
  if (v === 'end') return Infinity;
  return v !== undefined && /^\d+$/.test(v) ? Number(v) : 0;
}

/** A whole number key within lo..hi, else null. */
export function parseIntIn(v: string | undefined, lo: number, hi: number): number | null {
  if (v === undefined || !/^\d+$/.test(v.trim())) return null;
  const n = Number(v);
  return n >= lo && n <= hi ? n : null;
}

/** Splits a listing line into an optional label and the instruction, with any ";" comment removed. */
function splitLine(raw: string): { label: string | null; body: string } {
  let body = raw.replace(/;.*$/, '').trim();
  let label: string | null = null;
  const m = /^([A-Za-z_]\w*)\s*:\s*(.*)$/.exec(body);
  if (m) {
    label = m[1];
    body = m[2].trim();
  }
  return { label, body };
}

/** Mnemonic upper cased with its dots removed: "add.d" gives "ADDD". */
function normOp(op: string): string {
  return op.toUpperCase().replace(/\./g, '');
}

const FREG = /^F([0-9]|[12][0-9]|3[01])$/;
const RREG = /^R([0-9]|[12][0-9]|3[01])$/;
/** "0(R1)", "-8(R1)", "34(R2)", "#8(R1)" */
const MEM = /^#?(-?\d+)\((R(?:[0-9]|[12][0-9]|3[01]))\)$/;
const IMM = /^#?-?\d+$/;
const LABEL = /^[A-Za-z_]\w*$/;

/** Operands of one instruction: split on commas or spaces, upper cased (labels keep their case). */
function operands(rest: string): string[] {
  return rest
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (FREG.test(t.toUpperCase()) || RREG.test(t.toUpperCase()) || MEM.test(t.toUpperCase()) ? t.toUpperCase() : t));
}

/* ==== loop-stalls ==== */

export type LoopCls = 'load' | 'store' | 'fp' | 'int' | 'branch';

export interface LoopInstr {
  text: string;
  cls: LoopCls;
  dst: string | null;
  src: string[];
}

export type LoopError = 'empty' | 'long' | 'op' | 'operands';

export const LOOP_MAX = 64;

/** Latencies of L37-16 and L37-18: stall cycles between a producer and the instruction that uses its result. */
export interface LoopTable {
  fpfp: number;
  fpstore: number;
  loadfp: number;
  loadstore: number;
  intbr: number;
}

export const LOOP_DEFAULT_TABLE: LoopTable = { fpfp: 3, fpstore: 2, loadfp: 1, loadstore: 0, intbr: 1 };

const LOOP_FP = new Set(['ADDD', 'SUBD', 'MULD', 'MULTD', 'DIVD']);
const LOOP_INT_IMM = new Set(['DADDUI', 'DSUBUI', 'DADDIU', 'DADDI', 'DSUBI', 'DSUBIU', 'ADDI', 'SUBI', 'ADDUI', 'SUBUI', 'ADDIU', 'ANDI', 'ORI', 'DSLL', 'DSRL', 'SLL', 'SRL']);
const LOOP_INT_REG = new Set(['DADD', 'DSUB', 'DADDU', 'DSUBU', 'ADD', 'SUB', 'ADDU', 'SUBU', 'AND', 'OR', 'XOR', 'SLT']);
const LOOP_BR1 = new Set(['BNEZ', 'BEQZ']);
const LOOP_BR2 = new Set(['BNE', 'BEQ']);

/** The mnemonics the loop listing accepts, for the hint. */
export const LOOP_MNEMONICS = ['L.D', 'S.D', 'ADD.D', 'SUB.D', 'MUL.D', 'DIV.D', 'DADDUI', 'DSUBUI', 'DADDIU', 'BNEZ', 'BEQZ', 'BNE', 'BEQ'];

/** A register that carries a dependence (R0 is always zero, so it never does). */
const dep = (r: string) => r !== 'R0';

/** One loop instruction, or the reason it is not one. */
export function parseLoopLine(body: string): LoopInstr | { error: LoopError } {
  const sp = body.search(/\s/);
  const opRaw = sp < 0 ? body : body.slice(0, sp);
  const op = normOp(opRaw);
  const ops = operands(sp < 0 ? '' : body.slice(sp + 1));
  const text = `${opRaw.toUpperCase()} ${ops.join(',')}`.trim();
  if (op === 'LD') {
    if (ops.length !== 2 || !FREG.test(ops[0]) || !MEM.test(ops[1])) return { error: 'operands' };
    const base = (MEM.exec(ops[1]) as RegExpExecArray)[2];
    return { text, cls: 'load', dst: ops[0], src: [base].filter(dep) };
  }
  if (op === 'SD') {
    if (ops.length !== 2) return { error: 'operands' };
    // Both operand orders: "S.D F4,0(R1)" (L37-18 on) and "S.D 0(R1),F4" (L37-17).
    const [v, m] = FREG.test(ops[0]) && MEM.test(ops[1]) ? [ops[0], ops[1]] : FREG.test(ops[1]) && MEM.test(ops[0]) ? [ops[1], ops[0]] : [null, null];
    if (!v || !m) return { error: 'operands' };
    const base = (MEM.exec(m) as RegExpExecArray)[2];
    return { text, cls: 'store', dst: null, src: [v, base].filter(dep) };
  }
  if (LOOP_FP.has(op)) {
    if (ops.length !== 3 || !ops.every((o) => FREG.test(o))) return { error: 'operands' };
    return { text, cls: 'fp', dst: ops[0], src: [ops[1], ops[2]] };
  }
  if (LOOP_INT_IMM.has(op)) {
    if (ops.length !== 3 || !RREG.test(ops[0]) || !RREG.test(ops[1]) || !IMM.test(ops[2])) return { error: 'operands' };
    return { text, cls: 'int', dst: dep(ops[0]) ? ops[0] : null, src: [ops[1]].filter(dep) };
  }
  if (LOOP_INT_REG.has(op)) {
    if (ops.length !== 3 || !ops.every((o) => RREG.test(o))) return { error: 'operands' };
    return { text, cls: 'int', dst: dep(ops[0]) ? ops[0] : null, src: [ops[1], ops[2]].filter(dep) };
  }
  if (LOOP_BR1.has(op)) {
    if (ops.length !== 2 || !RREG.test(ops[0]) || !LABEL.test(ops[1])) return { error: 'operands' };
    return { text, cls: 'branch', dst: null, src: [ops[0]].filter(dep) };
  }
  if (LOOP_BR2.has(op)) {
    if (ops.length !== 3 || !RREG.test(ops[0]) || !RREG.test(ops[1]) || !LABEL.test(ops[2])) return { error: 'operands' };
    return { text, cls: 'branch', dst: null, src: [ops[0], ops[1]].filter(dep) };
  }
  return { error: 'op' };
}

/** The loop listing: one instruction per line, optional "Label:", ";" comments, blank lines and label-only lines skipped. */
export function parseLoop(text: string): { instrs: LoopInstr[] } | { error: LoopError; line: number } {
  const instrs: LoopInstr[] = [];
  const lines = String(text).split('\n');
  for (let i = 0; i < lines.length; i++) {
    const { body } = splitLine(lines[i]);
    if (!body) continue;
    const r = parseLoopLine(body);
    if ('error' in r) return { error: r.error, line: i + 1 };
    instrs.push(r);
    if (instrs.length > LOOP_MAX) return { error: 'long', line: i + 1 };
  }
  if (instrs.length === 0) return { error: 'empty', line: 0 };
  return { instrs };
}

/** The table row that applies between a producer class and a consumer class (null: every other pair, 0 cycles). */
export function latencyRow(p: LoopCls, c: LoopCls): keyof LoopTable | null {
  if (p === 'fp' && c === 'fp') return 'fpfp';
  if (p === 'fp' && c === 'store') return 'fpstore';
  if (p === 'load' && c === 'fp') return 'loadfp';
  if (p === 'load' && c === 'store') return 'loadstore';
  if (p === 'int' && c === 'branch') return 'intbr';
  return null;
}

export function latency(table: LoopTable, p: LoopCls, c: LoopCls): number {
  const row = latencyRow(p, c);
  return row ? table[row] : 0;
}

export interface LoopWait {
  /** The stalled instruction. */
  index: number;
  /** The producer it waits for. */
  on: number;
  /** The register that links them. */
  reg: string;
  /** Stall cycles the table asks for between the two. */
  latency: number;
  /** The table row, or null for a pair the table gives 0. */
  row: keyof LoopTable | null;
  /** Stall cycles in front of this instruction. */
  stalls: number;
}

export interface LoopSchedule {
  cycles: number[];
  waits: LoopWait[];
  total: number;
  stalls: number;
}

/**
 * Rules of proposal 3.5: in order, one instruction per cycle from cycle 1;
 * each starts no earlier than producer cycle + 1 + latency(producer, consumer),
 * where the producer of a register is the latest earlier instruction writing it.
 */
export function scheduleLoop(instrs: LoopInstr[], table: LoopTable): LoopSchedule {
  const cycles: number[] = [];
  const waits: LoopWait[] = [];
  const lastWriter = new Map<string, number>();
  for (let i = 0; i < instrs.length; i++) {
    const ins = instrs[i];
    const inOrder = i === 0 ? 1 : cycles[i - 1] + 1;
    let start = inOrder;
    let bind: { on: number; reg: string; lat: number } | null = null;
    for (const r of ins.src) {
      const p = lastWriter.get(r);
      if (p === undefined) continue;
      const lat = latency(table, instrs[p].cls, ins.cls);
      const t = cycles[p] + 1 + lat;
      if (t > start) {
        start = t;
        bind = { on: p, reg: r, lat };
      }
    }
    cycles.push(start);
    if (bind && start > inOrder) {
      waits.push({ index: i, on: bind.on, reg: bind.reg, latency: bind.lat, row: latencyRow(instrs[bind.on].cls, ins.cls), stalls: start - inOrder });
    }
    if (ins.dst) lastWriter.set(ins.dst, i);
  }
  const total = cycles.length ? cycles[cycles.length - 1] : 0;
  return { cycles, waits, total, stalls: total - instrs.length };
}

export interface LoopPreset {
  listing: string;
  copies: number;
}

const unrolled = [
  ['F0', 'F4', '0'],
  ['F6', 'F8', '-8'],
  ['F10', 'F12', '-16'],
  ['F14', 'F16', '-24'],
];

/** Slide listings of L37-18, L37-19, L37-20 and L37-22 (the store written "S.D F4,0(R1)" as from L37-18 on). */
export const LOOP_PRESETS: Record<string, LoopPreset> = {
  'l37-18': {
    listing: ['Loop: L.D F0,0(R1)', 'ADD.D F4,F0,F2', 'S.D F4,0(R1)', 'DADDUI R1,R1,#-8', 'BNEZ R1,Loop'].join('\n'),
    copies: 1,
  },
  'l37-19': {
    listing: ['Loop: L.D F0,0(R1)', 'DADDUI R1,R1,#-8', 'ADD.D F4,F0,F2', 'S.D F4,8(R1)', 'BNEZ R1,Loop'].join('\n'),
    copies: 1,
  },
  'l37-20': {
    listing: [
      ...unrolled.flatMap(([a, b, off], k) => [`${k === 0 ? 'Loop: ' : ''}L.D ${a},${off}(R1)`, `ADD.D ${b},${a},F2`, `S.D ${b},${off}(R1)`]),
      'DADDUI R1,R1,#-32',
      'BNEZ R1,Loop',
    ].join('\n'),
    copies: 4,
  },
  'l37-22': {
    listing: [
      ...unrolled.map(([a, , off], k) => `${k === 0 ? 'Loop: ' : ''}L.D ${a},${off}(R1)`),
      ...unrolled.map(([a, b]) => `ADD.D ${b},${a},F2`),
      'S.D F4,0(R1)',
      'S.D F8,-8(R1)',
      'S.D F12,-16(R1)',
      'DSUBUI R1,R1,#32',
      'S.D F16,8(R1)',
      'BNEZ R1,Loop',
    ].join('\n'),
    copies: 4,
  },
};

export const LOOP_DEFAULT_PRESET = 'l37-18';

/* ==== tomasulo ==== */

export type TKind = 'load' | 'store' | 'add' | 'mul' | 'div' | 'branch';

export interface TInstr {
  text: string;
  /** Slide name: LD, SD, ADDD, SUBD, MULTD, DIVD, BNEZ. */
  op: string;
  kind: TKind;
  dst: string | null;
  /** FP source registers in operand order (j then k); a store's value register; a branch's register. */
  src: string[];
  /** Effective address as the load buffers show it, "34+R2"; null for other kinds. */
  addr: string | null;
  /** "@n" at the end of the line: this instruction's own latency. */
  latency: number | null;
}

export type TError = 'empty' | 'long' | 'op' | 'operands' | 'at';

export const T_MAX = 12;

/** The mnemonics the Tomasulo listing accepts (dotted names are the same instructions). */
export const T_MNEMONICS = ['LD', 'SD', 'ADDD', 'SUBD', 'MULTD', 'DIVD', 'BNEZ'];

const T_OPS: Record<string, { op: string; kind: TKind }> = {
  LD: { op: 'LD', kind: 'load' },
  SD: { op: 'SD', kind: 'store' },
  ADDD: { op: 'ADDD', kind: 'add' },
  SUBD: { op: 'SUBD', kind: 'add' },
  MULD: { op: 'MULTD', kind: 'mul' },
  MULTD: { op: 'MULTD', kind: 'mul' },
  DIVD: { op: 'DIVD', kind: 'div' },
  BNEZ: { op: 'BNEZ', kind: 'branch' },
};

function memText(m: string): { off: string; base: string } {
  const x = MEM.exec(m) as RegExpExecArray;
  return { off: x[1], base: x[2] };
}

/** One Tomasulo instruction, or the reason it is not one. */
export function parseTLine(body: string): TInstr | { error: TError } {
  let latencyN: number | null = null;
  const at = /\s*@\s*(\S*)\s*$/.exec(body);
  if (at) {
    if (!/^\d+$/.test(at[1]) || Number(at[1]) < 1 || Number(at[1]) > 99) return { error: 'at' };
    latencyN = Number(at[1]);
    body = body.slice(0, at.index).trim();
  }
  const sp = body.search(/\s/);
  const opRaw = sp < 0 ? body : body.slice(0, sp);
  const def = T_OPS[normOp(opRaw)];
  if (!def) return { error: 'op' };
  const ops = operands(sp < 0 ? '' : body.slice(sp + 1));
  const base = { op: def.op, kind: def.kind, latency: latencyN };
  if (def.kind === 'load') {
    if (ops.length !== 2 || !FREG.test(ops[0]) || !MEM.test(ops[1])) return { error: 'operands' };
    const m = memText(ops[1]);
    return { ...base, text: `LD ${ops[0]},${m.off}(${m.base})`, dst: ops[0], src: [], addr: `${m.off}+${m.base}` };
  }
  if (def.kind === 'store') {
    if (ops.length !== 2) return { error: 'operands' };
    const [v, mm] = FREG.test(ops[0]) && MEM.test(ops[1]) ? [ops[0], ops[1]] : FREG.test(ops[1]) && MEM.test(ops[0]) ? [ops[1], ops[0]] : [null, null];
    if (!v || !mm) return { error: 'operands' };
    const m = memText(mm);
    return { ...base, text: `SD ${v},${m.off}(${m.base})`, dst: null, src: [v], addr: `${m.off}+${m.base}` };
  }
  if (def.kind === 'branch') {
    if (ops.length !== 2 || !FREG.test(ops[0]) || !LABEL.test(ops[1])) return { error: 'operands' };
    return { ...base, text: `BNEZ ${ops[0]},${ops[1]}`, dst: null, src: [ops[0]], addr: null };
  }
  if (ops.length !== 3 || !ops.every((o) => FREG.test(o))) return { error: 'operands' };
  return { ...base, text: `${def.op} ${ops.join(',')}`, dst: ops[0], src: [ops[1], ops[2]], addr: null };
}

/** The Tomasulo listing; blank lines, label-only lines (such as "Exit:") and ";" comments are skipped. */
export function parseProgram(text: string): { instrs: TInstr[] } | { error: TError; line: number } {
  const instrs: TInstr[] = [];
  const lines = String(text).split('\n');
  for (let i = 0; i < lines.length; i++) {
    const { body } = splitLine(lines[i]);
    if (!body || /^(\.\.\.|…)$/.test(body)) continue;
    const r = parseTLine(body);
    if ('error' in r) return { error: r.error, line: i + 1 };
    instrs.push(r);
    if (instrs.length > T_MAX) return { error: 'long', line: i + 1 };
  }
  if (instrs.length === 0) return { error: 'empty', line: 0 };
  return { instrs };
}

export interface TOpts {
  load: number;
  add: number;
  mul: number;
  div: number;
  addrs: number;
  mulrs: number;
  rob: boolean;
}

export const T_DEFAULTS: TOpts = { load: 2, add: 2, mul: 10, div: 40, addrs: 3, mulrs: 2, rob: false };
/** Fixed by the proposal: 3 load buffers, 3 store buffers, store latency 1, branch latency 1. */
export const T_LOAD_BUFFERS = 3;
export const T_STORE_BUFFERS = 3;
export const T_STORE_LAT = 1;
export const T_BRANCH_LAT = 1;

export interface TTiming {
  /** Station or buffer name (Load1, Add2, Mult1, Store1); null for a branch, which needs only a reorder buffer entry. */
  station: string | null;
  /** Reorder buffer entry number in rob mode (1 based), else null. */
  rob: number | null;
  issue: number;
  comp: number;
  write: number;
  commit: number | null;
  /** Latency used. */
  latency: number;
  /** Cycle the last awaited operand arrived (issue cycle when none was awaited). */
  ready: number;
}

export interface TStationRow {
  name: string;
  busy: boolean;
  /** Index of the instruction in the station, or null. */
  instr: number | null;
  op: string | null;
  /** Cycles left; null when the timer is not shown. */
  time: number | null;
  vj: string | null;
  vk: string | null;
  qj: string | null;
  qk: string | null;
  /** Load and store buffers: "34+R2". */
  addr: string | null;
  /** rob mode: the reorder buffer entry this result goes to, "ROB3". */
  dest: string | null;
}

export interface TRobRow {
  entry: number;
  instr: number;
  text: string;
  /** Register, memory operand for a store ("0(R3)"), or null for a branch. */
  dest: string | null;
  value: string | null;
  ready: boolean;
  committed: boolean;
}

export interface TSnapshot {
  cycle: number;
  loads: TStationRow[];
  stores: TStationRow[];
  stations: TStationRow[];
  /** Register result status: register to tag (station name, or "ROBn"). Only registers that name a tag. */
  status: Record<string, string>;
  /** Value symbol each register holds once a result reached it ("M(A1)", "(Add1)"). */
  values: Record<string, string>;
  rob: TRobRow[] | null;
  /** What happened in this cycle (instruction indexes). */
  events: { issued: number | null; completed: number[]; written: number[]; committed: number | null };
}

export interface TResult {
  timing: TTiming[];
  cycles: TSnapshot[];
  last: number;
  /** Instruction indexes whose write was held back a cycle or more because the bus was taken. */
  busWaits: number[];
}

/** The branch needs the reorder buffer: without it the listing is refused. */
export function needsRob(instrs: TInstr[]): boolean {
  return instrs.some((i) => i.kind === 'branch');
}

function latOf(ins: TInstr, o: TOpts): number {
  if (ins.latency !== null) return ins.latency;
  switch (ins.kind) {
    case 'load':
      return o.load;
    case 'add':
      return o.add;
    case 'mul':
      return o.mul;
    case 'div':
      return o.div;
    case 'store':
      return T_STORE_LAT;
    default:
      return T_BRANCH_LAT;
  }
}

/** Store destination as the reorder buffer shows it: "0(R3)". */
function storeDest(ins: TInstr): string {
  const [off, base] = (ins.addr as string).split('+');
  return `${off}(${base})`;
}

interface Operand {
  reg: string;
  /** Value symbol known at issue, or null when waiting. */
  value: string | null;
  /** Tag waited for, or null. */
  tag: string | null;
  /** Producing instruction index when waiting. */
  from: number | null;
}

/**
 * Tomasulo's algorithm, rules 1 to 6 of proposal 3.6, one clock cycle at a
 * time. In each cycle: the bus write (oldest due result first; stores and
 * branches finish without the bus), commit (rob mode), then issue (which sees
 * values written in the same cycle), then the start of execution.
 */
export function run(instrs: TInstr[], o: TOpts): TResult {
  const n = instrs.length;
  const rob = o.rob;
  const loadNames = Array.from({ length: T_LOAD_BUFFERS }, (_, i) => `Load${i + 1}`);
  const storeNames = Array.from({ length: T_STORE_BUFFERS }, (_, i) => `Store${i + 1}`);
  const addNames = Array.from({ length: o.addrs }, (_, i) => `Add${i + 1}`);
  const mulNames = Array.from({ length: o.mulrs }, (_, i) => `Mult${i + 1}`);
  const poolOf = (k: TKind): string[] => (k === 'load' ? loadNames : k === 'store' ? storeNames : k === 'add' ? addNames : k === 'branch' ? [] : mulNames);

  // Load numbering for the value symbols M(A1), M(A2), ...
  const loadNo: number[] = [];
  let ln = 0;
  for (const ins of instrs) loadNo.push(ins.kind === 'load' ? ++ln : 0);

  const issue: (number | null)[] = Array(n).fill(null);
  const comp: (number | null)[] = Array(n).fill(null);
  const write: (number | null)[] = Array(n).fill(null);
  const commit: (number | null)[] = Array(n).fill(null);
  const ready: (number | null)[] = Array(n).fill(null);
  const station: (string | null)[] = Array(n).fill(null);
  const tagOf: string[] = Array(n).fill('');
  const symOf: string[] = Array(n).fill('');
  const opsOf: Operand[][] = Array.from({ length: n }, () => []);
  /** Station name to the index of the last instruction placed in it. */
  const occupant = new Map<string, number>();
  const status = new Map<string, number>(); // register: producing instruction index
  const values = new Map<string, string>();
  const busWaits = new Set<number>();
  const snaps: TSnapshot[] = [];

  const resultSym = (i: number) => (instrs[i].kind === 'load' ? `M(A${loadNo[i]})` : rob ? `(ROB${i + 1})` : `(${station[i]})`);

  const emptySnap = (cycle: number, events: TSnapshot['events']): TSnapshot => ({
    cycle,
    loads: [],
    stores: [],
    stations: [],
    status: {},
    values: {},
    rob: rob ? [] : null,
    events,
  });

  const snapshot = (c: number, events: TSnapshot['events']): TSnapshot => {
    const s = emptySnap(c, events);
    const rowFor = (name: string): TStationRow => {
      const i = occupant.get(name);
      const busy = i !== undefined && (issue[i] as number) <= c && (write[i] === null || (write[i] as number) > c);
      if (!busy || i === undefined) {
        return { name, busy: false, instr: null, op: null, time: null, vj: null, vk: null, qj: null, qk: null, addr: null, dest: null };
      }
      const ins = instrs[i];
      const show = (k: number): { v: string | null; q: string | null } => {
        const op = opsOf[i][k];
        if (!op) return { v: null, q: null };
        if (op.value !== null) return { v: op.value, q: null };
        const f = op.from as number;
        if (write[f] !== null && (write[f] as number) <= c) return { v: symOf[f], q: null };
        return { v: null, q: op.tag };
      };
      let vj: string | null = null;
      let vk: string | null = null;
      let qj: string | null = null;
      let qk: string | null = null;
      if (ins.kind === 'store') {
        const a = show(0);
        vk = a.v;
        qk = a.q;
      } else if (ins.kind !== 'load') {
        const a = show(0);
        const b = show(1);
        vj = a.v;
        qj = a.q;
        vk = b.v;
        qk = b.q;
      }
      const r = ready[i];
      const cp = comp[i];
      const time = ins.kind !== 'load' && ins.kind !== 'store' && r !== null && cp !== null && c >= r && c <= cp ? cp - c : null;
      return { name, busy: true, instr: i, op: ins.op, time, vj, vk, qj, qk, addr: ins.addr, dest: rob ? `ROB${i + 1}` : null };
    };
    s.loads = loadNames.map(rowFor);
    s.stores = storeNames.map(rowFor);
    s.stations = [...addNames, ...mulNames].map(rowFor);
    for (const [reg, i] of status) s.status[reg] = tagOf[i];
    for (const [reg, v] of values) s.values[reg] = v;
    if (rob) {
      s.rob = [];
      for (let i = 0; i < n; i++) {
        if (issue[i] === null || (issue[i] as number) > c) continue;
        const ins = instrs[i];
        const rd = write[i] !== null && (write[i] as number) <= c;
        s.rob.push({
          entry: i + 1,
          instr: i,
          text: ins.text,
          dest: ins.kind === 'store' ? storeDest(ins) : ins.dst,
          value: rd && ins.kind !== 'branch' && ins.kind !== 'store' ? symOf[i] : rd && ins.kind === 'store' ? valueOfStore(i, c) : null,
          ready: rd,
          committed: commit[i] !== null && (commit[i] as number) <= c,
        });
      }
    }
    return s;
  };

  /** The value a store holds once it is ready: its value operand's symbol. */
  const valueOfStore = (i: number, c: number): string | null => {
    const op = opsOf[i][0];
    if (!op) return null;
    if (op.value !== null) return op.value;
    const f = op.from as number;
    return write[f] !== null && (write[f] as number) <= c ? symOf[f] : null;
  };

  snaps.push(snapshot(0, { issued: null, completed: [], written: [], committed: null }));

  let next = 0; // next instruction to issue
  let head = 0; // oldest uncommitted instruction (rob mode)
  const done = () => (rob ? head >= n : next >= n && write.every((w) => w !== null));
  // A generous bound: every instruction can take at most issue wait + latency + bus wait cycles.
  const limit = 10 + instrs.reduce((t, ins) => t + latOf(ins, o) + 3, 0) * 2;

  for (let c = 1; c <= limit && !done(); c++) {
    const events: TSnapshot['events'] = { issued: null, completed: [], written: [], committed: null };

    // 1. Write result. Stores and branches finish in comp + 1 without the bus.
    for (let i = 0; i < n; i++) {
      const k = instrs[i].kind;
      if ((k === 'store' || k === 'branch') && write[i] === null && comp[i] !== null && (comp[i] as number) + 1 === c) {
        write[i] = c;
        events.written.push(i);
      }
    }
    let bus: number | null = null;
    for (let i = 0; i < n; i++) {
      const k = instrs[i].kind;
      if (k === 'store' || k === 'branch') continue;
      if (write[i] === null && comp[i] !== null && (comp[i] as number) < c) {
        if (bus === null) bus = i;
        else busWaits.add(i);
      }
    }
    if (bus !== null) {
      const i = bus;
      write[i] = c;
      events.written.push(i);
      // Every station waiting for this tag takes the value now (operand arrival in cycle c).
      for (let j = 0; j < n; j++) {
        if (issue[j] === null || comp[j] !== null) continue;
        if (opsOf[j].some((op) => op.from === i && op.value === null)) {
          const arrivals = opsOf[j].map((op) => (op.value !== null ? (issue[j] as number) : op.from === i ? c : write[op.from as number]));
          if (arrivals.every((a) => a !== null)) {
            ready[j] = Math.max(issue[j] as number, ...(arrivals as number[]));
            comp[j] = (ready[j] as number) + latOf(instrs[j], o);
          }
        }
      }
      // Without the reorder buffer the register file takes the value now.
      const d = instrs[i].dst;
      if (!rob && d && status.get(d) === i) {
        status.delete(d);
        values.set(d, symOf[i]);
      }
    }

    // 2. Commit (rob mode): the oldest entry, once its result was written in an earlier cycle.
    if (rob && head < n && write[head] !== null && (write[head] as number) < c) {
      const i = head;
      commit[i] = c;
      events.committed = i;
      const d = instrs[i].dst;
      if (d) {
        values.set(d, symOf[i]);
        if (status.get(d) === i) status.delete(d);
      }
      head++;
    }

    // 3. Issue: in order, one per cycle, to the lowest numbered free station of its kind.
    if (next < n) {
      const i = next;
      const ins = instrs[i];
      const pool = poolOf(ins.kind);
      let free: string | null = null;
      for (const name of pool) {
        const occ = occupant.get(name);
        if (occ === undefined || (write[occ] !== null && (write[occ] as number) < c)) {
          free = name;
          break;
        }
      }
      if (ins.kind === 'branch' || free !== null) {
        issue[i] = c;
        station[i] = free;
        if (free) occupant.set(free, i);
        tagOf[i] = rob ? `ROB${i + 1}` : (free as string);
        symOf[i] = resultSym(i);
        opsOf[i] = ins.src.map((reg) => {
          const p = status.get(reg);
          if (p === undefined) return { reg, value: values.get(reg) ?? `R(${reg})`, tag: null, from: null };
          // Written but not yet committed (rob mode): read from the reorder buffer.
          if (write[p] !== null && (write[p] as number) <= c) return { reg, value: symOf[p], tag: null, from: null };
          return { reg, value: null, tag: tagOf[p], from: p };
        });
        if (ins.dst) status.set(ins.dst, i);
        events.issued = i;
        next++;
        if (opsOf[i].every((op) => op.value !== null)) {
          ready[i] = c;
          comp[i] = c + latOf(ins, o);
        }
      }
    }

    events.written.sort((a, b) => a - b);
    for (let i = 0; i < n; i++) if (comp[i] === c) events.completed.push(i);
    snaps.push(snapshot(c, events));
  }

  const last = snaps.length - 1;
  const timing: TTiming[] = instrs.map((ins, i) => ({
    station: station[i],
    rob: rob ? i + 1 : null,
    issue: issue[i] as number,
    comp: comp[i] as number,
    write: write[i] as number,
    commit: rob ? (commit[i] as number) : null,
    latency: latOf(ins, o),
    ready: ready[i] as number,
  }));
  return { timing, cycles: snaps, last, busWaits: [...busWaits].sort((a, b) => a - b) };
}

export interface TPreset {
  listing: string;
  rob: boolean;
}

/** L37-37 (the order of the tables: SUBD F8,F6,F2) and L42-10 (ADDD F0,F4,F6 as drawn on L42-14 to L42-18). */
export const T_PRESETS: Record<string, TPreset> = {
  'l37-37': {
    listing: ['LD F6,34(R2)', 'LD F2,45(R3)', 'MULTD F0,F2,F4', 'SUBD F8,F6,F2', 'DIVD F10,F0,F6', 'ADDD F6,F8,F2'].join('\n'),
    rob: false,
  },
  'l42-10': {
    listing: ['LD F0,10(R2)', 'ADDD F10,F4,F0', 'DIVD F2,F10,F6', 'BNEZ F2,Exit', 'LD F4,0(R3)', 'ADDD F0,F4,F6', 'SD F4,0(R3)', 'Exit:'].join('\n'),
    rob: true,
  },
};

export const T_DEFAULT_PRESET = 'l37-37';

/** FP registers a listing names, in register order, for the register result status row. */
export function registersOf(instrs: TInstr[]): string[] {
  const set = new Set<string>();
  for (const ins of instrs) {
    if (ins.dst) set.add(ins.dst);
    for (const r of ins.src) set.add(r);
  }
  return [...set].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
}
