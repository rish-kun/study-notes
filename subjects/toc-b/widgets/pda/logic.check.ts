// Self-check of the pda-run logic: each preset machine against the language
// its slide defines, on every input up to length 8, the runs of
// WRITING_BRIEF.md section 7, determinism (L21-5), the configurations and
// the step key. publish.ts runs every *.check.ts of a pack folder.
// Run alone with: node <pack>/logic.check.ts
import {
  PDAS,
  PRESET_IDS,
  Z0,
  clampStep,
  configString,
  deltaString,
  enabled,
  explore,
  isDeterministic,
  moveLabel,
  parseInput,
  parseStep,
  pathTo,
} from './logic.ts';
import type { PresetId } from './logic.ts';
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

const runOn = (id: PresetId, text: string) => {
  const p = PDAS[id];
  const w = parseInput(p, text);
  if (!w.ok) throw new Error(`bad input ${text} for ${id}`);
  return explore(p, w.word);
};
const verdict = (id: PresetId, text: string) => runOn(id, text).outcome;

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

const rev = (w: string) => w.split('').reverse().join('');
const LANG: Record<PresetId, (w: string) => boolean> = {
  // L17-12: {0^n c^2 1^n | n >= 1}
  'l17-0nc21n-stack': (w) => {
    const m = /^(0+)cc(1+)$/.exec(w);
    return !!m && m[1].length === m[2].length;
  },
  'l17-0nc21n-final': (w) => LANG['l17-0nc21n-stack'](w),
  // L18-18: {w c w^R | w in {a, b}*}
  'l18-wcwr': (w) => {
    const i = w.indexOf('c');
    return i !== -1 && w.lastIndexOf('c') === i && w.slice(i + 1) === rev(w.slice(0, i));
  },
  // L21-12: {0^p 1^p | p >= 0}, followed by the end marker #
  'l21-0p1p': (w) => {
    const m = /^(0*)(1*)#$/.exec(w);
    return !!m && m[1].length === m[2].length;
  },
  // L21-16: palindromes over {a, b}
  'l21-pal': (w) => w === rev(w),
  // L21-25: {0^n 1^m | n, m >= 1, n != m}, followed by #
  'l21-neq': (w) => {
    const m = /^(0+)(1+)#$/.exec(w);
    return !!m && m[1].length !== m[2].length;
  },
};

// 1. Every preset against its language on every input up to length 8.
for (const id of PRESET_IDS) {
  const p = PDAS[id];
  let wrong = 0;
  let capped = 0;
  let count = 0;
  for (const w of words(p.input, 8)) {
    count++;
    const o = verdict(id, w);
    if (o === 'cap') capped++;
    if ((o === 'accept') !== LANG[id](w)) {
      wrong++;
      if (wrong <= 3) console.log(`  ${id} on "${w}": got ${o}, language says ${LANG[id](w)}`);
    }
  }
  eq(`${id}: agrees with its language on ${count} inputs up to length 8`, wrong, 0);
  eq(`${id}: no run reaches the cap`, capped, 0);
}

// 2. The runs of the brief, section 7.
const RUNS: [PresetId, string, string][] = [
  ['l17-0nc21n-stack', '000cc111', 'accept'],
  ['l17-0nc21n-final', '000cc111', 'accept'],
  ['l17-0nc21n-stack', '00cc1', 'reject'],
  ['l17-0nc21n-final', '00cc1', 'reject'],
  ['l17-0nc21n-stack', '0c1', 'reject'],
  ['l17-0nc21n-final', '0c1', 'reject'],
  ['l18-wcwr', 'abcba', 'accept'],
  ['l18-wcwr', 'abca', 'reject'],
  ['l21-0p1p', '#', 'accept'],
  ['l21-0p1p', '0011#', 'accept'],
  ['l21-0p1p', '001#', 'reject'],
  ['l21-0p1p', '011#', 'reject'],
  ['l21-pal', 'abbba', 'accept'],
  ['l21-pal', 'abab', 'reject'],
  ['l21-neq', '0001#', 'accept'],
  ['l21-neq', '0111#', 'accept'],
  ['l21-neq', '01#', 'reject'],
  ['l21-neq', '0#', 'reject'],
  ['l21-neq', '1#', 'reject'],
];
for (const [id, w, want] of RUNS) eq(`${id} on ${w}`, verdict(id, w), want);

// 00cc1 sticks in q4 with 0z₀ on the stack; 0c1 sticks in q1.
{
  const s = runOn('l17-0nc21n-stack', '00cc1');
  const last = s.nodes[s.levels[s.levels.length - 1][0]];
  eq('00cc1 stops at', configString(s.word, last), `(q4, ε, 0${Z0})`);
  const t = runOn('l17-0nc21n-stack', '0c1');
  const lt = t.nodes[t.levels[t.levels.length - 1][0]];
  eq('0c1 stops at', configString(t.word, lt), `(q1, 1, 0${Z0})`);
}

// L18-19: the accepting branch on abcba is the slide's run, 9 moves.
{
  const s = runOn('l18-wcwr', 'abcba');
  const path = pathTo(s, s.acceptId).map((n) => configString(s.word, n));
  eq('abcba accepting branch', path, [
    '(p, abcba, ε)',
    '(q, abcba, S)',
    '(q, abcba, aSa)',
    '(q, bcba, Sa)',
    '(q, bcba, bSba)',
    '(q, cba, Sba)',
    '(q, cba, cba)',
    '(q, ba, ba)',
    '(q, a, a)',
    '(q, ε, ε)',
  ]);
  eq('abcba: level 2 has three branches', s.levels[2].length, 3);
}

// 000cc111 by empty stack: 9 moves, ending (q4, ε, ε); by final state ending in A.
{
  const s = runOn('l17-0nc21n-stack', '000cc111');
  eq('000cc111 empty stack, last config', configString(s.word, s.nodes[s.acceptId]), '(q4, ε, ε)');
  eq('000cc111 empty stack, moves', s.levels.length - 1, 10);
  const f = runOn('l17-0nc21n-final', '000cc111');
  eq('000cc111 final state, last config', configString(f.word, f.nodes[f.acceptId]), `(A, ε, ${Z0})`);
  eq('DPDA has one configuration per level', s.levels.every((l) => l.length === 1), true);
}

// abab: every branch dies.
{
  const s = runOn('l21-pal', 'abab');
  eq('abab outcome', s.outcome, 'reject');
  eq('abab several branches at level 2', s.levels[2].length > 1, true);
}

// 3. Determinism (L21-4, L21-5).
const DET: Record<PresetId, boolean> = {
  'l17-0nc21n-stack': true,
  'l17-0nc21n-final': true,
  'l18-wcwr': false,
  'l21-0p1p': true,
  'l21-pal': false,
  'l21-neq': true,
};
for (const id of PRESET_IDS) eq(`${id} deterministic`, isDeterministic(PDAS[id]), DET[id]);

// 4. Display and input.
eq('moveLabel', moveLabel(PDAS['l21-0p1p'].moves[1]), `0, ${Z0} | 0${Z0}`);
eq('moveLabel pop', moveLabel(PDAS['l21-0p1p'].moves[3]), '1, 0 | ε');
eq('deltaString', deltaString(PDAS['l18-wcwr'].moves[1]), '(q, aSa) ∈ δ(q, ε, S)');
eq('parse e', parseInput(PDAS['l21-pal'], 'e'), { ok: true, word: [], bad: [] });
eq('parse %23', parseInput(PDAS['l21-neq'], '0111%23').word.join(''), '0111#');
eq('parse bad', parseInput(PDAS['l21-pal'], 'abx').bad, ['x']);
eq('enabled at start', enabled(PDAS['l21-pal'], ['a'], { state: 'q0', pos: 0, stack: [] }).length, 1);
eq('parseStep end', parseStep('end'), -1);
eq('parseStep 3', parseStep('3'), 3);
{
  const s = runOn('l21-0p1p', '0011#');
  eq('clampStep end', clampStep(-1, s), s.levels.length - 1);
  eq('clampStep big', clampStep(999, s), s.levels.length - 1);
}

// 5. Keys: every preset id is allowed and every default input passes.
{
  const spec = KEYS['pda-run'];
  const ids = spec.preset.replace(/^oneOf:/, '').split('|');
  eq('KEYS preset ids', ids, PRESET_IDS);
  const re = new RegExp(spec.input.replace(/^regex:/, ''));
  for (const id of PRESET_IDS) eq(`default input of ${id} passes the key`, re.test(PDAS[id].defaultInput), true);
  for (const v of ['e', '0111#', '0111%23', 'abbba', '000cc111']) eq(`input key accepts ${v}`, re.test(v), true);
  for (const v of ['', 'x', '0 1']) eq(`input key refuses "${v}"`, re.test(v), false);
}

console.log(`pda logic: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
