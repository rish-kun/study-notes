// Pure logic of the tm-run widget (no React), so logic.check.ts can test it
// with plain node. A machine has k tapes; each rule reads one symbol per tape,
// writes one per tape and moves each head L, R or S (stay). The blank is "B",
// as on the slides.
//
// Tape model. TM1-5: "If the tape head ever tries to move left from the
// leftmost cell, then it stays at its current position" (a left end). TM2-3:
// "the Turing machine begins with an infinite tape of blank symbols with the
// input written at some location" (blanks on both sides). The TM2 and TM3
// machines move left until they read a blank left of the input, so they need
// the TM2-3 tape; on a tape with a left end they never halt. Each preset
// carries the tape of its own lecture; the widget lets the reader switch.

export const BLANK = 'B';

export type Move = 'L' | 'R' | 'S';
export type TapeModel = 'left-end' | 'two-way';

export interface Rule {
  from: string;
  read: string[];
  to: string;
  write: string[];
  move: Move[];
  /** true for the move into q_R that a missing transition stands for (not drawn on the slide) */
  missing?: boolean;
}

export interface Machine {
  id: PresetId;
  tapes: number;
  states: string[];
  start: string;
  accept: string;
  reject: string | null;
  input: string[];
  tapeAlphabet: string[];
  model: TapeModel;
  defaultInput: string;
  rules: Rule[];
}

export type PresetId = 'tm1-anbn' | 'tm2-eq01' | 'tm3-pal';
export const PRESET_IDS: PresetId[] = ['tm1-anbn', 'tm2-eq01', 'tm3-pal'];
export const DEFAULT_PRESET: PresetId = 'tm1-anbn';

/** One tape: cells[i] holds the cell at position origin + i. */
export interface Tape {
  origin: number;
  cells: string[];
  head: number;
}

export interface Config {
  state: string;
  tapes: Tape[];
}

/** Rows of a single tape table: "state: read -> to, write, move". */
function r1(from: string, read: string, to: string, write: string, move: Move): Rule {
  return { from, read: [read], to, write: [write], move: [move] };
}
/** Two tape rule: reads "01", writes "0B", moves "RL". */
function r2(from: string, read: string, to: string, write: string, move: string): Rule {
  return { from, read: read.split(''), to, write: write.split(''), move: move.split('') as Move[] };
}

// TM1-18 table (and the TM1-17 diagram): L = {a^n b^n | n >= 1}.
const TM1: Machine = {
  id: 'tm1-anbn',
  tapes: 1,
  states: ['A', 'B', 'C', 'D', 'E'],
  start: 'A',
  accept: 'E',
  reject: null,
  input: ['a', 'b'],
  tapeAlphabet: ['a', 'b', 'X', 'Y', 'B'],
  model: 'left-end',
  defaultInput: 'aabb',
  rules: [
    r1('A', 'a', 'B', 'X', 'R'),
    r1('A', 'Y', 'D', 'Y', 'R'),
    r1('B', 'a', 'B', 'a', 'R'),
    r1('B', 'b', 'C', 'Y', 'L'),
    r1('B', 'Y', 'B', 'Y', 'R'),
    r1('C', 'a', 'C', 'a', 'L'),
    r1('C', 'X', 'A', 'X', 'R'),
    r1('C', 'Y', 'C', 'Y', 'L'),
    r1('D', 'Y', 'D', 'Y', 'R'),
    r1('D', 'B', 'E', 'B', 'R'),
  ],
};

// TM2-11 diagram: L = {w in {0,1}* | w has as many 0s as 1s}.
const TM2: Machine = {
  id: 'tm2-eq01',
  tapes: 1,
  states: ['A', 'B', 'C', 'D', 'E'],
  start: 'A',
  accept: 'E',
  reject: null,
  input: ['0', '1'],
  tapeAlphabet: ['0', '1', 'X', 'B'],
  model: 'two-way',
  defaultInput: '0110',
  rules: [
    r1('A', 'X', 'A', 'X', 'R'),
    r1('A', '0', 'B', 'X', 'R'),
    r1('A', '1', 'D', 'X', 'R'),
    r1('A', 'B', 'E', 'B', 'R'),
    r1('B', 'X', 'B', 'X', 'R'),
    r1('B', '0', 'B', '0', 'R'),
    r1('B', '1', 'C', 'X', 'L'),
    r1('D', '1', 'D', '1', 'R'),
    r1('D', 'X', 'D', 'X', 'R'),
    r1('D', '0', 'C', 'X', 'L'),
    r1('C', '1', 'C', '1', 'L'),
    r1('C', 'X', 'C', 'X', 'L'),
    r1('C', '0', 'C', '0', 'L'),
    r1('C', 'B', 'A', 'B', 'R'),
  ],
};

// TM3-14 diagram: two tapes, binary palindromes ("-" on the slide is S).
const TM3: Machine = {
  id: 'tm3-pal',
  tapes: 2,
  states: ['q0', 'q1', 'q2', 'qA', 'qR'],
  start: 'q0',
  accept: 'qA',
  reject: 'qR',
  input: ['0', '1'],
  tapeAlphabet: ['0', '1', 'B'],
  model: 'two-way',
  defaultInput: '0110',
  rules: [
    r2('q0', '0B', 'q0', '00', 'RR'),
    r2('q0', '1B', 'q0', '11', 'RR'),
    r2('q0', 'BB', 'q1', 'BB', 'LS'),
    r2('q1', '0B', 'q1', '0B', 'LS'),
    r2('q1', '1B', 'q1', '1B', 'LS'),
    r2('q1', 'BB', 'q2', 'BB', 'RL'),
    r2('q2', '00', 'q2', '0B', 'RL'),
    r2('q2', '11', 'q2', '1B', 'RL'),
    r2('q2', 'BB', 'qA', 'BB', 'RR'),
    r2('q2', '01', 'qR', '01', 'SS'),
    r2('q2', '10', 'qR', '10', 'SS'),
  ],
};

export const MACHINES: Record<PresetId, Machine> = { 'tm1-anbn': TM1, 'tm2-eq01': TM2, 'tm3-pal': TM3 };

export function isPresetId(v: string | undefined): v is PresetId {
  return v !== undefined && (PRESET_IDS as string[]).includes(v);
}

/* ==== input ==== */

export interface ParsedInput {
  ok: boolean;
  word: string;
  bad: string[];
}

/** The input box: "e" or nothing is the empty string; spaces are ignored. */
export function parseInput(m: Machine, text: string): ParsedInput {
  const t = String(text).replace(/\s+/g, '');
  if (t === '' || t === 'e' || t === 'ε') return { ok: true, word: '', bad: [] };
  const bad: string[] = [];
  for (const ch of t) if (!m.input.includes(ch) && !bad.includes(ch)) bad.push(ch);
  return { ok: bad.length === 0, word: bad.length ? '' : t, bad };
}

/* ==== running ==== */

export function startConfig(m: Machine, word: string): Config {
  const tapes: Tape[] = [];
  for (let k = 0; k < m.tapes; k++) tapes.push({ origin: 0, cells: k === 0 ? word.split('') : [], head: 0 });
  return { state: m.start, tapes };
}

export function readCell(t: Tape, pos: number): string {
  const i = pos - t.origin;
  return i >= 0 && i < t.cells.length ? t.cells[i] : BLANK;
}

function writeCell(t: Tape, pos: number, sym: string): Tape {
  const cells = t.cells.slice();
  let origin = t.origin;
  let i = pos - origin;
  while (i < 0) {
    cells.unshift(BLANK);
    origin -= 1;
    i += 1;
  }
  while (i >= cells.length) cells.push(BLANK);
  cells[i] = sym;
  return { origin, cells, head: t.head };
}

/** The symbols under the heads. */
export function readHeads(c: Config): string[] {
  return c.tapes.map((t) => readCell(t, t.head));
}

/** The rule that fires from c, or null when none is defined. */
export function ruleFor(m: Machine, c: Config): Rule | null {
  const read = readHeads(c);
  return m.rules.find((r) => r.from === c.state && r.read.every((s, k) => s === read[k])) || null;
}

/**
 * The reject state. The TM1 and TM2 machines draw none: a pair with no
 * transition (a Halt cell of TM1-18) sends the machine into q_R in one more
 * counted move, as the notes of parts 20 and 21 count it, so the widget names
 * that state qR too.
 */
export const IMPLICIT_REJECT = 'qR';
export function rejectState(m: Machine): string {
  return m.reject ?? IMPLICIT_REJECT;
}

export function isHalting(m: Machine, state: string): boolean {
  return state === m.accept || state === rejectState(m);
}

/**
 * The move into q_R when no transition is defined. The notes (part 21) write
 * it as delta(p, X) = (q_R, X, R): the same symbol back, the head one cell right.
 */
export function missingRule(m: Machine, c: Config): Rule {
  const read = readHeads(c);
  return { from: c.state, read, to: rejectState(m), write: read.slice(), move: read.map(() => 'R' as Move), missing: true };
}

/** One step: apply the rule; on a left end a move L from cell 0 stays put. */
export function apply(c: Config, r: Rule, model: TapeModel): Config {
  const tapes = c.tapes.map((t, k) => {
    const w = writeCell(t, t.head, r.write[k]);
    let head = t.head + (r.move[k] === 'L' ? -1 : r.move[k] === 'R' ? 1 : 0);
    if (model === 'left-end' && head < 0) head = 0;
    return { ...w, head };
  });
  return { state: r.to, tapes };
}

export type Outcome = 'accept' | 'reject-state' | 'reject-none' | 'running';

export interface Trace {
  configs: Config[];
  /**
   * rules[i] takes configs[i] to configs[i + 1]; a rule with `missing` is the
   * counted move into q_R when configs[i] has no transition (outcome
   * 'reject-none', always last)
   */
  rules: Rule[];
  outcome: Outcome;
}

export const STEP_CAP = 1000;

/**
 * Run from the start configuration until the machine halts or `cap` steps have
 * been taken. A missing transition is one more step, into q_R ('reject-none');
 * an explicit transition into the reject state is 'reject-state'.
 */
export function run(m: Machine, word: string, model: TapeModel = m.model, cap = STEP_CAP): Trace {
  const configs: Config[] = [startConfig(m, word)];
  const rules: Rule[] = [];
  for (;;) {
    const c = configs[configs.length - 1];
    if (c.state === m.accept) return { configs, rules, outcome: 'accept' };
    if (c.state === rejectState(m)) return { configs, rules, outcome: rules.length && rules[rules.length - 1].missing ? 'reject-none' : 'reject-state' };
    if (rules.length >= cap) return { configs, rules, outcome: 'running' };
    const r = ruleFor(m, c) ?? missingRule(m, c);
    rules.push(r);
    configs.push(apply(c, r, model));
  }
}

/* ==== display ==== */

/** First and last position worth showing: the written cells, the head, and the input. */
export function span(t: Tape, model: TapeModel): { lo: number; hi: number } {
  let lo = Infinity;
  let hi = -Infinity;
  t.cells.forEach((s, i) => {
    if (s !== BLANK) {
      lo = Math.min(lo, t.origin + i);
      hi = Math.max(hi, t.origin + i);
    }
  });
  lo = Math.min(lo, t.head);
  hi = Math.max(hi, t.head);
  if (model === 'left-end') lo = 0;
  return { lo, hi };
}

/**
 * The configuration uqv of one tape: uv is the tape from the leftmost written
 * cell (cell 0 on a tape with a left end) to the rightmost written cell, and the
 * head is on the first symbol of v. Blanks inside that stretch, and the blank
 * under the head, are written B.
 */
export function configString(c: Config, model: TapeModel, tape = 0): { u: string; q: string; v: string } {
  const t = c.tapes[tape];
  const { lo, hi } = span(t, model);
  let u = '';
  let v = '';
  for (let p = lo; p <= hi; p++) {
    if (p < t.head) u += readCell(t, p);
    else v += readCell(t, p);
  }
  return { u, q: c.state, v };
}

/** "δ(A, a) = (B, X, R)"; with k tapes "δ(q2, 0, 0) = (q2, 0, B, R, L)". */
export function deltaString(r: Rule): string {
  return `δ(${[r.from, ...r.read].join(', ')}) = (${[r.to, ...r.write, ...r.move].join(', ')})`;
}

/** Cells shown for a tape: one blank of margin on each open side. */
export function tapeWindow(t: Tape, model: TapeModel): { pos: number; sym: string }[] {
  const { lo, hi } = span(t, model);
  const from = model === 'left-end' ? 0 : lo - 1;
  const to = Math.max(hi + 1, from + 4);
  const out: { pos: number; sym: string }[] = [];
  for (let p = from; p <= to; p++) out.push({ pos: p, sym: readCell(t, p) });
  return out;
}

/** step key: "end" is -1; a number is clamped later to the trace. */
export function parseStep(v: string | undefined): number {
  if (v === 'end') return -1;
  return v !== undefined && /^\d+$/.test(v) ? Number(v) : 0;
}

/** The step shown: -1 means the last configuration of the trace. */
export function clampStep(step: number, tr: Trace): number {
  const last = tr.configs.length - 1;
  return step < 0 || step > last ? last : step;
}
