// Pure logic of the pda-run widget (no React), so logic.check.ts can test it
// with plain node. A move reads one input symbol or nothing (ε), pops one
// stack symbol or nothing (ε), and pushes a string written top first, as on
// the slides: "0, z₀ | 0z₀" pushes 0 on top of z₀. The stack is an array
// with index 0 the top.
//
// Running. Deterministic and nondeterministic machines share one engine: a
// breadth first search over configurations (q, w, γ). Level k holds the
// configurations reachable in exactly k moves that were not seen before. A
// DPDA has at most one configuration per level. The search stops at the
// first level holding an accepting configuration, when no configuration is
// left, or at a cap.
//
// Acceptance (per preset). Final state: the whole input is read and the
// state is accepting. Empty stack: the whole input is read and the stack is
// empty, after at least one move (every machine here starts with an empty
// stack and pushes its bottom symbol by its first move).

export const EPS = 'ε';
export const Z0 = 'z₀';

export type Accept = 'stack' | 'final';

export interface Move {
  from: string;
  /** input symbol read, or '' for ε */
  read: string;
  /** stack symbol popped, or '' for ε */
  pop: string;
  to: string;
  /** pushed symbols, top first; [] pushes nothing */
  push: string[];
}

export type PresetId = 'l17-0nc21n-stack' | 'l17-0nc21n-final' | 'l18-wcwr' | 'l21-0p1p' | 'l21-pal' | 'l21-neq';
export const PRESET_IDS: PresetId[] = ['l17-0nc21n-stack', 'l17-0nc21n-final', 'l18-wcwr', 'l21-0p1p', 'l21-pal', 'l21-neq'];
export const DEFAULT_PRESET: PresetId = 'l17-0nc21n-stack';

export interface Pda {
  id: PresetId;
  states: string[];
  start: string;
  accept: Accept;
  finals: string[];
  /** input alphabet, the end marker included where the machine uses one */
  input: string[];
  stackAlphabet: string[];
  moves: Move[];
  defaultInput: string;
}

/** "q0 0,z₀|0z₀ q0": from, read (e for ε), pop (e for ε), push (e for nothing), to. */
function mv(from: string, read: string, pop: string, push: string, to: string): Move {
  const sym = (s: string) => (s === 'e' ? '' : s === 'z' ? Z0 : s);
  const pushed = push === 'e' ? [] : push.split('').map((c) => (c === 'z' ? Z0 : c));
  return { from, read: sym(read), pop: sym(pop), to, push: pushed };
}

// L17-20: L = {0^n c^2 1^n | n >= 1}. There is no q2 on the slide.
const L17_COMMON: Move[] = [
  mv('S', 'e', 'e', 'z', 'q0'),
  mv('q0', '0', 'z', '0z', 'q0'),
  mv('q0', '0', '0', '00', 'q0'),
  mv('q0', 'c', '0', '0', 'q1'),
  mv('q1', 'c', '0', '0', 'q3'),
  mv('q3', '1', '0', 'e', 'q4'),
  mv('q4', '1', '0', 'e', 'q4'),
];

const L17_STACK: Pda = {
  id: 'l17-0nc21n-stack',
  states: ['S', 'q0', 'q1', 'q3', 'q4'],
  start: 'S',
  accept: 'stack',
  finals: [],
  input: ['0', 'c', '1'],
  stackAlphabet: ['0', Z0],
  moves: [...L17_COMMON, mv('q4', 'e', 'z', 'e', 'q4')],
  defaultInput: '000cc111',
};

const L17_FINAL: Pda = {
  id: 'l17-0nc21n-final',
  states: ['S', 'q0', 'q1', 'q3', 'q4', 'A'],
  start: 'S',
  accept: 'final',
  finals: ['A'],
  input: ['0', 'c', '1'],
  stackAlphabet: ['0', Z0],
  moves: [...L17_COMMON, mv('q4', 'e', 'z', 'z', 'A')],
  defaultInput: '000cc111',
};

// L18-17, L18-18: the two state PDA of S -> aSa | bSb | c (empty stack).
const L18_WCWR: Pda = {
  id: 'l18-wcwr',
  states: ['p', 'q'],
  start: 'p',
  accept: 'stack',
  finals: [],
  input: ['a', 'b', 'c'],
  stackAlphabet: ['S', 'a', 'b', 'c'],
  moves: [
    { from: 'p', read: '', pop: '', to: 'q', push: ['S'] },
    { from: 'q', read: '', pop: 'S', to: 'q', push: ['a', 'S', 'a'] },
    { from: 'q', read: '', pop: 'S', to: 'q', push: ['b', 'S', 'b'] },
    { from: 'q', read: '', pop: 'S', to: 'q', push: ['c'] },
    { from: 'q', read: 'a', pop: 'a', to: 'q', push: [] },
    { from: 'q', read: 'b', pop: 'b', to: 'q', push: [] },
    { from: 'q', read: 'c', pop: 'c', to: 'q', push: [] },
  ],
  defaultInput: 'abcba',
};

// L21-12: DPDA for {0^p 1^p | p >= 0} with end marker #, by final state.
const L21_0P1P: Pda = {
  id: 'l21-0p1p',
  states: ['S', 'q0', 'q1', 'A'],
  start: 'S',
  accept: 'final',
  finals: ['A'],
  input: ['0', '1', '#'],
  stackAlphabet: ['0', Z0],
  moves: [
    mv('S', 'e', 'e', 'z', 'q0'),
    mv('q0', '0', 'z', '0z', 'q0'),
    mv('q0', '0', '0', '00', 'q0'),
    mv('q0', '1', '0', 'e', 'q1'),
    mv('q1', '1', '0', 'e', 'q1'),
    mv('q1', '#', 'z', 'z', 'A'),
    mv('q0', '#', 'z', 'z', 'A'),
  ],
  defaultInput: '0011#',
};

// L21-16: NPDA for palindromes over {a, b}, by final state q3.
const L21_PAL: Pda = {
  id: 'l21-pal',
  states: ['q0', 'q1', 'q2', 'q3'],
  start: 'q0',
  accept: 'final',
  finals: ['q3'],
  input: ['a', 'b'],
  stackAlphabet: ['a', 'b', Z0],
  moves: [
    mv('q0', 'e', 'e', 'z', 'q1'),
    mv('q1', 'a', 'z', 'az', 'q1'),
    mv('q1', 'a', 'a', 'aa', 'q1'),
    mv('q1', 'a', 'b', 'ab', 'q1'),
    mv('q1', 'b', 'z', 'bz', 'q1'),
    mv('q1', 'b', 'a', 'ba', 'q1'),
    mv('q1', 'b', 'b', 'bb', 'q1'),
    mv('q1', 'e', 'e', 'e', 'q2'),
    mv('q1', 'a', 'e', 'e', 'q2'),
    mv('q1', 'b', 'e', 'e', 'q2'),
    mv('q2', 'a', 'a', 'e', 'q2'),
    mv('q2', 'b', 'b', 'e', 'q2'),
    mv('q2', 'e', 'z', 'z', 'q3'),
  ],
  defaultInput: 'abbba',
};

// L21-25: DPDA for {0^n 1^m | n, m >= 1, n != m} with end marker #; q4 and
// q6 are accepting (both reached with an empty stack).
const L21_NEQ: Pda = {
  id: 'l21-neq',
  states: ['q0', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6'],
  start: 'q0',
  accept: 'final',
  finals: ['q4', 'q6'],
  input: ['0', '1', '#'],
  stackAlphabet: ['0', Z0],
  moves: [
    mv('q0', 'e', 'e', 'z', 'q1'),
    mv('q1', '0', 'z', '0z', 'q1'),
    mv('q1', '0', '0', '00', 'q1'),
    mv('q1', '1', '0', 'e', 'q2'),
    mv('q2', '1', '0', 'e', 'q2'),
    mv('q2', '1', 'z', 'z', 'q5'),
    mv('q5', '1', 'z', 'z', 'q5'),
    mv('q5', '#', 'z', 'e', 'q6'),
    mv('q2', '#', '0', 'e', 'q3'),
    mv('q3', 'e', '0', 'e', 'q3'),
    mv('q3', 'e', 'z', 'e', 'q4'),
  ],
  defaultInput: '0001#',
};

export const PDAS: Record<PresetId, Pda> = {
  'l17-0nc21n-stack': L17_STACK,
  'l17-0nc21n-final': L17_FINAL,
  'l18-wcwr': L18_WCWR,
  'l21-0p1p': L21_0P1P,
  'l21-pal': L21_PAL,
  'l21-neq': L21_NEQ,
};

export function isPresetId(v: string | undefined): v is PresetId {
  return v !== undefined && (PRESET_IDS as string[]).includes(v);
}

/* ==== determinism (L21-5) ==== */

/**
 * Two moves from one state clash when both can fire on some configuration:
 * their reads agree or one reads ε, and their pops agree or one pops ε.
 * A PDA is deterministic when no two of its moves clash.
 */
export function clashes(p: Pda): [Move, Move][] {
  const out: [Move, Move][] = [];
  for (let i = 0; i < p.moves.length; i++)
    for (let j = i + 1; j < p.moves.length; j++) {
      const a = p.moves[i];
      const b = p.moves[j];
      if (a.from !== b.from) continue;
      const readOk = a.read === b.read || a.read === '' || b.read === '';
      const popOk = a.pop === b.pop || a.pop === '' || b.pop === '';
      if (readOk && popOk) out.push([a, b]);
    }
  return out;
}

export function isDeterministic(p: Pda): boolean {
  return clashes(p).length === 0;
}

/* ==== input ==== */

export interface ParsedInput {
  ok: boolean;
  word: string[];
  bad: string[];
}

/**
 * The input box: "e" or nothing is the empty string; spaces are ignored;
 * "%23" and "%24" stand for # and $ (a "#try:" link may carry them encoded).
 */
export function parseInput(p: Pda, text: string): ParsedInput {
  const t = String(text).replace(/\s+/g, '').replace(/%23/g, '#').replace(/%24/g, '$');
  if (t === '' || t === 'e' || t === EPS) return { ok: true, word: [], bad: [] };
  const bad: string[] = [];
  for (const ch of t) if (!p.input.includes(ch) && !bad.includes(ch)) bad.push(ch);
  return { ok: bad.length === 0, word: bad.length ? [] : t.split(''), bad };
}

/* ==== running ==== */

export interface Node {
  id: number;
  state: string;
  /** symbols of the input already read */
  pos: number;
  /** index 0 is the top */
  stack: string[];
  parent: number;
  /** the move that led here from the parent (null at the start) */
  move: Move | null;
  depth: number;
}

export type Outcome = 'accept' | 'reject' | 'cap';

export interface Search {
  word: string[];
  nodes: Node[];
  /** levels[k]: ids of the configurations first reached after k moves */
  levels: number[][];
  outcome: Outcome;
  /** an accepting configuration of the last level (outcome accept) */
  acceptId: number;
}

export const STEP_CAP = 200;
export const CONFIG_CAP = 5000;

/** The moves that can fire from a configuration, in the order of the table. */
export function enabled(p: Pda, word: string[], n: Pick<Node, 'state' | 'pos' | 'stack'>): Move[] {
  const next = n.pos < word.length ? word[n.pos] : null;
  return p.moves.filter(
    (m) => m.from === n.state && (m.read === '' || m.read === next) && (m.pop === '' || m.pop === n.stack[0]),
  );
}

export function applyMove(n: Pick<Node, 'state' | 'pos' | 'stack'>, m: Move): { state: string; pos: number; stack: string[] } {
  const rest = m.pop === '' ? n.stack : n.stack.slice(1);
  return { state: m.to, pos: n.pos + (m.read === '' ? 0 : 1), stack: [...m.push, ...rest] };
}

export function isAccepting(p: Pda, word: string[], n: Node): boolean {
  if (n.pos !== word.length) return false;
  if (p.accept === 'final') return p.finals.includes(n.state);
  return n.stack.length === 0 && n.depth > 0;
}

const keyOf = (n: { state: string; pos: number; stack: string[] }) => `${n.state}|${n.pos}|${n.stack.join(' ')}`;

export function explore(p: Pda, word: string[], stepCap = STEP_CAP, configCap = CONFIG_CAP): Search {
  const nodes: Node[] = [{ id: 0, state: p.start, pos: 0, stack: [], parent: -1, move: null, depth: 0 }];
  const seen = new Set<string>([keyOf(nodes[0])]);
  const levels: number[][] = [[0]];
  for (;;) {
    const level = levels[levels.length - 1];
    const acc = level.find((id) => isAccepting(p, word, nodes[id]));
    if (acc !== undefined) return { word, nodes, levels, outcome: 'accept', acceptId: acc };
    if (levels.length - 1 >= stepCap) return { word, nodes, levels, outcome: 'cap', acceptId: -1 };
    const next: number[] = [];
    for (const id of level) {
      const n = nodes[id];
      for (const m of enabled(p, word, n)) {
        const c = applyMove(n, m);
        const k = keyOf(c);
        if (seen.has(k)) continue;
        seen.add(k);
        const child: Node = { id: nodes.length, ...c, parent: id, move: m, depth: n.depth + 1 };
        nodes.push(child);
        next.push(child.id);
        if (nodes.length > configCap) {
          levels.push(next);
          return { word, nodes, levels, outcome: 'cap', acceptId: -1 };
        }
      }
    }
    if (next.length === 0) return { word, nodes, levels, outcome: 'reject', acceptId: -1 };
    levels.push(next);
  }
}

/** The configurations from the start to node id, in order. */
export function pathTo(s: Search, id: number): Node[] {
  const out: Node[] = [];
  for (let k = id; k !== -1; k = s.nodes[k].parent) out.unshift(s.nodes[k]);
  return out;
}

/** Why a configuration with no move does not accept (for the verdict of a DPDA). */
export type StuckWhy = 'input-left' | 'not-final' | 'stack-left';
export function stuckWhy(p: Pda, word: string[], n: Node): StuckWhy {
  if (n.pos < word.length) return 'input-left';
  return p.accept === 'final' ? 'not-final' : 'stack-left';
}

/* ==== display ==== */

export const show = (syms: string[]) => (syms.length ? syms.join('') : EPS);

/** The configuration (q, w, γ): w is the unread input, γ the stack top first. */
export function configString(word: string[], n: Pick<Node, 'state' | 'pos' | 'stack'>): string {
  return `(${n.state}, ${show(word.slice(n.pos))}, ${show(n.stack)})`;
}

/** The slide's edge label "0, z₀ | 0z₀". */
export function moveLabel(m: Move): string {
  return `${m.read || EPS}, ${m.pop || EPS} | ${show(m.push)}`;
}

/** "(q0, 0z₀) ∈ δ(q0, 0, z₀)". */
export function deltaString(m: Move): string {
  return `(${m.to}, ${show(m.push)}) ∈ δ(${m.from}, ${m.read || EPS}, ${m.pop || EPS})`;
}

/** step key: "end" is -1; a number is clamped later to the search. */
export function parseStep(v: string | undefined): number {
  if (v === 'end') return -1;
  return v !== undefined && /^\d+$/.test(v) ? Number(v) : 0;
}

export function clampStep(step: number, s: Search): number {
  const last = s.levels.length - 1;
  return step < 0 || step > last ? last : step;
}
