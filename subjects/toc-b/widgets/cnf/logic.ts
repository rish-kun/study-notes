// Pure logic of the cnf-steps widget (no React), so logic.check.ts can test
// it with plain node. The conversion to Chomsky normal form of L15-8 to
// L15-25, done generically on any grammar, one stage at a time:
//
//   start      add a new start variable S0 -> S (L15-8)
//   null       remove ε rules: find the nullable variables, add every
//              version of each rule with nullable occurrences left out, drop
//              the ε rules (S0 -> ε stays when S0 is nullable) and the
//              rules A -> A
//   unit       remove unit rules A -> B: A gets the non unit rules of every
//              variable it reaches by unit rules
//   useless    remove non generating variables first, then unreachable ones
//              (L15-17, L15-18: in the other order some can survive)
//   long       shorten right sides of length 3 or more: a pair of adjacent
//              symbols is replaced by a new variable, in every long rule at
//              once, until no right side is longer than 2 (L15-31 to L15-34;
//              the chain A -> u1 A1 of L15-22 gives the same language)
//   terminals  in every right side of length 2, replace each terminal a by
//              a new variable with the single rule -> a (L15-35)
//
// Grammar text, as in the cyk pack: rules separated by ";", alternatives by
// "|", arrow ">"; a variable is a capital letter with optional digits, a
// terminal one small letter or digit; ε (or "e" standing alone) is the empty
// right side.
//
// Pair choice in the long stage. Each preset names a side: "left" takes, in
// the first long rule, the leftmost pair of two variables (or the first two
// symbols when there is none) and replaces it left to right; "right" takes
// the rightmost such pair and replaces it right to left. With "left" from P
// example 1 gives the slide's P -> AS, Q -> PA, R -> SA, T -> Sb exactly;
// with "right" from C example 2 gives the slide's C -> SA.

export const EPS = 'ε';

export interface Rule {
  lhs: string;
  /** [] is ε */
  rhs: string[];
}

export interface Grammar {
  start: string;
  /** variables in display order */
  vars: string[];
  rules: Rule[];
}

export const isVar = (sym: string) => /^[A-Z][0-9]*$/.test(sym);

const VAR = /^[A-Z][0-9]*/;
const TERM = /^[a-z0-9]/;

export function tokenize(rhs: string): string[] | null {
  if (rhs === EPS || rhs === 'e') return [];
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

/** Parse "S>ASB|ab;A>aASA|a|ε"; null when the text cannot be read. */
export function parseGrammar(text: string): Grammar | null {
  const src = String(text || '').replace(/\s+/g, '').replace(/->|→/g, '>');
  const rules: Rule[] = [];
  const vars: string[] = [];
  for (const part of src.split(';')) {
    if (!part) continue;
    const m = /^([A-Z][0-9]*)>(.+)$/.exec(part);
    if (!m) return null;
    if (!vars.includes(m[1])) vars.push(m[1]);
    for (const alt of m[2].split('|')) {
      const rhs = tokenize(alt);
      if (rhs === null || alt === '') return null;
      addRule(rules, { lhs: m[1], rhs });
    }
  }
  if (!rules.length) return null;
  for (const r of rules) for (const s of r.rhs) if (isVar(s) && !vars.includes(s)) vars.push(s);
  return { start: rules[0].lhs, vars, rules };
}

const ruleKey = (r: Rule) => `${r.lhs}>${r.rhs.join(' ')}`;
const sameRhs = (a: string[], b: string[]) => a.length === b.length && a.every((s, i) => s === b[i]);

function addRule(rules: Rule[], r: Rule): boolean {
  if (rules.some((x) => x.lhs === r.lhs && sameRhs(x.rhs, r.rhs))) return false;
  rules.push(r);
  return true;
}

export function terminalsOf(g: Grammar): string[] {
  const out: string[] = [];
  for (const r of g.rules) for (const s of r.rhs) if (!isVar(s) && !out.includes(s)) out.push(s);
  return out.sort();
}

/** Rules of one variable, in order. */
export const rulesOf = (g: Grammar, v: string) => g.rules.filter((r) => r.lhs === v);

/** The rules in display order: by variable, then in order within it. */
function ordered(g: Grammar): Rule[] {
  const out: Rule[] = [];
  for (const v of g.vars) out.push(...rulesOf(g, v));
  return out;
}

function tidy(g: Grammar): Grammar {
  const used = new Set<string>([g.start]);
  for (const r of g.rules) {
    used.add(r.lhs);
    for (const s of r.rhs) if (isVar(s)) used.add(s);
  }
  const vars = g.vars.filter((v) => used.has(v));
  return { start: g.start, vars, rules: ordered({ ...g, vars }) };
}

/* ==== fresh names ==== */

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

class Names {
  private used: Set<string>;
  private from: number;
  constructor(g: Grammar, from: string) {
    this.used = new Set(g.vars);
    this.from = Math.max(0, LETTERS.indexOf(from));
  }
  take(name: string) {
    this.used.add(name);
  }
  fresh(): string {
    for (let k = 0; k < LETTERS.length; k++) {
      const c = LETTERS[(this.from + k) % LETTERS.length];
      if (!this.used.has(c)) {
        this.used.add(c);
        return c;
      }
    }
    for (let k = 1; ; k++) {
      const c = `X${k}`;
      if (!this.used.has(c)) {
        this.used.add(c);
        return c;
      }
    }
  }
}

/* ==== the stages ==== */

export type StageId = 'start' | 'null' | 'unit' | 'useless' | 'long' | 'terminals' | 'end';
export const STAGE_IDS: StageId[] = ['start', 'null', 'unit', 'useless', 'long', 'terminals', 'end'];

export type Side = 'left' | 'right';

export interface Stage {
  id: StageId;
  grammar: Grammar;
  /** rules of this grammar that the previous one did not have */
  added: Rule[];
  /** rules of the previous grammar that this one does not have */
  removed: Rule[];
  /** stage facts: nullable variables, unit pairs, removed variables, new variables */
  nullable?: string[];
  unitPairs?: [string, string][];
  nonGenerating?: string[];
  unreachable?: string[];
  newVars?: Rule[];
}

function diff(prev: Grammar, next: Grammar): { added: Rule[]; removed: Rule[] } {
  const pk = new Set(prev.rules.map(ruleKey));
  const nk = new Set(next.rules.map(ruleKey));
  return { added: next.rules.filter((r) => !pk.has(ruleKey(r))), removed: prev.rules.filter((r) => !nk.has(ruleKey(r))) };
}

export function nullableSet(g: Grammar): string[] {
  const nul = new Set<string>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const r of g.rules)
      if (!nul.has(r.lhs) && r.rhs.every((s) => nul.has(s))) {
        nul.add(r.lhs);
        changed = true;
      }
  }
  return g.vars.filter((v) => nul.has(v));
}

function stageStart(g: Grammar): { grammar: Grammar; s0: string } {
  let s0 = 'S0';
  for (let k = 1; g.vars.includes(s0); k++) s0 = `S${k}`;
  return { grammar: { start: s0, vars: [s0, ...g.vars], rules: [{ lhs: s0, rhs: [g.start] }, ...g.rules] }, s0 };
}

function stageNull(g: Grammar): { grammar: Grammar; nullable: string[] } {
  const nullable = nullableSet(g);
  const nul = new Set(nullable);
  const rules: Rule[] = [];
  for (const v of g.vars) {
    const own = rulesOf(g, v);
    // the rules that stay, then the new versions, in order
    for (const r of own) if (r.rhs.length) addRule(rules, r);
    for (const r of own) {
      if (!r.rhs.length) continue;
      const spots = r.rhs.map((s, i) => (nul.has(s) ? i : -1)).filter((i) => i >= 0);
      for (let mask = 1; mask < 1 << spots.length; mask++) {
        const drop = new Set(spots.filter((_, b) => mask & (1 << b)));
        const rhs = r.rhs.filter((_, i) => !drop.has(i));
        if (!rhs.length) continue;
        if (rhs.length === 1 && rhs[0] === r.lhs) continue;
        addRule(rules, { lhs: r.lhs, rhs });
      }
    }
    if (v === g.start && nul.has(v)) addRule(rules, { lhs: v, rhs: [] });
  }
  return { grammar: tidy({ ...g, rules }), nullable };
}

function stageUnit(g: Grammar): { grammar: Grammar; unitPairs: [string, string][] } {
  const isUnit = (r: Rule) => r.rhs.length === 1 && isVar(r.rhs[0]);
  const unitPairs: [string, string][] = [];
  const rules: Rule[] = [];
  for (const a of g.vars) {
    // variables reached from a by unit rules, breadth first
    const reach: string[] = [a];
    for (let k = 0; k < reach.length; k++)
      for (const r of rulesOf(g, reach[k])) if (isUnit(r) && !reach.includes(r.rhs[0])) reach.push(r.rhs[0]);
    for (const b of reach.slice(1)) unitPairs.push([a, b]);
    for (const b of reach) for (const r of rulesOf(g, b)) if (!isUnit(r)) addRule(rules, { lhs: a, rhs: r.rhs });
  }
  return { grammar: tidy({ ...g, rules }), unitPairs };
}

function stageUseless(g: Grammar): { grammar: Grammar; nonGenerating: string[]; unreachable: string[] } {
  const gen = new Set<string>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const r of g.rules)
      if (!gen.has(r.lhs) && r.rhs.every((s) => !isVar(s) || gen.has(s))) {
        gen.add(r.lhs);
        changed = true;
      }
  }
  const nonGenerating = g.vars.filter((v) => !gen.has(v));
  const kept = g.rules.filter((r) => gen.has(r.lhs) && r.rhs.every((s) => !isVar(s) || gen.has(s)));
  const reach = new Set<string>([g.start]);
  changed = true;
  while (changed) {
    changed = false;
    for (const r of kept)
      if (reach.has(r.lhs))
        for (const s of r.rhs)
          if (isVar(s) && !reach.has(s)) {
            reach.add(s);
            changed = true;
          }
  }
  const unreachable = g.vars.filter((v) => gen.has(v) && !reach.has(v));
  const rules = kept.filter((r) => reach.has(r.lhs));
  const vars = g.vars.filter((v) => v === g.start || (gen.has(v) && reach.has(v)));
  return { grammar: { start: g.start, vars, rules: ordered({ ...g, vars, rules }) }, nonGenerating, unreachable };
}

function stageLong(g: Grammar, side: Side, names: Names): { grammar: Grammar; newVars: Rule[] } {
  let rules = ordered(g).map((r) => ({ lhs: r.lhs, rhs: r.rhs.slice() }));
  const vars = g.vars.slice();
  const newVars: Rule[] = [];
  for (;;) {
    const first = rules.find((r) => r.rhs.length >= 3);
    if (!first) break;
    const rhs = first.rhs;
    let at = -1;
    if (side === 'left') {
      for (let i = 0; i + 1 < rhs.length && at < 0; i++) if (isVar(rhs[i]) && isVar(rhs[i + 1])) at = i;
      if (at < 0) at = 0;
    } else {
      for (let i = rhs.length - 2; i >= 0 && at < 0; i--) if (isVar(rhs[i]) && isVar(rhs[i + 1])) at = i;
      if (at < 0) at = rhs.length - 2;
    }
    const pair = [rhs[at], rhs[at + 1]];
    const old = newVars.find((r) => sameRhs(r.rhs, pair));
    const name = old ? old.lhs : names.fresh();
    if (!old) {
      vars.push(name);
      newVars.push({ lhs: name, rhs: pair });
    }
    rules = rules.map((r) => {
      if (r.rhs.length < 3) return r;
      const out: string[] = [];
      const src = side === 'left' ? r.rhs : r.rhs.slice().reverse();
      const p = side === 'left' ? pair : [pair[1], pair[0]];
      for (let i = 0; i < src.length; i++) {
        if (i + 1 < src.length && src[i] === p[0] && src[i + 1] === p[1]) {
          out.push(name);
          i++;
        } else out.push(src[i]);
      }
      return { lhs: r.lhs, rhs: side === 'left' ? out : out.reverse() };
    });
    if (!old) rules.push({ lhs: name, rhs: pair });
  }
  const dedup: Rule[] = [];
  for (const r of rules) addRule(dedup, r);
  return { grammar: { start: g.start, vars, rules: ordered({ start: g.start, vars, rules: dedup }) }, newVars };
}

function stageTerminals(g: Grammar, names: Names): { grammar: Grammar; newVars: Rule[] } {
  const vars = g.vars.slice();
  const byTerm = new Map<string, string>();
  const newVars: Rule[] = [];
  const rules: Rule[] = [];
  for (const r of ordered(g)) {
    if (r.rhs.length < 2) {
      addRule(rules, r);
      continue;
    }
    const rhs = r.rhs.map((s) => {
      if (isVar(s)) return s;
      let v = byTerm.get(s);
      if (!v) {
        v = names.fresh();
        byTerm.set(s, v);
        vars.push(v);
        newVars.push({ lhs: v, rhs: [s] });
      }
      return v;
    });
    addRule(rules, { lhs: r.lhs, rhs });
  }
  for (const nv of newVars) addRule(rules, nv);
  return { grammar: { start: g.start, vars, rules: ordered({ start: g.start, vars, rules }) }, newVars };
}

export interface Conversion {
  original: Grammar;
  stages: Stage[];
}

/** Every stage of the conversion; stages[k] is the grammar after STAGE_IDS[k]. */
export function convert(original: Grammar, side: Side = 'left', from = 'P'): Conversion {
  const stages: Stage[] = [];
  const push = (id: StageId, prev: Grammar, grammar: Grammar, extra: Partial<Stage> = {}) => {
    stages.push({ id, grammar, ...diff(prev, grammar), ...extra });
    return grammar;
  };
  const st = stageStart(original);
  let g = push('start', original, st.grammar);
  const nu = stageNull(g);
  g = push('null', g, nu.grammar, { nullable: nu.nullable });
  const un = stageUnit(g);
  g = push('unit', g, un.grammar, { unitPairs: un.unitPairs });
  const us = stageUseless(g);
  g = push('useless', g, us.grammar, { nonGenerating: us.nonGenerating, unreachable: us.unreachable });
  const names = new Names(g, from);
  names.take(st.s0);
  for (const v of original.vars) names.take(v);
  const lo = stageLong(g, side, names);
  g = push('long', g, lo.grammar, { newVars: lo.newVars });
  const te = stageTerminals(g, names);
  g = push('terminals', g, te.grammar, { newVars: te.newVars });
  // end: the CNF grammar, compared with the original
  const d = diff(original, g);
  stages.push({ id: 'end', grammar: g, added: d.added, removed: d.removed });
  return { original, stages };
}

/** Is a grammar in CNF: A -> BC, A -> a, and S -> ε only for a start on no right side. */
export function cnfProblems(g: Grammar): Rule[] {
  const onRight = new Set<string>();
  for (const r of g.rules) for (const s of r.rhs) if (isVar(s)) onRight.add(s);
  return g.rules.filter((r) => {
    if (r.rhs.length === 0) return !(r.lhs === g.start && !onRight.has(g.start));
    if (r.rhs.length === 1) return isVar(r.rhs[0]);
    return !(r.rhs.length === 2 && r.rhs.every(isVar));
  });
}

/* ==== membership (Earley, any CFG) ==== */

/** Does g generate the word? Earley's algorithm with the nullable fix, so ε and unit rules are fine. */
export function generates(g: Grammar, word: string[]): boolean {
  const rules = g.rules;
  const nul = new Set(nullableSet(g));
  const n = word.length;
  type Item = { r: number; d: number; o: number };
  const charts: Item[][] = [];
  const seen: Set<string>[] = [];
  for (let i = 0; i <= n; i++) {
    charts.push([]);
    seen.push(new Set());
  }
  const add = (i: number, it: Item) => {
    const k = `${it.r},${it.d},${it.o}`;
    if (seen[i].has(k)) return;
    seen[i].add(k);
    charts[i].push(it);
  };
  rules.forEach((r, ri) => {
    if (r.lhs === g.start) add(0, { r: ri, d: 0, o: 0 });
  });
  for (let i = 0; i <= n; i++) {
    for (let q = 0; q < charts[i].length; q++) {
      const it = charts[i][q];
      const rule = rules[it.r];
      if (it.d < rule.rhs.length) {
        const sym = rule.rhs[it.d];
        if (isVar(sym)) {
          rules.forEach((r2, ri2) => {
            if (r2.lhs === sym) add(i, { r: ri2, d: 0, o: i });
          });
          if (nul.has(sym)) add(i, { r: it.r, d: it.d + 1, o: it.o });
        } else if (i < n && word[i] === sym) add(i + 1, { r: it.r, d: it.d + 1, o: it.o });
      } else {
        for (const w of charts[it.o]) {
          const wr = rules[w.r];
          if (w.d < wr.rhs.length && wr.rhs[w.d] === rule.lhs) add(i, { r: w.r, d: w.d + 1, o: w.o });
        }
      }
    }
  }
  return charts[n].some((it) => rules[it.r].lhs === g.start && it.d === rules[it.r].rhs.length && it.o === 0);
}

/* ==== display ==== */

export function rhsString(rhs: string[]): string {
  if (!rhs.length) return EPS;
  return rhs.some((s) => s.length > 1) ? rhs.join(' ') : rhs.join('');
}

export function ruleString(r: Rule): string {
  return `${r.lhs} → ${rhsString(r.rhs)}`;
}

/** "S → ASB | ab" per variable. */
export function grammarLines(g: Grammar): string[] {
  return g.vars.filter((v) => rulesOf(g, v).length).map((v) => `${v} → ${rulesOf(g, v).map((r) => rhsString(r.rhs)).join(' | ')}`);
}

export const sameRule = (a: Rule, b: Rule) => a.lhs === b.lhs && sameRhs(a.rhs, b.rhs);

/* ==== presets and keys ==== */

export type PresetId = 'l15-ex1' | 'l15-ex2' | 'l15-prac';
export const PRESET_IDS: PresetId[] = ['l15-ex1', 'l15-ex2', 'l15-prac'];
export const DEFAULT_PRESET: PresetId = 'l15-ex1';

export const PRESETS: Record<PresetId, { grammar: string; side: Side; from: string; test: string }> = {
  // L15-26: S -> ASB | ab, A -> aASA | a | ε, B -> SbS | A | bb
  'l15-ex1': { grammar: 'S>ASB|ab;A>aASA|a|ε;B>SbS|A|bb', side: 'left', from: 'P', test: 'aabbb' },
  // L15-37 (Sipser example 2.10): S -> ASA | aB, A -> B | S, B -> b | ε
  'l15-ex2': { grammar: 'S>ASA|aB;A>B|S;B>b|ε', side: 'right', from: 'C', test: 'aba' },
  // L15-45 practice: S -> aXbX, X -> aY | bY | ε, Y -> X | c
  'l15-prac': { grammar: 'S>aXbX;X>aY|bY|ε;Y>X|c', side: 'left', from: 'A', test: 'aacb' },
};

export function isPresetId(v: string | undefined): v is PresetId {
  return v !== undefined && (PRESET_IDS as string[]).includes(v);
}

export function isStageId(v: string | undefined): v is StageId {
  return v !== undefined && (STAGE_IDS as string[]).includes(v);
}

/** The conversion of a preset. */
export function presetConversion(id: PresetId): Conversion {
  const p = PRESETS[id];
  return convert(parseGrammar(p.grammar) as Grammar, p.side, p.from);
}

/* ==== the test box ==== */

export const MAX_TEST = 12;

export interface ParsedTest {
  ok: boolean;
  word: string[];
  bad: string[];
}

/** "e" or nothing is the empty string; spaces are ignored. */
export function parseTest(terminals: string[], text: string): ParsedTest {
  const t = String(text).replace(/\s+/g, '');
  if (t === '' || t === 'e' || t === EPS) return { ok: true, word: [], bad: [] };
  const bad: string[] = [];
  for (const ch of t) if (!terminals.includes(ch) && !bad.includes(ch)) bad.push(ch);
  return { ok: bad.length === 0 && t.length <= MAX_TEST, word: bad.length ? [] : t.split(''), bad };
}
