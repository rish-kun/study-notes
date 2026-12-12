// Pure logic of the cyk-table widget (no React), so logic.check.ts can test
// it with plain node.
//
// Grammar text. Rules are separated by ";", alternatives by "|", and the
// arrow is written ">": "S>AB|BC;A>BA|a". A variable is a capital letter
// followed by any digits (S, A, S0, X12); a terminal is one small letter or
// one digit standing on its own; "ε" is the empty right side. The left side
// of the first rule is the start variable. The grammar must be in Chomsky
// normal form: every right side is two variables or one terminal, and only
// the start variable may have ε.
//
// The table (L16-17, L16-18). X(i, j) is the set of variables that derive
// w_i ... w_j. It sits in row j - i + 1, counted from the bottom. Row 1 holds
// the variables A with A -> w_i; a cell of a higher row compares the j - i
// pairs (X(i, k), X(k+1, j)) for k = i ... j - 1. Cells are filled row by row
// from the bottom, left to right in each row; "step" counts cells in that
// order.

export const EPS = 'ε';

export interface Rule {
  lhs: string;
  /** [] is ε */
  rhs: string[];
}

export type GrammarError =
  | { code: 'empty' }
  | { code: 'syntax'; part: string }
  | { code: 'not-cnf'; rule: string }
  | { code: 'eps-not-start'; rule: string };

export interface Grammar {
  start: string;
  /** variables in order of first appearance */
  vars: string[];
  terminals: string[];
  rules: Rule[];
}

export interface ParsedGrammar {
  ok: boolean;
  grammar: Grammar | null;
  errors: GrammarError[];
}

const VAR = /^[A-Z][0-9]*/;
const TERM = /^[a-z0-9]/;

/** Split a right side into symbols, or null when it holds something else. */
export function tokenize(rhs: string): string[] | null {
  if (rhs === EPS) return [];
  const out: string[] = [];
  let rest = rhs;
  while (rest.length) {
    const v = VAR.exec(rest);
    if (v) {
      out.push(v[0]);
      rest = rest.slice(v[0].length);
      continue;
    }
    const t = TERM.exec(rest);
    if (t) {
      out.push(t[0]);
      rest = rest.slice(1);
      continue;
    }
    return null;
  }
  return out;
}

export const isVar = (sym: string) => /^[A-Z][0-9]*$/.test(sym);

export function ruleString(r: Rule): string {
  return `${r.lhs} → ${r.rhs.length ? r.rhs.join('') : EPS}`;
}

/** Parse a grammar and check that it is in Chomsky normal form. */
export function parseGrammar(text: string): ParsedGrammar {
  const src = String(text || '').replace(/\s+/g, '').replace(/->|→/g, '>');
  const errors: GrammarError[] = [];
  if (!src) return { ok: false, grammar: null, errors: [{ code: 'empty' }] };
  const rules: Rule[] = [];
  const vars: string[] = [];
  const terminals: string[] = [];
  const addVar = (v: string) => {
    if (!vars.includes(v)) vars.push(v);
  };
  for (const part of src.split(';')) {
    if (!part) continue;
    const m = /^([A-Z][0-9]*)>(.+)$/.exec(part);
    if (!m) {
      errors.push({ code: 'syntax', part });
      continue;
    }
    addVar(m[1]);
    for (const alt of m[2].split('|')) {
      const rhs = tokenize(alt);
      if (rhs === null || alt === '') {
        errors.push({ code: 'syntax', part });
        break;
      }
      const rule = { lhs: m[1], rhs };
      if (!rules.some((r) => r.lhs === rule.lhs && r.rhs.join(' ') === rhs.join(' '))) rules.push(rule);
    }
  }
  if (!rules.length && !errors.length) errors.push({ code: 'empty' });
  if (errors.length) return { ok: false, grammar: null, errors };
  const start = rules[0].lhs;
  for (const r of rules) {
    for (const s of r.rhs) {
      if (isVar(s)) addVar(s);
      else if (!terminals.includes(s)) terminals.push(s);
    }
    const two = r.rhs.length === 2 && r.rhs.every(isVar);
    const one = r.rhs.length === 1 && !isVar(r.rhs[0]);
    if (r.rhs.length === 0 && r.lhs !== start) errors.push({ code: 'eps-not-start', rule: ruleString(r) });
    else if (r.rhs.length !== 0 && !two && !one) errors.push({ code: 'not-cnf', rule: ruleString(r) });
  }
  if (errors.length) return { ok: false, grammar: null, errors };
  return { ok: true, grammar: { start, vars, terminals, rules }, errors: [] };
}

/** The grammar back in the key format "S>AB|BC;A>BA|a". */
export function grammarText(g: Grammar): string {
  return g.vars
    .filter((v) => g.rules.some((r) => r.lhs === v))
    .map((v) => `${v}>${g.rules.filter((r) => r.lhs === v).map((r) => (r.rhs.length ? r.rhs.join('') : EPS)).join('|')}`)
    .join(';');
}

/* ==== input ==== */

export interface ParsedInput {
  ok: boolean;
  word: string[];
  bad: string[];
}

export const MAX_INPUT = 10;

/** "e" or nothing is the empty string; spaces are ignored. */
export function parseInput(g: Grammar, text: string): ParsedInput {
  const t = String(text).replace(/\s+/g, '');
  if (t === '' || t === 'e' || t === EPS) return { ok: true, word: [], bad: [] };
  const bad: string[] = [];
  for (const ch of t) if (!g.terminals.includes(ch) && !bad.includes(ch)) bad.push(ch);
  return { ok: bad.length === 0, word: bad.length ? [] : t.split(''), bad };
}

/* ==== the table ==== */

export interface Pair {
  k: number;
  left: string[];
  right: string[];
  /** every BC with B in left and C in right */
  products: string[][];
}

export interface Cell {
  i: number;
  j: number;
  /** filling order, from 1 */
  order: number;
  /** row 1: the terminal w_i */
  terminal: string | null;
  pairs: Pair[];
  /** distinct right sides to look up: [w_i] in row 1, the products above */
  candidates: string[][];
  /** the rules whose right side is a candidate */
  matches: Rule[];
  set: string[];
}

export interface Table {
  word: string[];
  n: number;
  /** cells in filling order */
  cells: Cell[];
  /** cell(i, j) */
  at: (i: number, j: number) => Cell;
  accepted: boolean;
}

const sameSyms = (a: string[], b: string[]) => a.length === b.length && a.every((s, i) => s === b[i]);

export function cyk(g: Grammar, word: string[]): Table {
  const n = word.length;
  const cells: Cell[] = [];
  const grid = new Map<string, Cell>();
  const at = (i: number, j: number) => grid.get(`${i},${j}`) as Cell;
  const order = (vs: Set<string>) => g.vars.filter((v) => vs.has(v));
  for (let len = 1; len <= n; len++) {
    for (let i = 1; i + len - 1 <= n; i++) {
      const j = i + len - 1;
      const pairs: Pair[] = [];
      const candidates: string[][] = [];
      let terminal: string | null = null;
      if (len === 1) {
        terminal = word[i - 1];
        candidates.push([terminal]);
      } else {
        for (let k = i; k < j; k++) {
          const left = at(i, k).set;
          const right = at(k + 1, j).set;
          const products: string[][] = [];
          for (const b of left) for (const c of right) products.push([b, c]);
          pairs.push({ k, left, right, products });
          for (const pr of products) if (!candidates.some((c) => sameSyms(c, pr))) candidates.push(pr);
        }
      }
      const matches = g.rules.filter((r) => candidates.some((c) => sameSyms(c, r.rhs)));
      const set = order(new Set(matches.map((r) => r.lhs)));
      const cell: Cell = { i, j, order: cells.length + 1, terminal, pairs, candidates, matches, set };
      cells.push(cell);
      grid.set(`${i},${j}`, cell);
    }
  }
  const accepted = n === 0 ? g.rules.some((r) => r.lhs === g.start && r.rhs.length === 0) : at(1, n).set.includes(g.start);
  return { word, n, cells, at, accepted };
}

/** Row r (1 is the bottom row) of the table, as sets from left to right. */
export function row(t: Table, r: number): string[][] {
  return t.cells.filter((c) => c.j - c.i + 1 === r).map((c) => c.set);
}

/* ==== display ==== */

/** "{S, A}" or "∅". */
export function setString(set: string[]): string {
  return set.length ? `{${set.join(', ')}}` : '∅';
}

/** A pair of variables "BA"; with a long variable name "S0 A". */
export function symsString(syms: string[]): string {
  return syms.some((s) => s.length > 1) ? syms.join(' ') : syms.join('');
}

/* ==== presets and keys ==== */

export type PresetId = 'l16-baaba';
export const PRESET_IDS: PresetId[] = ['l16-baaba'];
export const DEFAULT_PRESET: PresetId = 'l16-baaba';

export const PRESETS: Record<PresetId, { grammar: string; input: string }> = {
  // L16-20: S -> AB | BC, A -> BA | a, B -> CC | b, C -> AB | a on baaba
  'l16-baaba': { grammar: 'S>AB|BC;A>BA|a;B>CC|b;C>AB|a', input: 'baaba' },
};

export function isPresetId(v: string | undefined): v is PresetId {
  return v !== undefined && (PRESET_IDS as string[]).includes(v);
}

/** step key: "end" is -1; a number is clamped later to the table. */
export function parseStep(v: string | undefined): number {
  if (v === 'end') return -1;
  return v !== undefined && /^\d+$/.test(v) ? Number(v) : 0;
}

/** The step shown: 0 is the empty table, the number of cells the full one. */
export function clampStep(step: number, t: Table): number {
  const last = t.cells.length;
  return step < 0 || step > last ? last : step;
}
