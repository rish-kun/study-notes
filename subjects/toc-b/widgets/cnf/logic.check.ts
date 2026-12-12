// Self-check of the cnf-steps logic: the stages of example 1 (L15-26 to
// L15-36) and example 2 (L15-37 to L15-44) against the slides, rule for rule;
// for every preset and every stage, the language equals the original's on all
// strings up to length 9 (by an independent fixpoint over string sets, and by
// the Earley recognizer the widget uses); the final grammars are in CNF; the
// keys. publish.ts runs every *.check.ts of a pack folder.
// Run alone with: node <pack>/logic.check.ts
import {
  PRESETS,
  PRESET_IDS,
  STAGE_IDS,
  cnfProblems,
  convert,
  generates,
  grammarLines,
  isVar,
  parseGrammar,
  parseTest,
  presetConversion,
  terminalsOf,
} from './logic.ts';
import type { Grammar, StageId } from './logic.ts';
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

/** A grammar as sorted "A>rhs" strings, to compare with a slide regardless of order. */
const ruleSet = (g: Grammar) => g.rules.map((r) => `${r.lhs}>${r.rhs.join('') || 'ε'}`).sort();
const slideSet = (text: string) => ruleSet(parseGrammar(text) as Grammar);
const stageOf = (id: (typeof PRESET_IDS)[number], st: StageId) => presetConversion(id).stages.find((s) => s.id === st)!.grammar;

// 1. Example 1 against L15-26 to L15-36.
{
  const id = 'l15-ex1' as const;
  eq('ex1 start (L15-26)', ruleSet(stageOf(id, 'start')), slideSet('S0>S;S>ASB|ab;A>aASA|a|ε;B>SbS|A|bb'));
  eq('ex1 null (L15-28)', ruleSet(stageOf(id, 'null')), slideSet('S0>S;S>ASB|ab|SB|AS;A>aASA|a|aSA|aAS|aS;B>SbS|bb|A'));
  eq(
    'ex1 unit (L15-30)',
    ruleSet(stageOf(id, 'unit')),
    slideSet('S0>ASB|ab|SB|AS;S>ASB|ab|SB|AS;A>aASA|a|aSA|aAS|aS;B>SbS|bb|aASA|a|aSA|aAS|aS'),
  );
  eq('ex1 useless (none)', ruleSet(stageOf(id, 'useless')), ruleSet(stageOf(id, 'unit')));
  eq(
    'ex1 long (L15-34)',
    ruleSet(stageOf(id, 'long')),
    slideSet('S0>PB|ab|SB|AS;S>PB|ab|SB|AS;A>aQ|a|aR|aP|aS;B>TS|bb|aQ|a|aR|aP|aS;P>AS;Q>PA;R>SA;T>Sb'),
  );
  eq(
    'ex1 terminals (L15-35, L15-36)',
    ruleSet(stageOf(id, 'terminals')),
    slideSet('S0>PB|UV|SB|AS;S>PB|UV|SB|AS;A>UQ|a|UR|UP|US;B>TS|VV|UQ|a|UR|UP|US;P>AS;Q>PA;R>SA;T>SV;U>a;V>b'),
  );
  const c = presetConversion(id);
  eq('ex1 nullable', c.stages[1].nullable, ['A', 'B']);
  eq('ex1 new start added', c.stages[0].added.map((r) => `${r.lhs}>${r.rhs.join('')}`), ['S0>S']);
  eq('ex1 long new variables', c.stages[4].newVars!.map((r) => `${r.lhs}>${r.rhs.join('')}`), ['P>AS', 'Q>PA', 'R>SA', 'T>Sb']);
  eq('ex1 terminal variables', c.stages[5].newVars!.map((r) => `${r.lhs}>${r.rhs.join('')}`), ['U>a', 'V>b']);
}

// 2. Example 2 against L15-37 to L15-44 (and the brief's final grammar).
{
  const id = 'l15-ex2' as const;
  eq('ex2 null (L15-39)', ruleSet(stageOf(id, 'null')), slideSet('S0>S;S>ASA|aB|a|SA|AS;A>B|S;B>b'));
  eq(
    'ex2 unit (L15-42)',
    ruleSet(stageOf(id, 'unit')),
    slideSet('S0>ASA|aB|a|SA|AS;S>ASA|aB|a|SA|AS;A>b|ASA|aB|a|SA|AS;B>b'),
  );
  eq(
    'ex2 long (L15-43)',
    ruleSet(stageOf(id, 'long')),
    slideSet('S0>AC|aB|a|SA|AS;S>AC|aB|a|SA|AS;A>b|AC|aB|a|SA|AS;B>b;C>SA'),
  );
  eq(
    'ex2 terminals (L15-44)',
    ruleSet(stageOf(id, 'terminals')),
    slideSet('S0>AC|DB|a|SA|AS;S>AC|DB|a|SA|AS;A>b|AC|DB|a|SA|AS;B>b;C>SA;D>a'),
  );
}

// 3. Practice (L15-45): the brief's grammar after null and unit removal.
eq(
  'prac unit (brief section 7)',
  ruleSet(stageOf('l15-prac', 'unit')),
  slideSet('S0>aXbX|abX|aXb|ab;S>aXbX|abX|aXb|ab;X>aY|bY|a|b;Y>aY|bY|a|b|c'),
);

// 4. Languages: an independent fixpoint over the strings of length <= L.
function language(g: Grammar, L: number): Set<string> {
  const S: Record<string, Set<string>> = {};
  for (const v of g.vars) S[v] = new Set();
  for (const r of g.rules) if (!S[r.lhs]) S[r.lhs] = new Set();
  let changed = true;
  while (changed) {
    changed = false;
    for (const r of g.rules) {
      let forms = [''];
      for (const sym of r.rhs) {
        const opts = isVar(sym) ? [...(S[sym] ?? [])] : [sym];
        const next: string[] = [];
        for (const f of forms) for (const o of opts) if ((f + o).length <= L) next.push(f + o);
        forms = [...new Set(next)];
      }
      for (const f of forms)
        if (!S[r.lhs].has(f)) {
          S[r.lhs].add(f);
          changed = true;
        }
    }
  }
  return S[g.start] ?? new Set();
}
const sorted = (s: Set<string>) => [...s].sort();

const L = 9;
for (const id of PRESET_IDS) {
  const c = presetConversion(id);
  const want = sorted(language(c.original, L));
  for (const st of c.stages) eq(`${id} ${st.id}: same strings up to length ${L} (${want.length})`, sorted(language(st.grammar, L)), want);
  const fin = c.stages[c.stages.length - 1].grammar;
  eq(`${id}: final grammar is in CNF`, cnfProblems(fin), []);
  // Earley, as in the test box, on every string up to length 8
  const terms = terminalsOf(c.original);
  const lang8 = language(c.original, 8);
  let wrong = 0;
  let count = 0;
  let layer = [''];
  const all = [''];
  for (let n = 1; n <= 8; n++) {
    const next: string[] = [];
    for (const w of layer) for (const a of terms) next.push(w + a);
    all.push(...next);
    layer = next;
  }
  for (const w of all) {
    count++;
    const a = generates(c.original, w.split(''));
    const b = generates(fin, w.split(''));
    if (a !== lang8.has(w) || b !== lang8.has(w)) {
      wrong++;
      if (wrong < 4) console.log(`  ${id} "${w}": original ${a}, final ${b}, fixpoint ${lang8.has(w)}`);
    }
  }
  eq(`${id}: Earley agrees on ${count} strings up to length 8`, wrong, 0);
}

// The brief: example 1 has 555 strings up to length 10.
eq('ex1 has 555 strings up to length 10', language(presetConversion('l15-ex1').original, 10).size, 555);

// 5. Other grammars: ε at the start, useless symbols (L15-17, L15-18 kinds), unit cycles.
const OTHERS = [
  'S>aSb|ε',
  'S>AB|a;A>BC|b;B>aB|C;C>aC|B;D>b',
  'S>AB|a;A>b',
  'S>A|B;A>B|a;B>A|b;C>c',
  'S>SS|aSb|ε',
];
for (const text of OTHERS) {
  const g = parseGrammar(text) as Grammar;
  const c = convert(g);
  const fin = c.stages[c.stages.length - 1].grammar;
  eq(`${text}: final in CNF`, cnfProblems(fin), []);
  eq(`${text}: same strings up to length 8`, sorted(language(fin, 8)), sorted(language(g, 8)));
}
{
  const c = convert(parseGrammar('S>AB|a;A>b') as Grammar);
  const u = c.stages.find((s) => s.id === 'useless')!;
  // after unit removal S0 has its own copy of S's rules, so S itself is unreachable too
  eq('useless: B non generating, then S and A unreachable', [u.nonGenerating, u.unreachable], [['B'], ['S', 'A']]);
  eq('useless result', grammarLines(u.grammar), ['S0 → a']);
}
{
  const c = convert(parseGrammar('S>aSb|ε') as Grammar);
  eq('S0 → ε kept', c.stages[1].grammar.rules.some((r) => r.lhs === 'S0' && r.rhs.length === 0), true);
}

// 6. Test box parsing, and keys.
eq('parseTest e', parseTest(['a', 'b'], 'e'), { ok: true, word: [], bad: [] });
eq('parseTest bad', parseTest(['a', 'b'], 'abc').bad, ['c']);
eq('parseTest long', parseTest(['a'], 'a'.repeat(13)).ok, false);
{
  const spec = KEYS['cnf-steps'];
  eq('KEYS preset ids', spec.preset.replace(/^oneOf:/, '').split('|'), PRESET_IDS);
  eq('KEYS stage ids', spec.stage.replace(/^oneOf:/, '').split('|'), STAGE_IDS);
  for (const id of PRESET_IDS) eq(`${id} grammar parses`, parseGrammar(PRESETS[id].grammar) !== null, true);
}

console.log(`cnf logic: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
