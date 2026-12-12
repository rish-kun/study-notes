// Self-check of the fa pack logic: every preset automaton against the
// language of its slide on every string up to length 8; the runs, subset
// tables and partitions of WRITING_BRIEF.md section 7; each subset DFA
// equivalent to its NFA; each minimal DFA equivalent to its DFA and minimal;
// the diagram layouts; and keys.ts against the presets.
// publish.ts runs every *.check.ts of a pack folder.
// Run alone with: node <pack>/logic.check.ts
import {
  EPS,
  FAS,
  MIN_IDS,
  MIN_LAYOUTS,
  RUN_DEFAULT,
  RUN_IDS,
  SUBSET_DEFAULT,
  SUBSET_IDS,
  SUBSET_LAYOUTS,
  MIN_DEFAULT,
  accepts,
  clampStep,
  colourSlots,
  faGraph,
  isCompleteDFA,
  parseInput,
  parseStep,
  partitions,
  place,
  quotient,
  reachable,
  rowsAfter,
  runFA,
  setName,
  setText,
  subsetConstruction,
  subsetDFA,
  targets,
  unreachableSubsets,
} from './logic.ts';
import type { FA } from './logic.ts';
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

/** A complete DFA written as "state: target on each symbol", independent of logic.ts. */
function tableDFA(start: string, accept: string[], alpha: string[], rows: Record<string, string>) {
  return (w: string) => {
    let q = start;
    for (const ch of w) q = rows[q].split(' ')[alpha.indexOf(ch)];
    return accept.includes(q);
  };
}

const bin = (w: string) => (w === '' ? 0 : parseInt(w, 2));

// The language of each preset, from its slide (or, where the slide gives no
// formula, from the DFA the slide draws, transcribed here by hand).
const LANG: Record<string, (w: string) => boolean> = {
  // L1-8: binary numbers divisible by 4 (ε read as 0, accepted)
  'l1-div4': (w) => bin(w) % 4 === 0,
  // L1-18: binary numbers divisible by 3
  'l1-mod3': (w) => bin(w) % 3 === 0,
  // L1-16: begins and ends with the same symbol, plus ε (q0 is accepting on the slide)
  'l1-same-ends': (w) => w.length === 0 || w[0] === w[w.length - 1],
  // L1-20: no 11
  'l1-no11': (w) => !w.includes('11'),
  // L4-3: contains a 1
  'l4-abc': (w) => w.includes('1'),
  // L4-4: contains 11 or 101
  'l4-tree': (w) => w.includes('11') || w.includes('101'),
  // L4-9: the third last symbol is 1
  'l4-third-last': (w) => w.length >= 3 && w[w.length - 3] === '1',
  // L5-5: the DFA drawn on the slide
  'l5-sipser': tableDFA('13', ['13', '123'], ['a', 'b'], {
    13: '13 2',
    2: '23 3',
    23: '123 3',
    3: '13 E',
    123: '123 23',
    E: 'E E',
  }),
  // L5-6 left: one or more blocks a+b+, that is a(a|b)*b
  'l5-prac1': (w) => /^(a+b+)+$/.test(w),
  // L5-6 right: a+b* or b+a*
  'l5-prac2': (w) => /^(a+b*|b+a*)$/.test(w),
  // L10-6: the minimal DFA drawn on the slide
  'l10-5': tableDFA('A', ['q3'], ['0', '1'], { A: 'q1 q3', q1: 'A q1', q3: 'q3 q1' }),
  // L10-12 to L10-14: strings of even length
  'l10-12': (w) => w.length % 2 === 0,
  // L10-22: the minimal DFA of the slide's table
  'l10-18': tableDFA('q0q4', ['q2'], ['0', '1'], {
    q0q4: 'q1q7 q3q5',
    q1q7: 'q6 q2',
    q3q5: 'q2 q6',
    q2: 'q0q4 q2',
    q6: 'q6 q0q4',
  }),
  // L10-23: (aa | bb)* (q0 and q2 accept, q4 dead)
  'l10-23': (w) => /^(aa|bb)*$/.test(w),
};

const ALL = [...new Set([...RUN_IDS, ...SUBSET_IDS, ...MIN_IDS])];
eq('every preset has a machine', ALL.filter((id) => !FAS[id]), []);
eq('every machine has a language', Object.keys(FAS).filter((id) => !LANG[id]), []);

/* ==== each machine against its language, every string up to length 8 ==== */
for (const id of Object.keys(FAS)) {
  const m = FAS[id];
  const wrong = words(m.alphabet, 8).filter((w) => accepts(m, w) !== LANG[id](w));
  eq(`${id}: decides its language up to length 8`, wrong.slice(0, 5), []);
  const okDelta = m.states.every((q) =>
    Object.entries(m.delta[q]).every(([a, ts]) => (a === EPS || m.alphabet.includes(a)) && ts.every((t) => m.states.includes(t))),
  );
  eq(`${id}: moves name only its states and symbols`, okDelta, true);
  eq(`${id}: start and accept states exist`, [m.start, ...m.accept].every((q) => m.states.includes(q)), true);
  if (m.kind === 'dfa') eq(`${id}: a complete DFA`, isCompleteDFA(m), true);
  eq(`${id}: default input over its alphabet`, parseInput(m, m.defaultInput).ok, true);
}

/* ==== the corrected L1-18 machine ==== */
{
  const m = FAS['l1-mod3'];
  eq('l1-mod3: δ(q1, 1) = q0 (the slide says 0)', targets(m, 'q1', '1'), ['q0']);
  eq('l1-mod3: δ(q1, 0) = q2', targets(m, 'q1', '0'), ['q2']);
  eq('l1-mod3: state qi holds the remainder i', words(['0', '1'], 8).every((w) => runFA(m, [...w]).at(-1)!.live[0] === `q${bin(w) % 3}`), true);
  eq('l1-mod3: 110 accepted, 111 rejected', [accepts(m, '110'), accepts(m, '111')], [true, false]);
}
eq('l1-div4: 1100 accepted, 110 rejected, ε accepted', [accepts(FAS['l1-div4'], '1100'), accepts(FAS['l1-div4'], '110'), accepts(FAS['l1-div4'], '')], [true, false, true]);
eq('l1-same-ends: ε accepted (q0 accepting, as drawn on L1-16)', accepts(FAS['l1-same-ends'], ''), true);
eq('l1-same-ends: accept states q0, q1, q2', FAS['l1-same-ends'].accept, ['q0', 'q1', 'q2']);
eq('l1-same-ends: 0110 accepted, 01 rejected', [accepts(FAS['l1-same-ends'], '0110'), accepts(FAS['l1-same-ends'], '01')], [true, false]);

/* ==== runs of the brief ==== */
eq(
  'l4-tree on 010110: live sets after each symbol (L4-4)',
  runFA(FAS['l4-tree'], [...'010110']).slice(1).map((s) => setText(s.live)),
  ['{q1}', '{q1, q2, q3}', '{q1, q3}', '{q1, q2, q3, q4}', '{q1, q2, q3, q4}', '{q1, q3, q4}'],
);
{
  const st = runFA(FAS['l4-tree'], [...'01']);
  eq('l4-tree: after 01 the move reaches {q1, q2}, the closure adds q3', [st[2].moved, st[2].added], [['q1', 'q2'], ['q3']]);
}
eq('l4-abc: start E({A}) = {A}', runFA(FAS['l4-abc'], [])[0].live, ['A']);
eq('l4-abc: after 1 the live states are {A, B, C}', runFA(FAS['l4-abc'], ['1'])[1].live, ['A', 'B', 'C']);
eq('l5-sipser: start E({1}) = {1, 3}', runFA(FAS['l5-sipser'], [])[0].live, ['1', '3']);
eq('l4-third-last: 0100 accepted, 0010 rejected', [accepts(FAS['l4-third-last'], '0100'), accepts(FAS['l4-third-last'], '0010')], [true, false]);
{
  const st = runFA(FAS['l5-sipser'], [...'bbb']);
  eq('l5-sipser on bbb: every branch dies', [st[2].live, st[3].live, accepts(FAS['l5-sipser'], 'bbb')], [['3'], [], false]);
}

/* ==== subset constructions (L5-5, L5-6, L4-4) ==== */
const table = (id: string) => {
  const sub = subsetConstruction(FAS[id]);
  return sub.moves.map((mv) => `${setName(mv.from)} ${mv.sym} ${setName(mv.to)}`);
};
eq('l5-sipser subset table', table('l5-sipser'), [
  '{1,3} a {1,3}', '{1,3} b {2}', '{2} a {2,3}', '{2} b {3}', '{2,3} a {1,2,3}', '{2,3} b {3}',
  '{3} a {1,3}', '{3} b ∅', '{1,2,3} a {1,2,3}', '{1,2,3} b {2,3}', '∅ a ∅', '∅ b ∅',
]);
eq('l5-prac1 subset table', table('l5-prac1'), ['{0} a {1}', '{0} b ∅', '{1} a {1}', '{1} b {0,2}', '∅ a ∅', '∅ b ∅', '{0,2} a {1}', '{0,2} b {0,2}']);
eq('l5-prac2 subset table', table('l5-prac2'), [
  '{0} a {1,3}', '{0} b {2,4}', '{1,3} a {1,3}', '{1,3} b {3}', '{2,4} a {4}', '{2,4} b {2,4}',
  '{3} a ∅', '{3} b {3}', '{4} a {4}', '{4} b ∅', '∅ a ∅', '∅ b ∅',
]);
eq('l4-tree subset table', table('l4-tree'), [
  '{q1} 0 {q1}', '{q1} 1 {q1,q2,q3}', '{q1,q2,q3} 0 {q1,q3}', '{q1,q2,q3} 1 {q1,q2,q3,q4}',
  '{q1,q3} 0 {q1}', '{q1,q3} 1 {q1,q2,q3,q4}', '{q1,q2,q3,q4} 0 {q1,q3,q4}', '{q1,q2,q3,q4} 1 {q1,q2,q3,q4}',
  '{q1,q3,q4} 0 {q1,q4}', '{q1,q3,q4} 1 {q1,q2,q3,q4}', '{q1,q4} 0 {q1,q4}', '{q1,q4} 1 {q1,q2,q3,q4}',
]);
{
  const m = FAS['l5-sipser'];
  const sub = subsetConstruction(m);
  const d = subsetDFA(m, sub);
  eq('l5-sipser: accept states {1,3} and {1,2,3}', d.accept, ['{1,3}', '{1,2,3}']);
  eq('l5-sipser: {1} and {1,2} unreachable', unreachableSubsets(m, sub).map(setName), ['{1}', '{1,2}']);
  const mv = sub.moves[0];
  eq('l5-sipser: δ′({1,3}, a) works as on L5-5', [mv.parts.map((p) => setText(p.to)), setText(mv.union), setText(mv.to)], [['∅', '{1}'], '{1}', '{1, 3}']);
  const mv2 = sub.moves[4];
  eq('l5-sipser: δ′({2,3}, a) works as on L5-5', [mv2.parts.map((p) => setText(p.to)), setText(mv2.union), setText(mv2.to)], [['{2, 3}', '{1}'], '{1, 2, 3}', '{1, 2, 3}']);
  eq('l5-sipser: rows after 0, 2, 4 moves', [0, 2, 4].map((k) => rowsAfter(sub, k).length), [1, 2, 4]);
}
eq('l5-prac1: DFA has 4 states, accept {0,2}', (() => { const d = subsetDFA(FAS['l5-prac1'], subsetConstruction(FAS['l5-prac1'])); return [d.states.length, d.accept]; })(), [4, ['{0,2}']]);
eq('l5-prac2: DFA accept states', subsetDFA(FAS['l5-prac2'], subsetConstruction(FAS['l5-prac2'])).accept, ['{1,3}', '{2,4}', '{3}', '{4}']);
eq('l4-tree: DFA accept states', subsetDFA(FAS['l4-tree'], subsetConstruction(FAS['l4-tree'])).accept, ['{q1,q2,q3,q4}', '{q1,q3,q4}', '{q1,q4}']);

/** Product walk of two DFAs (missing moves go to a dead state): equal languages? */
function equivalent(a: FA, b: FA): boolean {
  const step = (m: FA, q: string | null, s: string) => (q === null ? null : (targets(m, q, s)[0] ?? null));
  const acc = (m: FA, q: string | null) => q !== null && m.accept.includes(q);
  const seen = new Set<string>();
  const todo: [string | null, string | null][] = [[a.start, b.start]];
  while (todo.length) {
    const [p, q] = todo.pop()!;
    const k = `${p}|${q}`;
    if (seen.has(k)) continue;
    seen.add(k);
    if (acc(a, p) !== acc(b, q)) return false;
    for (const s of a.alphabet) todo.push([step(a, p, s), step(b, q, s)]);
  }
  return true;
}

for (const id of SUBSET_IDS) {
  const m = FAS[id];
  const sub = subsetConstruction(m);
  const d = subsetDFA(m, sub);
  eq(`${id}: subset DFA is a complete DFA`, isCompleteDFA(d), true);
  eq(`${id}: subset DFA = NFA on every string up to length 8`, words(m.alphabet, 8).filter((w) => accepts(d, w) !== accepts(m, w)).slice(0, 5), []);
  eq(`${id}: subset DFA = slide language up to length 8`, words(m.alphabet, 8).filter((w) => accepts(d, w) !== LANG[id](w)).slice(0, 5), []);
  eq(`${id}: every subset DFA state has a position`, d.states.filter((q) => !SUBSET_LAYOUTS[id].pos[q]), []);
  eq(`${id}: no layout position for a state that does not exist`, Object.keys(SUBSET_LAYOUTS[id].pos).filter((q) => !d.states.includes(q)), []);
  eq(`${id}: step end shows every move`, clampStep(-1, sub.moves.length), sub.moves.length);
}

/* ==== minimization (L10) ==== */
const show = (id: string) => partitions(FAS[id]).map((P) => P.map((c) => `{${c.join(',')}}`).join(' '));
eq('l10-5 partitions', show('l10-5'), ['{q3} {q0,q1,q2}', '{q3} {q0,q2} {q1}', '{q3} {q0,q2} {q1}']);
eq('l10-12 partitions', show('l10-12'), ['{q0} {q1,q2}', '{q0} {q1,q2}']);
eq('l10-18 partitions (L10-22)', show('l10-18'), [
  '{q2} {q0,q1,q3,q4,q5,q6,q7}',
  '{q2} {q0,q4,q6} {q1,q7} {q3,q5}',
  '{q2} {q0,q4} {q6} {q1,q7} {q3,q5}',
  '{q2} {q0,q4} {q6} {q1,q7} {q3,q5}',
]);
eq('l10-23 partitions', show('l10-23'), ['{q0,q2} {q1,q3,q4}', '{q0,q2} {q1} {q3} {q4}', '{q0,q2} {q1} {q3} {q4}']);
eq('class counts 3, 2, 5, 4', MIN_IDS.map((id) => partitions(FAS[id]).at(-1)!.length), [3, 2, 5, 4]);
eq('l10-18: q3 unreachable', FAS['l10-18'].states.filter((q) => !reachable(FAS['l10-18']).includes(q)), ['q3']);
{
  const min = quotient(FAS['l10-18'], partitions(FAS['l10-18']).at(-1)!);
  const row = (q: string) => [targets(min, q, '0')[0], targets(min, q, '1')[0]];
  eq('l10-18 minimal table (L10-22)', ['[q0q4]', '[q1q7]', '[q3q5]', 'q2', 'q6'].map(row), [
    ['[q1q7]', '[q3q5]'], ['q6', 'q2'], ['q2', 'q6'], ['[q0q4]', 'q2'], ['q6', '[q0q4]'],
  ]);
  eq('l10-18 minimal start and accept', [min.start, min.accept], ['[q0q4]', ['q2']]);
}

/** Table filling, independent of the k-equivalence code: the pairs no string separates. */
function equivalentPairs(m: FA): string[] {
  const Q = m.states;
  const dist = new Set<string>();
  const key = (p: string, q: string) => (Q.indexOf(p) < Q.indexOf(q) ? `${p},${q}` : `${q},${p}`);
  for (const p of Q) for (const q of Q) if (p !== q && m.accept.includes(p) !== m.accept.includes(q)) dist.add(key(p, q));
  for (let changed = true; changed; ) {
    changed = false;
    for (const p of Q)
      for (const q of Q) {
        if (p === q || dist.has(key(p, q))) continue;
        if (m.alphabet.some((a) => { const x = targets(m, p, a)[0]; const y = targets(m, q, a)[0]; return x !== y && dist.has(key(x, y)); })) {
          dist.add(key(p, q));
          changed = true;
        }
      }
  }
  const out: string[] = [];
  for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) if (!dist.has(key(Q[i], Q[j]))) out.push(`${Q[i]},${Q[j]}`);
  return out;
}

for (const id of MIN_IDS) {
  const m = FAS[id];
  const Ps = partitions(m);
  const P = Ps.at(-1)!;
  const min = quotient(m, P);
  eq(`${id}: the last level repeats the one before`, JSON.stringify(Ps.at(-1)) === JSON.stringify(Ps.at(-2)), true);
  eq(`${id}: minimal DFA = DFA (product walk)`, equivalent(min, m), true);
  eq(`${id}: minimal DFA = DFA up to length 8`, words(m.alphabet, 8).filter((w) => accepts(min, w) !== accepts(m, w)).slice(0, 5), []);
  eq(`${id}: minimal DFA is complete`, isCompleteDFA(min), true);
  eq(`${id}: every minimal state reachable`, reachable(min).length, min.states.length);
  eq(`${id}: no two minimal states equivalent (table filling)`, equivalentPairs(min), []);
  const merged = P.filter((c) => c.length > 1).flatMap((c) => c.slice(1).map((q) => `${c[0]},${q}`));
  const pairsInClasses = P.flatMap((c) => c.flatMap((p, i) => c.slice(i + 1).map((q) => `${p},${q}`)));
  eq(`${id}: classes = the pairs table filling finds equivalent`, equivalentPairs(m), pairsInClasses);
  eq(`${id}: merged pairs listed`, merged.length <= pairsInClasses.length, true);
  eq(`${id}: every minimal state has a position`, min.states.filter((q) => !MIN_LAYOUTS[id].pos[q]), []);
  const slots = colourSlots(Ps);
  eq(`${id}: colour slots distinct within a level`, slots.every((s) => new Set(s).size === s.length), true);
  eq(`${id}: at most 6 colours`, Math.max(...slots.flat()) < 6, true);
}

/* ==== diagrams ==== */
for (const id of Object.keys(FAS)) {
  const m = FAS[id];
  eq(`${id}: every state has a position`, m.states.filter((q) => !m.layout.pos[q]), []);
  for (const width of [320, 700]) {
    const p = place(faGraph(m), width);
    const finite = [p.w, p.h, ...p.nodes.flatMap((n) => [n.x, n.y]), ...p.edges.flatMap((e) => [e.lx, e.ly])].every(Number.isFinite);
    eq(`${id} at ${width}px: geometry finite`, finite, true);
    eq(`${id} at ${width}px: nodes inside the box`, p.nodes.every((n) => n.x - n.rx >= 0 && n.y - n.ry >= 0 && n.x + n.rx <= p.w && n.y + n.ry <= p.h), true);
    eq(`${id} at ${width}px: labels inside the box`, p.edges.every((e) => e.lx >= 0 && e.ly >= 0 && e.lx <= p.w && e.ly <= p.h), true);
    eq(`${id} at ${width}px: no NaN in paths`, p.edges.every((e) => !/NaN/.test(e.d + e.head)), true);
  }
  const g = faGraph(m);
  const nMoves = m.states.reduce((n, q) => n + Object.values(m.delta[q]).reduce((k, t) => k + t.length, 0), 0);
  eq(`${id}: edge labels carry every move`, g.edges.reduce((n, e) => n + e.label.split(',').length, 0), nMoves);
}
// two states never drawn on top of each other
for (const [id, lay] of [...Object.keys(FAS).map((id) => [id, FAS[id].layout] as const), ...Object.entries(SUBSET_LAYOUTS), ...Object.entries(MIN_LAYOUTS)]) {
  const pts = Object.values(lay.pos);
  const close = pts.some((p, i) => pts.some((q, j) => j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.9));
  eq(`${id}: states at least 0.9 grid units apart`, close, false);
}

/* ==== keys ==== */
eq('step end', parseStep('end'), -1);
eq('step 3', parseStep('3'), 3);
eq('step missing', parseStep(undefined), 0);
eq('clamp past end', clampStep(99, 6), 6);
eq('input e is empty', parseInput(FAS['l1-mod3'], 'e'), { ok: true, word: [], bad: [] });
eq('input with bad symbols', parseInput(FAS['l5-sipser'], 'ab01'), { ok: false, word: [], bad: ['0', '1'] });
eq('defaults', [RUN_DEFAULT, SUBSET_DEFAULT, MIN_DEFAULT], ['l4-tree', 'l5-sipser', 'l10-18']);
eq('l4-tree default input 010110', FAS['l4-tree'].defaultInput, '010110');
eq('keys: fa-run presets', KEYS['fa-run'].preset, `oneOf:${RUN_IDS.join('|')}`);
eq('keys: subset-step presets', KEYS['subset-step'].preset, `oneOf:${SUBSET_IDS.join('|')}`);
eq('keys: dfa-min presets', KEYS['dfa-min'].preset, `oneOf:${MIN_IDS.join('|')}`);
eq('keys: steps', [KEYS['fa-run'].step, KEYS['subset-step'].step, KEYS['dfa-min'].k], ['step', 'step', 'step']);
const re = new RegExp(KEYS['fa-run'].input.replace(/^regex:/, ''));
for (const v of ['e', '110', '010110', 'baa', 'aabab']) eq(`keys: input ${v} allowed`, re.test(v), true);
for (const v of ['', 'a1', 'x', '0 1']) eq(`keys: input "${v}" refused`, re.test(v), false);
for (const id of RUN_IDS) eq(`keys: default input of ${id} allowed`, re.test(FAS[id].defaultInput || 'e'), true);

console.log(`fa widgets: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
