// Self-check of the slide colours (WP4 of ratings/pdf-dark/final/SPEC.md):
// the pure rules of lib/slideToneCore.ts and the two wire additions of
// lib/slideLink.ts (the state fields `slides` and `orig`, the `orig` message).
// Run with plain node (it strips the types):
//
//   node web-app/src/lib/slideTone.check.ts
//
// slideLink.ts reads the project config for its storage prefix. In the app
// that import is a Vite virtual module; here a module hook answers it with a
// small data module, so no project file is needed. Exits 1 if any case fails.

import { registerHooks } from 'node:module';
import { ORIG_MAX, isSlideTone, origRecord, parseOrigList, projectTone, resolveDark, toggledTone, withOrig } from './slideToneCore.ts';

registerHooks({
  resolve(specifier, context, next) {
    if (/(^|\/)project\.config(\.ts)?$/.test(specifier)) {
      return { url: 'data:text/javascript,' + encodeURIComponent('export default {"storagePrefix":"tonecheck"};'), shortCircuit: true };
    }
    // the app's own imports leave out ".ts" (Vite adds it)
    if (specifier.startsWith('.') && !/\.[a-z]+$/.test(specifier)) return next(specifier + '.ts', context);
    return next(specifier, context);
  },
});
const L = await import('./slideLink.ts');

let passed = 0;
let failed = 0;
function ok(cond: boolean, name: string) {
  if (cond) passed++;
  else {
    failed++;
    console.log('FAIL', name);
  }
}

/* ------------------------------------------------------------- the choice */

// the six pairs of choice and theme on screen
ok(resolveDark('match', true) === true, 'match in a dark theme: dark');
ok(resolveDark('match', false) === false, 'match in a light theme: original');
ok(resolveDark('original', true) === false, 'original in a dark theme: original');
ok(resolveDark('original', false) === false, 'original in a light theme: original');
ok(resolveDark('dark', true) === true, 'dark in a dark theme: dark');
ok(resolveDark('dark', false) === true, 'dark in a light theme: dark');

ok(toggledTone(true) === 'original' && toggledTone(false) === 'dark', 'Shift T: from what is on screen to the other');
ok(isSlideTone('match') && isSlideTone('original') && isSlideTone('dark') && !isSlideTone('night') && !isSlideTone(null), 'only the three choices');
ok(projectTone(undefined) === 'match' && projectTone({}) === 'match', 'no slideDark: Match theme');
ok(projectTone(false) === 'off', 'slideDark: false turns it off');
ok(projectTone({ default: 'original' }) === 'original' && projectTone({ default: 'dark', decks: { L1: 'keep' } }) === 'dark', 'the project default');
ok(projectTone({ default: 'night' }) === 'match' && projectTone('dark') === 'match', 'a bad default falls back to Match theme');

/* ------------------------------------------------------ the originals list */

const keys = Array.from({ length: ORIG_MAX + 1 }, (_, i) => `L1-${i + 1}`);
let list: string[] = [];
for (const k of keys) list = withOrig(list, k, true);
ok(ORIG_MAX === 400 && list.length === 400, 'caps at 400');
ok(list[0] === 'L1-2' && list[399] === `L1-${ORIG_MAX + 1}`, 'drops the oldest, newest last');
list = withOrig(list, 'L1-2', true);
ok(list.length === 400 && list[399] === 'L1-2' && list[0] === 'L1-3', 'switching one on again moves it to the newest end');
list = withOrig(list, 'L1-2', false);
ok(list.length === 399 && !list.includes('L1-2'), 'switching off removes it');
ok(withOrig([], 'L1-1', false).length === 0, 'switching off a slide not in the list');
const parsed = parseOrigList(['L1-1', 'L1-2', 'L1-1', 7, 'bad key!', ...keys]);
ok(parsed.length === 400 && parsed[399] === `L1-${ORIG_MAX + 1}` && !parsed.includes('bad key!'), 'a stored list is cleaned and capped');
ok(parseOrigList({ a: 1 }).length === 0 && parseOrigList(null).length === 0, 'a damaged list is empty');
const rec = origRecord(['L1-1', 'L4-3']);
ok(rec['L1-1'] === true && rec['L4-3'] === true && Object.keys(rec).length === 2, 'the lookup record');

/* -------------------------------------------------------------- the wire */

const base = {
  key: 'L1-2',
  set: ['L1-2'],
  i: 0,
  mode: 'follow',
  none: false,
  readKey: 'L1-2',
  sec: 'sec-1',
  readTick: 'L1-2',
  view: 'notes',
  theme: 'dark',
};
const plain = L.decodeState(base);
ok(!!plain && !('slides' in plain) && !('orig' in plain), 'a state without the new fields passes (an older notes page)');
const dk = L.decodeState({ ...base, slides: 'dark' });
ok(dk?.slides === 'dark' && !('orig' in (dk || {})), 'slides: dark is copied through');
const og = L.decodeState({ ...base, slides: 'dark', orig: true });
ok(og?.slides === 'dark' && og?.orig === true, 'orig: true is copied through');
ok(L.decodeState({ ...base, slides: 'blue' }) === null, "slides: 'blue' is rejected");
ok(L.decodeState({ ...base, orig: 'yes' }) === null, "orig: 'yes' is rejected");
ok(L.decodeState({ ...base, orig: false }) === null && L.decodeState({ ...base, slides: true }) === null, 'other values are rejected too');

const DOC = 'L1+L4:abc';
const head = (role: 'deck' | 'notes', seq = 1) => ({ ch: L.CHANNEL, v: L.VERSION, doc: DOC, k: 'SID12345', from: 'DECK0001', role, seq });
const m = L.decode({ ...head('deck'), t: 'orig', key: 'L1-2', on: true }, DOC);
ok(m?.t === 'orig' && m.key === 'L1-2' && m.on === true, 'orig from the slides window is accepted');
ok(L.decode({ ...head('deck'), t: 'orig', key: 'L1-2', on: false }, DOC)?.t === 'orig', 'orig off is accepted');
ok(L.decode({ ...head('notes'), t: 'orig', key: 'L1-2', on: true }, DOC) === null, 'orig from the notes window is rejected');
ok(L.decode({ ...head('deck'), t: 'orig', key: 'L1 2!', on: true }, DOC) === null, 'orig with a bad key is rejected');
ok(L.decode({ ...head('deck'), t: 'orig', on: true }, DOC) === null, 'orig without a key is rejected');
ok(L.decode({ ...head('deck'), t: 'orig', key: 'L1-2', on: 'yes' }, DOC) === null, 'orig without a boolean is rejected');

// the notes end routes it to the app and acknowledges it in its next state
const sent: unknown[] = [];
const origs: [string, boolean][] = [];
let ids = 0;
const env = {
  doc: DOC,
  now: () => 1000,
  setTimer: () => undefined,
  clearTimer: () => {},
  soon: (fn: () => void) => fn(),
  newId: () => `NOTE${String(++ids).padStart(4, '0')}`,
  postTo: () => true,
  broadcast: (msg: unknown) => {
    sent.push(msg);
    return { channel: true, storage: false };
  },
  transportState: () => ({ channel: 'ok' as const, storage: 'unused' as const }),
  openWindow: () => null,
  isClosed: () => true,
  closeWindow: () => {},
  focusWindow: () => {},
  deckUrl: (k: string) => `?deck=1&k=${k}`,
  loadSid: () => 'SID12345',
  saveSid: () => {},
  loadOut: () => false,
};
const notes = L.createNotesLink(env as never, {
  snapshot: () => ({ ...base, slides: 'dark' as const, ...(origs.length && origs[origs.length - 1][1] ? { orig: true as const } : {}) }) as never,
  step: () => {},
  show: () => {},
  follow: () => {},
  goto: () => {},
  orig: (key, on) => origs.push([key, on]),
  isOut: () => false,
  setOut: () => {},
  blocked: () => {},
});
notes.receive({ ...head('deck', 1), t: 'hello' }, 'channel');
notes.receive({ ...head('deck', 2), t: 'orig', key: 'L1-2', on: true }, 'channel');
notes.receive({ ...head('deck', 2), t: 'orig', key: 'L1-2', on: true }, 'channel'); // the same message by a second transport
ok(origs.length === 1 && origs[0][0] === 'L1-2' && origs[0][1] === true, 'the notes window applies orig once');
const last = sent.filter((x) => (x as { t?: string }).t === 'state').pop() as { st?: { orig?: boolean; slides?: string }; acks?: Record<string, number> } | undefined;
ok(last?.acks?.DECK0001 === 2 && last?.st?.orig === true && last?.st?.slides === 'dark', 'its next state acknowledges it and carries the result');
notes.stop();

console.log(`slideTone: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
