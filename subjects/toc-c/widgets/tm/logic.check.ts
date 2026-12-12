// Self-check of the tm-run logic: each preset machine against the language
// its slide defines, on every input up to length 8, plus the cases of the
// brief, the configurations uqv, the delta strings and the step key.
// publish.ts runs every *.check.ts of a pack folder.
// Run alone with: node <pack>/logic.check.ts
import { MACHINES, PRESET_IDS, clampStep, configString, deltaString, parseInput, parseStep, ruleFor, run, startConfig, tapeWindow } from './logic.ts';
import type { Machine, PresetId } from './logic.ts';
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

const verdict = (id: PresetId, w: string, model?: 'left-end' | 'two-way') => {
  const m = MACHINES[id];
  const o = run(m, w, model ?? m.model).outcome;
  return o === 'accept' ? 'accept' : o === 'running' ? 'running' : 'reject';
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

const LANG: Record<PresetId, (w: string) => boolean> = {
  // TM1-7: L = {a^n b^n | n >= 1}
  'tm1-anbn': (w) => /^a+b+$/.test(w) && w.indexOf('b') * 2 === w.length,
  // TM2-10: same number of 0s and 1s (the empty string included)
  'tm2-eq01': (w) => w.split('0').length === w.split('1').length,
  // TM3-6: binary palindromes (the empty string included)
  'tm3-pal': (w) => w === w.split('').reverse().join(''),
};

/* ==== the cases of the brief ==== */
for (const w of ['aabb', 'ab']) eq(`tm1 accepts ${w || 'e'}`, verdict('tm1-anbn', w), 'accept');
for (const w of ['aab', 'abab', 'ba', '']) eq(`tm1 rejects ${w || 'e'}`, verdict('tm1-anbn', w), 'reject');
for (const w of ['0110', '01', '']) eq(`tm2 accepts ${w || 'e'}`, verdict('tm2-eq01', w), 'accept');
for (const w of ['001']) eq(`tm2 rejects ${w}`, verdict('tm2-eq01', w), 'reject');
for (const w of ['0110', '101', '']) eq(`tm3 accepts ${w || 'e'}`, verdict('tm3-pal', w), 'accept');
for (const w of ['10']) eq(`tm3 rejects ${w}`, verdict('tm3-pal', w), 'reject');

/* ==== every input up to length 8 against the language of the slide ==== */
for (const id of PRESET_IDS) {
  const m: Machine = MACHINES[id];
  let wrong: string[] = [];
  let loops = 0;
  for (const w of words(m.input, 8)) {
    const v = verdict(id, w);
    if (v === 'running') loops++;
    if ((v === 'accept') !== LANG[id](w)) wrong.push(w || 'e');
  }
  eq(`${id}: decides its language up to length 8`, wrong.slice(0, 5), []);
  eq(`${id}: halts on every input up to length 8`, loops, 0);
  // every rule only mentions states and symbols of the machine
  const okRules = m.rules.every(
    (r) =>
      m.states.includes(r.from) &&
      m.states.includes(r.to) &&
      r.read.length === m.tapes &&
      r.write.length === m.tapes &&
      r.move.length === m.tapes &&
      [...r.read, ...r.write].every((s) => m.tapeAlphabet.includes(s)),
  );
  eq(`${id}: rules well formed`, okRules, true);
  // deterministic: at most one rule per (state, symbols)
  const keys = m.rules.map((r) => `${r.from}|${r.read.join('')}`);
  eq(`${id}: deterministic`, new Set(keys).size, keys.length);
  eq(`${id}: no rule leaves a halting state`, m.rules.some((r) => r.from === m.accept || r.from === m.reject), false);
}

/* ==== tape model: the TM2 and TM3 machines need the blank left of the input ==== */
eq('tm1 on a tape with a left end (its own TM1-5 tape)', MACHINES['tm1-anbn'].model, 'left-end');
eq('tm1 the same on blanks both sides', words(['a', 'b'], 6).every((w) => verdict('tm1-anbn', w, 'two-way') === verdict('tm1-anbn', w, 'left-end')), true);
eq('tm2 on a left end never halts on 01', verdict('tm2-eq01', '01', 'left-end'), 'running');
eq('tm2 on a left end still accepts e', verdict('tm2-eq01', '', 'left-end'), 'accept');
eq('tm3 on a left end never halts on 0', verdict('tm3-pal', '0', 'left-end'), 'running');

/* ==== traces: steps, configurations uqv, the rule about to fire ==== */
{
  const m = MACHINES['tm1-anbn'];
  const tr = run(m, 'aabb');
  const cs = tr.configs.map((c) => {
    const s = configString(c, m.model);
    return `${s.u}${s.q}${s.v}`;
  });
  eq('tm1 aabb: configurations', cs, [
    'Aaabb', 'XBabb', 'XaBbb', 'XCaYb', 'CXaYb', 'XAaYb', 'XXBYb', 'XXYBb', 'XXCYY', 'XCXYY',
    'XXAYY', 'XXYDY', 'XXYYDB', 'XXYYBEB',
  ]);
  eq('tm1 aabb: steps', tr.rules.length, 13);
  eq('tm1 aabb: first rule', deltaString(tr.rules[0]), 'δ(A, a) = (B, X, R)');
  eq('tm1 aabb: last rule', deltaString(tr.rules[12]), 'δ(D, B) = (E, B, R)');
  eq('tm1 aab: rejects with no rule', run(m, 'aab').outcome, 'reject-none');
  const aab = run(m, 'aab');
  const before = aab.configs.at(-2)!;
  eq('tm1 aab: B reads the blank and has no rule', [before.state, ruleFor(m, before)], ['B', null]);
  eq('tm1 aab: the last step is the missing transition into qR', [aab.configs.at(-1)!.state, aab.rules.at(-1)!.missing, deltaString(aab.rules.at(-1)!)], ['qR', true, 'δ(B, B) = (qR, B, R)']);
  const ba = run(m, 'ba');
  const baLast = configString(ba.configs.at(-1)!, m.model);
  eq('tm1 ba: Aba => bqRa (part 21 convention: same symbol back, move right)', `${baLast.u}${baLast.q}${baLast.v}`, 'bqRa');
  eq('tm1 start window shows the input and blanks', tapeWindow(startConfig(m, 'ab').tapes[0], 'left-end').map((c) => c.sym).join(''), 'abBBB');
  eq('tm1 empty input: configuration', configString(startConfig(m, ''), 'left-end'), { u: '', q: 'A', v: 'B' });
}
{
  const m = MACHINES['tm2-eq01'];
  const tr = run(m, '01');
  const cs = tr.configs.map((c) => {
    const s = configString(c, m.model);
    return `${s.u}${s.q}${s.v}`;
  });
  eq('tm2 01: configurations (C walks onto the blank left of the input)', cs, ['A01', 'XB1', 'CXX', 'CBXX', 'AXX', 'XAX', 'XXAB', 'XXBEB']);
}
{
  const m = MACHINES['tm3-pal'];
  const tr = run(m, '10');
  eq('tm3 10: rejects in qR', tr.outcome, 'reject-state');
  eq('tm3 10: last rule', deltaString(tr.rules.at(-1)!), 'δ(q2, 1, 0) = (qR, 1, 0, S, S)');
  const tr2 = run(m, '101');
  eq('tm3 101: steps (4 copy, 4 back, 4 compare)', tr2.rules.length, 12);
  eq('tm3 101: tape 2 ends blank', tr2.configs.at(-1)!.tapes[1].cells.every((s) => s === 'B'), true);
}

/* ==== step counts used by the notes (parts 20, 21, 22): a missing transition is one move into qR ==== */
{
  const steps = (id: PresetId, w: string, model?: 'left-end' | 'two-way') => {
    const tr = run(MACHINES[id], w, model ?? MACHINES[id].model);
    return `${tr.outcome} ${tr.rules.length}`;
  };
  // part 20: a^n b^n needs 2n^2 + 2n + 1 moves to accept
  eq('tm1 aabb accepts in 13', steps('tm1-anbn', 'aabb'), 'accept 13');
  eq('tm1 ab accepts in 5', steps('tm1-anbn', 'ab'), 'accept 5');
  eq('tm1 aaabbb accepts in 25', steps('tm1-anbn', 'aaabbb'), 'accept 25');
  eq('tm1 aab rejects in move 8', steps('tm1-anbn', 'aab'), 'reject-none 8');
  eq('tm1 abab rejects in move 5', steps('tm1-anbn', 'abab'), 'reject-none 5');
  eq('tm1 abb rejects in move 5', steps('tm1-anbn', 'abb'), 'reject-none 5');
  eq('tm1 ba rejects in move 1', steps('tm1-anbn', 'ba'), 'reject-none 1');
  // 12 drawn moves, then D reads b with no rule: move 13 enters qR (part 20 line 415 says "after 12 moves")
  eq('tm1 aabbb rejects in move 13', steps('tm1-anbn', 'aabbb'), 'reject-none 13');
  eq('tm1 e rejects in move 1', steps('tm1-anbn', ''), 'reject-none 1');
  // part 21
  eq('tm2 0110 accepts in 17', steps('tm2-eq01', '0110'), 'accept 17');
  eq('tm2 001 rejects in 10', steps('tm2-eq01', '001'), 'reject-none 10');
  eq('tm2 00 on a left end rejects after 3', steps('tm2-eq01', '00', 'left-end'), 'reject-none 3');
  const t00 = run(MACHINES['tm2-eq01'], '00', 'left-end');
  const c00 = configString(t00.configs.at(-1)!, 'left-end');
  eq('tm2 00 on a left end ends at X0BqRB', `${c00.u}${c00.q}${c00.v}`, 'X0BqRB');
  // part 22: explicit transitions into qR, counted as before
  eq('tm3 0110 accepts in 15', steps('tm3-pal', '0110'), 'accept 15');
  eq('tm3 0101 rejects at step 11', steps('tm3-pal', '0101'), 'reject-state 11');
  eq('tm3 1101 rejects at step 12', steps('tm3-pal', '1101'), 'reject-state 12');
  eq('tm3 e accepts in 3', steps('tm3-pal', ''), 'accept 3');
  eq('tm3 never needs a missing transition up to length 8', words(['0', '1'], 8).every((w) => !run(MACHINES['tm3-pal'], w).rules.some((r) => r.missing)), true);
}

/* ==== input and step keys ==== */
eq('input e is empty', parseInput(MACHINES['tm1-anbn'], 'e'), { ok: true, word: '', bad: [] });
eq('input with bad symbols', parseInput(MACHINES['tm2-eq01'], '01a2'), { ok: false, word: '', bad: ['a', '2'] });
eq('step end', parseStep('end'), -1);
eq('step 5', parseStep('5'), 5);
eq('step missing', parseStep(undefined), 0);
{
  const tr = run(MACHINES['tm1-anbn'], 'ab');
  eq('clamp end', clampStep(-1, tr), tr.configs.length - 1);
  eq('clamp past end', clampStep(99, tr), tr.configs.length - 1);
}

/* ==== keys.ts agrees with the presets ==== */
const K = KEYS['tm-run'];
const re = (spec: string) => new RegExp(spec.replace(/^regex:/, ''));
eq('keys: presets', K.preset, `oneOf:${PRESET_IDS.join('|')}`);
for (const v of ['aabb', 'e', '0110', '101', 'ab']) eq(`keys: input ${v} allowed`, re(K.input).test(v), true);
for (const v of ['', 'a b', 'ab0', 'x']) eq(`keys: input "${v}" refused`, re(K.input).test(v), false);
for (const id of PRESET_IDS) eq(`keys: default input of ${id} allowed`, re(K.input).test(MACHINES[id].defaultInput), true);
eq('keys: step', K.step, 'step');

console.log(`tm-run widget: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
