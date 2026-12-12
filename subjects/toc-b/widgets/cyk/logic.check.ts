// Self-check of the cyk-table logic: the baaba table of L16-20 to L16-32 row
// by row (WRITING_BRIEF.md section 7), the pairs of the cells the slides got
// wrong, CYK against an independent count of the strings each variable
// derives (every string up to length 7), grammar parsing and the CNF test,
// and the keys. publish.ts runs every *.check.ts of a pack folder.
// Run alone with: node <pack>/logic.check.ts
import { PRESETS, PRESET_IDS, clampStep, cyk, grammarText, parseGrammar, parseInput, parseStep, row, setString } from './logic.ts';
import type { Grammar } from './logic.ts';
import { KEYS } from './keys.ts';

let failed = 0;
let passed = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  if (JSON.stringify(got) === JSON.stringify(want)) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}\n  got:  ${JSON.stringify(got)}\n  want: ${JSON.stringify(want)}`);
  }
};

const g0 = parseGrammar(PRESETS['l16-baaba'].grammar);
eq('baaba grammar parses', g0.ok, true);
const G = g0.grammar as Grammar;
eq('start', G.start, 'S');
eq('vars', G.vars, ['S', 'A', 'B', 'C']);
eq('terminals', G.terminals, ['a', 'b']);

// 1. The table of baaba.
const t = cyk(G, parseInput(G, 'baaba').word);
const rowSets = (r: number) => row(t, r).map(setString);
eq('row 1', rowSets(1), ['{B}', '{A, C}', '{A, C}', '{B}', '{A, C}']);
eq('row 2', rowSets(2), ['{S, A}', '{B}', '{S, C}', '{S, A}']);
eq('row 3', rowSets(3), ['∅', '{B}', '{B}']);
eq('row 4', rowSets(4), ['∅', '{S, A, C}']);
eq('row 5', rowSets(5), ['{S, A, C}']);
eq('baaba accepted', t.accepted, true);
eq('15 cells', t.cells.length, 15);
eq('filling order: cell 6 is X(1,2)', [t.cells[5].i, t.cells[5].j], [1, 2]);
eq('filling order: cell 15 is X(1,5)', [t.cells[14].i, t.cells[14].j], [1, 5]);
eq('X(1,5) compares 4 pairs', t.at(1, 5).pairs.length, 4);

// L16-30: X(1,4) pair (X(1,3), X(4,4)) is ∅ · {B} = ∅ (the slide adds B).
{
  const c = t.at(1, 4);
  const p = c.pairs.find((q) => q.k === 3)!;
  eq('X(1,4) pair k=3 left', p.left, []);
  eq('X(1,4) pair k=3 products', p.products, []);
  eq('X(1,4) candidates', c.candidates.map((x) => x.join('')), ['BB', 'SS', 'SC', 'AS', 'AC']);
  eq('X(1,4) set', c.set, []);
}
// L16-32: in X(1,5) the pairs (X(1,3), X(4,5)) and (X(1,4), X(5,5)) are empty.
{
  const c = t.at(1, 5);
  eq('X(1,5) pair k=3 products', c.pairs.find((q) => q.k === 3)!.products, []);
  eq('X(1,5) pair k=4 products', c.pairs.find((q) => q.k === 4)!.products, []);
  eq('X(1,5) candidates', c.candidates.map((x) => x.join('')), ['BS', 'BA', 'BC', 'SB', 'AB']);
  eq('X(1,5) matches', c.matches.map((r) => `${r.lhs}>${r.rhs.join('')}`), ['S>AB', 'S>BC', 'A>BA', 'C>AB']);
}

// 2. CYK against an independent method: the strings of length <= L each
// variable derives, by a fixpoint over string sets.
function language(g: Grammar, L: number): Set<string> {
  const S: Record<string, Set<string>> = {};
  for (const v of g.vars) S[v] = new Set();
  let changed = true;
  while (changed) {
    changed = false;
    for (const r of g.rules) {
      let forms = [''];
      for (const sym of r.rhs) {
        const opts = /^[A-Z]/.test(sym) ? [...S[sym]] : [sym];
        const next: string[] = [];
        for (const f of forms) for (const o of opts) if ((f + o).length <= L) next.push(f + o);
        forms = next;
      }
      for (const f of forms)
        if (!S[r.lhs].has(f)) {
          S[r.lhs].add(f);
          changed = true;
        }
    }
  }
  return S[g.start];
}
function words(alpha: string[], maxLen: number): string[] {
  const out = [''];
  let layer = [''];
  for (let n = 1; n <= maxLen; n++) {
    const next: string[] = [];
    for (const w of layer) for (const a of alpha) next.push(w + a);
    out.push(...next);
    layer = next;
  }
  return out;
}
const GRAMMARS = [
  PRESETS['l16-baaba'].grammar,
  // L15-44: the CNF of example 2 (S0 renamed T so the start comes first)
  'T>AC|DB|a|SA|AS;S>AC|DB|a|SA|AS;A>b|AC|DB|a|SA|AS;B>b;C>SA;D>a',
  // a^n b^n with ε at the start
  'S0>AX|AB|ε;S>AX|AB;X>SB;A>a;B>b',
];
for (const text of GRAMMARS) {
  const pg = parseGrammar(text);
  eq(`parses ${text}`, pg.ok, true);
  if (!pg.grammar) continue;
  const g = pg.grammar;
  const lang = language(g, 7);
  let wrong = 0;
  let count = 0;
  for (const w of words(g.terminals, 7)) {
    count++;
    const got = cyk(g, w.split('')).accepted;
    if (got !== lang.has(w)) {
      wrong++;
      if (wrong < 4) console.log(`  ${text} on "${w}": cyk ${got}, derivations ${lang.has(w)}`);
    }
  }
  eq(`${text}: CYK agrees on ${count} strings`, wrong, 0);
}

// 3. Parsing and the CNF test.
eq('not CNF: long rule', parseGrammar('S>ABC;A>a;B>b;C>c').errors, [{ code: 'not-cnf', rule: 'S → ABC' }]);
eq('not CNF: unit rule', parseGrammar('S>A;A>a').errors, [{ code: 'not-cnf', rule: 'S → A' }]);
eq('not CNF: terminal in pair', parseGrammar('S>aB;B>b').errors, [{ code: 'not-cnf', rule: 'S → aB' }]);
eq('ε only at start', parseGrammar('S>AB;A>ε;B>b').errors, [{ code: 'eps-not-start', rule: 'A → ε' }]);
eq('syntax', parseGrammar('S=AB').errors[0].code, 'syntax');
eq('empty', parseGrammar('').errors, [{ code: 'empty' }]);
eq('arrow -> accepted', parseGrammar('S->AB|a;A->a;B->b').ok, true);
eq('round trip', grammarText(G), PRESETS['l16-baaba'].grammar);
eq('S0 is a variable', parseGrammar('S0>SS|a;S>SS|a').grammar!.vars, ['S0', 'S']);
eq('empty input with ε', cyk(parseGrammar('S0>AB|ε;A>a;B>b').grammar!, []).accepted, true);
eq('empty input without ε', cyk(G, []).accepted, false);
eq('input bad symbol', parseInput(G, 'abc').bad, ['c']);
eq('parseStep end', parseStep('end'), -1);
eq('clampStep end', clampStep(-1, t), 15);
eq('clampStep 4', clampStep(4, t), 4);

// 4. Keys.
{
  const spec = KEYS['cyk-table'];
  eq('KEYS preset ids', spec.preset.replace(/^oneOf:/, '').split('|'), PRESET_IDS);
  const gre = new RegExp(spec.grammar.replace(/^regex:/, ''));
  for (const text of [...GRAMMARS, 'S>AB|BC;A>BA|a'])
    eq(`grammar key accepts ${text}`, gre.test(text), true);
  for (const text of ['S>', 'S AB', 's>AB', 'S>AB;']) eq(`grammar key refuses ${text}`, gre.test(text), false);
  const ire = new RegExp(spec.input.replace(/^regex:/, ''));
  eq('input key baaba', ire.test('baaba'), true);
  eq('input key e', ire.test('e'), true);
  eq('input key too long', ire.test('abababababa'), false);
}

console.log(`cyk logic: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
