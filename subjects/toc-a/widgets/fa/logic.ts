// Pure logic of the fa pack (no React), so logic.check.ts can test it with
// plain node: the preset automata of the slides, running a DFA or an NFA with
// epsilon moves, the subset construction move by move, DFA minimization by
// k-equivalence, and the geometry of the state diagrams.
//
// Machines are read from the slide images and checked against
// WRITING_BRIEF.md section 7. The L1-18 machine is the corrected one: the
// slide labels the edge q1 to q0 with 0, which leaves q1 two moves on 0 and
// none on 1; it must be 1 (from remainder 1, appending 1 gives 2 * 1 + 1 = 3).

export const EPS = 'ε';

export type Kind = 'dfa' | 'nfa';

/** Grid positions of the states (x to the right, y down) and the drawing hints. */
export interface Layout {
  pos: Record<string, [number, number]>;
  /** "from>to": curvature of that edge (positive bends to the left of travel). */
  bend?: Record<string, number>;
  /** state: angle of its self loop in degrees (0 right, 90 down); default -90 (up). */
  loop?: Record<string, number>;
  /** "from>to": where along the edge its label sits (0 start, 1 end); default 0.5. */
  labelAt?: Record<string, number>;
}

export interface FA {
  id: string;
  kind: Kind;
  states: string[];
  alphabet: string[];
  start: string;
  accept: string[];
  /** delta[state][symbol or EPS] = targets, in the order of states */
  delta: Record<string, Record<string, string[]>>;
  defaultInput: string;
  layout: Layout;
}

const UP = -90;
const DOWN = 90;
const RIGHT = 0;

/** rows: state -> symbol -> targets separated by spaces. */
function fa(
  id: string,
  kind: Kind,
  states: string,
  alphabet: string,
  start: string,
  accept: string,
  rows: Record<string, Record<string, string>>,
  defaultInput: string,
  layout: Layout,
): FA {
  const st = states.split(' ');
  const delta: Record<string, Record<string, string[]>> = {};
  for (const s of st) {
    delta[s] = {};
    for (const [sym, to] of Object.entries(rows[s] || {})) delta[s][sym] = to.split(' ').filter(Boolean);
  }
  return { id, kind, states: st, alphabet: alphabet.split(' '), start, accept: accept.split(' '), delta, defaultInput, layout };
}

/* ==== the machines of the slides ==== */

// L1-8: binary numbers divisible by 4; a state holds the last two bits.
const L1_DIV4 = fa(
  'l1-div4', 'dfa', '00 01 10 11', '0 1', '00', '00',
  { '00': { 0: '00', 1: '01' }, '01': { 0: '10', 1: '11' }, '10': { 0: '00', 1: '01' }, '11': { 0: '10', 1: '11' } },
  '1100',
  { pos: { '00': [0, 0], '01': [2, 0], '10': [0, 1.7], '11': [2, 1.7] }, loop: { '00': UP, '11': DOWN } },
);

// L1-18, corrected: binary numbers divisible by 3; state qi holds the remainder i.
const L1_MOD3 = fa(
  'l1-mod3', 'dfa', 'q0 q1 q2', '0 1', 'q0', 'q0',
  { q0: { 0: 'q0', 1: 'q1' }, q1: { 0: 'q2', 1: 'q0' }, q2: { 0: 'q1', 1: 'q2' } },
  '110',
  { pos: { q0: [0, 0], q1: [1.6, 0], q2: [3.2, 0] } },
);

// L1-16: strings that begin and end with the same symbol, plus ε: the slide
// draws q0 with a double circle (accepting) and its state table says "q0: epsilon".
const L1_SAME = fa(
  'l1-same-ends', 'dfa', 'q0 q1 q2 q3 q4', '0 1', 'q0', 'q0 q1 q2',
  {
    q0: { 0: 'q1', 1: 'q2' },
    q1: { 0: 'q1', 1: 'q3' },
    q2: { 0: 'q4', 1: 'q2' },
    q3: { 0: 'q1', 1: 'q3' },
    q4: { 0: 'q4', 1: 'q2' },
  },
  '0110',
  { pos: { q0: [0, 0.9], q1: [1.3, 0], q3: [2.8, 0], q2: [1.3, 1.8], q4: [2.8, 1.8] }, loop: { q2: DOWN, q4: DOWN } },
);

// L1-20: strings with no 11; q2 is the dead (dump) state.
const L1_NO11 = fa(
  'l1-no11', 'dfa', 'q0 q1 q2', '0 1', 'q0', 'q0 q1',
  { q0: { 0: 'q0', 1: 'q1' }, q1: { 0: 'q0', 1: 'q2' }, q2: { 0: 'q2', 1: 'q2' } },
  '0101',
  { pos: { q0: [0, 0], q1: [1.6, 0], q2: [3.2, 0] } },
);

// L4-3: the NFA A, B, C with the move B to C on epsilon.
const L4_ABC = fa(
  'l4-abc', 'nfa', 'A B C', '0 1', 'A', 'C',
  { A: { 0: 'A', 1: 'A B' }, B: { [EPS]: 'C' }, C: { 0: 'B C', 1: 'A C' } },
  '010',
  { pos: { A: [0, 0], B: [1.5, 0], C: [3, 0] }, bend: { 'C>A': 0.2 } },
);

// L4-4 (Sipser N1): strings that contain 11 or 101.
const L4_TREE = fa(
  'l4-tree', 'nfa', 'q1 q2 q3 q4', '0 1', 'q1', 'q4',
  { q1: { 0: 'q1', 1: 'q1 q2' }, q2: { [EPS]: 'q3', 0: 'q3' }, q3: { 1: 'q4' }, q4: { 0: 'q4', 1: 'q4' } },
  '010110',
  { pos: { q1: [0, 0], q2: [1.5, 0], q3: [3, 0], q4: [4.5, 0] } },
);

// L4-9: the third last symbol is 1.
const L4_THIRD = fa(
  'l4-third-last', 'nfa', 'q0 q1 q2 q3', '0 1', 'q0', 'q3',
  { q0: { 0: 'q0', 1: 'q0 q1' }, q1: { 0: 'q2', 1: 'q2' }, q2: { 0: 'q3', 1: 'q3' }, q3: {} },
  '0100',
  { pos: { q0: [0, 0], q1: [1.5, 0], q2: [3, 0], q3: [4.5, 0] } },
);

// L5-4 (Sipser example 1.41): the NFA 1, 2, 3 over a, b.
const L5_SIPSER = fa(
  'l5-sipser', 'nfa', '1 2 3', 'a b', '1', '1',
  { 1: { b: '2', [EPS]: '3' }, 2: { a: '2 3', b: '3' }, 3: { a: '1' } },
  'baa',
  { pos: { 1: [1, 0], 2: [0, 1.5], 3: [2, 1.5] }, loop: { 2: 180 } },
);

// L5-6, left: 0 a to 1, 1 loops a, 1 b to 2, 2 loops b, 2 epsilon to 0; accept 2.
const L5_PRAC1 = fa(
  'l5-prac1', 'nfa', '0 1 2', 'a b', '0', '2',
  { 0: { a: '1' }, 1: { a: '1', b: '2' }, 2: { b: '2', [EPS]: '0' } },
  'aabab',
  { pos: { 0: [0, 0], 1: [1.5, 0], 2: [3, 0] }, bend: { '2>0': 0.2 } },
);

// L5-6, right: 0 a to 1, 0 b to 2, 1 loops a, 1 epsilon to 3, 3 loops b,
// 2 loops b, 2 epsilon to 4, 4 loops a; accept 3 and 4.
const L5_PRAC2 = fa(
  'l5-prac2', 'nfa', '0 1 2 3 4', 'a b', '0', '3 4',
  { 0: { a: '1', b: '2' }, 1: { a: '1', [EPS]: '3' }, 2: { b: '2', [EPS]: '4' }, 3: { b: '3' }, 4: { a: '4' } },
  'aabb',
  { pos: { 0: [0, 1], 1: [1.5, 0], 3: [3, 0], 2: [1.5, 2], 4: [3, 2] }, loop: { 2: DOWN, 4: DOWN } },
);

// L10-5: four state DFA; q0 and q2 are equivalent (minimal DFA on L10-6).
const L10_5 = fa(
  'l10-5', 'dfa', 'q0 q1 q2 q3', '0 1', 'q0', 'q3',
  { q0: { 0: 'q1', 1: 'q3' }, q1: { 0: 'q2', 1: 'q1' }, q2: { 0: 'q1', 1: 'q3' }, q3: { 0: 'q3', 1: 'q1' } },
  '',
  { pos: { q0: [0, 0], q1: [1.6, 0], q3: [3.2, 0], q2: [2.4, 1.3] }, bend: { 'q0>q3': 0.27, 'q1>q2': 0.2, 'q2>q1': 0.2 }, loop: { q3: RIGHT } },
);

// L10-12: three state DFA; q1 and q2 are equivalent (strings of even length).
const L10_12 = fa(
  'l10-12', 'dfa', 'q0 q1 q2', '0 1', 'q0', 'q0',
  { q0: { 0: 'q1', 1: 'q2' }, q1: { 0: 'q0', 1: 'q0' }, q2: { 0: 'q0', 1: 'q0' } },
  '',
  { pos: { q0: [0, 0.8], q1: [1.7, 0], q2: [1.7, 1.6] }, labelAt: { 'q1>q0': 0.3, 'q0>q2': 0.7 } },
);

// L10-18: the eight state DFA of Hopcroft, Motwani and Ullman; q3 is unreachable.
const L10_18 = fa(
  'l10-18', 'dfa', 'q0 q1 q2 q3 q4 q5 q6 q7', '0 1', 'q0', 'q2',
  {
    q0: { 0: 'q1', 1: 'q5' },
    q1: { 0: 'q6', 1: 'q2' },
    q2: { 0: 'q0', 1: 'q2' },
    q3: { 0: 'q2', 1: 'q6' },
    q4: { 0: 'q7', 1: 'q5' },
    q5: { 0: 'q2', 1: 'q6' },
    q6: { 0: 'q6', 1: 'q4' },
    q7: { 0: 'q6', 1: 'q2' },
  },
  '',
  {
    pos: { q0: [0, 0], q1: [1, 0], q2: [2, 0], q3: [3, 0], q4: [0, 1.4], q5: [1, 1.4], q6: [2, 1.4], q7: [3, 1.4] },
    bend: { 'q2>q0': -0.2, 'q6>q4': 0.27, 'q4>q7': -0.3 },
    loop: { q6: 50 },
    labelAt: { 'q1>q6': 0.3, 'q5>q2': 0.3, 'q3>q6': 0.3, 'q7>q2': 0.3 },
  },
);

// L10-23: the practice DFA over a, b; q4 is dead.
const L10_23 = fa(
  'l10-23', 'dfa', 'q0 q1 q2 q3 q4', 'a b', 'q0', 'q0 q2',
  { q0: { a: 'q1', b: 'q3' }, q1: { a: 'q2', b: 'q4' }, q2: { a: 'q1', b: 'q3' }, q3: { a: 'q4', b: 'q0' }, q4: { a: 'q4', b: 'q4' } },
  '',
  { pos: { q0: [0, 1], q1: [1.5, 0], q2: [3, 0], q3: [1.5, 2], q4: [3, 2] }, loop: { q4: DOWN }, labelAt: { 'q1>q4': 0.25, 'q2>q3': 0.25 } },
);

export const FAS: Record<string, FA> = Object.fromEntries(
  [L1_DIV4, L1_MOD3, L1_SAME, L1_NO11, L4_ABC, L4_TREE, L4_THIRD, L5_SIPSER, L5_PRAC1, L5_PRAC2, L10_5, L10_12, L10_18, L10_23].map((m) => [m.id, m]),
);

/** Presets of each widget, in menu order, and the one shown with no keys. */
export const RUN_IDS = ['l1-div4', 'l1-mod3', 'l1-same-ends', 'l1-no11', 'l4-abc', 'l4-tree', 'l4-third-last', 'l5-sipser'];
export const RUN_DEFAULT = 'l4-tree';
export const SUBSET_IDS = ['l5-sipser', 'l5-prac1', 'l5-prac2', 'l4-tree'];
export const SUBSET_DEFAULT = 'l5-sipser';
export const MIN_IDS = ['l10-5', 'l10-12', 'l10-18', 'l10-23'];
export const MIN_DEFAULT = 'l10-18';

/** Layouts of the subset DFAs, keyed by subset name; they follow L5-5 where the slide draws one. */
export const SUBSET_LAYOUTS: Record<string, Layout> = {
  'l5-sipser': {
    pos: { '{1,3}': [0, 0], '{3}': [1.5, 0], '∅': [3, 0], '{2}': [0, 1.3], '{2,3}': [1.5, 1.3], '{1,2,3}': [3, 1.3] },
    loop: { '{1,2,3}': DOWN },
    labelAt: { '{2}>{3}': 0.65 },
  },
  'l5-prac1': { pos: { '{0}': [0, 0], '{1}': [1.5, 0], '{0,2}': [3, 0], '∅': [0, 1.3] }, loop: { '∅': DOWN } },
  'l5-prac2': {
    pos: { '{0}': [0, 1], '{1,3}': [1.5, 0], '{3}': [3, 0], '{2,4}': [1.5, 2], '{4}': [3, 2], '∅': [4.3, 1] },
    loop: { '{2,4}': DOWN, '{4}': DOWN, '∅': RIGHT },
  },
  'l4-tree': {
    pos: { '{q1}': [0, 0], '{q1,q2,q3}': [1.4, 0], '{q1,q2,q3,q4}': [3, 0], '{q1,q3}': [1.4, 1.4], '{q1,q3,q4}': [3, 1.4], '{q1,q4}': [4.6, 1.4] },
    labelAt: { '{q1,q3}>{q1,q2,q3,q4}': 0.3, '{q1,q4}>{q1,q2,q3,q4}': 0.6 },
    loop: { '{q1,q4}': DOWN },
  },
};

/** Layouts of the minimal DFAs, keyed by the merged state names. */
export const MIN_LAYOUTS: Record<string, Layout> = {
  'l10-5': { pos: { '[q0q2]': [0, 0], q1: [1.6, 0], q3: [3.2, 0] }, bend: { '[q0q2]>q3': 0.27 }, loop: { q3: RIGHT } },
  'l10-12': { pos: { q0: [0, 0], '[q1q2]': [1.7, 0] } },
  'l10-18': {
    pos: { '[q0q4]': [0, 0.75], '[q1q7]': [1.5, 0], '[q3q5]': [1.5, 1.5], q2: [3, 0], q6: [3, 1.5] },
    bend: { 'q2>[q0q4]': -0.22, 'q6>[q0q4]': 0.22 },
    labelAt: { '[q1q7]>q6': 0.3, '[q3q5]>q2': 0.3 },
    loop: { q2: RIGHT, q6: RIGHT },
  },
  'l10-23': { pos: { '[q0q2]': [0, 1], q1: [1.5, 0], q3: [1.5, 2], q4: [3, 1] }, loop: { q4: RIGHT } },
};

export function isId(list: string[], v: string | undefined): v is string {
  return v !== undefined && list.includes(v);
}

/** "{name}" fields of a draft string filled in. */
export function fill(t: string, v: Record<string, string | number>): string {
  return t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
}

/* ==== sets of states ==== */

/** The set in the order of m.states, without repeats. */
export function norm(m: FA, set: Iterable<string>): string[] {
  const s = new Set(set);
  return m.states.filter((q) => s.has(q));
}

/** "{1,3}", "∅"; a DFA state in a run is shown without braces by the widget. */
export function setName(set: string[]): string {
  return set.length ? `{${set.join(',')}}` : '∅';
}

/** "{1, 3}" for prose. */
export function setText(set: string[]): string {
  return set.length ? `{${set.join(', ')}}` : '∅';
}

export function targets(m: FA, q: string, sym: string): string[] {
  return m.delta[q]?.[sym] ?? [];
}

/** E(S): S with every state reachable by epsilon moves alone. */
export function closure(m: FA, set: string[]): string[] {
  const seen = new Set(set);
  const todo = [...set];
  while (todo.length) {
    const q = todo.pop() as string;
    for (const r of targets(m, q, EPS)) {
      if (!seen.has(r)) {
        seen.add(r);
        todo.push(r);
      }
    }
  }
  return norm(m, seen);
}

/** The union of delta(r, a) over r in the set (no closure). */
export function move(m: FA, set: string[], sym: string): string[] {
  const out: string[] = [];
  for (const q of set) out.push(...targets(m, q, sym));
  return norm(m, out);
}

export function isAccepting(m: FA, set: string[]): boolean {
  return set.some((q) => m.accept.includes(q));
}

export function hasEps(m: FA): boolean {
  return m.states.some((q) => targets(m, q, EPS).length > 0);
}

/* ==== input ==== */

export interface ParsedInput {
  ok: boolean;
  word: string[];
  bad: string[];
}

/** The input box: "e", "ε" or nothing is the empty string; spaces are ignored. */
export function parseInput(m: FA, text: string): ParsedInput {
  const t = String(text).replace(/\s+/g, '');
  if (t === '' || t === 'e' || t === EPS) return { ok: true, word: [], bad: [] };
  const bad: string[] = [];
  for (const ch of t) if (!m.alphabet.includes(ch) && !bad.includes(ch)) bad.push(ch);
  return { ok: bad.length === 0, word: bad.length ? [] : [...t], bad };
}

/* ==== running ==== */

export interface RunStep {
  /** symbol read to reach this step; null at step 0 */
  sym: string | null;
  /** states reached by the symbol before the epsilon closure (step 0: the start state) */
  moved: string[];
  /** states the epsilon closure added */
  added: string[];
  /** the live states after this step */
  live: string[];
}

/** Steps 0..n: step i is the set of live states after the first i symbols. */
export function runFA(m: FA, word: string[]): RunStep[] {
  const first = [m.start];
  const live0 = closure(m, first);
  const steps: RunStep[] = [{ sym: null, moved: first, added: live0.filter((q) => !first.includes(q)), live: live0 }];
  let cur = live0;
  for (const a of word) {
    const moved = move(m, cur, a);
    const live = closure(m, moved);
    steps.push({ sym: a, moved, added: live.filter((q) => !moved.includes(q)), live });
    cur = live;
  }
  return steps;
}

export function accepts(m: FA, word: string[] | string): boolean {
  const w = typeof word === 'string' ? [...word] : word;
  const steps = runFA(m, w);
  return isAccepting(m, steps[steps.length - 1].live);
}

/** step key: "end" is -1; a number is clamped later. */
export function parseStep(v: string | undefined): number {
  if (v === 'end') return -1;
  return v !== undefined && /^\d+$/.test(v) ? Number(v) : 0;
}

/** -1 or a number past the end means the last step. */
export function clampStep(step: number, last: number): number {
  return step < 0 || step > last ? last : step;
}

/** A DFA is complete when every state has exactly one move on every symbol and no epsilon move. */
export function isCompleteDFA(m: FA): boolean {
  return m.states.every((q) => m.alphabet.every((a) => targets(m, q, a).length === 1) && targets(m, q, EPS).length === 0);
}

/* ==== the subset construction ==== */

export interface SubsetMove {
  /** the DFA state (a set of NFA states) the move leaves */
  from: string[];
  sym: string;
  /** delta(r, sym) for each r in from */
  parts: { state: string; to: string[] }[];
  /** the union of the parts */
  union: string[];
  /** E(union): the DFA state the move enters */
  to: string[];
  /** this move found a DFA state not seen before */
  isNew: boolean;
}

export interface Subset {
  /** E({start}) */
  start: string[];
  /** DFA states in the order they were found (start first) */
  rows: string[][];
  /** moves in the order computed: row by row, symbols in alphabet order */
  moves: SubsetMove[];
}

export function subsetConstruction(m: FA): Subset {
  const start = closure(m, [m.start]);
  const rows: string[][] = [start];
  const seen = new Set([setName(start)]);
  const moves: SubsetMove[] = [];
  for (let i = 0; i < rows.length; i++) {
    const from = rows[i];
    for (const a of m.alphabet) {
      const parts = from.map((r) => ({ state: r, to: norm(m, targets(m, r, a)) }));
      const union = move(m, from, a);
      const to = closure(m, union);
      const key = setName(to);
      const isNew = !seen.has(key);
      if (isNew) {
        seen.add(key);
        rows.push(to);
      }
      moves.push({ from, sym: a, parts, union, to, isNew });
    }
  }
  return { start, rows, moves };
}

/** The rows found after the first k moves. */
export function rowsAfter(sub: Subset, k: number): string[][] {
  let n = 1;
  for (let i = 0; i < k && i < sub.moves.length; i++) if (sub.moves[i].isNew) n++;
  return sub.rows.slice(0, n);
}

/** The DFA the construction builds (every reachable subset), as an FA. */
export function subsetDFA(m: FA, sub: Subset): FA {
  const states = sub.rows.map(setName);
  const delta: Record<string, Record<string, string[]>> = {};
  for (const s of states) delta[s] = {};
  for (const mv of sub.moves) delta[setName(mv.from)][mv.sym] = [setName(mv.to)];
  return {
    id: `${m.id}-dfa`,
    kind: 'dfa',
    states,
    alphabet: m.alphabet.slice(),
    start: setName(sub.start),
    accept: sub.rows.filter((r) => isAccepting(m, r)).map(setName),
    delta,
    defaultInput: m.defaultInput,
    layout: SUBSET_LAYOUTS[m.id] ?? { pos: {} },
  };
}

/** All 2^n subsets of the NFA's states that the construction never reaches. */
export function unreachableSubsets(m: FA, sub: Subset): string[][] {
  const got = new Set(sub.rows.map(setName));
  const out: string[][] = [];
  const n = m.states.length;
  for (let mask = 0; mask < 1 << n; mask++) {
    const set = m.states.filter((_, i) => mask & (1 << i));
    if (!got.has(setName(set))) out.push(set);
  }
  return out.sort((x, y) => x.length - y.length || setName(x).localeCompare(setName(y)));
}

/* ==== minimization by k-equivalence ==== */

/** A partition: classes in display order, each class in the order of m.states. */
export type Partition = string[][];

export function classOf(P: Partition, q: string): number {
  return P.findIndex((c) => c.includes(q));
}

/** For state q: the index in P of the class of delta(q, a), for each symbol a. */
export function signature(m: FA, P: Partition, q: string): number[] {
  return m.alphabet.map((a) => classOf(P, targets(m, q, a)[0]));
}

/** E(k+1) from E(k): each class splits by the classes its states move to. Children keep the order of their first state. */
export function refine(m: FA, P: Partition): Partition {
  const out: Partition = [];
  for (const c of P) {
    const groups = new Map<string, string[]>();
    for (const q of c) {
      const key = signature(m, P, q).join(',');
      if (!groups.has(key)) groups.set(key, []);
      (groups.get(key) as string[]).push(q);
    }
    out.push(...groups.values());
  }
  return out;
}

export function samePartition(P: Partition, Q: Partition): boolean {
  const k = (X: Partition) => X.map((c) => c.join(',')).sort().join('|');
  return k(P) === k(Q);
}

/**
 * E0, E1, ... up to the first Ek equal to E(k-1), so the last entry repeats
 * the one before it (as the slides write E2 = E3). E0 lists the accepting
 * states first.
 */
export function partitions(m: FA): Partition[] {
  const F = m.states.filter((q) => m.accept.includes(q));
  const N = m.states.filter((q) => !m.accept.includes(q));
  const P0 = [F, N].filter((c) => c.length > 0);
  const out: Partition[] = [P0];
  for (;;) {
    const next = refine(m, out[out.length - 1]);
    out.push(next);
    if (samePartition(next, out[out.length - 2])) return out;
  }
}

/**
 * Colour slot of each class at each level: a class keeps the slot of the
 * class it came from when it holds that class's first state; a part that
 * splits off takes the next unused slot.
 */
export function colourSlots(Ps: Partition[]): number[][] {
  const out: number[][] = [Ps[0].map((_, i) => i)];
  let next = Ps[0].length;
  for (let k = 1; k < Ps.length; k++) {
    const prev = Ps[k - 1];
    const slots = Ps[k].map((c) => {
      const parent = classOf(prev, c[0]);
      return prev[parent][0] === c[0] ? out[k - 1][parent] : next++;
    });
    out.push(slots);
  }
  return out;
}

/** "q2" for a class of one state, "[q0q4]" for a merged class (as on L10-22). */
export function className(c: string[]): string {
  return c.length === 1 ? c[0] : `[${c.join('')}]`;
}

/** The minimal DFA of a stable partition: one state per class. */
export function quotient(m: FA, P: Partition): FA {
  const names = P.map(className);
  const delta: Record<string, Record<string, string[]>> = {};
  P.forEach((c, i) => {
    delta[names[i]] = {};
    for (const a of m.alphabet) delta[names[i]][a] = [names[classOf(P, targets(m, c[0], a)[0])]];
  });
  return {
    id: `${m.id}-min`,
    kind: 'dfa',
    states: names,
    alphabet: m.alphabet.slice(),
    start: names[classOf(P, m.start)],
    accept: P.filter((c) => m.accept.includes(c[0])).map(className),
    delta,
    defaultInput: '',
    layout: MIN_LAYOUTS[m.id] ?? { pos: {} },
  };
}

/** States a DFA reaches from its start state. */
export function reachable(m: FA): string[] {
  const seen = new Set([m.start]);
  const todo = [m.start];
  while (todo.length) {
    const q = todo.pop() as string;
    for (const a of [...m.alphabet, EPS]) for (const r of targets(m, q, a)) if (!seen.has(r)) (seen.add(r), todo.push(r));
  }
  return norm(m, seen);
}

/* ==== state diagrams ==== */

export interface GraphNode {
  id: string;
  label: string;
  accept: boolean;
}

export interface GraphEdge {
  from: string;
  to: string;
  label: string;
}

export interface Graph {
  nodes: GraphNode[];
  start: string | null;
  edges: GraphEdge[];
  layout: Layout;
}

/** The diagram of an automaton: one edge per (from, to) with its symbols, epsilon first. */
export function faGraph(m: FA, only?: { states: string[]; moves?: { from: string; sym: string; to: string }[] }): Graph {
  const keep = only ? new Set(only.states) : null;
  const nodes = m.states.filter((q) => !keep || keep.has(q)).map((q) => ({ id: q, label: q, accept: m.accept.includes(q) }));
  const syms = [EPS, ...m.alphabet];
  const moves: { from: string; sym: string; to: string }[] = [];
  if (only?.moves) moves.push(...only.moves);
  else for (const q of m.states) for (const a of syms) for (const r of targets(m, q, a)) moves.push({ from: q, sym: a, to: r });
  const byPair = new Map<string, GraphEdge & { syms: string[] }>();
  for (const mv of moves) {
    if (keep && (!keep.has(mv.from) || !keep.has(mv.to))) continue;
    const k = `${mv.from}>${mv.to}`;
    if (!byPair.has(k)) byPair.set(k, { from: mv.from, to: mv.to, label: '', syms: [] });
    const e = byPair.get(k) as GraphEdge & { syms: string[] };
    if (!e.syms.includes(mv.sym)) e.syms.push(mv.sym);
  }
  const edges = [...byPair.values()].map((e) => ({
    from: e.from,
    to: e.to,
    label: e.syms.sort((x, y) => syms.indexOf(x) - syms.indexOf(y)).join(','),
  }));
  return { nodes, start: !keep || keep.has(m.start) ? m.start : null, edges, layout: m.layout };
}

export interface PlacedNode extends GraphNode {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface PlacedEdge extends GraphEdge {
  d: string;
  head: string;
  lx: number;
  ly: number;
}

export interface Placed {
  w: number;
  h: number;
  nodes: PlacedNode[];
  edges: PlacedEdge[];
  start: { d: string; head: string } | null;
}

const R = 19;
const PAD = 8;

/** Half width and half height of a node with this label. */
export function nodeSize(label: string): { rx: number; ry: number } {
  const n = [...label].length;
  return n <= 3 ? { rx: R, ry: R } : { rx: Math.round(9 + n * 3.9), ry: 17 };
}

type P2 = [number, number];

/** Where the ray from the centre of an ellipse towards p leaves it. */
function rim(c: P2, rx: number, ry: number, p: P2): P2 {
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  const s = 1 / Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2 || 1);
  return [c[0] + dx * s, c[1] + dy * s];
}

function headAt(tip: P2, from: P2): string {
  const dx = tip[0] - from[0];
  const dy = tip[1] - from[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const bx = tip[0] - ux * 9;
  const by = tip[1] - uy * 9;
  const pts: P2[] = [tip, [bx - uy * 4.5, by + ux * 4.5], [bx + uy * 4.5, by - ux * 4.5]];
  return pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join(' ');
}

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Half the width of an edge label in pixels (12 px mono). */
const halfText = (s: string) => [...s].length * 3.7 + 2;

/**
 * Pixel geometry of a graph for a box of the given width: the grid unit
 * shrinks to fit (down to a floor), and the drawing is then translated so
 * everything, loops and labels included, lies inside [0, w] x [0, h].
 */
export function place(g: Graph, width: number): Placed {
  const sizes = new Map(g.nodes.map((n) => [n.id, nodeSize(n.label)]));
  const grid = new Map<string, P2>();
  let fx = 0;
  for (const n of g.nodes) {
    const p = g.layout.pos[n.id];
    if (p) grid.set(n.id, p);
  }
  // a state with no position goes in a column to the right
  const maxGX = Math.max(0, ...[...grid.values()].map((p) => p[0]));
  for (const n of g.nodes) if (!grid.has(n.id)) grid.set(n.id, [maxGX + 1.5, fx++ * 1.2]);
  const gx = [...grid.values()].map((p) => p[0]);
  const spanX = Math.max(...gx) - Math.min(...gx);
  const maxRx = Math.max(R, ...[...sizes.values()].map((s) => s.rx));
  // the unit that fits the width, but never so small that two states in a row or column touch
  let need = 0;
  const ids = [...grid.keys()];
  ids.forEach((a, i) =>
    ids.slice(i + 1).forEach((b) => {
      const [ax, ay] = grid.get(a) as P2;
      const [bx, by] = grid.get(b) as P2;
      const sa = sizes.get(a) as { rx: number; ry: number };
      const sb = sizes.get(b) as { rx: number; ry: number };
      const dx = Math.abs(ax - bx);
      const dy = Math.abs(ay - by);
      if (dx > 0 && dy < 0.8) need = Math.max(need, (sa.rx + sb.rx + 34) / dx);
      if (dy > 0 && dx < 0.8) need = Math.max(need, (sa.ry + sb.ry + 34) / dy);
    }),
  );
  const U = Math.max(need, spanX > 0 ? Math.max(58, Math.min(120, (width - 2 * maxRx - 70) / spanX)) : 100);

  const pos = new Map<string, P2>();
  for (const [id, p] of grid) pos.set(id, [p[0] * U, p[1] * U]);
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const grow = (x: number, y: number, hw = 0, hh = 0) => {
    box.x0 = Math.min(box.x0, x - hw);
    box.x1 = Math.max(box.x1, x + hw);
    box.y0 = Math.min(box.y0, y - hh);
    box.y1 = Math.max(box.y1, y + hh);
  };

  const nodes: PlacedNode[] = g.nodes.map((n) => {
    const [x, y] = pos.get(n.id) as P2;
    const s = sizes.get(n.id) as { rx: number; ry: number };
    grow(x, y, s.rx + 4, s.ry + 4);
    return { ...n, x, y, rx: s.rx, ry: s.ry };
  });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const pairs = new Set(g.edges.map((e) => `${e.from}>${e.to}`));

  const edges: PlacedEdge[] = g.edges.map((e) => {
    const A = byId.get(e.from) as PlacedNode;
    const B = byId.get(e.to) as PlacedNode;
    const hw = halfText(e.label);
    if (e.from === e.to) {
      const deg = g.layout.loop?.[e.from] ?? UP;
      const t = (deg * Math.PI) / 180;
      const u: P2 = [Math.cos(t), Math.sin(t)];
      const v: P2 = [-u[1], u[0]];
      const ru = 1 / Math.sqrt((u[0] / A.rx) ** 2 + (u[1] / A.ry) ** 2);
      const at = (a: number, b: number): P2 => [A.x + u[0] * a + v[0] * b, A.y + u[1] * a + v[1] * b];
      const s0 = at(ru - 1, -9);
      const s1 = at(ru - 1, 9);
      const c0 = at(ru + 34, -24);
      const c1 = at(ru + 34, 24);
      const lab = at(ru + 36 + Math.abs(u[0]) * hw, 0);
      grow(...at(ru + 30, 0), 18, 18);
      grow(lab[0], lab[1], hw, 8);
      const d = `M${r1(s0[0])},${r1(s0[1])} C${r1(c0[0])},${r1(c0[1])} ${r1(c1[0])},${r1(c1[1])} ${r1(s1[0])},${r1(s1[1])}`;
      return { ...e, d, head: headAt(s1, c1), lx: lab[0], ly: lab[1] };
    }
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const L = Math.hypot(dx, dy) || 1;
    const n: P2 = [dy / L, -dx / L];
    const key = `${e.from}>${e.to}`;
    const b = g.layout.bend?.[key] ?? (pairs.has(`${e.to}>${e.from}`) ? 0.12 : 0);
    const mid: P2 = [(A.x + B.x) / 2, (A.y + B.y) / 2];
    const C: P2 = [mid[0] + n[0] * 2 * b * L, mid[1] + n[1] * 2 * b * L];
    const s = rim([A.x, A.y], A.rx, A.ry, b ? C : [B.x, B.y]);
    const t = rim([B.x, B.y], B.rx, B.ry, b ? C : [A.x, A.y]);
    const f = g.layout.labelAt?.[key] ?? 0.5;
    const at = (u: number): P2 =>
      b
        ? [(1 - u) ** 2 * s[0] + 2 * (1 - u) * u * C[0] + u * u * t[0], (1 - u) ** 2 * s[1] + 2 * (1 - u) * u * C[1] + u * u * t[1]]
        : [s[0] + u * (t[0] - s[0]), s[1] + u * (t[1] - s[1])];
    const peak = at(f);
    grow(...at(0.5), 2, 2);
    const side = b < 0 ? -1 : 1;
    const off = 9 + Math.abs(n[0]) * hw + Math.abs(n[1]) * 3;
    const lx = peak[0] + n[0] * side * off;
    const ly = peak[1] + n[1] * side * off;
    grow(peak[0], peak[1], 2, 2);
    grow(lx, ly, hw, 8);
    const d = b
      ? `M${r1(s[0])},${r1(s[1])} Q${r1(C[0])},${r1(C[1])} ${r1(t[0])},${r1(t[1])}`
      : `M${r1(s[0])},${r1(s[1])} L${r1(t[0])},${r1(t[1])}`;
    return { ...e, d, head: headAt(t, b ? C : s), lx, ly };
  });

  let start: { d: string; head: string } | null = null;
  if (g.start && byId.has(g.start)) {
    const S = byId.get(g.start) as PlacedNode;
    const tip: P2 = [S.x - S.rx, S.y];
    const tail: P2 = [tip[0] - 26, S.y];
    grow(tail[0], tail[1], 2, 2);
    start = { d: `M${r1(tail[0])},${r1(tail[1])} L${r1(tip[0])},${r1(tip[1])}`, head: headAt(tip, tail) };
  }

  // translate so the box starts at PAD
  const ox = PAD - box.x0;
  const oy = PAD - box.y0;
  const shift = (d: string) =>
    d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${r1(Number(x) + ox)},${r1(Number(y) + oy)}`);
  return {
    w: Math.ceil(box.x1 - box.x0 + 2 * PAD),
    h: Math.ceil(box.y1 - box.y0 + 2 * PAD),
    nodes: nodes.map((p) => ({ ...p, x: r1(p.x + ox), y: r1(p.y + oy) })),
    edges: edges.map((e) => ({ ...e, d: shift(e.d), head: shift(e.head), lx: r1(e.lx + ox), ly: r1(e.ly + oy) })),
    start: start ? { d: shift(start.d), head: shift(start.head) } : null,
  };
}
