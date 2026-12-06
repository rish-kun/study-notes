// Pure logic of the datapath pack (no React, no wording), so logic.check.ts
// can test it with plain node. Sections: number format, datapath-timing,
// multicycle-stepper, pipeline-diagram, twos-adder, mul-div-stepper.
// Slide notation (signal names, register transfers, MIPS listings) is data
// here; every sentence a student reads is in strings.ts.

/* ==== helpers ==== */

/** Rounded to 4 decimals (section 1, rule 5 of the proposal). */
export function round4(n: number): number {
  const r = Math.round(n * 1e4) / 1e4;
  return Object.is(r, -0) ? 0 : r;
}

/** A number with up to 4 decimals, trailing zeros trimmed. */
export function fmt(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  return String(round4(n));
}

/** "{a} x {b}" style templates: each {name} is replaced by vars[name]. */
export function fill(t: string, vars: Record<string, string | number>): string {
  return t.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** "2, 3.5,4" to numbers; null when a token is not a non negative number or the list is empty. */
export function parseNumList(text: string): number[] | null {
  const parts = String(text).split(',').map((t) => t.trim());
  if (parts.length === 0 || parts.some((t) => !/^\d+(\.\d+)?$/.test(t))) return null;
  return parts.map(Number);
}

/** A key value that is a non negative number, else null. */
export function parseNum(v: string | undefined): number | null {
  return v !== undefined && /^\d+(\.\d+)?$/.test(v.trim()) ? Number(v) : null;
}

/** The "step" key: 0, a number, or end (Infinity). Absent or malformed gives 0. */
export function parseStep(v: string | undefined): number {
  if (v === 'end') return Infinity;
  return v !== undefined && /^\d+$/.test(v) ? Number(v) : 0;
}

/* ==== datapath-timing ==== */

export type UnitKey = 'mem' | 'reg' | 'alu' | 'fpadd' | 'fpmul';
export type ClassKey = 'load' | 'store' | 'rtype' | 'branch' | 'jump' | 'fpadd' | 'fpmul';

export interface Delays {
  mem: number;
  alu: number;
  reg: number;
  fpadd?: number | null;
  fpmul?: number | null;
}

export interface ClassTime {
  name: ClassKey;
  units: UnitKey[];
  time: number;
}

/** Units on the path of each class (L13-29), in the fixed class order of the `mix` key. */
export const PATHS: [ClassKey, UnitKey[]][] = [
  ['load', ['mem', 'reg', 'alu', 'mem', 'reg']],
  ['store', ['mem', 'reg', 'alu', 'mem']],
  ['rtype', ['mem', 'reg', 'alu', 'reg']],
  ['branch', ['mem', 'reg', 'alu']],
  ['jump', ['mem']],
  ['fpadd', ['mem', 'reg', 'fpadd', 'reg']],
  ['fpmul', ['mem', 'reg', 'fpmul', 'reg']],
];

/** Multicycle steps of the five integer classes (L16-12). */
export const MULTICYCLE_STEPS = [5, 4, 4, 3, 3];

/** Presets of datapath-timing as key bundles. l21-47 is the page B preset. */
export const TIMING_PRESETS: Record<string, Record<string, string>> = {
  'l13-28': { mem: '2', alu: '2', reg: '1', fpadd: '8', fpmul: '16', mix: '31,21,27,5,2,7,7' },
  'l18-4': { mem: '2', alu: '2', reg: '1' },
  'l21-47': { mem: '2', alu: '2', reg: '1', mix: '23,13,43,19,2' },
};

export function classTimes(d: Delays): ClassTime[] {
  const out: ClassTime[] = [];
  for (const [name, units] of PATHS) {
    if ((name === 'fpadd' || name === 'fpmul') && (d[name] === undefined || d[name] === null)) continue;
    const time = units.reduce((a, u) => a + (d[u] ?? 0), 0);
    out.push({ name, units, time });
  }
  return out;
}

/** Single cycle clock period: the longest path. */
export function fixedClock(times: number[]): number {
  return times.reduce((a, t) => Math.max(a, t), 0);
}

/** Average period of an ideal variable clock: sum(time x share); null when the lengths differ or the mix adds up to 0. */
export function variableAverage(times: number[], mix: number[]): number | null {
  if (times.length !== mix.length) return null;
  const total = mix.reduce((a, m) => a + m, 0);
  if (total <= 0) return null;
  return times.reduce((a, t, i) => a + t * mix[i], 0) / total;
}

/** Multicycle clock (the slowest unit), CPI with 5, 4, 4, 3, 3 steps and average time; null with FP classes or without a five class mix. */
export function multicycle(d: Delays, mix: number[] | null): { clock: number; cpi: number; avg: number } | null {
  if (d.fpadd != null || d.fpmul != null || !mix || mix.length !== 5) return null;
  const total = mix.reduce((a, m) => a + m, 0);
  if (total <= 0) return null;
  const clock = Math.max(d.mem, d.alu, d.reg);
  const cpi = MULTICYCLE_STEPS.reduce((a, s, i) => a + s * mix[i], 0) / total;
  return { clock, cpi, avg: cpi * clock };
}

/** Pipeline clock: the slowest stage. */
export function pipelineClock(d: Delays): number {
  return Math.max(d.mem, d.alu, d.reg);
}

/* ==== multicycle-stepper ==== */

export type McClass = 'lw' | 'sw' | 'r' | 'beq' | 'j';

export const MC_MNEMONICS = ['lw', 'sw', 'add', 'sub', 'and', 'or', 'slt', 'beq', 'j'];

/** FSM states per class (L16-10). */
export const MC_STATES: Record<McClass, number[]> = {
  lw: [0, 1, 2, 3, 4],
  sw: [0, 1, 2, 5],
  r: [0, 1, 6, 7],
  beq: [0, 1, 8],
  j: [0, 1, 9],
};

/** Signals asserted in each state (L16-10, checked against L16-20). */
const SIGNALS: string[][] = [
  ['MemRead', 'ALUSrcA = 0', 'IorD = 0', 'IRWrite', 'ALUSrcB = 01', 'ALUOp = 00', 'PCWrite', 'PCSource = 00'],
  ['ALUSrcA = 0', 'ALUSrcB = 11', 'ALUOp = 00'],
  ['ALUSrcA = 1', 'ALUSrcB = 10', 'ALUOp = 00'],
  ['MemRead', 'IorD = 1'],
  ['RegDst = 0', 'RegWrite', 'MemtoReg = 1'],
  ['MemWrite', 'IorD = 1'],
  ['ALUSrcA = 1', 'ALUSrcB = 00', 'ALUOp = 10'],
  ['RegDst = 1', 'RegWrite', 'MemtoReg = 0'],
  ['ALUSrcA = 1', 'ALUSrcB = 00', 'ALUOp = 01', 'PCWriteCond', 'PCSource = 01'],
  ['PCWrite', 'PCSource = 10'],
];

/** Register transfers of each state (L14-12; B uses IR[20-16], the slides' IR[20-15] is a typo). */
const RTL: string[][] = [
  ['IR = Memory[PC]', 'PC = PC + 4'],
  ['A = Reg[IR[25-21]]', 'B = Reg[IR[20-16]]', 'ALUOut = PC + (sign-extend(IR[15-0]) << 2)'],
  ['ALUOut = A + sign-extend(IR[15-0])'],
  ['MDR = Memory[ALUOut]'],
  ['Reg[IR[20-16]] = MDR'],
  ['Memory[ALUOut] = B'],
  ['ALUOut = A op B'],
  ['Reg[IR[15-11]] = ALUOut'],
  ['if (A == B) PC = ALUOut'],
  ['PC = PC[31-28] || (IR[25-0] << 2)'],
];

/** Microprogram labels of L16-26 (states 1, 4 and 7 have none). */
export const MC_LABELS: Record<number, string> = { 0: 'Fetch', 2: 'Mem1', 3: 'LW2', 5: 'SW2', 6: 'Rformat1', 8: 'BEQ1', 9: 'JUMP1' };

export const MC_PRESETS: Record<string, Record<string, string>> = {
  'l16-11': { seq: 'lw,lw,beq,add,sw' },
};

export function classOf(m: string): McClass | null {
  if (m === 'lw' || m === 'sw' || m === 'beq' || m === 'j') return m;
  if (m === 'add' || m === 'sub' || m === 'and' || m === 'or' || m === 'slt') return 'r';
  return null;
}

/** "lw, LW,beq" to mnemonics, with the tokens that are not one of MC_MNEMONICS. */
export function parseSeq(text: string): { seq: string[]; bad: string[] } {
  const seq: string[] = [];
  const bad: string[] = [];
  for (const raw of String(text).split(',')) {
    const t = raw.trim().toLowerCase();
    if (!t) continue;
    if (classOf(t)) seq.push(t);
    else bad.push(raw.trim());
  }
  return { seq, bad };
}

export interface McRow {
  cycle: number;
  index: number; // 1 based position of the instruction in the sequence
  mnemonic: string;
  step: number; // 1 IF, 2 ID, 3 EX, 4 MEM, 5 WB
  state: number;
}

/** Every clock cycle of the multicycle execution of a sequence. */
export function multicycleSchedule(seq: string[]): McRow[] {
  const rows: McRow[] = [];
  seq.forEach((m, i) => {
    const c = classOf(m);
    if (!c) return;
    MC_STATES[c].forEach((state, k) => rows.push({ cycle: rows.length + 1, index: i + 1, mnemonic: m, step: k + 1, state }));
  });
  return rows;
}

export function stateSignals(state: number): string[] {
  return SIGNALS[state] ? [...SIGNALS[state]] : [];
}

export function stateRtl(state: number): string[] {
  return RTL[state] ? [...RTL[state]] : [];
}

/* ==== pipeline-diagram ==== */

export type PipeKind = 'alu' | 'load' | 'store' | 'branch' | 'nop';

export interface PipeSrc {
  role: 'rs' | 'rt';
  reg: number;
  name: string; // the register as written, with "$"
}

export interface PipeInstr {
  text: string;
  op: string;
  kind: PipeKind;
  dst: number | null;
  dstName: string | null;
  src: PipeSrc[];
  label: string | null;
  target: string | null;
  targetIndex: number | null; // index of the target line; null when the label is not in the listing
  line: number; // 1 based line of the text
}

export type PipeErrorCode = 'empty' | 'long' | 'op' | 'operands' | 'reg' | 'dupLabel' | 'backward';

export const PIPE_MAX = 16;

const REG_NAMES: Record<string, number> = { zero: 0, at: 1, v0: 2, v1: 3, gp: 28, sp: 29, fp: 30, ra: 31, k0: 26, k1: 27, t8: 24, t9: 25 };
for (let i = 0; i < 4; i += 1) REG_NAMES[`a${i}`] = 4 + i;
for (let i = 0; i < 8; i += 1) REG_NAMES[`t${i}`] = 8 + i;
for (let i = 0; i < 8; i += 1) REG_NAMES[`s${i}`] = 16 + i;

/**
 * Register number of "$t0", "t0", "$8" or "8"; null when unknown. The slides'
 * "$t10" (L18-33) is not a MIPS register: t10 to t99 get the private numbers
 * 110 to 199, so the slide listing parses and never clashes with a real register.
 */
export function regOf(tok: string): number | null {
  const t = tok.trim().replace(/^\$/, '').toLowerCase();
  if (/^\d+$/.test(t)) return +t <= 31 ? +t : null;
  if (t in REG_NAMES) return REG_NAMES[t];
  const m = /^t([1-9]\d)$/.exec(t);
  return m ? 100 + +m[1] : null;
}

const ALU_OPS = ['add', 'sub', 'and', 'or', 'slt'];

/** One listing per preset (the slide's), and the options the preset sets. */
export const PIPE_PRESETS: Record<string, { listing: string; keys?: Record<string, string> }> = {
  'l18-42': { listing: 'lw $t0,10($t1)\nsw $t3,20($t4)\nadd $t5,$t6,$t7\nsub $t8,$t9,$t10' },
  'l18-12': { listing: 'add $s0,$t0,$t1\nsub $t2,$s0,$t3' },
  'l18-13': { listing: 'lw $s0,20($t1)\nsub $t2,$s0,$t3' },
  'l18-15a': { listing: 'lw $t0,0($t1)\nlw $t2,4($t1)\nsw $t2,0($t1)\nsw $t0,4($t1)' },
  'l18-15b': { listing: 'lw $t0,0($t1)\nlw $t2,4($t1)\nsw $t0,4($t1)\nsw $t2,0($t1)' },
  'l18-10': { listing: 'add $4,$5,$6\nbeq $1,$2,L\nlw $3,300($0)\nL: or $7,$8,$9', keys: { taken: '1' } },
  'l21-4': { listing: 'sub $2,$1,$3\nand $12,$2,$5\nor $13,$6,$2\nadd $14,$2,$2\nsw $15,100($2)' },
  'l21-15': { listing: 'sub $2,$1,$3\nand $4,$2,$5\nor $4,$4,$2\nadd $9,$4,$2' },
  'l21-20': { listing: 'lw $2,20($1)\nand $4,$2,$5\nor $8,$2,$6\nadd $9,$4,$2\nslt $1,$6,$7' },
  'l21-28': { listing: 'lw $2,20($1)\nand $4,$2,$5\nor $4,$4,$2\nadd $9,$4,$2\nslt $1,$6,$7' },
  'l21-37': { listing: 'beq $1,$3,L\nand $12,$2,$5\nor $13,$6,$2\nadd $14,$2,$2\nL: lw $4,50($7)', keys: { branch: 'mem', taken: '1' } },
  'l21-41': {
    listing: 'sub $10,$4,$8\nbeq $1,$3,L\nand $12,$2,$5\nor $13,$2,$6\nadd $14,$4,$2\nslt $15,$6,$7\nL: lw $4,50($7)',
    keys: { branch: 'id', taken: '1' },
  },
  'l21-44': { listing: 'add $1,$2,$3\nadd $4,$5,$6\nnop\nbeq $1,$4,L', keys: { branch: 'id' } },
  'l21-45': { listing: 'lw $1,0($2)\nadd $4,$5,$6\nbeq $1,$4,L', keys: { branch: 'id' } },
  'l21-46': { listing: 'lw $1,0($2)\nbeq $1,$0,L', keys: { branch: 'id' } },
};

/** The listing language of the widget's text area; `#` starts a comment. */
export function parseListing(text: string): { instrs: PipeInstr[] } | { error: PipeErrorCode; line: number } {
  const instrs: PipeInstr[] = [];
  const labels = new Map<string, number>();
  let pending: string | null = null;
  const lines = String(text).split('\n');
  for (let ln = 0; ln < lines.length; ln += 1) {
    let body = lines[ln].replace(/#.*$/, '').trim();
    const line = ln + 1;
    if (!body) continue;
    const lm = /^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/.exec(body);
    if (lm) {
      if (labels.has(lm[1]) || pending === lm[1]) return { error: 'dupLabel', line };
      if (pending !== null) labels.set(pending, instrs.length);
      pending = lm[1];
      body = lm[2].trim();
      if (!body) continue;
    }
    const om = /^([A-Za-z]+)\s*(.*)$/.exec(body);
    if (!om) return { error: 'op', line };
    const op = om[1].toLowerCase();
    const args = om[2].trim() === '' ? [] : om[2].split(',').map((a) => a.trim());
    const ins: PipeInstr = { text: body.replace(/\s+/g, ' '), op, kind: 'nop', dst: null, dstName: null, src: [], label: pending, target: null, targetIndex: null, line };
    const reg = (tok: string): { reg: number; name: string } | null => {
      const r = regOf(tok);
      return r === null ? null : { reg: r, name: tok.startsWith('$') ? tok : `$${tok}` };
    };
    if (ALU_OPS.includes(op)) {
      if (args.length !== 3) return { error: 'operands', line };
      const [d, s, t] = args.map(reg);
      if (!d || !s || !t) return { error: 'reg', line };
      ins.kind = 'alu';
      ins.dst = d.reg;
      ins.dstName = d.name;
      ins.src = [{ role: 'rs', ...s }, { role: 'rt', ...t }];
    } else if (op === 'lw' || op === 'sw') {
      if (args.length !== 2) return { error: 'operands', line };
      const mm = /^(-?\d+)?\s*\(\s*([^)\s]+)\s*\)$/.exec(args[1]);
      if (!mm) return { error: 'operands', line };
      const t = reg(args[0]);
      const base = reg(mm[2]);
      if (!t || !base) return { error: 'reg', line };
      if (op === 'lw') {
        ins.kind = 'load';
        ins.dst = t.reg;
        ins.dstName = t.name;
        ins.src = [{ role: 'rs', ...base }];
      } else {
        ins.kind = 'store';
        ins.src = [{ role: 'rs', ...base }, { role: 'rt', ...t }];
      }
    } else if (op === 'beq' || op === 'bne') {
      if (args.length !== 3 || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(args[2])) return { error: 'operands', line };
      const s = reg(args[0]);
      const t = reg(args[1]);
      if (!s || !t) return { error: 'reg', line };
      ins.kind = 'branch';
      ins.src = [{ role: 'rs', ...s }, { role: 'rt', ...t }];
      ins.target = args[2];
    } else if (op === 'nop') {
      if (args.length !== 0) return { error: 'operands', line };
    } else {
      return { error: 'op', line };
    }
    if (pending !== null) labels.set(pending, instrs.length);
    pending = null;
    instrs.push(ins);
    if (instrs.length > PIPE_MAX) return { error: 'long', line };
  }
  if (instrs.length === 0) return { error: 'empty', line: 1 };
  for (let i = 0; i < instrs.length; i += 1) {
    const ins = instrs[i];
    if (ins.kind !== 'branch' || ins.target === null) continue;
    const t = labels.get(ins.target);
    if (t === undefined) continue;
    if (t <= i) return { error: 'backward', line: ins.line };
    ins.targetIndex = t;
  }
  return { instrs };
}

export interface PipeOpts {
  forward: boolean;
  branch: 'id' | 'mem';
  taken: boolean;
}

export interface PipeRow {
  index: number; // line of the listing (0 based instruction index)
  text: string;
  kind: PipeKind;
  ifFirst: number;
  ifLast: number;
  idFirst: number | null;
  idLast: number | null;
  EX: number | null;
  MEM: number | null;
  WB: number | null;
  stalls: number;
  flushed: boolean;
  forwardA: string | null; // null: no forwarding unit in play (forwarding off, branch decided in ID, flushed)
  forwardB: string | null;
  hazards: string[];
  waitFor: number | null; // row (position in rows) whose result held this one in ID
  decided: number | null; // a taken branch: the cycle it is decided in
}

export interface PipeDep {
  row: number;
  from: number;
  reg: number;
  name: string;
  role: 'rs' | 'rt';
  cond: string; // 1a, 1b, 2a, 2b (L21-8)
}

export interface PipeResult {
  rows: PipeRow[];
  deps: PipeDep[];
  totalCycles: number;
  stallCycles: number;
  flushedCount: number;
  targetOutside: boolean; // a taken branch whose label is not in the listing
}

/** Cycle in which the consumer may hold its last ID cycle at the earliest, given one producer (timing rules 3 to 5). */
function needCycle(p: PipeRow, c: PipeKind, o: PipeOpts): number {
  const ex = p.EX as number;
  const mem = p.MEM as number;
  if (!o.forward) return p.WB as number;
  if (c === 'branch' && o.branch === 'id') return p.kind === 'load' ? mem + 1 : ex + 1;
  return p.kind === 'load' ? mem : ex;
}

function blankRow(ins: PipeInstr, index: number, ifFirst: number, ifLast: number): PipeRow {
  return {
    index,
    text: ins.text,
    kind: ins.kind,
    ifFirst,
    ifLast,
    idFirst: null,
    idLast: null,
    EX: null,
    MEM: null,
    WB: null,
    stalls: 0,
    flushed: false,
    forwardA: null,
    forwardB: null,
    hazards: [],
    waitFor: null,
    decided: null,
  };
}

/** The multiple clock cycle diagram of a listing (timing rules 1 to 8 of the proposal, section 2.10). */
export function pipelineSchedule(instrs: PipeInstr[], o: PipeOpts): PipeResult {
  const rows: PipeRow[] = [];
  const deps: PipeDep[] = [];
  const exec: number[] = [];
  let nextFetch = 1;
  let targetOutside = false;
  let i = 0;
  while (i < instrs.length) {
    const ins = instrs[i];
    const last = exec.length ? rows[exec[exec.length - 1]] : null;
    const ifFirst = nextFetch;
    const ifLast = Math.max(ifFirst, last ? (last.idLast as number) : 0);
    const row = blankRow(ins, i, ifFirst, ifLast);
    const pos = rows.length;
    const idFirst = ifLast + 1;
    let idLast = idFirst;
    for (const s of ins.src) {
      if (s.reg === 0) continue;
      let k = exec.length - 1;
      while (k >= 0 && instrs[rows[exec[k]].index].dst !== s.reg) k -= 1;
      if (k < 0) continue;
      const p = rows[exec[k]];
      const need = needCycle(p, ins.kind, o);
      if (need > idLast) {
        idLast = need;
        row.waitFor = exec[k];
      }
      const dist = exec.length - k;
      if (dist <= 2) {
        const cond = `${dist}${s.role === 'rs' ? 'a' : 'b'}`;
        row.hazards.push(cond);
        deps.push({ row: pos, from: exec[k], reg: s.reg, name: s.name, role: s.role, cond });
      }
    }
    row.idFirst = idFirst;
    row.idLast = idLast;
    row.EX = idLast + 1;
    row.MEM = idLast + 2;
    row.WB = idLast + 3;
    row.stalls = idLast - idFirst;
    if (o.forward && !(ins.kind === 'branch' && o.branch === 'id')) {
      const ex = row.EX;
      const inMem = exec.map((e) => rows[e]).find((r) => r.MEM === ex);
      const inWb = exec.map((e) => rows[e]).find((r) => r.WB === ex);
      const fwd = (role: 'rs' | 'rt'): string => {
        const s = ins.src.find((x) => x.role === role);
        if (!s || s.reg === 0) return '00';
        if (inMem && instrs[inMem.index].dst === s.reg) return '10';
        if (inWb && instrs[inWb.index].dst === s.reg) return '01';
        return '00';
      };
      row.forwardA = fwd('rs');
      row.forwardB = fwd('rt');
    }
    rows.push(row);
    exec.push(pos);
    nextFetch = ifLast + 1;
    if (ins.kind === 'branch' && o.taken) {
      const d = o.branch === 'id' ? idLast : (row.MEM as number);
      row.decided = d;
      let f = i + 1;
      let fetch = ifLast + 1;
      let first = true;
      while (f < instrs.length && fetch <= d) {
        const held = first ? Math.min(Math.max(fetch, idLast), d) : fetch;
        const fr = blankRow(instrs[f], f, fetch, held);
        fr.flushed = true;
        rows.push(fr);
        fetch = held + 1;
        f += 1;
        first = false;
      }
      nextFetch = d + 1;
      if (ins.targetIndex === null) {
        targetOutside = true;
        break;
      }
      i = ins.targetIndex;
      continue;
    }
    i += 1;
  }
  const totalCycles = rows.reduce((a, r) => Math.max(a, r.WB ?? r.ifLast), 0);
  return {
    rows,
    deps,
    totalCycles,
    stallCycles: rows.reduce((a, r) => a + r.stalls, 0),
    flushedCount: rows.filter((r) => r.flushed).length,
    targetOutside,
  };
}

export type StageName = 'IF' | 'ID' | 'EX' | 'MEM' | 'WB';
export const STAGES: StageName[] = ['IF', 'ID', 'EX', 'MEM', 'WB'];

/** Stage of one row in one cycle, or null. */
export function stageOf(r: PipeRow, c: number): StageName | null {
  if (c >= r.ifFirst && c <= r.ifLast) return 'IF';
  if (r.flushed) return null;
  if (c >= (r.idFirst as number) && c <= (r.idLast as number)) return 'ID';
  if (c === r.EX) return 'EX';
  if (c === r.MEM) return 'MEM';
  if (c === r.WB) return 'WB';
  return null;
}

/** What each stage holds in one cycle: a row position, "bubble" (empty between two instructions), or null. */
export function stageAt(rows: PipeRow[], cycle: number): Record<StageName, number | 'bubble' | null> {
  const out = {} as Record<StageName, number | 'bubble' | null>;
  for (const st of STAGES) {
    const here = rows.findIndex((r) => stageOf(r, cycle) === st);
    if (here >= 0) {
      out[st] = here;
      continue;
    }
    const cyclesIn = (r: PipeRow): number[] => {
      const cs: number[] = [];
      const hi = r.WB ?? r.ifLast;
      for (let c = r.ifFirst; c <= hi; c += 1) if (stageOf(r, c) === st) cs.push(c);
      return cs;
    };
    const before = rows.some((r) => cyclesIn(r).some((c) => c < cycle));
    const after = rows.some((r) => cyclesIn(r).some((c) => c > cycle));
    out[st] = before && after ? 'bubble' : null;
  }
  return out;
}

/* ==== twos-adder ==== */

export const ADDER_PRESETS: Record<string, Record<string, string>> = {
  'l7-9a': { a: '0101', b: '0001', op: 'add' },
  'l7-9b': { a: '0110', b: '0101', op: 'add' },
  'l7-9c': { a: '1011', b: '0111', op: 'add' },
  'l7-9d': { a: '1001', b: '1010', op: 'add' },
  'l7-9e': { a: '1111', b: '1110', op: 'add' },
  'l10-9a': { a: '0101', b: '0110', op: 'sub' },
  'l10-9b': { a: '1001', b: '0110', op: 'sub' },
};

export type AdderError = 'bits' | 'width' | 'length';

export interface AdderResult {
  bUsed: string;
  carries: number[]; // n + 1 entries, carry into bit 0 first
  result: string;
  carryOut: number;
  carryIntoMsb: number;
  overflow: number;
  zero: number;
  setBit: number;
  signed: [number, number, number];
  unsigned: [number, number, number];
}

function unsignedOf(bits: string): number {
  return parseInt(bits, 2);
}

function signedOf(bits: string): number {
  const u = unsignedOf(bits);
  return bits[0] === '1' ? u - 2 ** bits.length : u;
}

/** The ripple carry adder of L10-7 and L10-8: subtraction inverts b and sets the carry into bit 0. */
export function addBits(a: string, b: string, op: 'add' | 'sub'): AdderResult | { error: AdderError } {
  if (!/^[01]+$/.test(a) || !/^[01]+$/.test(b)) return { error: 'bits' };
  if (a.length !== b.length) return { error: 'length' };
  const n = a.length;
  if (n < 2 || n > 16) return { error: 'width' };
  const bUsed = op === 'sub' ? b.replace(/[01]/g, (x) => (x === '0' ? '1' : '0')) : b;
  const carries = [op === 'sub' ? 1 : 0];
  const out: string[] = new Array(n);
  for (let k = 0; k < n; k += 1) {
    const pos = n - 1 - k;
    const s = +a[pos] + +bUsed[pos] + carries[k];
    out[pos] = String(s & 1);
    carries.push(s >> 1);
  }
  const result = out.join('');
  const carryOut = carries[n];
  const carryIntoMsb = carries[n - 1];
  const overflow = carryOut ^ carryIntoMsb;
  return {
    bUsed,
    carries,
    result,
    carryOut,
    carryIntoMsb,
    overflow,
    zero: /^0+$/.test(result) ? 1 : 0,
    setBit: +result[0] ^ overflow,
    signed: [signedOf(a), signedOf(b), signedOf(result)],
    unsigned: [unsignedOf(a), unsignedOf(b), unsignedOf(result)],
  };
}

/* ==== mul-div-stepper ==== */

export const MULDIV_PRESETS: Record<string, Record<string, string>> = {
  'l7-11': { op: 'mul', a: '8', b: '9', bits: '4' },
  'l7-14': { op: 'div', a: '74', b: '8', bits: '4' },
};

export type MulDivError = 'bits' | 'mulRange' | 'divZero' | 'divisorRange' | 'dividendRange' | 'quotientRange';

function bin(v: number, width: number): string {
  return v.toString(2).padStart(width, '0');
}

export interface MulRow {
  rep: number;
  added: boolean;
  product: string; // 2n bits after the repetition (row 0: the start)
}

/** Shift-add multiplier of L7-12: rows[0] is the start, then one row per repetition. */
export function multiplySteps(a: number, b: number, n: number): { rows: MulRow[]; result: number } | { error: MulDivError } {
  if (!Number.isInteger(n) || n < 2 || n > 8) return { error: 'bits' };
  const lim = 2 ** n;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a >= lim || b >= lim) return { error: 'mulRange' };
  let p = b;
  const rows: MulRow[] = [{ rep: 0, added: false, product: bin(p, 2 * n) }];
  for (let rep = 1; rep <= n; rep += 1) {
    const added = (p & 1) === 1;
    if (added) p += a * lim; // the left half plus the multiplicand; the carry lands in bit 2n
    p = Math.floor(p / 2);
    rows.push({ rep, added, product: bin(p, 2 * n) });
  }
  return { rows, result: p };
}

export interface DivRow {
  rep: number;
  diff: number; // Remainder minus Divisor, before any restore
  restored: boolean;
  remainder: string;
  quotient: string;
  divisor: string;
}

/** Restoring divider of L7-16 (first version): n + 1 repetitions on a 2n-bit Remainder and Divisor. */
export function divideSteps(
  dividend: number,
  divisor: number,
  n: number,
): { start: { remainder: string; quotient: string; divisor: string }; rows: DivRow[]; quotient: number; remainder: number } | { error: MulDivError } {
  if (!Number.isInteger(n) || n < 2 || n > 8) return { error: 'bits' };
  const lim = 2 ** n;
  if (!Number.isInteger(divisor) || divisor === 0) return { error: 'divZero' };
  if (divisor < 0 || divisor >= lim) return { error: 'divisorRange' };
  if (!Number.isInteger(dividend) || dividend < 0 || dividend >= lim * lim) return { error: 'dividendRange' };
  if (dividend >= divisor * lim) return { error: 'quotientRange' };
  let r = dividend;
  let d = divisor * lim;
  let q = 0;
  const start = { remainder: bin(r, 2 * n), quotient: bin(q, n), divisor: bin(d, 2 * n) };
  const rows: DivRow[] = [];
  for (let rep = 1; rep <= n + 1; rep += 1) {
    const diff = r - d;
    const restored = diff < 0;
    if (!restored) r = diff;
    q = ((q << 1) | (restored ? 0 : 1)) & (lim - 1);
    d = Math.floor(d / 2);
    rows.push({ rep, diff, restored, remainder: bin(r, 2 * n), quotient: bin(q, n), divisor: bin(d, 2 * n) });
  }
  return { start, rows, quotient: q, remainder: r };
}
